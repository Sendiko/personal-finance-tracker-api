import { afterEach, describe, expect, it } from "bun:test";
import { DataTypes, Sequelize } from "sequelize";
import { migrateTransactionsTable } from "../../src/infrastructure/database/sync";

describe("migrateTransactionsTable", () => {
  const instances: Sequelize[] = [];

  afterEach(async () => {
    while (instances.length > 0) {
      const db = instances.pop()!;
      await db.close();
    }
  });

  it("renames legacy name column to merchant while preserving existing rows and is idempotent", async () => {
    const db = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
    });
    instances.push(db);

    const qi = db.getQueryInterface();
    await qi.createTable("transactions", {
      id: { type: DataTypes.STRING, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    });

    await db.query(
      `INSERT INTO transactions (id, name, amount) VALUES ('tx-1', 'Coffee Shop', 12.5)`
    );

    await migrateTransactionsTable(db);
    // Running a second time should be a safe no-op
    await migrateTransactionsTable(db);

    const columns = await qi.describeTable("transactions");
    expect(columns.name).toBeUndefined();
    expect(columns.merchant).toBeDefined();

    const [rows] = await db.query(`SELECT id, merchant, amount FROM transactions`);
    expect(rows).toEqual([{ id: "tx-1", merchant: "Coffee Shop", amount: 12.5 }]);
  });

  it("merges name into merchant and drops name when both columns exist", async () => {
    const db = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
    });
    instances.push(db);

    const qi = db.getQueryInterface();
    await qi.createTable("transactions", {
      id: { type: DataTypes.STRING, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      merchant: { type: DataTypes.STRING, allowNull: true },
      amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    });

    await db.query(
      `INSERT INTO transactions (id, name, merchant, amount) VALUES ('tx-1', 'Bakery', NULL, 8.0)`
    );

    await migrateTransactionsTable(db);

    const columns = await qi.describeTable("transactions");
    expect(columns.name).toBeUndefined();
    expect(columns.merchant).toBeDefined();

    const [rows] = await db.query(`SELECT id, merchant FROM transactions`);
    expect(rows).toEqual([{ id: "tx-1", merchant: "Bakery" }]);
  });

  it("no-ops safely when transactions table does not exist yet", async () => {
    const db = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
    });
    instances.push(db);

    await expect(migrateTransactionsTable(db)).resolves.toBeUndefined();
  });
});
