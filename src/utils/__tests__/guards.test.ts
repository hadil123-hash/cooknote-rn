import { isRecipe } from '@/utils/guards';

/** Exemple EXACT du JSON de l'énoncé : le catalogue de l'enseignant doit être accepté tel quel. */
const statementExample = {
  id: 'r-001',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: 'pates-thon.jpg',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
  steps: ['Faire cuire les pâtes…', 'Égoutter…'],
};

describe('isRecipe', () => {
  it("accepte l'exemple de l'énoncé (sans champs facultatifs)", () => {
    expect(isRecipe(statementExample)).toBe(true);
  });

  it('accepte les champs facultatifs estimatedCost et description', () => {
    expect(isRecipe({ ...statementExample, estimatedCost: 3.5, description: 'Rapide' })).toBe(true);
  });

  it('refuse une catégorie inconnue', () => {
    expect(isRecipe({ ...statementExample, category: 'pizza' })).toBe(false);
  });

  it('refuse une quantité négative ou nulle', () => {
    const bad = { ...statementExample, ingredients: [{ name: 'Sel', quantity: 0, unit: 'g' }] };
    expect(isRecipe(bad)).toBe(false);
  });

  it('refuse une recette sans étape ou sans ingrédient', () => {
    expect(isRecipe({ ...statementExample, steps: [] })).toBe(false);
    expect(isRecipe({ ...statementExample, ingredients: [] })).toBe(false);
  });

  it('refuse les valeurs qui ne sont pas des objets', () => {
    expect(isRecipe(null)).toBe(false);
    expect(isRecipe('r-001')).toBe(false);
    expect(isRecipe({ id: 'x' })).toBe(false);
  });
});
