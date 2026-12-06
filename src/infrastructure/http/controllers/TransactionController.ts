import { NextFunction, Response } from "express";
import { CreateTransactionUseCase } from "../../../application/use-cases/transaction/CreateTransactionUseCase";
import { DeleteTransactionUseCase } from "../../../application/use-cases/transaction/DeleteTransactionUseCase";
import { GetTransactionUseCase } from "../../../application/use-cases/transaction/GetTransactionUseCase";
import { ListTransactionsUseCase } from "../../../application/use-cases/transaction/ListTransactionsUseCase";
import { UpdateTransactionUseCase } from "../../../application/use-cases/transaction/UpdateTransactionUseCase";
import {
  AuthenticatedRequest,
  getRouteParam,
  requireAuthenticatedUser,
} from "../types";

export class TransactionController {
  constructor(
    private readonly listTransactionsUseCase: ListTransactionsUseCase,
    private readonly getTransactionUseCase: GetTransactionUseCase,
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly updateTransactionUseCase: UpdateTransactionUseCase,
    private readonly deleteTransactionUseCase: DeleteTransactionUseCase
  ) {}

  async index(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const startDate =
        typeof req.query.startDate === "string" ? req.query.startDate : undefined;
      const endDate =
        typeof req.query.endDate === "string" ? req.query.endDate : undefined;
      const rawType = req.query.type;
      const type =
        typeof rawType === "string"
          ? rawType
          : Array.isArray(rawType)
            ? rawType.map((v) => String(v))
            : undefined;

      const transactions = await this.listTransactionsUseCase.execute({
        userId: user.id,
        startDate,
        endDate,
        type,
      });

      res.status(200).json({
        status: 200,
        message: "Transactions sent successfully.",
        transactions,
      });
    } catch (error) {
      next(error);
    }
  }

  async show(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const transaction = await this.getTransactionUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Transaction sent successfully.",
        transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  async store(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const {
        merchant,
        description,
        amount,
        type,
        isTransfer,
        transferId,
        categoryId,
        walletId,
        date,
      } = req.body ?? {};
      const transaction = await this.createTransactionUseCase.execute({
        userId: user.id,
        merchant,
        description,
        amount,
        type,
        isTransfer,
        transferId,
        categoryId,
        walletId,
        date,
      });
      res.status(201).json({
        status: 201,
        message: "Transaction registered successfully.",
        transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const { merchant, description, amount, type, categoryId, walletId, date } =
        req.body ?? {};
      const transaction = await this.updateTransactionUseCase.execute({
        id,
        userId: user.id,
        merchant,
        description,
        amount,
        type,
        categoryId,
        walletId,
        date,
      });
      res.status(200).json({
        status: 200,
        message: "Transaction updated successfully.",
        transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      await this.deleteTransactionUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Transaction deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}
