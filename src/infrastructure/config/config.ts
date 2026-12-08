import dotenv from "dotenv";

dotenv.config();

export interface AppConfig {
  port: number | string;
  corsOrigins: string[];
  db: {
    name: string;
    user: string;
    password: string;
    host: string;
  };
  jwtSecret: string;
  firebase: {
    serviceAccountPath: string;
    serviceAccountJson: string;
    projectId: string;
    clientEmail: string;
    privateKey: string;
  };
  notifications: {
    enabled: boolean;
    defaultTimezone: string;
  };
}

const config: AppConfig = {
  port: process.env.APP_PORT || 3000,
  corsOrigins: (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: {
    name: process.env.DB_NAME || "",
    user: process.env.DB_USER || "",
    password: process.env.DB_PASS || "",
    host: process.env.DB_HOST || "",
  },
  jwtSecret: process.env.JWT_SECRET || "",
  firebase: {
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "",
    serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || "",
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
  },
  notifications: {
    enabled: process.env.NOTIFICATIONS_ENABLED !== "false",
    defaultTimezone: process.env.DEFAULT_NOTIFICATION_TIMEZONE || "Asia/Jakarta",
  },
};

export default config;
