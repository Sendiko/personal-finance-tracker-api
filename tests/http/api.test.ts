import { beforeAll, describe, expect, it } from "bun:test";
import { EventEmitter } from "events";
import { Express } from "express";
import { IncomingMessage, ServerResponse } from "http";
import { Socket } from "net";
import path from "path";
import { createContainer } from "../../src/infrastructure/container";
import { createApp } from "../../src/infrastructure/http/app";
import { FakePasswordHasher } from "../fakes/FakePasswordHasher";
import { FakePushNotificationService } from "../fakes/FakePushNotificationService";
import { FakeTokenService } from "../fakes/FakeTokenService";
import { InMemoryBudgetRepository } from "../fakes/InMemoryBudgetRepository";
import { InMemoryCategoryRepository } from "../fakes/InMemoryCategoryRepository";
import { InMemoryDeviceTokenRepository } from "../fakes/InMemoryDeviceTokenRepository";
import { InMemoryNotificationPreferenceRepository } from "../fakes/InMemoryNotificationPreferenceRepository";
import { InMemoryStore } from "../fakes/InMemoryStore";
import { InMemoryTransactionRepository } from "../fakes/InMemoryTransactionRepository";
import { InMemoryUnitOfWork } from "../fakes/InMemoryUnitOfWork";
import { InMemoryUserRepository } from "../fakes/InMemoryUserRepository";
import { InMemoryWalletRepository } from "../fakes/InMemoryWalletRepository";
import { SequentialIdGenerator } from "../fakes/SequentialIdGenerator";

interface DispatchResponse {
  status: number;
  text: string;
  json: <T>() => T;
}

async function dispatch(
  app: Express,
  options: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: unknown;
  }
): Promise<DispatchResponse> {
  const socketEmitter = new EventEmitter();
  const mockSocket = Object.assign(socketEmitter, {
    remoteAddress: "127.0.0.1",
    writable: true,
    readable: true,
    cork() {},
    uncork() {},
    destroy() {},
    setTimeout() {},
    write(
      _chunk: unknown,
      encodingOrCb?: BufferEncoding | (() => void),
      cb?: () => void
    ) {
      if (typeof encodingOrCb === "function") {
        encodingOrCb();
      } else if (typeof cb === "function") {
        cb();
      }
      return true;
    },
  });

  const req = new IncomingMessage(mockSocket as unknown as Socket);
  req.method = options.method.toUpperCase();
  req.url = options.url;

  const headers: Record<string, string> = {};
  if (options.headers) {
    for (const [k, v] of Object.entries(options.headers)) {
      headers[k.toLowerCase()] = v;
    }
  }

  let payloadBuffer: Buffer | null = null;
  if (options.body !== undefined) {
    payloadBuffer = Buffer.from(JSON.stringify(options.body), "utf8");
    headers["content-type"] = headers["content-type"] ?? "application/json";
    headers["content-length"] = String(payloadBuffer.length);
  }
  req.headers = headers;

  const res = new ServerResponse(req);
  const chunks: Buffer[] = [];

  const toBuffer = (chunk: unknown): Buffer => {
    if (Buffer.isBuffer(chunk)) return chunk;
    if (chunk instanceof Uint8Array) return Buffer.from(chunk);
    return Buffer.from(String(chunk), "utf8");
  };

  const originalWrite = res.write.bind(res);
  res.write = ((
    chunk: unknown,
    encodingOrCb?: BufferEncoding | ((err?: Error | null) => void),
    cb?: (err?: Error | null) => void
  ) => {
    if (chunk !== undefined && chunk !== null) {
      chunks.push(toBuffer(chunk));
    }
    return originalWrite(
      chunk as string | Uint8Array,
      encodingOrCb as BufferEncoding,
      cb as (error: Error | null | undefined) => void
    );
  }) as typeof res.write;

  return new Promise<DispatchResponse>((resolve) => {
    const originalEnd = res.end.bind(res);
    res.end = ((
      chunk?: unknown,
      encodingOrCb?: BufferEncoding | (() => void),
      cb?: () => void
    ) => {
      if (chunk !== undefined && chunk !== null && typeof chunk !== "function") {
        chunks.push(toBuffer(chunk));
      }
      const result = originalEnd(
        chunk as string | Uint8Array,
        encodingOrCb as BufferEncoding,
        cb
      );
      const text = Buffer.concat(chunks).toString("utf8");
      resolve({
        status: res.statusCode,
        text,
        json: <T>() => JSON.parse(text) as T,
      });
      return result;
    }) as typeof res.end;

    app(req, res);

    if (payloadBuffer) {
      req.push(payloadBuffer);
    }
    req.push(null);
  });
}

describe("HTTP API Integration (Clean Architecture + In-Memory Repositories)", () => {
  let app: Express;

  beforeAll(() => {
    const store = new InMemoryStore();
    const container = createContainer({
      userRepository: new InMemoryUserRepository(store),
      walletRepository: new InMemoryWalletRepository(store),
      categoryRepository: new InMemoryCategoryRepository(store),
      transactionRepository: new InMemoryTransactionRepository(store),
      budgetRepository: new InMemoryBudgetRepository(store),
      deviceTokenRepository: new InMemoryDeviceTokenRepository(store),
      notificationPreferenceRepository: new InMemoryNotificationPreferenceRepository(store),
      pushNotificationService: new FakePushNotificationService(),
      unitOfWork: new InMemoryUnitOfWork(),
      passwordHasher: new FakePasswordHasher(),
      tokenService: new FakeTokenService(),
      idGenerator: new SequentialIdGenerator(),
    });

    app = createApp(
      container.apiRouter,
      ["http://localhost:3000"],
      path.resolve(process.cwd(), "public")
    );
  });

  it("handles auth lifecycle, single-device token invalidation, CRUD, transfers, budgets, analysis, and error mapping", async () => {
    // 1. Validation error (400) when email missing on register
    const badRegister = await dispatch(app, {
      method: "POST",
      url: "/api/register",
      body: { name: "Sendiko", password: "pw" },
    });
    expect(badRegister.status).toBe(400);

    // 2. Register user (201)
    const regRes = await dispatch(app, {
      method: "POST",
      url: "/api/register",
      body: {
        name: "Sendiko",
        email: "sendiko@example.com",
        password: "secret",
      },
    });
    expect(regRes.status).toBe(201);
    const userId = regRes.json<{ user: { id: string; email: string } }>().user.id;

    // 3. Duplicate email -> Conflict (409)
    const dupRes = await dispatch(app, {
      method: "POST",
      url: "/api/register",
      body: {
        name: "Sendiko2",
        email: "sendiko@example.com",
        password: "secret",
      },
    });
    expect(dupRes.status).toBe(409);

    // 4. Protected route without token -> 401
    const unauthRes = await dispatch(app, {
      method: "GET",
      url: "/api/wallets",
    });
    expect(unauthRes.status).toBe(401);

    // 5. Login 1 -> token1, Login 2 -> token2 invalidates token1
    const login1Res = await dispatch(app, {
      method: "POST",
      url: "/api/login",
      body: { name: "Sendiko", password: "secret" },
    });
    expect(login1Res.status).toBe(200);
    const token1 = login1Res.json<{ user: { token: string } }>().user.token;

    const login2Res = await dispatch(app, {
      method: "POST",
      url: "/api/login",
      body: { name: "Sendiko", password: "secret" },
    });
    const token2 = login2Res.json<{ user: { token: string } }>().user.token;

    const invalidatedRes = await dispatch(app, {
      method: "GET",
      url: "/api/wallets",
      headers: { Authorization: `Bearer ${token1}` },
    });
    expect(invalidatedRes.status).toBe(401);
    expect(invalidatedRes.json<{ message: string }>().message).toBe(
      "Your account has logged in from another device."
    );

    const authHeaders = {
      Authorization: `Bearer ${token2}`,
    };

    // 403 Forbidden when accessing another user's profile
    const forbiddenRes = await dispatch(app, {
      method: "GET",
      url: "/api/users/other-user-id",
      headers: authHeaders,
    });
    expect(forbiddenRes.status).toBe(403);

    // 404 NotFound when fetching non-existent wallet
    const notFoundWalletRes = await dispatch(app, {
      method: "GET",
      url: "/api/wallets/non-existent",
      headers: authHeaders,
    });
    expect(notFoundWalletRes.status).toBe(404);

    // 6. Create wallets & category
    const w1Res = await dispatch(app, {
      method: "POST",
      url: "/api/wallets",
      headers: authHeaders,
      body: {
        name: "Bank",
        purpose: "Main",
        type: "card",
        balance: 1000,
      },
    });
    expect(w1Res.status).toBe(201);
    const w1 = w1Res.json<{ wallet: { id: string } }>().wallet;

    const w2Res = await dispatch(app, {
      method: "POST",
      url: "/api/wallets",
      headers: authHeaders,
      body: {
        name: "Cash",
        purpose: "Daily",
        type: "cash",
        balance: 200,
      },
    });
    expect(w2Res.status).toBe(201);
    const w2 = w2Res.json<{ wallet: { id: string } }>().wallet;

    const catRes = await dispatch(app, {
      method: "POST",
      url: "/api/categories",
      headers: authHeaders,
      body: {
        name: "Food",
        description: "Meals",
        budget: 500,
        icon: "restaurant",
      },
    });
    expect(catRes.status).toBe(201);
    const cat = catRes.json<{ category: { id: string } }>().category;

    // 7. Create transaction & verify wallet balance updated
    const txRes = await dispatch(app, {
      method: "POST",
      url: "/api/transactions",
      headers: authHeaders,
      body: {
        merchant: "Lunch",
        description: "Noodle soup",
        amount: 100,
        type: "expense",
        categoryId: cat.id,
        walletId: w1.id,
      },
    });
    expect(txRes.status).toBe(201);
    const createdTx = txRes.json<{
      transaction: { merchant: string; description: string | null };
    }>().transaction;
    expect(createdTx.merchant).toBe("Lunch");
    expect(createdTx.description).toBe("Noodle soup");

    const w1AfterTx = await dispatch(app, {
      method: "GET",
      url: `/api/wallets/${w1.id}`,
      headers: authHeaders,
    });
    expect(w1AfterTx.json<{ wallet: { balance: number } }>().wallet.balance).toBe(900);

    // 8. Transfer between wallets
    const trRes = await dispatch(app, {
      method: "POST",
      url: "/api/transfers",
      headers: authHeaders,
      body: {
        amount: 200,
        sourceWalletId: w1.id,
        destinationWalletId: w2.id,
        categoryId: cat.id,
      },
    });
    expect(trRes.status).toBe(201);

    const w2AfterTr = await dispatch(app, {
      method: "GET",
      url: `/api/wallets/${w2.id}`,
      headers: authHeaders,
    });
    expect(w2AfterTr.json<{ wallet: { balance: number } }>().wallet.balance).toBe(400);

    // 9. Budget & /budgets/today route precedence
    const todayIso = new Date().toISOString().slice(0, 10);
    const budgetRes = await dispatch(app, {
      method: "POST",
      url: "/api/budgets",
      headers: authHeaders,
      body: {
        amount: 1000,
        startDate: todayIso,
        endDate: todayIso,
      },
    });
    expect(budgetRes.status).toBe(201);

    const todayBudgetRes = await dispatch(app, {
      method: "GET",
      url: "/api/budgets/today",
      headers: authHeaders,
    });
    expect(todayBudgetRes.status).toBe(200);
    expect(todayBudgetRes.json<{ summary: { spent: number } }>().summary.spent).toBe(100);

    // 10. Spending analysis
    const analysisRes = await dispatch(app, {
      method: "GET",
      url: "/api/analysis/spending?range=month",
      headers: authHeaders,
    });
    expect(analysisRes.status).toBe(200);
    expect(
      analysisRes.json<{ data: { totalSpending: number } }>().data.totalSpending
    ).toBe(100);

    // 11. Notifications (FCM device tokens, preferences, test push)
    const regDeviceRes = await dispatch(app, {
      method: "POST",
      url: "/api/notifications/devices",
      headers: authHeaders,
      body: {
        token: "fcm-device-token-1",
        platform: "android",
        deviceName: "Pixel 8",
        timezone: "Asia/Jakarta",
      },
    });
    expect(regDeviceRes.status).toBe(201);
    expect(regDeviceRes.json<{ device: { token: string } }>().device.token).toBe(
      "fcm-device-token-1"
    );

    const listDevicesRes = await dispatch(app, {
      method: "GET",
      url: "/api/notifications/devices",
      headers: authHeaders,
    });
    expect(listDevicesRes.status).toBe(200);
    expect(listDevicesRes.json<{ devices: unknown[] }>().devices).toHaveLength(1);

    const getPrefsRes = await dispatch(app, {
      method: "GET",
      url: "/api/notifications/preferences",
      headers: authHeaders,
    });
    expect(getPrefsRes.status).toBe(200);
    expect(getPrefsRes.json<{ preferences: { breakfastTime: string } }>().preferences.breakfastTime).toBe(
      "08:00"
    );

    const updatePrefsRes = await dispatch(app, {
      method: "PUT",
      url: "/api/notifications/preferences",
      headers: authHeaders,
      body: {
        breakfastTime: "07:45",
        dinnerTime: "19:30",
      },
    });
    expect(updatePrefsRes.status).toBe(200);
    expect(
      updatePrefsRes.json<{ preferences: { breakfastTime: string; dinnerTime: string } }>()
        .preferences
    ).toMatchObject({
      breakfastTime: "07:45",
      dinnerTime: "19:30",
    });

    const testPushRes = await dispatch(app, {
      method: "POST",
      url: "/api/notifications/test",
      headers: authHeaders,
      body: { title: "Hello", body: "Testing FCM" },
    });
    expect(testPushRes.status).toBe(200);
    expect(testPushRes.json<{ result: { successCount: number } }>().result.successCount).toBe(1);

    const unregDeviceRes = await dispatch(app, {
      method: "DELETE",
      url: "/api/notifications/devices",
      headers: authHeaders,
      body: { token: "fcm-device-token-1" },
    });
    expect(unregDeviceRes.status).toBe(200);

    // 12. User delete returns 200
    const delUserRes = await dispatch(app, {
      method: "DELETE",
      url: `/api/users/${userId}`,
      headers: authHeaders,
    });
    expect(delUserRes.status).toBe(200);
  });
});
