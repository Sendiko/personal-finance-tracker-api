import { Budget } from "../../src/domain/entities/Budget";
import { Category } from "../../src/domain/entities/Category";
import { Transaction } from "../../src/domain/entities/Transaction";
import { User } from "../../src/domain/entities/User";
import { Wallet } from "../../src/domain/entities/Wallet";

export class InMemoryStore {
  public users = new Map<string, User>();
  public wallets = new Map<string, Wallet>();
  public categories = new Map<string, Category>();
  public transactions = new Map<string, Transaction>();
  public budgets = new Map<string, Budget>();
  private seq = 0;

  nextId(prefix = "id"): string {
    this.seq += 1;
    return `${prefix}-${this.seq}`;
  }
}
