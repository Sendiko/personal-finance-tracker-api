import { RequestHandler, Router } from "express";
import { AnalysisController } from "../controllers/AnalysisController";
import { BudgetController } from "../controllers/BudgetController";
import { CategoryController } from "../controllers/CategoryController";
import { NotificationController } from "../controllers/NotificationController";
import { TransactionController } from "../controllers/TransactionController";
import { TransferController } from "../controllers/TransferController";
import { UserController } from "../controllers/UserController";
import { WalletController } from "../controllers/WalletController";
import { createAnalysisRouter } from "./analysisRoutes";
import { createBudgetRouter } from "./budgetRoutes";
import { createCategoryRouter } from "./categoryRoutes";
import { createNotificationRouter } from "./notificationRoutes";
import { createTransactionRouter } from "./transactionRoutes";
import { createTransferRouter } from "./transferRoutes";
import { createUserRouter } from "./userRoutes";
import { createWalletRouter } from "./walletRoutes";

export interface ApiRouterControllers {
  userController: UserController;
  walletController: WalletController;
  categoryController: CategoryController;
  transactionController: TransactionController;
  transferController: TransferController;
  budgetController: BudgetController;
  analysisController: AnalysisController;
  notificationController: NotificationController;
  authMiddleware: RequestHandler;
}

export function createApiRouter(controllers: ApiRouterControllers): Router {
  const router = Router();

  router.use(
    "/",
    createUserRouter(controllers.userController, controllers.authMiddleware)
  );
  router.use(
    "/categories",
    createCategoryRouter(controllers.categoryController, controllers.authMiddleware)
  );
  router.use(
    "/wallets",
    createWalletRouter(controllers.walletController, controllers.authMiddleware)
  );
  router.use(
    "/transactions",
    createTransactionRouter(controllers.transactionController, controllers.authMiddleware)
  );
  router.use(
    "/transfers",
    createTransferRouter(controllers.transferController, controllers.authMiddleware)
  );
  router.use(
    "/budgets",
    createBudgetRouter(controllers.budgetController, controllers.authMiddleware)
  );
  router.use(
    "/analysis",
    createAnalysisRouter(controllers.analysisController, controllers.authMiddleware)
  );
  router.use(
    "/notifications",
    createNotificationRouter(controllers.notificationController, controllers.authMiddleware)
  );

  return router;
}
