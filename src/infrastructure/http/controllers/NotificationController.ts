import { NextFunction, Response } from "express";
import { GetNotificationPreferenceUseCase } from "../../../application/use-cases/notification/GetNotificationPreferenceUseCase";
import { ListDeviceTokensUseCase } from "../../../application/use-cases/notification/ListDeviceTokensUseCase";
import { RegisterDeviceTokenUseCase } from "../../../application/use-cases/notification/RegisterDeviceTokenUseCase";
import { SendTestNotificationUseCase } from "../../../application/use-cases/notification/SendTestNotificationUseCase";
import { UnregisterDeviceTokenUseCase } from "../../../application/use-cases/notification/UnregisterDeviceTokenUseCase";
import { UpdateNotificationPreferenceUseCase } from "../../../application/use-cases/notification/UpdateNotificationPreferenceUseCase";
import { AuthenticatedRequest, requireAuthenticatedUser } from "../types";

export class NotificationController {
  constructor(
    private readonly registerDeviceTokenUseCase: RegisterDeviceTokenUseCase,
    private readonly unregisterDeviceTokenUseCase: UnregisterDeviceTokenUseCase,
    private readonly listDeviceTokensUseCase: ListDeviceTokensUseCase,
    private readonly getNotificationPreferenceUseCase: GetNotificationPreferenceUseCase,
    private readonly updateNotificationPreferenceUseCase: UpdateNotificationPreferenceUseCase,
    private readonly sendTestNotificationUseCase: SendTestNotificationUseCase
  ) {}

  async registerDevice(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { token, platform, deviceName, timezone } = req.body ?? {};
      const device = await this.registerDeviceTokenUseCase.execute({
        userId: user.id,
        token,
        platform,
        deviceName,
        timezone,
      });

      res.status(201).json({
        status: 201,
        message: "Device token registered successfully.",
        device,
      });
    } catch (error) {
      next(error);
    }
  }

  async unregisterDevice(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { token } = req.body ?? {};
      await this.unregisterDeviceTokenUseCase.execute({
        userId: user.id,
        token,
      });

      res.status(200).json({
        status: 200,
        message: "Device token unregistered successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  async listDevices(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const devices = await this.listDeviceTokensUseCase.execute(user.id);

      res.status(200).json({
        status: 200,
        message: "Registered devices sent successfully.",
        devices,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPreferences(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const preferences = await this.getNotificationPreferenceUseCase.execute(user.id);

      res.status(200).json({
        status: 200,
        message: "Notification preferences sent successfully.",
        preferences,
      });
    } catch (error) {
      next(error);
    }
  }

  async updatePreferences(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const {
        timezone,
        mealRemindersEnabled,
        breakfastTime,
        lunchTime,
        dinnerTime,
        monthlyAnalysisEnabled,
        monthlyAnalysisTime,
      } = req.body ?? {};

      const preferences = await this.updateNotificationPreferenceUseCase.execute({
        userId: user.id,
        timezone,
        mealRemindersEnabled,
        breakfastTime,
        lunchTime,
        dinnerTime,
        monthlyAnalysisEnabled,
        monthlyAnalysisTime,
      });

      res.status(200).json({
        status: 200,
        message: "Notification preferences updated successfully.",
        preferences,
      });
    } catch (error) {
      next(error);
    }
  }

  async sendTest(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { title, body } = req.body ?? {};
      const result = await this.sendTestNotificationUseCase.execute({
        userId: user.id,
        title,
        body,
      });

      res.status(200).json({
        status: 200,
        message: result.configured
          ? "Test notification processed."
          : "FCM is not configured on the server.",
        result,
      });
    } catch (error) {
      next(error);
    }
  }
}
