import { IPasswordHasher } from "../../src/application/interfaces/IPasswordHasher";

export class FakePasswordHasher implements IPasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hashed:${plain}`;
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return `hashed:${plain}` === hashed;
  }
}
