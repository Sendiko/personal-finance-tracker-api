import jwt, { JwtPayload } from "jsonwebtoken";
import { ITokenService, TokenPayload } from "../../application/interfaces/ITokenService";
import { UnauthorizedError } from "../../domain/errors/UnauthorizedError";

export class JwtTokenService implements ITokenService {
  constructor(private readonly secretKey: string) {}

  sign(payload: TokenPayload): string {
    return jwt.sign(payload, this.secretKey);
  }

  verify(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secretKey);
      if (typeof decoded === "string" || !decoded) {
        throw new UnauthorizedError("Unauthorized");
      }

      const payload = decoded as JwtPayload & Partial<TokenPayload>;
      if (!payload.name) {
        throw new UnauthorizedError("Unauthorized");
      }

      return {
        sub: typeof payload.sub === "string" ? payload.sub : undefined,
        id: typeof payload.id === "string" ? payload.id : undefined,
        name: payload.name,
        email: typeof payload.email === "string" ? payload.email : undefined,
      };
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError("Unauthorized");
    }
  }
}
