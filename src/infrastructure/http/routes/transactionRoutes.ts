import { RequestHandler, Router } from "express";
import { TransactionController } from "../controllers/TransactionController";

export function createTransactionRouter(
  transactionController: TransactionController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);
  router.get("/", (req, res, next) => transactionController.index(req, res, next));
  router.get("/:id", (req, res, next) => transactionController.show(req, res, next));
  router.post("/", (req, res, next) => transactionController.store(req, res, next));
  router.put("/:id", (req, res, next) => transactionController.update(req, res, next));
  router.delete("/:id", (req, res, next) => transactionController.delete(req, res, next));

  return router;
}
