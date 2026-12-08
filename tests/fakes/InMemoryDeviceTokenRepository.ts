import { IDeviceTokenRepository } from "../../src/application/interfaces/IDeviceTokenRepository";
import { DeviceToken } from "../../src/domain/entities/DeviceToken";
import { InMemoryStore } from "./InMemoryStore";

export class InMemoryDeviceTokenRepository implements IDeviceTokenRepository {
  constructor(private readonly store: InMemoryStore) {}

  async findByToken(token: string): Promise<DeviceToken | null> {
    for (const item of this.store.deviceTokens.values()) {
      if (item.token === token) {
        return item;
      }
    }
    return null;
  }

  async findAllByUserId(userId: string): Promise<DeviceToken[]> {
    return Array.from(this.store.deviceTokens.values()).filter((d) => d.userId === userId);
  }

  async findAll(): Promise<DeviceToken[]> {
    return Array.from(this.store.deviceTokens.values());
  }

  async upsert(deviceToken: DeviceToken): Promise<DeviceToken> {
    const existing = await this.findByToken(deviceToken.token);
    const id = existing?.id ?? deviceToken.id ?? this.store.nextId("device");
    const saved = DeviceToken.reconstitute({
      id,
      userId: deviceToken.userId,
      token: deviceToken.token,
      platform: deviceToken.platform,
      deviceName: deviceToken.deviceName,
      createdAt: existing?.createdAt ?? deviceToken.createdAt,
      updatedAt: new Date(),
    });
    this.store.deviceTokens.set(id, saved);
    return saved;
  }

  async deleteByToken(token: string, userId?: string): Promise<boolean> {
    for (const [id, item] of this.store.deviceTokens.entries()) {
      if (item.token === token && (!userId || item.userId === userId)) {
        this.store.deviceTokens.delete(id);
        return true;
      }
    }
    return false;
  }

  async deleteByTokens(tokens: string[]): Promise<number> {
    const tokenSet = new Set(tokens);
    let count = 0;
    for (const [id, item] of this.store.deviceTokens.entries()) {
      if (tokenSet.has(item.token)) {
        this.store.deviceTokens.delete(id);
        count += 1;
      }
    }
    return count;
  }

  async deleteAllByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, item] of this.store.deviceTokens.entries()) {
      if (item.userId === userId) {
        this.store.deviceTokens.delete(id);
        count += 1;
      }
    }
    return count;
  }
}
