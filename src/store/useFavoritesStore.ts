import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStateStorage } from './storage';

interface FavoritesState {
  favoritesByUser: Record<string, string[]>;
  toggleFavorite: (userId: string, recipeId: string) => void;
  removeFavorite: (userId: string, recipeId: string) => void;
  clearFavorites: (userId: string) => void;
}
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favoritesByUser: {},
      toggleFavorite: (userId, recipeId) =>
        set((state) => {
          const current = state.favoritesByUser[userId] ?? [];
          const next = current.includes(recipeId)
            ? current.filter((id) => id !== recipeId)
            : [...current, recipeId];
          return { favoritesByUser: { ...state.favoritesByUser, [userId]: next } };
        }),
      removeFavorite: (userId, recipeId) =>
        set((state) => ({
          favoritesByUser: {
            ...state.favoritesByUser,
            [userId]: (state.favoritesByUser[userId] ?? []).filter((id) => id !== recipeId),
          },
        })),
      clearFavorites: (userId) =>
        set((state) => ({ favoritesByUser: { ...state.favoritesByUser, [userId]: [] } })),
    }),
    {
      name: 'cooknote-favorites',
      storage: createJSONStorage(() => mmkvStateStorage),
      version: 1,
    },
  ),
);
