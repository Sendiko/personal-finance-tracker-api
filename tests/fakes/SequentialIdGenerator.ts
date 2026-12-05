import { IIdGenerator } from "../../src/application/interfaces/IIdGenerator";

export class SequentialIdGenerator implements IIdGenerator {
  private seq = 0;

  generate(): string {
    this.seq += 1;
    return `uuid-${this.seq}`;
  }
}
