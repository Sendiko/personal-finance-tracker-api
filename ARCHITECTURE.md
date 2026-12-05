# Clean Architecture Guide for Express API with TypeScript

Clean Architecture, introduced by Robert C. Martin (Uncle Bob), is a software design philosophy that separates the elements of a design into ring levels. The main rule of Clean Architecture is the **Dependency Rule**: *source code dependencies can only point inwards*. Nothing in an inner circle can know anything at all about something in an outer circle.

When applied to a Node.js/Express API with TypeScript, this architecture decouples your core business logic from external frameworks (Express), databases (PostgreSQL, MongoDB), and third-party services.

---

## 1. The Four Concentric Layers

1. **Domain Layer (Entities):** The innermost layer. Contains enterprise-wide business rules, core entities, value objects, and domain-specific errors. Zero external dependencies.
2. **Application Layer (Use Cases):** Contains application-specific business rules. It orchestrates the flow of data to and from the entities and defines **Interfaces (Ports)** for external dependencies (e.g., `IUserRepository`).
3. **Interface Adapters Layer:** Converts data from the format most convenient for the use cases and entities, to the format most convenient for some external agency such as the Database or the Web. Includes **Controllers**, **Presenters/DTOs**, and **Repository Implementations**.
4. **Frameworks & Drivers Layer (Infrastructure):** The outermost layer. Contains frameworks, tools, database drivers, Express server setup, routing, and dependency injection wiring.

---

## 2. Recommended Folder Structure

```text
src/
├── domain/                     # 1. Domain Layer (Innermost)
│   ├── entities/               # Core business objects (e.g., User.ts)
│   ├── value-objects/          # Immutable domain types (e.g., Email.ts)
│   └── errors/                 # Domain-specific exceptions
│
├── application/                # 2. Application Layer
│   ├── interfaces/             # Ports (e.g., repositories, external services)
│   │   └── IUserRepository.ts
│   ├── use-cases/              # Business actions (e.g., CreateUserUseCase.ts)
│   └── dtos/                   # Data Transfer Objects for input/output
│
├── infrastructure/             # 3. & 4. Adapters & Frameworks
│   ├── database/               # ORM setup (Prisma/TypeORM) & Repo implementations
│   │   └── PrismaUserRepository.ts
│   ├── http/                   # Express-specific code
│   │   ├── controllers/        # Request/Response handling
│   │   ├── middlewares/        # Auth, validation, error handling
│   │   └── routes/             # Express routers
│   └── container.ts            # Dependency Injection composition root
│
└── main.ts                     # Application entry point
```

---

## 3. Step-by-Step Implementation

### Step 1: Domain Layer (Entities)
Entities encapsulate core business state and validation rules. They should be pure TypeScript classes or types with no knowledge of databases or HTTP.

```typescript
// src/domain/entities/User.ts
export interface UserProps {
  id?: string;
  name: string;
  email: string;
  createdAt?: Date;
}

export class User {
  public readonly id?: string;
  public readonly name: string;
  public readonly email: string;
  public readonly createdAt: Date;

  constructor(props: UserProps) {
    if (!props.email.includes('@')) {
      throw new Error('Invalid email format'); // Preferably a custom DomainError
    }
    if (props.name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters long');
    }

    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.createdAt = props.createdAt ?? new Date();
  }
}
```

### Step 2: Application Layer (Ports & Use Cases)
Define interfaces (Ports) for what the application needs, and write Use Cases that depend *only* on those interfaces and Domain entities.

```typescript
// src/application/interfaces/IUserRepository.ts
import { User } from '../../domain/entities/User';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<User>;
}
```

```typescript
// src/application/dtos/CreateUserDTO.ts
export interface CreateUserInputDTO {
  name: string;
  email: string;
}

export interface CreateUserOutputDTO {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}
```

```typescript
// src/application/use-cases/CreateUserUseCase.ts
import { User } from '../../domain/entities/User';
import { IUserRepository } from '../interfaces/IUserRepository';
import { CreateUserInputDTO, CreateUserOutputDTO } from '../dtos/CreateUserDTO';

export class CreateUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: CreateUserInputDTO): Promise<CreateUserOutputDTO> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const user = new User({
      name: input.name,
      email: input.email,
    });

    const savedUser = await this.userRepository.save(user);

    return {
      id: savedUser.id!,
      name: savedUser.name,
      email: savedUser.email,
      createdAt: savedUser.createdAt,
    };
  }
}
```

### Step 3: Interface Adapters (Repository & Controller)
Now we implement the outer layers that connect our Application layer to PostgreSQL/MongoDB and Express.

#### Repository Implementation (Database Adapter)
```typescript
// src/infrastructure/database/InMemoryUserRepository.ts
import { IUserRepository } from '../../application/interfaces/IUserRepository';
import { User } from '../../domain/entities/User';
import { randomUUID } from 'crypto';

export class InMemoryUserRepository implements IUserRepository {
  private users: User[] = [];

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((u) => u.email === email) || null;
  }

  async save(user: User): Promise<User> {
    const persistedUser = new User({
      id: randomUUID(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
    this.users.push(persistedUser);
    return persistedUser;
  }
}
```

#### Express Controller (HTTP Adapter)
Controllers translate HTTP requests into Use Case inputs, execute the Use Case, and format the HTTP response.

```typescript
// src/infrastructure/http/controllers/UserController.ts
import { Request, Response, NextFunction } from 'express';
import { CreateUserUseCase } from '../../../application/use-cases/CreateUserUseCase';

export class UserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email } = req.body;
      const result = await this.createUserUseCase.execute({ name, email });
      
      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error); // Pass errors to global Express error middleware
    }
  }
}
```

### Step 4: Frameworks & Drivers (Routes & Composition Root)
Wire all dependencies together in a single place (Dependency Injection) and mount the Express routes.

```typescript
// src/infrastructure/http/routes/userRoutes.ts
import { Router } from 'express';
import { UserController } from '../controllers/UserController';

export function createUserRouter(userController: UserController): Router {
  const router = Router();

  router.post('/', (req, res, next) => userController.create(req, res, next));

  return router;
}
```

```typescript
// src/main.ts
import express, { Request, Response, NextFunction } from 'express';
import { InMemoryUserRepository } from './infrastructure/database/InMemoryUserRepository';
import { CreateUserUseCase } from './application/use-cases/CreateUserUseCase';
import { UserController } from './infrastructure/http/controllers/UserController';
import { createUserRouter } from './infrastructure/http/routes/userRoutes';

const app = express();
app.use(express.json());

// 1. Composition Root (Manual Dependency Injection)
const userRepository = new InMemoryUserRepository();
const createUserUseCase = new CreateUserUseCase(userRepository);
const userController = new UserController(createUserUseCase);

// 2. Routes
app.use('/api/users', createUserRouter(userController));

// 3. Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(400).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

---

## 4. Key Best Practices

* **Never leak ORM models into the Domain:** If you use Prisma or TypeORM, map database records to Domain Entities inside your Repository implementation. Your Use Cases should never receive a Prisma-generated type.
* **Use Custom Error Classes:** Create base error classes in your Domain/Application layers (e.g., `NotFoundError`, `ValidationError`, `ConflictError`) so your Express global error middleware can map them to accurate HTTP status codes (`404`, `400`, `409`) without coupling Use Cases to HTTP concepts.
* **Keep Controllers Thin:** Controllers should contain zero business logic. Their only job is extracting `req.body`/`req.params`, calling a single Use Case, and returning `res.status().json()`.
* **Unit Test Use Cases in Isolation:** Because Use Cases depend on interfaces (`IUserRepository`), you can easily pass mock repositories in Jest or Vitest to test business logic in milliseconds without spinning up Express or a database.