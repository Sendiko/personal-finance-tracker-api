import fs from "fs";
import path from "path";
import { cert, getApps, initializeApp, ServiceAccount } from "firebase-admin/app";
import { getMessaging, Messaging } from "firebase-admin/messaging";
import {
  IPushNotificationService,
  PushNotificationPayload,
  PushSendResult,
} from "../../application/interfaces/IPushNotificationService";

export interface FirebaseCredentialsConfig {
  serviceAccountPath?: string;
  serviceAccountJson?: string;
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
}

const INVALID_TOKEN_ERROR_CODES = new Set([
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
]);

const FCM_MULTICAST_BATCH_SIZE = 500;

export class FcmPushNotificationService implements IPushNotificationService {
  private messaging: Messaging | null = null;

  constructor(credentialsConfig: FirebaseCredentialsConfig) {
    this.messaging = this.initializeMessaging(credentialsConfig);
  }

  private initializeMessaging(cfg: FirebaseCredentialsConfig): Messaging | null {
    try {
      const serviceAccount = this.resolveServiceAccount(cfg);
      if (!serviceAccount) {
        console.warn(
          "[FCM] Firebase credentials not configured. Push notifications are disabled until FIREBASE_* environment variables are set."
        );
        return null;
      }

      const appName = "fcm-push-notifications";
      const existingApp = getApps().find((a) => a.name === appName);
      const app =
        existingApp ??
        initializeApp(
          {
            credential: cert(serviceAccount),
          },
          appName
        );

      console.log("[FCM] Firebase Cloud Messaging initialized.");
      return getMessaging(app);
    } catch (error) {
      console.error("[FCM] Failed to initialize Firebase Admin SDK:", error);
      return null;
    }
  }

  private resolveServiceAccount(cfg: FirebaseCredentialsConfig): ServiceAccount | null {
    if (cfg.serviceAccountJson && cfg.serviceAccountJson.trim().length > 0) {
      const parsed = JSON.parse(cfg.serviceAccountJson);
      return parsed as ServiceAccount;
    }

    if (cfg.serviceAccountPath && cfg.serviceAccountPath.trim().length > 0) {
      const resolvedPath = path.resolve(process.cwd(), cfg.serviceAccountPath.trim());
      if (!fs.existsSync(resolvedPath)) {
        throw new Error(`Firebase service account file not found at: ${resolvedPath}`);
      }
      const raw = fs.readFileSync(resolvedPath, "utf8");
      return JSON.parse(raw) as ServiceAccount;
    }

    if (cfg.projectId && cfg.clientEmail && cfg.privateKey) {
      return {
        projectId: cfg.projectId,
        clientEmail: cfg.clientEmail,
        privateKey: cfg.privateKey,
      };
    }

    return null;
  }

  isConfigured(): boolean {
    return this.messaging !== null;
  }

  async sendToTokens(
    tokens: string[],
    payload: PushNotificationPayload
  ): Promise<PushSendResult> {
    if (!this.messaging || tokens.length === 0) {
      return {
        successCount: 0,
        failureCount: 0,
        invalidTokens: [],
      };
    }

    let successCount = 0;
    let failureCount = 0;
    const invalidTokens: string[] = [];

    for (let i = 0; i < tokens.length; i += FCM_MULTICAST_BATCH_SIZE) {
      const batch = tokens.slice(i, i + FCM_MULTICAST_BATCH_SIZE);
      const response = await this.messaging.sendEachForMulticast({
        tokens: batch,
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: payload.data,
        android: {
          priority: "high",
          notification: {
            channelId: "finance_reminders",
            sound: "default",
          },
        },
        apns: {
          payload: {
            aps: {
              sound: "default",
            },
          },
        },
      });

      successCount += response.successCount;
      failureCount += response.failureCount;

      response.responses.forEach((res, idx) => {
        if (!res.success && res.error && INVALID_TOKEN_ERROR_CODES.has(res.error.code)) {
          invalidTokens.push(batch[idx]);
        }
      });
    }

    return {
      successCount,
      failureCount,
      invalidTokens,
    };
  }
}
