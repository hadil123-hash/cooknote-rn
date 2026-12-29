import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
} from '@/types';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const isCategory = (value: unknown): value is Category =>
  typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value);

export const isDifficulty = (value: unknown): value is Difficulty =>
  typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);

export function isIngredient(value: unknown): value is Ingredient {
  return (
    isRecord(value) &&
    isNonEmptyString(value.name) &&
    isPositiveNumber(value.quantity) &&
    isNonEmptyString(value.unit) &&
    (value.id === undefined || typeof value.id === 'string')
  );
}

/**
 * Garde de type : valide un JSON `unknown` avant de le traiter comme une `Recipe`.
 * Seuls les champs de l'énoncé sont obligatoires (id, title, category, difficulty, durationMin,
 * servings, image, ingredients, steps) ; `estimatedCost` et `description` sont facultatifs,
 * de sorte que le catalogue fourni par l'enseignant est accepté tel quel.
 */
export function isRecipe(value: unknown): value is Recipe {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    isPositiveNumber(value.durationMin) &&
    isPositiveNumber(value.servings) &&
    isNonEmptyString(value.image) &&
    (value.estimatedCost === undefined ||
      (typeof value.estimatedCost === 'number' &&
        Number.isFinite(value.estimatedCost) &&
        value.estimatedCost >= 0)) &&
    (value.description === undefined || typeof value.description === 'string') &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(isNonEmptyString)
  );
}
