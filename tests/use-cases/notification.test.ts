import { describe, expect, it } from "bun:test";
import { GetNotificationPreferenceUseCase } from "../../src/application/use-cases/notification/GetNotificationPreferenceUseCase";
import { ListDeviceTokensUseCase } from "../../src/application/use-cases/notification/ListDeviceTokensUseCase";
import { ProcessScheduledNotificationsUseCase } from "../../src/application/use-cases/notification/ProcessScheduledNotificationsUseCase";
import { RegisterDeviceTokenUseCase } from "../../src/application/use-cases/notification/RegisterDeviceTokenUseCase";
import { SendTestNotificationUseCase } from "../../src/application/use-cases/notification/SendTestNotificationUseCase";
import { UnregisterDeviceTokenUseCase } from "../../src/application/use-cases/notification/UnregisterDeviceTokenUseCase";
import { UpdateNotificationPreferenceUseCase } from "../../src/application/use-cases/notification/UpdateNotificationPreferenceUseCase";
import { NotFoundError } from "../../src/domain/errors/NotFoundError";
import { ValidationError } from "../../src/domain/errors/ValidationError";
import { FakePushNotificationService } from "../fakes/FakePushNotificationService";
import { InMemoryDeviceTokenRepository } from "../fakes/InMemoryDeviceTokenRepository";
import { InMemoryNotificationPreferenceRepository } from "../fakes/InMemoryNotificationPreferenceRepository";
import { InMemoryStore } from "../fakes/InMemoryStore";

describe("Notification Use Cases", () => {
  it("registers, lists, reassigns, and unregisters FCM device tokens while initializing preferences", async () => {
    const store = new InMemoryStore();
    const deviceRepo = new InMemoryDeviceTokenRepository(store);
    const prefRepo = new InMemoryNotificationPreferenceRepository(store);

    const registerUC = new RegisterDeviceTokenUseCase(deviceRepo, prefRepo, "Asia/Jakarta");
    const listUC = new ListDeviceTokensUseCase(deviceRepo);
    const unregisterUC = new UnregisterDeviceTokenUseCase(deviceRepo);
    const getPrefUC = new GetNotificationPreferenceUseCase(prefRepo, "Asia/Jakarta");

    const device = await registerUC.execute({
      userId: "user-1",
      token: "fcm-token-abc",
      platform: "android",
      deviceName: "Pixel 8",
      timezone: "Asia/Singapore",
    });

    expect(device.token).toBe("fcm-token-abc");
    expect(device.platform).toBe("android");
    expect(device.deviceName).toBe("Pixel 8");

    const pref = await getPrefUC.execute("user-1");
    expect(pref.timezone).toBe("Asia/Singapore");
    expect(pref.mealRemindersEnabled).toBe(true);
    expect(pref.breakfastTime).toBe("08:00");
    expect(pref.lunchTime).toBe("12:30");
    expect(pref.dinnerTime).toBe("19:00");
    expect(pref.monthlyAnalysisEnabled).toBe(true);
    expect(pref.monthlyAnalysisTime).toBe("09:00");

    // Reassigning same token to another user moves ownership cleanly
    await registerUC.execute({
      userId: "user-2",
      token: "fcm-token-abc",
      platform: "ios",
    });

    expect(await listUC.execute("user-1")).toHaveLength(0);
    expect(await listUC.execute("user-2")).toHaveLength(1);

    await unregisterUC.execute({ userId: "user-2", token: "fcm-token-abc" });
    expect(await listUC.execute("user-2")).toHaveLength(0);

    await expect(
      unregisterUC.execute({ userId: "user-2", token: "missing-token" })
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("validates timezone and HH:mm reminder times on preference updates", async () => {
    const store = new InMemoryStore();
    const prefRepo = new InMemoryNotificationPreferenceRepository(store);
    const updatePrefUC = new UpdateNotificationPreferenceUseCase(prefRepo, "Asia/Jakarta");

    const updated = await updatePrefUC.execute({
      userId: "user-1",
      timezone: "America/New_York",
      breakfastTime: "07:30",
      lunchTime: "13:00",
      dinnerTime: "20:00",
      monthlyAnalysisTime: "10:00",
      mealRemindersEnabled: true,
      monthlyAnalysisEnabled: false,
    });

    expect(updated.timezone).toBe("America/New_York");
    expect(updated.breakfastTime).toBe("07:30");
    expect(updated.monthlyAnalysisEnabled).toBe(false);

    await expect(
      updatePrefUC.execute({ userId: "user-1", timezone: "Invalid/Zone" })
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      updatePrefUC.execute({ userId: "user-1", breakfastTime: "25:99" })
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("sends breakfast, lunch, dinner reminders according to each user's timezone without duplicates", async () => {
    const store = new InMemoryStore();
    const deviceRepo = new InMemoryDeviceTokenRepository(store);
    const prefRepo = new InMemoryNotificationPreferenceRepository(store);
    const pushService = new FakePushNotificationService();

    const registerUC = new RegisterDeviceTokenUseCase(deviceRepo, prefRepo, "Asia/Jakarta");
    const processUC = new ProcessScheduledNotificationsUseCase(
      deviceRepo,
      prefRepo,
      pushService,
      "Asia/Jakarta"
    );

    // User 1 in Asia/Jakarta (UTC+7), User 2 in UTC
    await registerUC.execute({
      userId: "user-jkt",
      token: "token-jkt-1",
      platform: "android",
      timezone: "Asia/Jakarta",
    });
    await registerUC.execute({
      userId: "user-utc",
      token: "token-utc-1",
      platform: "ios",
      timezone: "UTC",
    });

    // 2026-12-08 08:00 WIB == 2026-12-08 01:00 UTC -> only user-jkt gets breakfast reminder
    const breakfastWib = new Date("2026-12-08T01:00:00.000Z");
    const r1 = await processUC.execute(breakfastWib);
    expect(r1.notificationsSent).toBe(1);
    expect(pushService.sentMessages).toHaveLength(1);
    expect(pushService.sentMessages[0].tokens).toEqual(["token-jkt-1"]);
    expect(pushService.sentMessages[0].payload.data?.meal).toBe("breakfast");

    // Re-running at the same minute must NOT duplicate
    const r1Dup = await processUC.execute(breakfastWib);
    expect(r1Dup.notificationsSent).toBe(0);
    expect(pushService.sentMessages).toHaveLength(1);

    // 2026-12-08 12:30 WIB == 2026-12-08 05:30 UTC -> user-jkt gets lunch reminder
    const lunchWib = new Date("2026-12-08T05:30:00.000Z");
    const r2 = await processUC.execute(lunchWib);
    expect(r2.notificationsSent).toBe(1);
    expect(pushService.sentMessages[1].payload.data?.meal).toBe("lunch");

    // 2026-12-08 19:00 WIB == 2026-12-08 12:00 UTC -> user-jkt gets dinner reminder
    const dinnerWib = new Date("2026-12-08T12:00:00.000Z");
    const r3 = await processUC.execute(dinnerWib);
    expect(r3.notificationsSent).toBe(1);
    expect(pushService.sentMessages[2].payload.data?.meal).toBe("dinner");
  });

  it("sends monthly analysis notification on the 1st of the month and handles Jan 1st year rollover", async () => {
    const store = new InMemoryStore();
    const deviceRepo = new InMemoryDeviceTokenRepository(store);
    const prefRepo = new InMemoryNotificationPreferenceRepository(store);
    const pushService = new FakePushNotificationService();

    const registerUC = new RegisterDeviceTokenUseCase(deviceRepo, prefRepo, "Asia/Jakarta");
    const processUC = new ProcessScheduledNotificationsUseCase(
      deviceRepo,
      prefRepo,
      pushService,
      "Asia/Jakarta"
    );

    await registerUC.execute({
      userId: "user-1",
      token: "token-1",
      platform: "ios",
      timezone: "Asia/Jakarta",
    });

    // Not the 1st of the month (Dec 2, 09:00 WIB == 02:00 UTC) -> should not send
    const dec2 = new Date("2026-12-02T02:00:00.000Z");
    expect((await processUC.execute(dec2)).notificationsSent).toBe(0);

    // Dec 1, 2026 09:00 WIB == 02:00 UTC -> November 2026 analysis is ready
    const dec1 = new Date("2026-12-01T02:00:00.000Z");
    const resDec = await processUC.execute(dec1);
    expect(resDec.notificationsSent).toBe(1);
    expect(pushService.sentMessages[0].payload.title).toContain("November");
    expect(pushService.sentMessages[0].payload.data).toEqual({
      type: "monthly_analysis",
      month: "2026-11",
      year: "2026",
      monthNumber: "11",
      route: "/analysis",
    });

    // Running again on Dec 1 does not duplicate
    expect((await processUC.execute(dec1)).notificationsSent).toBe(0);

    // Jan 1, 2027 09:00 WIB == 02:00 UTC -> December 2026 analysis is ready
    const jan1 = new Date("2027-01-01T02:00:00.000Z");
    const resJan = await processUC.execute(jan1);
    expect(resJan.notificationsSent).toBe(1);
    expect(pushService.sentMessages[1].payload.title).toContain("December");
    expect(pushService.sentMessages[1].payload.data?.month).toBe("2026-12");
  });

  it("prunes invalid FCM tokens automatically and supports test notifications", async () => {
    const store = new InMemoryStore();
    const deviceRepo = new InMemoryDeviceTokenRepository(store);
    const prefRepo = new InMemoryNotificationPreferenceRepository(store);
    const pushService = new FakePushNotificationService();
    pushService.invalidTokenSet.add("stale-token");

    const registerUC = new RegisterDeviceTokenUseCase(deviceRepo, prefRepo, "Asia/Jakarta");
    const sendTestUC = new SendTestNotificationUseCase(deviceRepo, pushService);
    const listUC = new ListDeviceTokensUseCase(deviceRepo);

    await registerUC.execute({ userId: "user-1", token: "valid-token", platform: "android" });
    await registerUC.execute({ userId: "user-1", token: "stale-token", platform: "ios" });

    const testResult = await sendTestUC.execute({ userId: "user-1" });
    expect(testResult.configured).toBe(true);
    expect(testResult.targetedDevices).toBe(2);
    expect(testResult.successCount).toBe(1);
    expect(testResult.failureCount).toBe(1);
    expect(testResult.invalidTokensRemoved).toBe(1);

    const remaining = await listUC.execute("user-1");
    expect(remaining.map((d) => d.token)).toEqual(["valid-token"]);
  });
});
