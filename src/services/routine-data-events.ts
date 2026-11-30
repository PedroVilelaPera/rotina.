const listeners = new Set<() => void>();

export function subscribeToRoutineDataChanges(
  listener: () => void,
): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function notifyRoutineDataChanged(): void {
  listeners.forEach((listener) => listener());
}
