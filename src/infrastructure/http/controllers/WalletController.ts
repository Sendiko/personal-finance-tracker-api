import { NextFunction, Response } from "express";
import { CreateWalletUseCase } from "../../../application/use-cases/wallet/CreateWalletUseCase";
import { DeleteWalletUseCase } from "../../../application/use-cases/wallet/DeleteWalletUseCase";
import { GetWalletUseCase } from "../../../application/use-cases/wallet/GetWalletUseCase";
import { ListWalletsUseCase } from "../../../application/use-cases/wallet/ListWalletsUseCase";
import { UpdateWalletUseCase } from "../../../application/use-cases/wallet/UpdateWalletUseCase";
import {
  AuthenticatedRequest,
  getRouteParam,
  requireAuthenticatedUser,
} from "../types";

export class WalletController {
  constructor(
    private readonly listWalletsUseCase: ListWalletsUseCase,
    private readonly getWalletUseCase: GetWalletUseCase,
    private readonly createWalletUseCase: CreateWalletUseCase,
    private readonly updateWalletUseCase: UpdateWalletUseCase,
    private readonly deleteWalletUseCase: DeleteWalletUseCase
  ) {}

  async index(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const wallets = await this.listWalletsUseCase.execute(user.id);
      res.status(200).json({
        status: 200,
        message: "Wallets sent successfully.",
        wallets,
      });
    } catch (error) {
      next(error);
    }
  }

  async show(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const wallet = await this.getWalletUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Wallet sent successfully.",
        wallet,
      });
    } catch (error) {
      next(error);
    }
  }

  async store(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const { name, purpose, type, balance, walletNumber } = req.body ?? {};
      const wallet = await this.createWalletUseCase.execute({
        userId: user.id,
        name,
        purpose,
        type,
        balance,
        walletNumber,
      });
      res.status(201).json({
        status: 201,
        message: "Wallet registered successfully.",
        wallet,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      const { name, purpose, type, balance, walletNumber } = req.body ?? {};
      const wallet = await this.updateWalletUseCase.execute({
        id,
        userId: user.id,
        name,
        purpose,
        type,
        balance,
        walletNumber,
      });
      res.status(200).json({
        status: 200,
        message: "Wallet updated successfully.",
        wallet,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = requireAuthenticatedUser(req);
      const id = getRouteParam(req, "id");
      await this.deleteWalletUseCase.execute({ id, userId: user.id });
      res.status(200).json({
        status: 200,
        message: "Wallet deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}
