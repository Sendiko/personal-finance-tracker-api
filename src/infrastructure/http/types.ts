import { Request } from "express";
import { UnauthorizedError } from "../../domain/errors/UnauthorizedError";
import { ValidationError } from "../../domain/errors/ValidationError";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export function getRouteParam(req: Request, name: string): string {
  const value = req.params[name];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  if (typeof value !== "string" || value.length === 0) {
    throw new ValidationError(`Missing route parameter: ${name}.`);
  }
  return value;
}

export function requireAuthenticatedUser(req: AuthenticatedRequest): AuthenticatedUser {
  if (!req.user) {
    throw new UnauthorizedError("Unauthorized");
  }
  return req.user;
}
