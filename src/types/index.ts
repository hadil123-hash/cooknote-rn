/**
 * Les unions sont dérivées de tableaux `as const` : une seule source de vérité pour le type
 * ET pour les valeurs utilisables à l'exécution (garde de type, filtres, formulaires).
 * Ajouter une catégorie ici fait apparaître une erreur TypeScript partout où une
 * `Record<Category, …>` est incomplète (labels, images, couleurs).
 */
export const CATEGORIES = [
  'plat',
  'entree',
  'dessert',
  'boisson',
  'petit-budget',
  'vegetarien',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';
export type ThemeMode = 'light' | 'dark';

export interface Ingredient {
  /** Facultatif : absent du JSON de l'énoncé, utilisé seulement comme clé de liste dans le formulaire. */
  id?: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  /** Facultatif (coût indicatif en DT). */
  estimatedCost?: number;
  image: string;
  /** Facultatif (texte d'accroche). */
  description?: string;
  ingredients: Ingredient[];
  steps: string[];
  createdByUserId?: string;
  createdAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface StoredAccount extends User {
  passwordSalt: string;
  passwordHash: string;
}

export interface ShoppingItem {
  id: string;
  recipeId: string;
  recipeTitle: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  userId: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string | null;
  date: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
}

export type RecipeDraft = Omit<Recipe, 'id'>;

export interface CategoryMeta {
  id: Category;
  label: string;
  tint: string;
  image: string;
}
