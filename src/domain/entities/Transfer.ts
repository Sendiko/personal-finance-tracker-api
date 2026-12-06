import { ValidationError } from "../errors/ValidationError";
import { Transaction } from "./Transaction";

export class Transfer {
  public readonly transferId: string;
  public readonly source: Transaction;
  public readonly destination: Transaction;

  private constructor(transferId: string, source: Transaction, destination: Transaction) {
    this.transferId = transferId;
    this.source = source;
    this.destination = destination;
  }

  static createPair(params: {
    transferId: string;
    userId: string;
    name?: string;
    amount: number;
    sourceWalletId: string;
    destinationWalletId: string;
    categoryId: string;
    date?: Date;
  }): Transfer {
    if (!Number.isFinite(params.amount) || params.amount <= 0) {
      throw new ValidationError("amount must be a positive number.");
    }
    if (!params.sourceWalletId || !params.destinationWalletId) {
      throw new ValidationError("sourceWalletId and destinationWalletId are required.");
    }
    if (params.sourceWalletId === params.destinationWalletId) {
      throw new ValidationError("Source and destination wallets must be different.");
    }
    if (!params.categoryId) {
      throw new ValidationError("categoryId is required.");
    }

    const transferName =
      params.name && params.name.trim().length > 0 ? params.name.trim() : "Wallet transfer";

    const source = Transaction.create({
      merchant: transferName,
      amount: params.amount,
      type: "expense",
      isTransfer: true,
      transferId: params.transferId,
      categoryId: params.categoryId,
      userId: params.userId,
      walletId: params.sourceWalletId,
      createdAt: params.date,
    });

    const destination = Transaction.create({
      merchant: transferName,
      amount: params.amount,
      type: "income",
      isTransfer: true,
      transferId: params.transferId,
      categoryId: params.categoryId,
      userId: params.userId,
      walletId: params.destinationWalletId,
      createdAt: params.date,
    });

    return new Transfer(params.transferId, source, destination);
  }

  static reconstitute(source: Transaction, destination: Transaction): Transfer {
    const transferId = source.transferId ?? destination.transferId ?? "";
    return new Transfer(transferId, source, destination);
  }

  get name(): string {
    return this.source.merchant;
  }

  get amount(): number {
    return this.source.amount;
  }

  get categoryId(): string {
    return this.source.categoryId;
  }

  get sourceWalletId(): string {
    return this.source.walletId;
  }

  get destinationWalletId(): string {
    return this.destination.walletId;
  }

  get date(): Date {
    return this.source.createdAt;
  }
}
