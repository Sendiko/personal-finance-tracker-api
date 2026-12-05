import { NextFunction, Response } from "express";
import { GetSpendingAnalysisUseCase } from "../../../application/use-cases/analysis/GetSpendingAnalysisUseCase";
import { AuthenticatedRequest, requireAuthenticatedUser } from "../types";

export class AnalysisController {
  constructor(private readonly getSpendingAnalysisUseCase: GetSpendingAnalysisUseCase) {}

  async getSpendingAnalysis(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const range = typeof req.query.range === "string" ? req.query.range : undefined;
      const startDate =
        typeof req.query.startDate === "string" ? req.query.startDate : undefined;
      const endDate =
        typeof req.query.endDate === "string" ? req.query.endDate : undefined;

      const data = await this.getSpendingAnalysisUseCase.execute({
        userId: user.id,
        range,
        startDate,
        endDate,
      });

      res.status(200).json({
        status: 200,
        message: "Spending analysis fetched successfully.",
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
