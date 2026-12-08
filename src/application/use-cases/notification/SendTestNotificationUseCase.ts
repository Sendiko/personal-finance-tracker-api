import {
  SendTestNotificationInputDTO,
  SendTestNotificationOutputDTO,
} from "../../dtos/NotificationDTO";
import { IDeviceTokenRepository } from "../../interfaces/IDeviceTokenRepository";
import { IPushNotificationService } from "../../interfaces/IPushNotificationService";

export class SendTestNotificationUseCase {
  constructor(
    private readonly deviceTokenRepository: IDeviceTokenRepository,
    private readonly pushNotificationService: IPushNotificationService
  ) {}

  async execute(input: SendTestNotificationInputDTO): Promise<SendTestNotificationOutputDTO> {
    const devices = await this.deviceTokenRepository.findAllByUserId(input.userId);
    const tokens = devices.map((d) => d.token);

    if (!this.pushNotificationService.isConfigured() || tokens.length === 0) {
      return {
        configured: this.pushNotificationService.isConfigured(),
        targetedDevices: tokens.length,
        successCount: 0,
        failureCount: 0,
        invalidTokensRemoved: 0,
      };
    }

    const result = await this.pushNotificationService.sendToTokens(tokens, {
      title: input.title?.trim() || "Personal Finance Tracker",
      body:
        input.body?.trim() ||
        "Push notifications are working! You're all set to receive finance reminders.",
      data: {
        type: "test",
      },
    });

    let invalidTokensRemoved = 0;
    if (result.invalidTokens.length > 0) {
      invalidTokensRemoved = await this.deviceTokenRepository.deleteByTokens(result.invalidTokens);
    }

    return {
      configured: true,
      targetedDevices: tokens.length,
      successCount: result.successCount,
      failureCount: result.failureCount,
      invalidTokensRemoved,
    };
  }
}
