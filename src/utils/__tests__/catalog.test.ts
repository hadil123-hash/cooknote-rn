import recipes from '../../../assets/data/recipes.json';
import { isRecipe } from '@/utils/guards';
import type { Recipe } from '@/types';

describe('catalogue CookNote', () => {
  const catalog = recipes as unknown[];

  it('contains at least 20 structurally valid recipes', () => {
    expect(catalog.length).toBeGreaterThanOrEqual(20);
    expect(catalog.every(isRecipe)).toBe(true);
  });

  it('covers at least five recipe categories', () => {
    const validRecipes = catalog.filter(isRecipe) as Recipe[];
    const categories = new Set(validRecipes.map((recipe) => recipe.category));
    expect(categories.size).toBeGreaterThanOrEqual(5);
  });

  it('keeps recipe IDs unique', () => {
    const ids = catalog.filter(isRecipe).map((recipe) => recipe.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
