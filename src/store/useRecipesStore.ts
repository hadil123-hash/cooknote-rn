import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Category, Recipe, RecipeDraft, RequestStatus } from '@/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import { mmkvStateStorage } from './storage';
import { EMPTY_RECIPES } from './selectors';

interface ImportPersonalRecipesSummary {
  imported: number;
  skipped: number;
}

interface RecipesState {
  catalog: Recipe[];
  dailyRecipe: Recipe | null;
  personalByUser: Record<string, Recipe[]>;
  status: RequestStatus;
  errorMessage: string | null;
  simulateErrors: boolean;
  loadRecipes: () => Promise<void>;
  retry: () => Promise<void>;
  refreshDailyRecipe: () => Promise<void>;
  searchCatalog: (text: string) => Promise<Recipe[]>;
  fetchCategory: (category: Category) => Promise<Recipe[]>;
  findCatalogRecipe: (recipeId: string) => Promise<Recipe>;
  setSimulateErrors: (value: boolean) => void;
  addPersonalRecipe: (userId: string, draft: RecipeDraft) => Recipe;
  importPersonalRecipes: (userId: string, recipes: Recipe[]) => ImportPersonalRecipesSummary;
  updatePersonalRecipe: (userId: string, recipeId: string, patch: Partial<RecipeDraft>) => void;
  removePersonalRecipe: (userId: string, recipeId: string) => void;
  clearPersonalRecipes: (userId: string) => void;
}

const stableImportedId = (sourceId: string): string => {
  let hash = 7;
  for (let index = 0; index < sourceId.length; index += 1) {
    hash = (hash * 31 + sourceId.charCodeAt(index)) >>> 0;
  }
  return `personal-import-${hash.toString(36)}`;
};

export const useRecipesStore = create<RecipesState>()(
  persist(
    (set, get) => ({
      catalog: [],
      dailyRecipe: null,
      personalByUser: {},
      status: 'idle',
      errorMessage: null,
      simulateErrors: false,
      loadRecipes: async () => {
        set({ status: 'loading', errorMessage: null });
        try {
          const [catalog, dailyRecipe] = await Promise.all([
            recipeRepository.getAll(get().simulateErrors),
            recipeRepository.getRandom(get().simulateErrors),
          ]);
          set({ catalog, dailyRecipe, status: 'success' });
        } catch (error: unknown) {
          set({
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Erreur de chargement.',
          });
        }
      },
      retry: async () => {
        await get().loadRecipes();
      },
      searchCatalog: async (text) => recipeRepository.search(text, get().simulateErrors),
      fetchCategory: async (category) =>
        recipeRepository.getByCategory(category, get().simulateErrors),
      findCatalogRecipe: async (recipeId) =>
        recipeRepository.getById(recipeId, get().simulateErrors),
      refreshDailyRecipe: async () => {
        try {
          const dailyRecipe = await recipeRepository.getRandom(get().simulateErrors);
          set({ dailyRecipe, errorMessage: null });
        } catch (error: unknown) {
          set({
            errorMessage:
              error instanceof Error ? error.message : 'Impossible de tirer une recette.',
          });
        }
      },
      setSimulateErrors: (value) => set({ simulateErrors: value }),
      addPersonalRecipe: (userId, draft) => {
        const recipe: Recipe = {
          ...draft,
          id: `personal-${Date.now()}`,
          createdByUserId: userId,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          personalByUser: {
            ...state.personalByUser,
            [userId]: [...(state.personalByUser[userId] ?? EMPTY_RECIPES), recipe],
          },
        }));
        return recipe;
      },
      importPersonalRecipes: (userId, recipes) => {
        let imported = 0;
        let skipped = 0;
        const importedAt = new Date().toISOString();
        set((state) => {
          const current = state.personalByUser[userId] ?? EMPTY_RECIPES;
          const knownIds = new Set(current.map((recipe) => recipe.id));
          const additions: Recipe[] = [];

          for (const source of recipes) {
            const id = source.id.startsWith('personal-')
              ? source.id
              : stableImportedId(source.id);
            if (knownIds.has(id)) {
              skipped += 1;
              continue;
            }
            knownIds.add(id);
            additions.push({
              ...source,
              id,
              createdByUserId: userId,
              createdAt: source.createdAt ?? importedAt,
            });
          }
          imported = additions.length;
          return {
            personalByUser: {
              ...state.personalByUser,
              [userId]: [...current, ...additions],
            },
          };
        });
        return { imported, skipped };
      },
      updatePersonalRecipe: (userId, recipeId, patch) =>
        set((state) => ({
          personalByUser: {
            ...state.personalByUser,
            [userId]: (state.personalByUser[userId] ?? EMPTY_RECIPES).map((recipe) =>
              recipe.id === recipeId ? { ...recipe, ...patch } : recipe,
            ),
          },
        })),
      removePersonalRecipe: (userId, recipeId) =>
        set((state) => ({
          personalByUser: {
            ...state.personalByUser,
            [userId]: (state.personalByUser[userId] ?? EMPTY_RECIPES).filter(
              (recipe) => recipe.id !== recipeId,
            ),
          },
        })),
      clearPersonalRecipes: (userId) =>
        set((state) => ({
          personalByUser: { ...state.personalByUser, [userId]: [] },
        })),
    }),
    {
      name: 'cooknote-recipes',
      storage: createJSONStorage(() => mmkvStateStorage),
      partialize: (state) => ({
        personalByUser: state.personalByUser,
        simulateErrors: state.simulateErrors,
      }),
      version: 1,
    },
  ),
);

export const selectPersonalRecipes =
  (userId: string) =>
  (state: RecipesState): Recipe[] =>
    state.personalByUser[userId] ?? EMPTY_RECIPES;
