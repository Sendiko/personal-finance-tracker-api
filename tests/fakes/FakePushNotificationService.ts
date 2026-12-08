import {
  IPushNotificationService,
  PushNotificationPayload,
  PushSendResult,
} from "../../src/application/interfaces/IPushNotificationService";

export interface RecordedPushMessage {
  tokens: string[];
  payload: PushNotificationPayload;
}

export class FakePushNotificationService implements IPushNotificationService {
  public configured = true;
  public invalidTokenSet = new Set<string>();
  public sentMessages: RecordedPushMessage[] = [];

  isConfigured(): boolean {
    return this.configured;
  }

  async sendToTokens(
    tokens: string[],
    payload: PushNotificationPayload
  ): Promise<PushSendResult> {
    if (!this.configured || tokens.length === 0) {
      return {
        successCount: 0,
        failureCount: 0,
        invalidTokens: [],
      };
    }

    const invalidTokens = tokens.filter((t) => this.invalidTokenSet.has(t));
    const validTokens = tokens.filter((t) => !this.invalidTokenSet.has(t));

    if (validTokens.length > 0) {
      this.sentMessages.push({
        tokens: validTokens,
        payload,
      });
    }

    return {
      successCount: validTokens.length,
      failureCount: invalidTokens.length,
      invalidTokens,
    };
  }
}
