import { Transfer } from "../../../domain/entities/Transfer";
import { Wallet } from "../../../domain/entities/Wallet";
import { NotFoundError } from "../../../domain/errors/NotFoundError";
import { parseOptionalDate } from "../../../domain/value-objects/DateRange";
import {
  CreateTransferInputDTO,
  toTransferOutputDTO,
  TransferOutputDTO,
} from "../../dtos/TransferDTO";
import { IIdGenerator } from "../../interfaces/IIdGenerator";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";
import { IUnitOfWork } from "../../interfaces/IUnitOfWork";
import { IWalletRepository } from "../../interfaces/IWalletRepository";

export class CreateTransferUseCase {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly walletRepository: IWalletRepository,
    private readonly unitOfWork: IUnitOfWork,
    private readonly idGenerator: IIdGenerator
  ) {}

  async execute(input: CreateTransferInputDTO): Promise<TransferOutputDTO> {
    const parsedDate = parseOptionalDate(input.date);
    const transferId = this.idGenerator.generate();
    const transfer = Transfer.createPair({
      transferId,
      userId: input.userId,
      name: input.name,
      amount: Number(input.amount),
      sourceWalletId: input.sourceWalletId,
      destinationWalletId: input.destinationWalletId,
      categoryId: input.categoryId,
      date: parsedDate,
    });

    return this.unitOfWork.execute(async (tx) => {
      const walletIds = [transfer.sourceWalletId, transfer.destinationWalletId].sort();
      const lockedWallets = await this.walletRepository.findByIdsForUpdate(
        input.userId,
        walletIds,
        tx
      );
      const walletMap = new Map<string, Wallet>(lockedWallets.map((w) => [w.id!, w]));

      const sourceWallet = walletMap.get(transfer.sourceWalletId);
      const destinationWallet = walletMap.get(transfer.destinationWalletId);
      if (!sourceWallet || !destinationWallet) {
        throw new NotFoundError("Wallet not found.");
      }

      const updatedSourceWallet = await this.walletRepository.update(
        sourceWallet.debit(transfer.amount),
        tx
      );
      const updatedDestinationWallet = await this.walletRepository.update(
        destinationWallet.credit(transfer.amount),
        tx
      );

      const [savedSourceTx, savedDestTx] = await Promise.all([
        this.transactionRepository.create(transfer.source, tx),
        this.transactionRepository.create(transfer.destination, tx),
      ]);

      return toTransferOutputDTO({
        source: { transaction: savedSourceTx, wallet: updatedSourceWallet, category: null },
        destination: {
          transaction: savedDestTx,
          wallet: updatedDestinationWallet,
          category: null,
        },
      });
    });
  }
}
