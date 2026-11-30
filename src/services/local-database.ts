import type * as SQLite from "expo-sqlite";

let database: SQLite.SQLiteDatabase | null = null;

/** Permite injetar um banco controlado nos testes unitários. */
export function setLocalDatabaseForTests(
  testDatabase: SQLite.SQLiteDatabase | null,
): void {
  database = testDatabase;
}

export async function getLocalDatabase() {
  if (!database) {
    // Carregado sob demanda para que os testes Node possam injetar um banco
    // falso sem tentar inicializar o módulo nativo do Expo.
    const SQLiteModule = await import("expo-sqlite");
    database = await SQLiteModule.openDatabaseAsync("rotina.db");

    await database.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS routine_items (
        user_id TEXT NOT NULL,
        id TEXT NOT NULL,
        data TEXT NOT NULL,
        PRIMARY KEY (user_id, id)
      );

      CREATE TABLE IF NOT EXISTS completions (
        user_id TEXT NOT NULL,
        id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        date TEXT NOT NULL,
        data TEXT NOT NULL,
        PRIMARY KEY (user_id, id)
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        document_path TEXT NOT NULL,
        data TEXT,
        created_at TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0
      );
    `);
  }

  return database;
}
