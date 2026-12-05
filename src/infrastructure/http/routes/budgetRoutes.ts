import { RequestHandler, Router } from "express";
import { BudgetController } from "../controllers/BudgetController";

export function createBudgetRouter(
  budgetController: BudgetController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);
  router.get("/", (req, res, next) => budgetController.index(req, res, next));
  router.get("/today", (req, res, next) => budgetController.today(req, res, next));
  router.get("/:id", (req, res, next) => budgetController.show(req, res, next));
  router.post("/", (req, res, next) => budgetController.store(req, res, next));
  router.put("/:id", (req, res, next) => budgetController.update(req, res, next));
  router.delete("/:id", (req, res, next) => budgetController.delete(req, res, next));

  return router;
}
