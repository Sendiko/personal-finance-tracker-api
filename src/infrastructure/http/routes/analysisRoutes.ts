import { RequestHandler, Router } from "express";
import { AnalysisController } from "../controllers/AnalysisController";

export function createAnalysisRouter(
  analysisController: AnalysisController,
  authMiddleware: RequestHandler
): Router {
  const router = Router();

  router.use(authMiddleware);
  router.get("/spending", (req, res, next) =>
    analysisController.getSpendingAnalysis(req, res, next)
  );

  return router;
}
