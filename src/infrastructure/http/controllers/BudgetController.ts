import { NextFunction, Response } from "express";
import { CreateBudgetUseCase } from "../../../application/use-cases/budget/CreateBudgetUseCase";
import { DeleteBudgetUseCase } from "../../../application/use-cases/budget/DeleteBudgetUseCase";
import { GetBudgetUseCase } from "../../../application/use-cases/budget/GetBudgetUseCase";
import { GetTodayBudgetUseCase } from "../../../application/use-cases/budget/GetTodayBudgetUseCase";
import { ListBudgetsUseCase } from "../../../application/use-cases/budget/ListBudgetsUseCase";
import { UpdateBudgetUseCase } from "../../../application/use-cases/budget/UpdateBudgetUseCase";
import {
  AuthenticatedRequest,
  getRouteParam,
  requireAuthenticatedUser,
} from "../types";

export class BudgetController {
  constructor(
    private readonly listBudgetsUseCase: ListBudgetsUseCase,
    private readonly getBudgetUseCase: GetBudgetUseCase,
    private readonly getTodayBudgetUseCase: GetTodayBudgetUseCase,
    private readonly createBudgetUseCase: CreateBudgetUseCase,
    private readonly updateBudgetUseCase: UpdateBudgetUseCase,
    private readonly deleteBudgetUseCase: DeleteBudgetUseCase
  ) {}

  async index(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const budgets = await this.listBudgetsUseCase.execute(user.id);
      res.status(200).json({
        status: 200,
        message: "Budgets sent successfully.",
        budgets,
      });
    } catch (error) {
      next(error);
    }
  }

  async show(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const budget = await this.getBudgetUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Budget sent successfully.",
        budget,
      });
    } catch (error) {
      next(error);
    }
  }

  async today(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const summary = await this.getTodayBudgetUseCase.execute({ userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Today's budget sent successfully.",
        summary,
      });
    } catch (error) {
      next(error);
    }
  }

  async store(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { amount, startDate, endDate, walletId } = req.body ?? {};
      const budget = await this.createBudgetUseCase.execute({
        userId: user.id,
        amount,
        startDate,
        endDate,
        walletId,
      });
      res.status(201).json({
        status: 201,
        message: "Budget registered successfully.",
        budget,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const { amount, startDate, endDate, walletId } = req.body ?? {};
      const budget = await this.updateBudgetUseCase.execute({
        id,
        userId: user.id,
        amount,
        startDate,
        endDate,
        walletId,
      });
      res.status(200).json({
        status: 200,
        message: "Budget updated successfully.",
        budget,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      await this.deleteBudgetUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Budget deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}
