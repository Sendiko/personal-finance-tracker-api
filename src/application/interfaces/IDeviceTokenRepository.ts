import { DeviceToken } from "../../domain/entities/DeviceToken";

export interface IDeviceTokenRepository {
  findByToken(token: string): Promise<DeviceToken | null>;
  findAllByUserId(userId: string): Promise<DeviceToken[]>;
  findAll(): Promise<DeviceToken[]>;
  upsert(deviceToken: DeviceToken): Promise<DeviceToken>;
  deleteByToken(token: string, userId?: string): Promise<boolean>;
  deleteByTokens(tokens: string[]): Promise<number>;
  deleteAllByUserId(userId: string): Promise<number>;
}
