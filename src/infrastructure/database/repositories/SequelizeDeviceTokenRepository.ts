import { Op } from "sequelize";
import { IDeviceTokenRepository } from "../../../application/interfaces/IDeviceTokenRepository";
import { DeviceToken } from "../../../domain/entities/DeviceToken";
import { DeviceTokenModel } from "../models/DeviceTokenModel";
import { toDeviceTokenEntity } from "./mappers";

export class SequelizeDeviceTokenRepository implements IDeviceTokenRepository {
  async findByToken(token: string): Promise<DeviceToken | null> {
    const model = await DeviceTokenModel.findOne({ where: { token } });
    return model ? toDeviceTokenEntity(model) : null;
  }

  async findAllByUserId(userId: string): Promise<DeviceToken[]> {
    const models = await DeviceTokenModel.findAll({
      where: { userId },
      order: [["updatedAt", "DESC"]],
    });
    return models.map(toDeviceTokenEntity);
  }

  async findAll(): Promise<DeviceToken[]> {
    const models = await DeviceTokenModel.findAll();
    return models.map(toDeviceTokenEntity);
  }

  async upsert(deviceToken: DeviceToken): Promise<DeviceToken> {
    const existing = await DeviceTokenModel.findOne({
      where: { token: deviceToken.token },
    });

    if (existing) {
      await existing.update({
        userId: deviceToken.userId,
        platform: deviceToken.platform,
        deviceName: deviceToken.deviceName,
      });
      await existing.reload();
      return toDeviceTokenEntity(existing);
    }

    const created = await DeviceTokenModel.create({
      userId: deviceToken.userId,
      token: deviceToken.token,
      platform: deviceToken.platform,
      deviceName: deviceToken.deviceName,
    });
    return toDeviceTokenEntity(created);
  }

  async deleteByToken(token: string, userId?: string): Promise<boolean> {
    const where: Record<string, string> = { token };
    if (userId) {
      where.userId = userId;
    }
    const deletedCount = await DeviceTokenModel.destroy({ where });
    return deletedCount > 0;
  }

  async deleteByTokens(tokens: string[]): Promise<number> {
    if (tokens.length === 0) {
      return 0;
    }
    return DeviceTokenModel.destroy({
      where: {
        token: {
          [Op.in]: tokens,
        },
      },
    });
  }

  async deleteAllByUserId(userId: string): Promise<number> {
    return DeviceTokenModel.destroy({ where: { userId } });
  }
}
