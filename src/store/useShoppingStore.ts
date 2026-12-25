import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Recipe, ShoppingItem } from '@/types';
import { mmkvStateStorage } from './storage';

interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;
  addRecipe: (userId: string, recipe: Recipe, targetServings: number) => void;
  toggleItem: (userId: string, itemId: string) => void;
  checkAll: (userId: string) => void;
  removeChecked: (userId: string) => void;
  clearAll: (userId: string) => void;
}
export interface ShoppingProgress {
  checked: number;
  total: number;
}
export const selectShoppingProgress =
  (userId: string) =>
  (state: ShoppingState): ShoppingProgress => {
    const items = state.itemsByUser[userId] ?? [];
    return { checked: items.filter((item) => item.checked).length, total: items.length };
  };

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set) => ({
      itemsByUser: {},
      addRecipe: (userId, recipe, targetServings) =>
        set((state) => {
          const current = state.itemsByUser[userId] ?? [];
          const incoming = recipe.ingredients.map((ingredient, index): ShoppingItem => ({
            id: `${recipe.id}-${index}-${Date.now()}`,
            recipeId: recipe.id,
            recipeTitle: recipe.title,
            name: ingredient.name,
            quantity:
              Math.round(((ingredient.quantity * targetServings) / recipe.servings) * 100) / 100,
            unit: ingredient.unit,
            checked: false,
            userId,
          }));
          const deduplicated = incoming.filter(
            (candidate) =>
              !current.some(
                (item) =>
                  item.recipeId === candidate.recipeId &&
                  item.name.toLowerCase() === candidate.name.toLowerCase(),
              ),
          );
          return { itemsByUser: { ...state.itemsByUser, [userId]: [...current, ...deduplicated] } };
        }),
      toggleItem: (userId, itemId) =>
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        })),
      checkAll: (userId) =>
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).map((item) => ({ ...item, checked: true })),
          },
        })),
      removeChecked: (userId) =>
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).filter((item) => !item.checked),
          },
        })),
      clearAll: (userId) =>
        set((state) => ({ itemsByUser: { ...state.itemsByUser, [userId]: [] } })),
    }),
    {
      name: 'cooknote-shopping',
      storage: createJSONStorage(() => mmkvStateStorage),
      version: 1,
    },
  ),
);
