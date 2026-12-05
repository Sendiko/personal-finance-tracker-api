import { randomUUID } from "crypto";
import { IIdGenerator } from "../../application/interfaces/IIdGenerator";

export class CryptoIdGenerator implements IIdGenerator {
  generate(): string {
    return randomUUID();
  }
}
