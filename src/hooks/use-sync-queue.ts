import * as Network from "expo-network";
import { useEffect } from "react";
import { AppState } from "react-native";

import { getFirebaseServices } from "../lib/firebase";
import { FirebaseFirestoreAdapter } from "../repositories/firebase-firestore-adapter";
import { syncPendingOperations } from "../services/sync-queue";
import { useAuth } from "./use-auth";

import { hydrateLocalRoutineStore } from "../services/hydrate-local-routine-store";
import { notifyRoutineDataChanged } from "../services/routine-data-events";

export function useSyncQueue(): void {
  const { userId } = useAuth();

  useEffect(() => {
    if (!userId) return;

    const services = getFirebaseServices();
    if (!services) return;

    const firestore = new FirebaseFirestoreAdapter(services.db);

    let isRunning = false;

    const syncAndRefresh = async () => {
      if (isRunning) return;

      isRunning = true;

      try {
        // Envia as gravações locais pendentes antes de buscar a cópia remota.
        await syncPendingOperations(userId, firestore);

        try {
          // Atualiza o SQLite com o que está no Firestore.
          await hydrateLocalRoutineStore(userId, firestore);
        } finally {
          // Mesmo se a busca remota falhar parcialmente, a rotina pode
          // recarregar o que já estiver salvo localmente.
          notifyRoutineDataChanged();
        }
      } catch {
        // A falha de rede não deve bloquear a rotina local.
      } finally {
        isRunning = false;
      }
    };

    // Tenta enviar pendências ao abrir/montar o app.
    syncAndRefresh();

    // Tenta novamente quando o app volta para primeiro plano.
    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") syncAndRefresh();
      },
    );

    // Tenta novamente quando o estado da rede muda.
    const networkSubscription = Network.addNetworkStateListener((state) => {
      if (state.isConnected !== false && state.isInternetReachable !== false) {
        syncAndRefresh();
      }
    });

    return () => {
      appStateSubscription.remove();
      networkSubscription.remove();
    };
  }, [userId]);
}
