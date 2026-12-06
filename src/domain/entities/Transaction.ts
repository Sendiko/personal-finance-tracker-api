import { ValidationError } from "../errors/ValidationError";
import { assertTransactionType, TransactionType } from "../value-objects/TransactionType";

export interface TransactionProps {
  id?: string;
  merchant: string;
  description?: string | null;
  amount: number;
  type: TransactionType;
  isTransfer: boolean;
  transferId?: string | null;
  categoryId: string;
  userId: string;
  walletId: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class Transaction {
  public readonly id?: string;
  public readonly merchant: string;
  public readonly description: string | null;
  public readonly amount: number;
  public readonly type: TransactionType;
  public readonly isTransfer: boolean;
  public readonly transferId: string | null;
  public readonly categoryId: string;
  public readonly userId: string;
  public readonly walletId: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;
  public readonly deletedAt: Date | null;

  private constructor(props: TransactionProps) {
    this.id = props.id;
    this.merchant = props.merchant;
    this.description = props.description ?? null;
    this.amount = props.amount;
    this.type = props.type;
    this.isTransfer = props.isTransfer;
    this.transferId = props.transferId ?? null;
    this.categoryId = props.categoryId;
    this.userId = props.userId;
    this.walletId = props.walletId;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
    this.deletedAt = props.deletedAt ?? null;
  }

  static create(props: {
    id?: string;
    merchant: string;
    description?: string | null;
    amount: number;
    type: unknown;
    isTransfer?: boolean;
    transferId?: string | null;
    categoryId: string;
    userId: string;
    walletId: string;
    createdAt?: Date;
  }): Transaction {
    if (typeof props.merchant !== "string" || props.merchant.trim().length === 0) {
      throw new ValidationError("Transaction merchant is required.");
    }
    const amount = Number(props.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError("Transaction amount must be a positive number.");
    }
    if (!props.categoryId || !props.userId || !props.walletId) {
      throw new ValidationError("categoryId, userId, and walletId are required.");
    }

    const type = assertTransactionType(props.type);
    return new Transaction({
      id: props.id,
      merchant: props.merchant.trim(),
      description: props.description ?? null,
      amount,
      type,
      isTransfer: props.isTransfer ?? false,
      transferId: props.transferId ?? null,
      categoryId: props.categoryId,
      userId: props.userId,
      walletId: props.walletId,
      createdAt: props.createdAt ?? new Date(),
    });
  }

  static reconstitute(props: TransactionProps): Transaction {
    return new Transaction(props);
  }

  withUpdates(updates: {
    merchant?: string;
    description?: string | null;
    amount?: number;
    type?: unknown;
    categoryId?: string;
    walletId?: string;
    createdAt?: Date;
  }): Transaction {
    const merchant = updates.merchant !== undefined ? updates.merchant : this.merchant;
    if (typeof merchant !== "string" || merchant.trim().length === 0) {
      throw new ValidationError("Transaction merchant is required.");
    }

    const description =
      updates.description !== undefined ? updates.description : this.description;

    const amount = updates.amount !== undefined ? Number(updates.amount) : this.amount;
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new ValidationError("Transaction amount must be a positive number.");
    }

    const type = updates.type !== undefined ? assertTransactionType(updates.type) : this.type;
    const categoryId = updates.categoryId !== undefined ? updates.categoryId : this.categoryId;
    const walletId = updates.walletId !== undefined ? updates.walletId : this.walletId;
    if (!categoryId || !walletId) {
      throw new ValidationError("categoryId and walletId are required.");
    }

    return new Transaction({
      id: this.id,
      merchant: merchant.trim(),
      description,
      amount,
      type,
      isTransfer: this.isTransfer,
      transferId: this.transferId,
      categoryId,
      userId: this.userId,
      walletId,
      createdAt: updates.createdAt ?? this.createdAt,
      updatedAt: new Date(),
      deletedAt: this.deletedAt,
    });
  }
}
