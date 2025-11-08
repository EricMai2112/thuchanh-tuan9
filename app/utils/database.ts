import { openDatabaseAsync, SQLiteDatabase } from "expo-sqlite";
import { Expense } from "./types";

export interface MonthlyStats {
  monthYear: string;
  totalIncome: number;
  totalExpense: number;
}

let db: SQLiteDatabase | null = null;

export const initDB = async () => {
  try {
    const openedDb = await openDatabaseAsync("expense_tracker.db");
    db = openedDb;

    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('Thu', 'Chi')),
        createdAt TEXT NOT NULL,
        isDeleted INTEGER DEFAULT 0
      );
    `);

    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Database initialization error:", error);
    throw error;
  }
};

const ensureDbInitialized = (): SQLiteDatabase => {
  if (!db) {
    throw new Error("Database not initialized. Call initDB() first.");
  }
  return db;
};

export const getExpenses = async (isDeleted: 0 | 1 = 0): Promise<Expense[]> => {
  const dbInstance = ensureDbInitialized();
  try {
    const expenses = await dbInstance.getAllAsync<Expense>(
      `SELECT * FROM expenses WHERE isDeleted = ? ORDER BY createdAt DESC;`,
      [isDeleted]
    );
    return expenses;
  } catch (error) {
    console.error("Error fetching expenses:", error);
    throw error;
  }
};

export const addExpense = async (
  expense: Omit<Expense, "id" | "isDeleted">
): Promise<void> => {
  const dbInstance = ensureDbInitialized();
  const { title, amount, type, createdAt } = expense;

  try {
    await dbInstance.runAsync(
      `INSERT INTO expenses (title, amount, type, createdAt, isDeleted) VALUES (?, ?, ?, ?, 0);`,
      [title, amount, type, createdAt]
    );
  } catch (error) {
    console.error("Error adding expense:", error);
    throw error;
  }
};
export const getExpenseById = async (id: number): Promise<Expense | null> => {
  const dbInstance = ensureDbInitialized();
  try {
    const expense = await dbInstance.getFirstAsync<Expense>(
      `SELECT * FROM expenses WHERE id = ?;`,
      [id]
    );
    return expense || null;
  } catch (error) {
    console.error("Error fetching single expense:", error);
    throw error;
  }
};
export const updateExpense = async (
  expense: Omit<Expense, "isDeleted">
): Promise<void> => {
  const dbInstance = ensureDbInitialized();
  const { id, title, amount, type, createdAt } = expense;

  try {
    await dbInstance.runAsync(
      `UPDATE expenses SET title = ?, amount = ?, type = ?, createdAt = ? WHERE id = ?;`,
      [title, amount, type, createdAt, id]
    );
  } catch (error) {
    console.error("Error updating expense:", error);
    throw error;
  }
};

export const deleteExpenseById = async (id: number): Promise<void> => {
  const dbInstance = ensureDbInitialized();
  try {
    await dbInstance.runAsync(
      `UPDATE expenses SET isDeleted = 1 WHERE id = ?;`,
      [id]
    );
  } catch (error) {
    console.error("Error soft deleting expense:", error);
    throw error;
  }
};
export const restoreExpenseById = async (id: number): Promise<void> => {
  const dbInstance = ensureDbInitialized();
  try {
    await dbInstance.runAsync(
      `UPDATE expenses SET isDeleted = 0 WHERE id = ?;`,
      [id]
    );
  } catch (error) {
    console.error("Error restoring expense:", error);
    throw error;
  }
};

export const searchExpenses = async (
  keyword: string,
  isDeleted: 0 | 1 = 0
): Promise<Expense[]> => {
  const dbInstance = ensureDbInitialized();
  try {
    const expenses = await dbInstance.getAllAsync<Expense>(
      `SELECT * FROM expenses WHERE isDeleted = ? AND title LIKE ? ORDER BY createdAt DESC;`,
      [isDeleted, `%${keyword}%`]
    );
    return expenses;
  } catch (error) {
    console.error("Error searching expenses:", error);
    throw error;
  }
};

export const getMonthlyStatistics = async (): Promise<MonthlyStats[]> => {
  const dbInstance = ensureDbInitialized();
  try {
    const stats = await dbInstance.getAllAsync<MonthlyStats>(
      `
            SELECT 
                strftime('%Y-%m', createdAt) as monthYear,
                SUM(CASE WHEN type = 'Thu' THEN amount ELSE 0 END) as totalIncome,
                SUM(CASE WHEN type = 'Chi' THEN amount ELSE 0 END) as totalExpense
            FROM expenses
            WHERE isDeleted = 0
            GROUP BY monthYear
            ORDER BY monthYear DESC;
            `,
      []
    );
    return stats;
  } catch (error) {
    console.error("Error fetching monthly statistics:", error);
    throw error;
  }
};
