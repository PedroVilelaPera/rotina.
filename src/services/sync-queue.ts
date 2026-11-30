import {
  incrementSyncOperationAttempts,
  listPendingSyncOperations,
  removeSyncOperation,
} from "../repositories/local-routine-store";
import type { FirestoreAdapter } from "../repositories/routine-repository";

export interface SyncResult {
  status: "synced" | "offline" | "already-running" | "failed";
  processed: number;
  failedOperationId?: number;
}

const runningUsers = new Set<string>();

/**
 * Envia ao Firestore as operações pendentes de um usuário, em ordem.
 */
export async function syncPendingOperations(
  userId: string,
  firestore: FirestoreAdapter,
): Promise<SyncResult> {
  const cleanUserId = userId.trim();

  if (!cleanUserId) {
    throw new Error("Identificador do usuário é obrigatório para sincronizar.");
  }

  // Evita iniciar duas filas simultâneas para a mesma conta.
  if (runningUsers.has(cleanUserId)) {
    return { status: "already-running", processed: 0 };
  }

  runningUsers.add(cleanUserId);

  try {
    const Network = await import("expo-network");
    const network = await Network.getNetworkStateAsync();

    // isInternetReachable pode ser null quando o sistema ainda não sabe;
    // nesse caso tentamos sincronizar e tratamos eventual falha abaixo.
    if (
      network.isConnected === false ||
      network.isInternetReachable === false
    ) {
      return { status: "offline", processed: 0 };
    }

    const operations = await listPendingSyncOperations(cleanUserId);
    let processed = 0;

    for (const operation of operations) {
      try {
        if (operation.operation === "set") {
          if (!operation.data) {
            throw new Error("Operação set sem dados.");
          }

          await firestore.setDoc(operation.documentPath, operation.data);
        } else if (operation.operation === "delete") {
          await firestore.deleteDoc(operation.documentPath);
        } else if (operation.operation === "update") {
          // A fila atual do repositório só grava "set" e "delete".
          // Este caso fica para operações update que possam ser adicionadas depois.
          if (!operation.data) {
            throw new Error("Operação update sem dados.");
          }

          await firestore.updateDoc(operation.documentPath, operation.data);
        } else {
          throw new Error(
            `Tipo de operação desconhecido: ${operation.operation}`,
          );
        }

        // Só apaga da fila depois do ACK do Firestore.
        await removeSyncOperation(operation.id);
        processed += 1;
      } catch {
        // Guarda a falha, mantém a operação e para aqui.
        // As seguintes podem depender da que falhou.
        await incrementSyncOperationAttempts(operation.id);

        return {
          status: "failed",
          processed,
          failedOperationId: operation.id,
        };
      }
    }

    return { status: "synced", processed };
  } finally {
    runningUsers.delete(cleanUserId);
  }
}
