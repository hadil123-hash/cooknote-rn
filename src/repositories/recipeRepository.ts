import recipeData from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';

export class RecipeNotFoundError extends Error {
  public readonly recipeId: string;
  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l'identifiant ${recipeId}.`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
    // Garde `instanceof RecipeNotFoundError` fiable même si la classe est transpilée.
    Object.setPrototypeOf(this, RecipeNotFoundError.prototype);
  }
}

let simulatedRequestCount = 0;
const pause = (duration: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, duration));

function validatedCatalog(): Recipe[] {
  const values: unknown[] = recipeData;
  const invalidIndex = values.findIndex((item) => !isRecipe(item));
  if (invalidIndex >= 0)
    throw new Error(`Recette invalide dans recipes.json (index ${invalidIndex}).`);
  return values.filter(isRecipe);
}

async function withLatency<T>(task: () => T, simulateErrors: boolean): Promise<T> {
  await pause(300 + Math.floor(Math.random() * 501));
  if (simulateErrors) {
    simulatedRequestCount += 1;
    if (simulatedRequestCount % 3 === 0) {
      throw new Error('Erreur locale simulée. Appuie sur Réessayer.');
    }
  }
  return task();
}

export const recipeRepository = {
  getAll: (simulateErrors = false): Promise<Recipe[]> =>
    withLatency(() => validatedCatalog(), simulateErrors),
  getById: (id: string, simulateErrors = false): Promise<Recipe> =>
    withLatency(() => {
      const recipe = validatedCatalog().find((item) => item.id === id);
      if (recipe === undefined) throw new RecipeNotFoundError(id);
      return recipe;
    }, simulateErrors),
  getByCategory: (category: Category, simulateErrors = false): Promise<Recipe[]> =>
    withLatency(
      () => validatedCatalog().filter((item) => item.category === category),
      simulateErrors,
    ),
  search: (searchText: string, simulateErrors = false): Promise<Recipe[]> =>
    withLatency(() => {
      const query = searchText.trim().toLocaleLowerCase('fr');
      if (query.length === 0) return validatedCatalog();
      return validatedCatalog().filter(
        (recipe) =>
          recipe.title.toLocaleLowerCase('fr').includes(query) ||
          recipe.ingredients.some((ingredient) =>
            ingredient.name.toLocaleLowerCase('fr').includes(query),
          ),
      );
    }, simulateErrors),
  getRandom: (simulateErrors = false): Promise<Recipe> =>
    withLatency(() => {
      const catalog = validatedCatalog();
      const randomRecipe = catalog[Math.floor(Math.random() * catalog.length)];
      if (randomRecipe === undefined) throw new Error('Le catalogue de recettes est vide.');
      return randomRecipe;
    }, simulateErrors),
};
