import { NextFunction, Response } from "express";
import { ITokenService } from "../../../application/interfaces/ITokenService";
import { IUserRepository } from "../../../application/interfaces/IUserRepository";
import { AuthenticatedRequest } from "../types";

export function createAuthMiddleware(
  userRepository: IUserRepository,
  tokenService: ITokenService
) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authHeader = req.headers["authorization"];
      const token =
        typeof authHeader === "string" ? authHeader.split(" ")[1] : undefined;

      if (!token) {
        res.status(401).json({
          status: 401,
          message: "Unauthorized",
        });
        return;
      }

      const user = await userRepository.findByToken(token);
      if (!user) {
        res.status(401).json({
          status: 401,
          message: "Your account has logged in from another device.",
        });
        return;
      }

      tokenService.verify(token);

      req.user = {
        id: user.id!,
        name: user.name,
        email: user.email.toString(),
      };
      next();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Invalid token";
      res.status(401).json({
        status: 401,
        message: "Unauthorized",
        error: message,
      });
    }
  };
}
