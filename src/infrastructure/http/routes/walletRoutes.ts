import { RequestHandler, Router } from "express";
import { WalletController } from "../controllers/WalletController";

export function createWalletRouter(
  walletController: WalletController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);
  router.get("/", (req, res, next) => walletController.index(req, res, next));
  router.get("/:id", (req, res, next) => walletController.show(req, res, next));
  router.post("/", (req, res, next) => walletController.store(req, res, next));
  router.put("/:id", (req, res, next) => walletController.update(req, res, next));
  router.delete("/:id", (req, res, next) => walletController.delete(req, res, next));

  return router;
}
