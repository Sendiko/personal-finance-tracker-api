import { Router } from "express";
import { IBudgetRepository } from "../application/interfaces/IBudgetRepository";
import { ICategoryRepository } from "../application/interfaces/ICategoryRepository";
import { IIdGenerator } from "../application/interfaces/IIdGenerator";
import { IPasswordHasher } from "../application/interfaces/IPasswordHasher";
import { ITokenService } from "../application/interfaces/ITokenService";
import { ITransactionRepository } from "../application/interfaces/ITransactionRepository";
import { IUnitOfWork } from "../application/interfaces/IUnitOfWork";
import { IUserRepository } from "../application/interfaces/IUserRepository";
import { IWalletRepository } from "../application/interfaces/IWalletRepository";
import { GetSpendingAnalysisUseCase } from "../application/use-cases/analysis/GetSpendingAnalysisUseCase";
import { CreateBudgetUseCase } from "../application/use-cases/budget/CreateBudgetUseCase";
import { DeleteBudgetUseCase } from "../application/use-cases/budget/DeleteBudgetUseCase";
import { GetBudgetUseCase } from "../application/use-cases/budget/GetBudgetUseCase";
import { GetTodayBudgetUseCase } from "../application/use-cases/budget/GetTodayBudgetUseCase";
import { ListBudgetsUseCase } from "../application/use-cases/budget/ListBudgetsUseCase";
import { UpdateBudgetUseCase } from "../application/use-cases/budget/UpdateBudgetUseCase";
import { CreateCategoryUseCase } from "../application/use-cases/category/CreateCategoryUseCase";
import { DeleteCategoryUseCase } from "../application/use-cases/category/DeleteCategoryUseCase";
import { GetCategoryUseCase } from "../application/use-cases/category/GetCategoryUseCase";
import { ListCategoriesUseCase } from "../application/use-cases/category/ListCategoriesUseCase";
import { UpdateCategoryUseCase } from "../application/use-cases/category/UpdateCategoryUseCase";
import { CreateTransactionUseCase } from "../application/use-cases/transaction/CreateTransactionUseCase";
import { DeleteTransactionUseCase } from "../application/use-cases/transaction/DeleteTransactionUseCase";
import { GetTransactionUseCase } from "../application/use-cases/transaction/GetTransactionUseCase";
import { ListTransactionsUseCase } from "../application/use-cases/transaction/ListTransactionsUseCase";
import { UpdateTransactionUseCase } from "../application/use-cases/transaction/UpdateTransactionUseCase";
import { CreateTransferUseCase } from "../application/use-cases/transfer/CreateTransferUseCase";
import { DeleteTransferUseCase } from "../application/use-cases/transfer/DeleteTransferUseCase";
import { GetTransferUseCase } from "../application/use-cases/transfer/GetTransferUseCase";
import { ListTransfersUseCase } from "../application/use-cases/transfer/ListTransfersUseCase";
import { UpdateTransferUseCase } from "../application/use-cases/transfer/UpdateTransferUseCase";
import { ChangePasswordUseCase } from "../application/use-cases/user/ChangePasswordUseCase";
import { DeleteUserUseCase } from "../application/use-cases/user/DeleteUserUseCase";
import { GetUserByEmailUseCase } from "../application/use-cases/user/GetUserByEmailUseCase";
import { GetUserByIdUseCase } from "../application/use-cases/user/GetUserByIdUseCase";
import { GetUserStatisticsUseCase } from "../application/use-cases/user/GetUserStatisticsUseCase";
import { LoginUserUseCase } from "../application/use-cases/user/LoginUserUseCase";
import { RegisterUserUseCase } from "../application/use-cases/user/RegisterUserUseCase";
import { UpdateUserUseCase } from "../application/use-cases/user/UpdateUserUseCase";
import { CreateWalletUseCase } from "../application/use-cases/wallet/CreateWalletUseCase";
import { DeleteWalletUseCase } from "../application/use-cases/wallet/DeleteWalletUseCase";
import { GetWalletUseCase } from "../application/use-cases/wallet/GetWalletUseCase";
import { ListWalletsUseCase } from "../application/use-cases/wallet/ListWalletsUseCase";
import { UpdateWalletUseCase } from "../application/use-cases/wallet/UpdateWalletUseCase";
import config from "./config/config";
import { SequelizeUnitOfWork } from "./database/SequelizeUnitOfWork";
import { SequelizeBudgetRepository } from "./database/repositories/SequelizeBudgetRepository";
import { SequelizeCategoryRepository } from "./database/repositories/SequelizeCategoryRepository";
import { SequelizeTransactionRepository } from "./database/repositories/SequelizeTransactionRepository";
import { SequelizeUserRepository } from "./database/repositories/SequelizeUserRepository";
import { SequelizeWalletRepository } from "./database/repositories/SequelizeWalletRepository";
import { AnalysisController } from "./http/controllers/AnalysisController";
import { BudgetController } from "./http/controllers/BudgetController";
import { CategoryController } from "./http/controllers/CategoryController";
import { TransactionController } from "./http/controllers/TransactionController";
import { TransferController } from "./http/controllers/TransferController";
import { UserController } from "./http/controllers/UserController";
import { WalletController } from "./http/controllers/WalletController";
import { createAuthMiddleware } from "./http/middlewares/authMiddleware";
import { createApiRouter } from "./http/routes";
import { BcryptPasswordHasher } from "./security/BcryptPasswordHasher";
import { CryptoIdGenerator } from "./security/CryptoIdGenerator";
import { JwtTokenService } from "./security/JwtTokenService";

export interface ContainerDependencies {
  userRepository?: IUserRepository;
  walletRepository?: IWalletRepository;
  categoryRepository?: ICategoryRepository;
  transactionRepository?: ITransactionRepository;
  budgetRepository?: IBudgetRepository;
  unitOfWork?: IUnitOfWork;
  passwordHasher?: IPasswordHasher;
  tokenService?: ITokenService;
  idGenerator?: IIdGenerator;
}

export interface AppContainer {
  apiRouter: Router;
  controllers: {
    userController: UserController;
    walletController: WalletController;
    categoryController: CategoryController;
    transactionController: TransactionController;
    transferController: TransferController;
    budgetController: BudgetController;
    analysisController: AnalysisController;
  };
}

export function createContainer(overrides: ContainerDependencies = {}): AppContainer {
  const userRepository = overrides.userRepository ?? new SequelizeUserRepository();
  const walletRepository = overrides.walletRepository ?? new SequelizeWalletRepository();
  const categoryRepository = overrides.categoryRepository ?? new SequelizeCategoryRepository();
  const transactionRepository =
    overrides.transactionRepository ?? new SequelizeTransactionRepository();
  const budgetRepository = overrides.budgetRepository ?? new SequelizeBudgetRepository();
  const unitOfWork = overrides.unitOfWork ?? new SequelizeUnitOfWork();
  const passwordHasher = overrides.passwordHasher ?? new BcryptPasswordHasher();
  const tokenService = overrides.tokenService ?? new JwtTokenService(config.jwtSecret);
  const idGenerator = overrides.idGenerator ?? new CryptoIdGenerator();

  const authMiddleware = createAuthMiddleware(userRepository, tokenService);

  const userController = new UserController(
    new RegisterUserUseCase(userRepository, passwordHasher),
    new LoginUserUseCase(userRepository, passwordHasher, tokenService),
    new GetUserByEmailUseCase(userRepository),
    new GetUserByIdUseCase(userRepository),
    new UpdateUserUseCase(userRepository, passwordHasher),
    new DeleteUserUseCase(userRepository),
    new ChangePasswordUseCase(userRepository, passwordHasher),
    new GetUserStatisticsUseCase(userRepository, walletRepository, transactionRepository)
  );

  const walletController = new WalletController(
    new ListWalletsUseCase(walletRepository),
    new GetWalletUseCase(walletRepository),
    new CreateWalletUseCase(walletRepository),
    new UpdateWalletUseCase(walletRepository),
    new DeleteWalletUseCase(walletRepository, transactionRepository, unitOfWork)
  );

  const categoryController = new CategoryController(
    new ListCategoriesUseCase(categoryRepository),
    new GetCategoryUseCase(categoryRepository),
    new CreateCategoryUseCase(categoryRepository),
    new UpdateCategoryUseCase(categoryRepository),
    new DeleteCategoryUseCase(categoryRepository)
  );

  const transactionController = new TransactionController(
    new ListTransactionsUseCase(transactionRepository),
    new GetTransactionUseCase(transactionRepository),
    new CreateTransactionUseCase(transactionRepository, walletRepository, unitOfWork),
    new UpdateTransactionUseCase(transactionRepository, walletRepository, unitOfWork),
    new DeleteTransactionUseCase(transactionRepository, walletRepository, unitOfWork)
  );

  const transferController = new TransferController(
    new ListTransfersUseCase(transactionRepository),
    new GetTransferUseCase(transactionRepository),
    new CreateTransferUseCase(
      transactionRepository,
      walletRepository,
      unitOfWork,
      idGenerator
    ),
    new UpdateTransferUseCase(transactionRepository, walletRepository, unitOfWork),
    new DeleteTransferUseCase(transactionRepository, walletRepository, unitOfWork)
  );

  const budgetController = new BudgetController(
    new ListBudgetsUseCase(budgetRepository, transactionRepository),
    new GetBudgetUseCase(budgetRepository, transactionRepository),
    new GetTodayBudgetUseCase(budgetRepository, transactionRepository),
    new CreateBudgetUseCase(budgetRepository, walletRepository, transactionRepository),
    new UpdateBudgetUseCase(budgetRepository, walletRepository, transactionRepository),
    new DeleteBudgetUseCase(budgetRepository)
  );

  const analysisController = new AnalysisController(
    new GetSpendingAnalysisUseCase(transactionRepository, categoryRepository)
  );

  const apiRouter = createApiRouter({
    userController,
    walletController,
    categoryController,
    transactionController,
    transferController,
    budgetController,
    analysisController,
    authMiddleware,
  });

  return {
    apiRouter,
    controllers: {
      userController,
      walletController,
      categoryController,
      transactionController,
      transferController,
      budgetController,
      analysisController,
    },
  };
}
