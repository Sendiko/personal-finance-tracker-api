import cors from "cors";
import express, { Express, Router } from "express";
import path from "path";
import { errorHandler } from "./middlewares/errorHandler";

export function createApp(
  apiRouter: Router,
  corsOrigins: string[],
  publicDir: string
): Express {
  const app = express();

  app.use(express.static(publicDir));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
    })
  );

  app.get("/", (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });

  app.get("/api_docs", (_req, res) => {
    res.sendFile(path.join(publicDir, "api_docs.html"));
  });

  app.use("/api", apiRouter);
  app.use(errorHandler);

  return app;
}
