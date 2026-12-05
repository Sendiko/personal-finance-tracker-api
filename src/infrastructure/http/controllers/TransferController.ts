import { NextFunction, Response } from "express";
import { CreateTransferUseCase } from "../../../application/use-cases/transfer/CreateTransferUseCase";
import { DeleteTransferUseCase } from "../../../application/use-cases/transfer/DeleteTransferUseCase";
import { GetTransferUseCase } from "../../../application/use-cases/transfer/GetTransferUseCase";
import { ListTransfersUseCase } from "../../../application/use-cases/transfer/ListTransfersUseCase";
import { UpdateTransferUseCase } from "../../../application/use-cases/transfer/UpdateTransferUseCase";
import {
  AuthenticatedRequest,
  getRouteParam,
  requireAuthenticatedUser,
} from "../types";

export class TransferController {
  constructor(
    private readonly listTransfersUseCase: ListTransfersUseCase,
    private readonly getTransferUseCase: GetTransferUseCase,
    private readonly createTransferUseCase: CreateTransferUseCase,
    private readonly updateTransferUseCase: UpdateTransferUseCase,
    private readonly deleteTransferUseCase: DeleteTransferUseCase
  ) {}

  async index(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const transfers = await this.listTransfersUseCase.execute(user.id);
      res.status(200).json({
        status: 200,
        message: "Transfers sent successfully.",
        transfers,
      });
    } catch (error) {
      next(error);
    }
  }

  async show(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const transferId = getRouteParam(req, "id");
      const transfer = await this.getTransferUseCase.execute({
        transferId,
        userId: user.id,
      });
      res.status(200).json({
        status: 200,
        message: "Transfer sent successfully.",
        transfer,
      });
    } catch (error) {
      next(error);
    }
  }

  async store(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { name, amount, sourceWalletId, destinationWalletId, categoryId, date } =
        req.body ?? {};
      const transfer = await this.createTransferUseCase.execute({
        userId: user.id,
        name,
        amount,
        sourceWalletId,
        destinationWalletId,
        categoryId,
        date,
      });
      res.status(201).json({
        status: 201,
        message: "Transfer registered successfully.",
        transfer,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const transferId = getRouteParam(req, "id");
      const { name, amount, sourceWalletId, destinationWalletId, categoryId, date } =
        req.body ?? {};
      const transfer = await this.updateTransferUseCase.execute({
        transferId,
        userId: user.id,
        name,
        amount,
        sourceWalletId,
        destinationWalletId,
        categoryId,
        date,
      });
      res.status(200).json({
        status: 200,
        message: "Transfer updated successfully.",
        transfer,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const transferId = getRouteParam(req, "id");
      await this.deleteTransferUseCase.execute({ transferId, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Transfer deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}
