import { RequestHandler, Router } from "express";
import { NotificationController } from "../controllers/NotificationController";

export function createNotificationRouter(
  notificationController: NotificationController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get("/devices", (req, res, next) => notificationController.listDevices(req, res, next));
  router.post("/devices", (req, res, next) =>
    notificationController.registerDevice(req, res, next)
  );
  router.delete("/devices", (req, res, next) =>
    notificationController.unregisterDevice(req, res, next)
  );

  router.get("/preferences", (req, res, next) =>
    notificationController.getPreferences(req, res, next)
  );
  router.put("/preferences", (req, res, next) =>
    notificationController.updatePreferences(req, res, next)
  );

  router.post("/test", (req, res, next) => notificationController.sendTest(req, res, next));

  return router;
}
