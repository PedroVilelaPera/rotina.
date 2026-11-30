import { getLocalDatabase } from "../services/local-database";
import { syncPendingOperations } from "../services/sync-queue";
import type {
  CompletionRecord,
  CreateRoutineItemInput,
  IRoutineRepository,
  ListRoutineItemsOptions,
  LocalDateString,
  RoutineItem,
  RoutineItemCompletionSummary,
  ToggleCompletionResult,
  UpdateRoutineItemInput,
} from "../types/routine";
import {
  buildCompletionId,
  isValidDateString,
  validateCreateRoutineItemInput,
  validateUpdateRoutineItemInput,
} from "../utils/routine-validation";
import type { FirestoreAdapter } from "./routine-repository";
import {
  getUserCompletionDocPath,
  getUserItemDocPath,
  getUserItemsCollectionPath,
} from "./routine-repository";

function parseJson<T>(json: string): T {
  return JSON.parse(json) as T;
}

function serializeItem(item: RoutineItem): Record<string, unknown> {
  const { id: _id, ...data } = item;
  return data;
}

function serializeCompletion(
  completion: CompletionRecord,
): Record<string, unknown> {
  const { id: _id, ...data } = completion;
  return data;
}

/**
 * Salva o documento local e sua operação de sincronização juntos.
 * Se uma gravação falhar, o SQLite desfaz ambas.
 */
async function saveAndQueue(
  userId: string,
  table: "routine_items" | "completions",
  id: string,
  extraColumns: Record<string, string>,
  documentPath: string,
  data: Record<string, unknown>,
  localData: Record<string, unknown>,
): Promise<void> {
  const db = await getLocalDatabase();

  const serializedData = JSON.stringify(localData);
  const queueData = JSON.stringify(data);
  const createdAt = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    if (table === "routine_items") {
      await db.runAsync(
        `INSERT OR REPLACE INTO routine_items (user_id, id, data)
         VALUES (?, ?, ?)`,
        userId,
        id,
        serializedData,
      );
    } else {
      await db.runAsync(
        `INSERT OR REPLACE INTO completions
           (user_id, id, item_id, date, data)
         VALUES (?, ?, ?, ?, ?)`,
        userId,
        id,
        extraColumns.itemId,
        extraColumns.date,
        serializedData,
      );
    }

    await db.runAsync(
      `INSERT INTO sync_queue
         (user_id, operation, document_path, data, created_at)
       VALUES (?, 'set', ?, ?, ?)`,
      userId,
      documentPath,
      queueData,
      createdAt,
    );
  });
}

async function deleteAndQueue(
  userId: string,
  table: "routine_items" | "completions",
  id: string,
  documentPath: string,
): Promise<void> {
  const db = await getLocalDatabase();

  await db.withTransactionAsync(async () => {
    if (table === "routine_items") {
      await db.runAsync(
        `DELETE FROM routine_items WHERE user_id = ? AND id = ?`,
        userId,
        id,
      );
    } else {
      await db.runAsync(
        `DELETE FROM completions WHERE user_id = ? AND id = ?`,
        userId,
        id,
      );
    }

    await db.runAsync(
      `INSERT INTO sync_queue
         (user_id, operation, document_path, data, created_at)
       VALUES (?, 'delete', ?, NULL, ?)`,
      userId,
      documentPath,
      new Date().toISOString(),
    );
  });
}

export class LocalFirstRoutineRepository implements IRoutineRepository {
  private readonly firestoreAdapter: FirestoreAdapter;
  private readonly options: { autoSync?: boolean };

  constructor(
    firestoreAdapter: FirestoreAdapter,
    options: { autoSync?: boolean } = {},
  ) {
    this.firestoreAdapter = firestoreAdapter;
    this.options = options;
  }

  /**
   * Dispara a sincronização depois que o SQLite já confirmou a gravação.
   * Não aguardamos a nuvem para liberar a interface; a fila persiste em disco.
   */
  private requestSync(userId: string): void {
    if (this.options.autoSync === false) return;

    void syncPendingOperations(userId, this.firestoreAdapter).catch(() => {
      // A operação continua na sync_queue e poderá ser tentada novamente
      // quando o app voltar ao primeiro plano ou a conexão retornar.
    });
  }

  async createItem(
    userId: string,
    input: CreateRoutineItemInput,
  ): Promise<RoutineItem> {
    validateCreateRoutineItemInput(input);

    const collectionPath = getUserItemsCollectionPath(userId);
    const id = this.firestoreAdapter.generateId(collectionPath);
    const now = this.firestoreAdapter.now();

    const item: RoutineItem = {
      id,
      type: input.type,
      title: input.title.trim(),
      category: input.category?.trim() || null,
      note: input.note?.trim() || null,
      scheduledTime:
        input.type === "habit"
          ? input.scheduledTime
          : (input.scheduledTime ?? null),
      durationMinutes: input.durationMinutes ?? 30,
      recurrence:
        input.type === "habit"
          ? {
              kind: input.recurrence.kind,
              daysOfWeek:
                input.recurrence.kind === "daily"
                  ? [0, 1, 2, 3, 4, 5, 6]
                  : [...input.recurrence.daysOfWeek].sort((a, b) => a - b),
            }
          : null,
      targetDate: input.type === "task" ? input.targetDate : null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await saveAndQueue(
      userId,
      "routine_items",
      item.id,
      {},
      getUserItemDocPath(userId, item.id),
      serializeItem(item),
      item as unknown as Record<string, unknown>,
    );

    this.requestSync(userId);

    return item;
  }

  async getItem(userId: string, itemId: string): Promise<RoutineItem | null> {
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

  async updateItem(
    userId: string,
    itemId: string,
    input: UpdateRoutineItemInput,
  ): Promise<RoutineItem> {
    validateUpdateRoutineItemInput(input);

    const existing = await this.getItem(userId, itemId);
    if (!existing) {
      throw new Error(`Item "${itemId}" não encontrado no SQLite.`);
    }

    const now = this.firestoreAdapter.now();
    const updated: RoutineItem = {
      ...existing,
      ...input,
      title: input.title?.trim() ?? existing.title,
      category:
        input.category === undefined
          ? existing.category
          : input.category?.trim() || null,
      note:
        input.note === undefined ? existing.note : input.note?.trim() || null,
      updatedAt: now,
    };

    await saveAndQueue(
      userId,
      "routine_items",
      updated.id,
      {},
      getUserItemDocPath(userId, updated.id),
      serializeItem(updated),
      updated as unknown as Record<string, unknown>,
    );

    this.requestSync(userId);

    return updated;
  }

  async archiveItem(userId: string, itemId: string): Promise<RoutineItem> {
    return this.updateItem(userId, itemId, { isActive: false });
  }

  async deleteItem(userId: string, itemId: string): Promise<void> {
    await deleteAndQueue(
      userId,
      "routine_items",
      itemId,
      getUserItemDocPath(userId, itemId),
    );

    this.requestSync(userId);
  }

  async listItems(
    userId: string,
    options?: ListRoutineItemsOptions,
  ): Promise<RoutineItem[]> {
    const db = await getLocalDatabase();

    const rows = await db.getAllAsync<{ data: string }>(
      `SELECT data FROM routine_items WHERE user_id = ?`,
      userId,
    );

    const items = rows.map((row) => parseJson<RoutineItem>(row.data));

    return options?.onlyActive === false
      ? items
      : items.filter((item) => item.isActive);
  }

  async toggleCompletion(
    userId: string,
    item: RoutineItemCompletionSummary,
    date: LocalDateString,
  ): Promise<ToggleCompletionResult> {
    if (!isValidDateString(date)) {
      throw new Error("Data inválida. Use o formato YYYY-MM-DD.");
    }

    if (!item?.id) {
      throw new Error("É necessário informar o ID do item.");
    }

    const completionId = buildCompletionId(item.id, date);
    const existing = await this.getCompletion(userId, item.id, date);
    const documentPath = getUserCompletionDocPath(userId, item.id, date);

    if (existing) {
      await deleteAndQueue(userId, "completions", completionId, documentPath);

      this.requestSync(userId);

      return { action: "uncompleted", id: completionId };
    }

    const record: CompletionRecord = {
      id: completionId,
      itemId: item.id,
      itemType: item.type,
      date,
      scheduledTime: item.scheduledTime,
      completedAt: this.firestoreAdapter.now(),
    };

    await saveAndQueue(
      userId,
      "completions",
      record.id,
      { itemId: record.itemId, date: record.date },
      documentPath,
      serializeCompletion(record),
      record as unknown as Record<string, unknown>,
    );

    this.requestSync(userId);

    return {
      action: "completed",
      id: completionId,
      record,
    };
  }

  async getCompletion(
    userId: string,
    itemId: string,
    date: LocalDateString,
  ): Promise<CompletionRecord | null> {
    const completionId = buildCompletionId(itemId, date);
    const db = await getLocalDatabase();

    const row = await db.getFirstAsync<{ data: string }>(
      `SELECT data
       FROM completions
       WHERE user_id = ? AND id = ?`,
      userId,
      completionId,
    );

    return row ? parseJson<CompletionRecord>(row.data) : null;
  }

  async listCompletionsForDate(
    userId: string,
    date: LocalDateString,
  ): Promise<CompletionRecord[]> {
    if (!isValidDateString(date)) {
      throw new Error("Data inválida. Use o formato YYYY-MM-DD.");
    }

    return this.listCompletions(userId, "date", date);
  }

  async listCompletionsForItem(
    userId: string,
    itemId: string,
  ): Promise<CompletionRecord[]> {
    if (!itemId.trim()) {
      throw new Error("Identificador do item é obrigatório.");
    }

    return this.listCompletions(userId, "item_id", itemId);
  }

  private async listCompletions(
    userId: string,
    column: "date" | "item_id",
    value: string,
  ): Promise<CompletionRecord[]> {
    const db = await getLocalDatabase();

    const rows = await db.getAllAsync<{ data: string }>(
      `SELECT data FROM completions WHERE user_id = ? AND ${column} = ?`,
      userId,
      value,
    );

    return rows.map((row) => parseJson<CompletionRecord>(row.data));
  }
}
