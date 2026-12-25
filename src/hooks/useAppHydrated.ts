import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';

/** Tous les stores persistés dans MMKV : l'app attend qu'ils soient TOUS restaurés. */
const persistedStores = [
  useAuthStore,
  useRecipesStore,
  useFavoritesStore,
  useShoppingStore,
  useJournalStore,
] as const;

const allHydrated = (): boolean => persistedStores.every((store) => store.persist.hasHydrated());

/**
 * Vrai quand la réhydratation MMKV → Zustand est terminée.
 * `hasHydrated()` donne l'état actuel ; `onFinishHydration` prévient de la fin.
 * MMKV est synchrone donc l'attente est très courte, mais on ne la suppose jamais.
 */
export function useAppHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);
  useEffect(() => {
    const unsubscribers = persistedStores.map((store) =>
      store.persist.onFinishHydration(() => setHydrated(allHydrated())),
    );
    setHydrated(allHydrated());
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, []);
  return hydrated;
}
