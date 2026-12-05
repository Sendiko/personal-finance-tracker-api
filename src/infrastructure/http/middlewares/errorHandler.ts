import { NextFunction, Request, Response } from "express";
import { ConflictError } from "../../../domain/errors/ConflictError";
import { ForbiddenError } from "../../../domain/errors/ForbiddenError";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { UnauthorizedError } from "../../../domain/errors/UnauthorizedError";
import { ValidationError } from "../../../domain/errors/ValidationError";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ValidationError) {
    res.status(400).json({ status: 400, message: err.message });
    return;
  }
  if (err instanceof UnauthorizedError) {
    res.status(401).json({ status: 401, message: err.message });
    return;
  }
  if (err instanceof ForbiddenError) {
    res.status(403).json({ status: 403, message: err.message });
    return;
  }
  if (err instanceof NotFoundError) {
    res.status(404).json({ status: 404, message: err.message });
    return;
  }
  if (err instanceof ConflictError) {
    res.status(409).json({ status: 409, message: err.message });
    return;
  }

  res.status(500).json({
    status: 500,
    message: "Server error.",
    error: err.message || "Internal Server Error",
  });
}
