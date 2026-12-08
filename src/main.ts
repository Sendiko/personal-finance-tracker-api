import fs from "fs";
import path from "path";
import config from "./infrastructure/config/config";
import { createContainer } from "./infrastructure/container";
import { sequelize } from "./infrastructure/database/sequelize";
import { syncDatabase } from "./infrastructure/database/sync";
import { createApp } from "./infrastructure/http/app";

function resolvePublicDir(): string {
  const cwdPublic = path.resolve(process.cwd(), "public");
  if (fs.existsSync(cwdPublic)) {
    return cwdPublic;
  }

  const distPublic = path.resolve(__dirname, "public");
  if (fs.existsSync(distPublic)) {
    return distPublic;
  }

  return path.resolve(__dirname, "..", "public");
}

async function start(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log("Database connected...");
    await syncDatabase();

    const container = createContainer();
    const app = createApp(container.apiRouter, config.corsOrigins, resolvePublicDir());

    if (config.notifications.enabled) {
      container.notificationScheduler.start();
    }

    const server = app.listen(config.port, () => {
      console.log(`Server is running on http://localhost:${config.port}`);
    });

    const shutdown = () => {
      container.notificationScheduler.stop();
      server.close(() => {
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exitCode = 1;
  }
}

start();
