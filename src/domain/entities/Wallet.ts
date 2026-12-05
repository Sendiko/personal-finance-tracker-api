import { ValidationError } from "../errors/ValidationError";
import { TransactionType } from "../value-objects/TransactionType";
import { assertWalletType, WalletType } from "../value-objects/WalletType";

export interface WalletProps {
  id?: string;
  name: string;
  purpose: string;
  type: WalletType;
  balance: number;
  walletNumber?: string | null;
  userId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export class Wallet {
  public readonly id?: string;
  public readonly name: string;
  public readonly purpose: string;
  public readonly type: WalletType;
  public readonly balance: number;
  public readonly walletNumber: string | null;
  public readonly userId: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: WalletProps) {
    this.id = props.id;
    this.name = props.name;
    this.purpose = props.purpose;
    this.type = props.type;
    this.balance = props.balance;
    this.walletNumber = props.walletNumber ?? null;
    this.userId = props.userId;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }

  static create(props: {
    id?: string;
    name: string;
    purpose: string;
    type: unknown;
    balance: number;
    walletNumber?: string | null;
    userId: string;
  }): Wallet {
    if (typeof props.name !== "string" || props.name.trim().length === 0) {
      throw new ValidationError("Wallet name is required.");
    }
    if (typeof props.purpose !== "string" || props.purpose.trim().length === 0) {
      throw new ValidationError("Wallet purpose is required.");
    }
    if (!Number.isFinite(props.balance)) {
      throw new ValidationError("Wallet balance must be a valid number.");
    }
    if (typeof props.userId !== "string" || props.userId.trim().length === 0) {
      throw new ValidationError("userId is required.");
    }

    const type = assertWalletType(props.type);
    return new Wallet({
      id: props.id,
      name: props.name.trim(),
      purpose: props.purpose.trim(),
      type,
      balance: roundMoney(props.balance),
      walletNumber: props.walletNumber ?? null,
      userId: props.userId,
    });
  }

  static reconstitute(props: WalletProps): Wallet {
    return new Wallet(props);
  }

  withUpdates(updates: {
    name?: string;
    purpose?: string;
    type?: unknown;
    balance?: number;
    walletNumber?: string | null;
  }): Wallet {
    const name = updates.name !== undefined ? updates.name : this.name;
    const purpose = updates.purpose !== undefined ? updates.purpose : this.purpose;
    const type = updates.type !== undefined ? assertWalletType(updates.type) : this.type;
    const balance = updates.balance !== undefined ? updates.balance : this.balance;
    const walletNumber =
      updates.walletNumber !== undefined ? updates.walletNumber : this.walletNumber;

    if (typeof name !== "string" || name.trim().length === 0) {
      throw new ValidationError("Wallet name is required.");
    }
    if (typeof purpose !== "string" || purpose.trim().length === 0) {
      throw new ValidationError("Wallet purpose is required.");
    }
    if (!Number.isFinite(balance)) {
      throw new ValidationError("Wallet balance must be a valid number.");
    }

    return new Wallet({
      id: this.id,
      name: name.trim(),
      purpose: purpose.trim(),
      type,
      balance: roundMoney(balance),
      walletNumber,
      userId: this.userId,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  debit(amount: number): Wallet {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError("Amount must be a positive number.");
    }
    return this.withBalance(roundMoney(this.balance - amount));
  }

  credit(amount: number): Wallet {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError("Amount must be a positive number.");
    }
    return this.withBalance(roundMoney(this.balance + amount));
  }

  applyTransaction(type: TransactionType, amount: number): Wallet {
    return type === "expense" ? this.debit(amount) : this.credit(amount);
  }

  revertTransaction(type: TransactionType, amount: number): Wallet {
    return type === "expense" ? this.credit(amount) : this.debit(amount);
  }

  private withBalance(balance: number): Wallet {
    return new Wallet({
      id: this.id,
      name: this.name,
      purpose: this.purpose,
      type: this.type,
      balance,
      walletNumber: this.walletNumber,
      userId: this.userId,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }
}
