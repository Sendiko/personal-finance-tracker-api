import { RequestHandler, Router } from "express";
import { UserController } from "../controllers/UserController";

export function createUserRouter(
  userController: UserController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.get("/users", (req, res, next) => userController.getByEmail(req, res, next));
  router.get("/users/:id/statistics", authMiddleware, (req, res, next) =>
    userController.statistics(req, res, next)
  );
  router.get("/users/:id", authMiddleware, (req, res, next) =>
    userController.show(req, res, next)
  );
  router.post("/register", (req, res, next) => userController.store(req, res, next));
  router.post("/login", (req, res, next) => userController.login(req, res, next));
  router.put("/users/:id", authMiddleware, (req, res, next) =>
    userController.update(req, res, next)
  );
  router.delete("/users/:id", authMiddleware, (req, res, next) =>
    userController.delete(req, res, next)
  );
  router.put("/user/change-password/:id", authMiddleware, (req, res, next) =>
    userController.changePassword(req, res, next)
  );

  return router;
}
