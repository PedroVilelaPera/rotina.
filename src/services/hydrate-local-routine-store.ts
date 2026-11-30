import * as Network from 'expo-network';

import {
  createRoutineRepository,
  getUserCompletionDocPath,
  getUserItemDocPath,
} from '@/repositories/routine-repository';
import {
  listPendingSyncOperations,
  saveLocalCompletion,
  saveLocalItem,
} from '@/repositories/local-routine-store';
import type { FirestoreAdapter } from '@/repositories/routine-repository';

/**
 * Atualiza o SQLite com os dados da nuvem antes de a interface consultá-lo.
 * Documentos com operações locais pendentes são ignorados para não sobrescrever
 * uma alteração ainda não sincronizada.
 */
export async function hydrateLocalRoutineStore(
  userId: string,
  firestoreAdapter: FirestoreAdapter,
): Promise<void> {
  const network = await Network.getNetworkStateAsync();
  if (
    network.isConnected === false ||
    network.isInternetReachable === false
  ) {
    return;
  }

  const remoteRepository = createRoutineRepository(firestoreAdapter);
  const [remoteItems, pendingOperations] = await Promise.all([
    remoteRepository.listItems(userId, { onlyActive: false }),
    listPendingSyncOperations(userId),
  ]);

  const pendingPaths = new Set(
    pendingOperations.map((operation) => operation.documentPath),
  );

  for (const item of remoteItems) {
    if (!pendingPaths.has(getUserItemDocPath(userId, item.id))) {
      await saveLocalItem(userId, item);
    }

    const completions = await remoteRepository.listCompletionsForItem(
      userId,
      item.id,
    );

    for (const completion of completions) {
      if (
        !pendingPaths.has(
          getUserCompletionDocPath(userId, item.id, completion.date),
        )
      ) {
        await saveLocalCompletion(userId, completion);
      }
    }
  }
}
