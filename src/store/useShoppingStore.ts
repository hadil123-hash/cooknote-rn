import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Recipe, ShoppingItem } from '@/types';
import { mmkvStateStorage } from './storage';
import { canMergeShoppingItems, mergeCompatibleQuantities, normalizeIngredientName } from '@/utils/shoppingMerge';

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

const appendRecipeTitle = (current: string, incoming: string): string => {
  const titles = current.split(' + ');
  return titles.includes(incoming) ? current : `${current} + ${incoming}`;
};

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set) => ({
      itemsByUser: {},
      addRecipe: (userId, recipe, targetServings) =>
        set((state) => {
          const current = state.itemsByUser[userId] ?? [];
          const next = [...current];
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

          for (const candidate of incoming) {
            // Conserve le comportement existant : ré-ajouter la même recette ne double pas ses lignes.
            const alreadyAddedFromSameRecipe = next.some(
              (item) =>
                item.recipeId === candidate.recipeId &&
                normalizeIngredientName(item.name) === normalizeIngredientName(candidate.name),
            );
            if (alreadyAddedFromSameRecipe) continue;

            const matchIndex = next.findIndex((item) => canMergeShoppingItems(item, candidate));
            if (matchIndex < 0) {
              next.push(candidate);
              continue;
            }

            const existing = next[matchIndex];
            if (!existing) {
              next.push(candidate);
              continue;
            }
            const combinedQuantity = mergeCompatibleQuantities(
              existing.quantity,
              existing.unit,
              candidate.quantity,
              candidate.unit,
            );
            if (combinedQuantity === null) {
              next.push(candidate);
              continue;
            }

            next[matchIndex] = {
              ...existing,
              quantity: combinedQuantity,
              // Une nouvelle recette ajoute une quantité à acheter : l'article redevient non coché.
              checked: false,
              recipeTitle: appendRecipeTitle(existing.recipeTitle, candidate.recipeTitle),
            };
          }

          return { itemsByUser: { ...state.itemsByUser, [userId]: next } };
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
      version: 2,
      migrate: (persistedState: unknown) => persistedState as ShoppingState,
    },
  ),
);
