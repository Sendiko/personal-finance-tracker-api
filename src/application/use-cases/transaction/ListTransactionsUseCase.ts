import { ValidationError } from "../../../domain/errors/ValidationError";
import {
  assertTransactionType,
  TransactionType,
} from "../../../domain/value-objects/TransactionType";
import {
  ListTransactionsInputDTO,
  toTransactionOutputDTO,
  TransactionOutputDTO,
} from "../../dtos/TransactionDTO";
import { ITransactionRepository } from "../../interfaces/ITransactionRepository";

export class ListTransactionsUseCase {
  constructor(private readonly transactionRepository: ITransactionRepository) {}

  async execute(input: ListTransactionsInputDTO): Promise<TransactionOutputDTO[]> {
    let startDateObj: Date | undefined;
    let endDateObj: Date | undefined;

    if (input.startDate) {
      startDateObj = new Date(input.startDate);
      startDateObj.setHours(0, 0, 0, 0);
      if (Number.isNaN(startDateObj.getTime())) {
        throw new ValidationError("Invalid startDate. Use a valid date.");
      }
    }

    if (input.endDate) {
      endDateObj = new Date(input.endDate);
      endDateObj.setHours(23, 59, 59, 999);
      if (Number.isNaN(endDateObj.getTime())) {
        throw new ValidationError("Invalid endDate. Use a valid date.");
      }
    }

    if (startDateObj && endDateObj && startDateObj.getTime() > endDateObj.getTime()) {
      throw new ValidationError("startDate cannot be after endDate.");
    }

    const requestedTypes = input.type
      ? (Array.isArray(input.type) ? input.type : [input.type]).flatMap((value) =>
          String(value).split(",")
        )
      : [];

    const types: TransactionType[] = requestedTypes
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((t) => assertTransactionType(t));

    const results = await this.transactionRepository.findAllByFilter({
      userId: input.userId,
      startDate: startDateObj,
      endDate: endDateObj,
      types: types.length > 0 ? types : undefined,
    });

    return results.map((item) =>
      toTransactionOutputDTO(item.transaction, {
        wallet: item.wallet,
        category: item.category,
      })
    );
  }
}
