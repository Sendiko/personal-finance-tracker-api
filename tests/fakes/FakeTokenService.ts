import { ITokenService, TokenPayload } from "../../src/application/interfaces/ITokenService";
import { UnauthorizedError } from "../../src/domain/errors/UnauthorizedError";

export class FakeTokenService implements ITokenService {
  private counter = 0;

  sign(payload: TokenPayload): string {
    this.counter += 1;
    return Buffer.from(JSON.stringify({ ...payload, nonce: this.counter })).toString("base64url");
  }

  verify(token: string): TokenPayload {
    try {
      const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
      if (!parsed || typeof parsed.name !== "string") {
        throw new UnauthorizedError("Unauthorized");
      }
      return parsed;
    } catch {
      throw new UnauthorizedError("Unauthorized");
    }
  }
}
