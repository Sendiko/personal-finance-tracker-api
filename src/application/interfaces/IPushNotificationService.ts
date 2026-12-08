export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushSendResult {
  successCount: number;
  failureCount: number;
  invalidTokens: string[];
}

export interface IPushNotificationService {
  isConfigured(): boolean;
  sendToTokens(tokens: string[], payload: PushNotificationPayload): Promise<PushSendResult>;
}
