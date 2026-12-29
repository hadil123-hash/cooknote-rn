import type { Recipe } from '@/types';
import { parseRecipeCollectionJson, serializeRecipeCollection } from '@/utils/recipeJson';

const recipe: Recipe = {
  id: 'personal-123',
  title: 'Salade test',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 15,
  servings: 2,
  image: 'salade.jpg',
  ingredients: [{ name: 'Tomate', quantity: 2, unit: 'pièce' }],
  steps: ['Couper les tomates.'],
};

describe('recipeJson', () => {
  it('exporte et relit une collection CookNote', () => {
    const json = serializeRecipeCollection([recipe], '2026-12-26T10:00:00.000Z');
    expect(parseRecipeCollectionJson(json)).toEqual([recipe]);
  });

  it('accepte aussi un tableau JSON brut', () => {
    expect(parseRecipeCollectionJson(JSON.stringify([recipe]))).toEqual([recipe]);
  });

  it('refuse un JSON mal formé', () => {
    expect(() => parseRecipeCollectionJson('{ mauvais json')).toThrow('JSON valide');
  });

  it('refuse une recette invalide', () => {
    expect(() => parseRecipeCollectionJson(JSON.stringify([{ id: 'x' }]))).toThrow('invalide');
  });

  it('refuse les identifiants dupliqués dans le fichier', () => {
    expect(() => parseRecipeCollectionJson(JSON.stringify([recipe, recipe]))).toThrow('plusieurs fois');
  });
});
