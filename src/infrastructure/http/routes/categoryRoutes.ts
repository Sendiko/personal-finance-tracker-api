import { RequestHandler, Router } from "express";
import { CategoryController } from "../controllers/CategoryController";

export function createCategoryRouter(
  categoryController: CategoryController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);
  router.get("/", (req, res, next) => categoryController.index(req, res, next));
  router.get("/:id", (req, res, next) => categoryController.show(req, res, next));
  router.post("/", (req, res, next) => categoryController.store(req, res, next));
  router.put("/:id", (req, res, next) => categoryController.update(req, res, next));
  router.delete("/:id", (req, res, next) => categoryController.delete(req, res, next));

  return router;
}
