import { BcryptPasswordHasher } from "../security/BcryptPasswordHasher";
import { CategoryModel, UserModel, WalletModel } from "./models";
import { sequelize } from "./sequelize";
import { syncDatabase } from "./sync";

async function seed(): Promise<void> {
  const email = process.env.SEED_EMAIL || "demo@example.com";
  const password = process.env.SEED_PASSWORD || "change-me";
  const passwordHasher = new BcryptPasswordHasher();

  const [user] = await UserModel.findOrCreate({
    where: { email },
    defaults: {
      name: process.env.SEED_NAME || "Demo User",
      email,
      password: await passwordHasher.hash(password),
    },
  });

  await Promise.all([
    CategoryModel.findOrCreate({
      where: { userId: user.id, name: "Food" },
      defaults: {
        name: "Food",
        userId: user.id,
        budget: 0,
        color: "#10B981",
        icon: "restaurant",
      },
    }),
    CategoryModel.findOrCreate({
      where: { userId: user.id, name: "Transport" },
      defaults: {
        name: "Transport",
        userId: user.id,
        budget: 0,
        color: "#3B82F6",
        icon: "directions_car",
      },
    }),
    WalletModel.findOrCreate({
      where: { userId: user.id, name: "Cash" },
      defaults: {
        name: "Cash",
        userId: user.id,
        purpose: "Daily spending",
        type: "cash",
        balance: 0,
      },
    }),
  ]);

  console.log(`Seeded demo data for ${email}.`);
}

async function main(): Promise<void> {
  const command = process.argv[2] || "migrate";

  if (command === "migrate") {
    await syncDatabase();
    console.log("Database migration completed.");
  } else if (command === "reset") {
    await sequelize.drop();
    await syncDatabase({ alter: false });
    console.log("Database reset completed.");
  } else if (command === "seed") {
    await syncDatabase();
    await seed();
  } else {
    throw new Error(`Unknown database command: ${command}`);
  }
}

main()
  .catch((error) => {
    console.error("Database command failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
