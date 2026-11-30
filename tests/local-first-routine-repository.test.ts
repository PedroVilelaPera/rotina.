import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';

import { setLocalDatabaseForTests } from '../src/services/local-database';
import { LocalFirstRoutineRepository } from '../src/repositories/local-first-routine-repository';
import {
  InMemoryFirestoreAdapter,
  type FirestoreAdapter,
} from '../src/repositories/routine-repository';
import type { LocalDateString, RoutineItem } from '../src/types/routine';

interface FakeQueueRow {
  id: number;
  user_id: string;
  operation: string;
  document_path: string;
  data: string | null;
  created_at: string;
  attempts: number;
}

class FakeSQLiteDatabase {
  private readonly items = new Map<string, string>();
  private readonly completions = new Map<string, { itemId: string; date: string; data: string }>();
  readonly queue: FakeQueueRow[] = [];
  private nextQueueId = 1;

  async withTransactionAsync(task: () => Promise<void>): Promise<void> {
    await task();
  }

  async runAsync(sql: string, ...values: (string | number | null)[]): Promise<void> {
    const query = sql.replace(/\s+/g, ' ').trim().toUpperCase();

    if (query.startsWith('INSERT OR REPLACE INTO ROUTINE_ITEMS')) {
      const [userId, id, data] = values as string[];
      this.items.set(`${userId}:${id}`, data);
      return;
    }

    if (query.startsWith('INSERT OR REPLACE INTO COMPLETIONS')) {
      const [userId, id, itemId, date, data] = values as string[];
      this.completions.set(`${userId}:${id}`, { itemId, date, data });
      return;
    }

    if (query.startsWith('INSERT INTO SYNC_QUEUE')) {
      const [userId, documentPath, data, createdAt] = values as string[];
      const operation = query.includes("'DELETE'") ? 'delete' : 'set';
      this.queue.push({
        id: this.nextQueueId++,
        user_id: userId,
        operation,
        document_path: documentPath,
        data: data ?? null,
        created_at: createdAt,
        attempts: 0,
      });
      return;
    }

    if (query.startsWith('DELETE FROM ROUTINE_ITEMS')) {
      const [userId, id] = values as string[];
      this.items.delete(`${userId}:${id}`);
      return;
    }

    if (query.startsWith('DELETE FROM COMPLETIONS')) {
      const [userId, id] = values as string[];
      this.completions.delete(`${userId}:${id}`);
      return;
    }

    if (query.startsWith('DELETE FROM SYNC_QUEUE')) {
      const [id] = values as number[];
      const index = this.queue.findIndex((row) => row.id === id);
      if (index >= 0) this.queue.splice(index, 1);
      return;
    }

    throw new Error(`SQL não coberto pelo teste: ${query}`);
  }

  async getFirstAsync<T>(sql: string, ...values: string[]): Promise<T | null> {
    const query = sql.replace(/\s+/g, ' ').trim().toUpperCase();
    const [userId, id] = values;
    const value = query.includes('FROM ROUTINE_ITEMS')
      ? this.items.get(`${userId}:${id}`)
      : this.completions.get(`${userId}:${id}`)?.data;
    return value ? ({ data: value } as T) : null;
  }

  async getAllAsync<T>(sql: string, ...values: string[]): Promise<T[]> {
    const query = sql.replace(/\s+/g, ' ').trim().toUpperCase();
    const [userId, filter] = values;

    if (query.includes('FROM ROUTINE_ITEMS')) {
      return [...this.items.entries()]
        .filter(([key]) => key.startsWith(`${userId}:`))
        .map(([, data]) => ({ data }) as T);
    }

    if (query.includes('FROM COMPLETIONS')) {
      return [...this.completions.entries()]
        .filter(([key, row]) =>
          key.startsWith(`${userId}:`) &&
          (query.includes('DATE = ?') ? row.date === filter : row.itemId === filter),
        )
        .map(([, row]) => ({ data: row.data }) as T);
    }

    throw new Error(`Consulta SQL não coberta pelo teste: ${query}`);
  }
}

class OfflineFirestoreAdapter extends InMemoryFirestoreAdapter {
  override async getDoc(): ReturnType<FirestoreAdapter['getDoc']> {
    throw new Error('A leitura remota não deve ser chamada offline.');
  }

  override async getDocs(): ReturnType<FirestoreAdapter['getDocs']> {
    throw new Error('A consulta remota não deve ser chamada offline.');
  }

  override async setDoc(): Promise<void> {
    throw new Error('A escrita remota não deve bloquear a ação local.');
  }

  override async updateDoc(): Promise<void> {
    throw new Error('A atualização remota não deve bloquear a ação local.');
  }

  override async deleteDoc(): Promise<void> {
    throw new Error('A remoção remota não deve bloquear a ação local.');
  }
}

const localDate = '2026-11-30' as LocalDateString;
const activeDatabases: FakeSQLiteDatabase[] = [];

function makeRepository() {
  const database = new FakeSQLiteDatabase();
  activeDatabases.push(database);
  setLocalDatabaseForTests(database as never);

  const firestore = new OfflineFirestoreAdapter();
  const repository = new LocalFirstRoutineRepository(firestore, { autoSync: false });
  return { database, repository };
}

afterEach(() => {
  setLocalDatabaseForTests(null);
  activeDatabases.length = 0;
});

test('detalhes carrega item e conclusão do SQLite sem consultar Firestore', async () => {
  const { repository } = makeRepository();
  const item = await repository.createItem('user-1', {
    type: 'habit',
    title: 'Leitura',
    scheduledTime: '20:00',
    recurrence: { kind: 'daily', daysOfWeek: [] },
  });
  await repository.toggleCompletion(
    'user-1',
    { id: item.id, type: item.type, scheduledTime: item.scheduledTime },
    localDate,
  );

  const [loadedItem, completion] = await Promise.all([
    repository.getItem('user-1', item.id),
    repository.getCompletion('user-1', item.id, localDate),
  ]);

  assert.equal(loadedItem?.title, 'Leitura');
  assert.equal(completion?.id, `${item.id}_${localDate}`);
});

test('criação e edição atualizam o SQLite e enfileiram os dados para sincronizar', async () => {
  const { database, repository } = makeRepository();
  const item = await repository.createItem('user-1', {
    type: 'task',
    title: '  Entregar trabalho  ',
    targetDate: localDate,
  });

  assert.equal((await repository.getItem('user-1', item.id))?.title, 'Entregar trabalho');
  assert.equal(database.queue.length, 1);
  assert.equal(database.queue[0].operation, 'set');
  assert.equal(database.queue[0].document_path, `users/user-1/items/${item.id}`);

  const updated = await repository.updateItem('user-1', item.id, {
    title: 'Trabalho enviado',
  });
  assert.equal(updated.title, 'Trabalho enviado');
  assert.equal((await repository.getItem('user-1', item.id))?.title, 'Trabalho enviado');
  assert.equal(database.queue.length, 2);
});

test('arquivar remove o item da lista ativa, preserva histórico e enfileira a atualização', async () => {
  const { database, repository } = makeRepository();
  const item: RoutineItem = await repository.createItem('user-1', {
    type: 'task',
    title: 'Revisar texto',
    targetDate: localDate,
  });

  await repository.archiveItem('user-1', item.id);

  assert.equal((await repository.listItems('user-1')).length, 0);
  assert.equal((await repository.listItems('user-1', { onlyActive: false })).length, 1);
  assert.equal(database.queue.at(-1)?.operation, 'set');
});

test('concluir e desfazer altera o SQLite e mantém fila determinística sem rede', async () => {
  const { database, repository } = makeRepository();
  const item = await repository.createItem('user-1', {
    type: 'habit',
    title: 'Alongar',
    scheduledTime: '07:30',
    recurrence: { kind: 'daily', daysOfWeek: [] },
  });
  const summary = { id: item.id, type: item.type, scheduledTime: item.scheduledTime };

  const completed = await repository.toggleCompletion('user-1', summary, localDate);
  assert.equal(completed.action, 'completed');
  assert.ok(await repository.getCompletion('user-1', item.id, localDate));

  const undone = await repository.toggleCompletion('user-1', summary, localDate);
  assert.equal(undone.action, 'uncompleted');
  assert.equal(await repository.getCompletion('user-1', item.id, localDate), null);
  assert.equal(database.queue.at(-2)?.operation, 'set');
  assert.equal(database.queue.at(-1)?.operation, 'delete');
});

test('leituras locais isolam os dados por usuário', async () => {
  const { repository } = makeRepository();
  const item = await repository.createItem('user-a', {
    type: 'task',
    title: 'Só da conta A',
    targetDate: localDate,
  });

  assert.equal(await repository.getItem('user-b', item.id), null);
  assert.deepEqual(await repository.listItems('user-b'), []);
});
