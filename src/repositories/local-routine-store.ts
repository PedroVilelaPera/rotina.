import { getLocalDatabase } from "../services/local-database";
import type {
  CompletionRecord,
  ListRoutineItemsOptions,
  RoutineItem,
} from "../types/routine";

export type SyncOperation = "set" | "update" | "delete";

export interface PendingSyncOperation {
  id: number;
  userId: string;
  operation: SyncOperation;
  documentPath: string;
  data: Record<string, unknown> | null;
  createdAt: string;
  attempts: number;
}

/**
 * Converte o JSON guardado no SQLite de volta para um objeto.
 * O try/catch transforma dados corrompidos em um erro mais fácil de identificar.
 */
function parseJson<T>(json: string): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    throw new Error("Não foi possível ler um registro local salvo no SQLite.");
  }
}

/**
 * 1. Salva um item novo ou substitui a versão local existente.
 */
export async function saveLocalItem(
  userId: string,
  item: RoutineItem,
): Promise<void> {
  const db = await getLocalDatabase();

  await db.runAsync(
    `INSERT OR REPLACE INTO routine_items (user_id, id, data)
     VALUES (?, ?, ?)`,
    userId,
    item.id,
    JSON.stringify(item),
  );
}

/**
 * 2. Busca um item pelo usuário e pelo ID.
 */
export async function getLocalItem(
  userId: string,
  itemId: string,
): Promise<RoutineItem | null> {
  const db = await getLocalDatabase();

  const row = await db.getFirstAsync<{ data: string }>(
    `SELECT data
     FROM routine_items
     WHERE user_id = ? AND id = ?`,
    userId,
    itemId,
  );

  return row ? parseJson<RoutineItem>(row.data) : null;
}

/**
 * 3. Lista os itens locais de um usuário.
 * Se onlyActive=true, exclui itens arquivados.
 */
export async function listLocalItems(
  userId: string,
  options?: ListRoutineItemsOptions,
): Promise<RoutineItem[]> {
  const db = await getLocalDatabase();

  const rows = await db.getAllAsync<{ data: string }>(
    `SELECT data
     FROM routine_items
     WHERE user_id = ?`,
    userId,
  );

  const items = rows.map((row) => parseJson<RoutineItem>(row.data));

  return options?.onlyActive === false
    ? items
    : items.filter((item) => item.isActive);
}

/**
 * 4a. Salva ou substitui uma conclusão local.
 */
export async function saveLocalCompletion(
  userId: string,
  completion: CompletionRecord,
): Promise<void> {
  const db = await getLocalDatabase();

  await db.runAsync(
    `INSERT OR REPLACE INTO completions
       (user_id, id, item_id, date, data)
     VALUES (?, ?, ?, ?, ?)`,
    userId,
    completion.id,
    completion.itemId,
    completion.date,
    JSON.stringify(completion),
  );
}

/**
 * 4b. Busca a conclusão de um item em uma data.
 */
export async function getLocalCompletion(
  userId: string,
  itemId: string,
  date: string,
): Promise<CompletionRecord | null> {
  const db = await getLocalDatabase();

  const row = await db.getFirstAsync<{ data: string }>(
    `SELECT data
     FROM completions
     WHERE user_id = ? AND item_id = ? AND date = ?`,
    userId,
    itemId,
    date,
  );

  return row ? parseJson<CompletionRecord>(row.data) : null;
}

/**
 * 4c. Lista conclusões locais.
 * Use date para a rotina de um dia ou itemId para o histórico de um hábito.
 */
export async function listLocalCompletions(
  userId: string,
  filter: { date?: string; itemId?: string } = {},
): Promise<CompletionRecord[]> {
  const db = await getLocalDatabase();

  let rows: { data: string }[];

  if (filter.date) {
    rows = await db.getAllAsync<{ data: string }>(
      `SELECT data
       FROM completions
       WHERE user_id = ? AND date = ?`,
      userId,
      filter.date,
    );
  } else if (filter.itemId) {
    rows = await db.getAllAsync<{ data: string }>(
      `SELECT data
       FROM completions
       WHERE user_id = ? AND item_id = ?`,
      userId,
      filter.itemId,
    );
  } else {
    rows = await db.getAllAsync<{ data: string }>(
      `SELECT data
       FROM completions
       WHERE user_id = ?`,
      userId,
    );
  }

  return rows.map((row) => parseJson<CompletionRecord>(row.data));
}

/**
 * 5a. Adiciona uma operação à fila que será enviada ao Firestore.
 */
export async function enqueueSyncOperation(
  userId: string,
  operation: SyncOperation,
  documentPath: string,
  data: Record<string, unknown> | null,
): Promise<void> {
  const db = await getLocalDatabase();

  await db.runAsync(
    `INSERT INTO sync_queue
       (user_id, operation, document_path, data, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    userId,
    operation,
    documentPath,
    data === null ? null : JSON.stringify(data),
    new Date().toISOString(),
  );
}

/**
 * 5b. Lista as operações pendentes do usuário, na ordem em que foram criadas.
 */
export async function listPendingSyncOperations(
  userId: string,
): Promise<PendingSyncOperation[]> {
  const db = await getLocalDatabase();

  const rows = await db.getAllAsync<{
    id: number;
    user_id: string;
    operation: SyncOperation;
    document_path: string;
    data: string | null;
    created_at: string;
    attempts: number;
  }>(
    `SELECT id, user_id, operation, document_path, data, created_at, attempts
     FROM sync_queue
     WHERE user_id = ?
     ORDER BY id ASC`,
    userId,
  );

  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    operation: row.operation,
    documentPath: row.document_path,
    data: row.data ? parseJson<Record<string, unknown>>(row.data) : null,
    createdAt: row.created_at,
    attempts: row.attempts,
  }));
}

/**
 * 5c. Remove da fila uma operação que foi sincronizada com sucesso.
 */
export async function removeSyncOperation(operationId: number): Promise<void> {
  const db = await getLocalDatabase();

  await db.runAsync(`DELETE FROM sync_queue WHERE id = ?`, operationId);
}

export async function incrementSyncOperationAttempts(
  operationId: number,
): Promise<void> {
  const db = await getLocalDatabase();

  await db.runAsync(
    `UPDATE sync_queue
     SET attempts = attempts + 1
     WHERE id = ?`,
    operationId,
  );
}
