import { RequestHandler, Router } from "express";
import { TransferController } from "../controllers/TransferController";

export function createTransferRouter(
  transferController: TransferController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);
  router.get("/", (req, res, next) => transferController.index(req, res, next));
  router.get("/:id", (req, res, next) => transferController.show(req, res, next));
  router.post("/", (req, res, next) => transferController.store(req, res, next));
  router.put("/:id", (req, res, next) => transferController.update(req, res, next));
  router.delete("/:id", (req, res, next) => transferController.delete(req, res, next));

  return router;
}
