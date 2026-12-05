import { NextFunction, Request, Response } from "express";
import { ChangePasswordUseCase } from "../../../application/use-cases/user/ChangePasswordUseCase";
import { DeleteUserUseCase } from "../../../application/use-cases/user/DeleteUserUseCase";
import { GetUserByEmailUseCase } from "../../../application/use-cases/user/GetUserByEmailUseCase";
import { GetUserByIdUseCase } from "../../../application/use-cases/user/GetUserByIdUseCase";
import { GetUserStatisticsUseCase } from "../../../application/use-cases/user/GetUserStatisticsUseCase";
import { LoginUserUseCase } from "../../../application/use-cases/user/LoginUserUseCase";
import { RegisterUserUseCase } from "../../../application/use-cases/user/RegisterUserUseCase";
import { UpdateUserUseCase } from "../../../application/use-cases/user/UpdateUserUseCase";
import { ForbiddenError } from "../../../domain/errors/ForbiddenError";
import {
  AuthenticatedRequest,
  getRouteParam,
  requireAuthenticatedUser,
} from "../types";

export class UserController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly getUserByEmailUseCase: GetUserByEmailUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly getUserStatisticsUseCase: GetUserStatisticsUseCase
  ) {}

  private assertSelf(req: AuthenticatedRequest, targetUserId: string): void {
    const authUser = requireAuthenticatedUser(req);
    if (authUser.id !== targetUserId) {
      throw new ForbiddenError("You are not authorized to access this user.");
    }
  }

  async getByEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const email = typeof req.query.email === "string" ? req.query.email : undefined;
      const user = await this.getUserByEmailUseCase.execute(email);
      res.status(200).json({
        status: 200,
        message: "User fetched successfully.",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async show(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = getRouteParam(req, "id");
      this.assertSelf(req, id);
      const user = await this.getUserByIdUseCase.execute(id);
      res.status(200).json({
        status: 200,
        message: "User sent successfully.",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async store(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body ?? {};
      const user = await this.registerUserUseCase.execute({ name, email, password });
      res.status(201).json({
        status: 201,
        message: "User registered successfully.",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body ?? {};
      const user = await this.loginUserUseCase.execute({ name, email, password });
      res.status(200).json({
        status: 200,
        message: "User logged in successfully.",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = getRouteParam(req, "id");
      this.assertSelf(req, userId);
      const { name, email, password } = req.body ?? {};
      const user = await this.updateUserUseCase.execute({
        userId,
        name,
        email,
        password,
      });
      res.status(200).json({
        status: 200,
        message: "User updated successfully.",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = getRouteParam(req, "id");
      this.assertSelf(req, userId);
      await this.deleteUserUseCase.execute(userId);
      res.status(200).json({
        status: 200,
        message: "User deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = getRouteParam(req, "id");
      this.assertSelf(req, userId);
      const { password } = req.body ?? {};
      await this.changePasswordUseCase.execute({ userId, password });
      res.status(200).json({
        status: 200,
        message: "Password reset successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  async statistics(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = getRouteParam(req, "id");
      this.assertSelf(req, userId);
      const stats = await this.getUserStatisticsUseCase.execute(userId);
      res.status(200).json({
        status: 200,
        message: "Statistics sent successfully sent.",
        wallets: stats.wallets,
        transactions: stats.transactions,
      });
    } catch (error) {
      next(error);
    }
  }
}
