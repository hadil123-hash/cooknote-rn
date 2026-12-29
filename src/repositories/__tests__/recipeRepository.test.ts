import { RecipeNotFoundError, recipeRepository } from '@/repositories/recipeRepository';

/** Le repository simule 300 à 800 ms de latence : on avance les timers au lieu d'attendre. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  await jest.advanceTimersByTimeAsync(1000);
  return promise;
}

describe('recipeRepository', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('getAll renvoie au moins 20 recettes', async () => {
    const recipes = await settle(recipeRepository.getAll());
    expect(recipes.length).toBeGreaterThanOrEqual(20);
  });

  it('getById lève RecipeNotFoundError pour un identifiant inconnu', async () => {
    const pending = recipeRepository.getById('inconnu');
    const assertion = expect(pending).rejects.toBeInstanceOf(RecipeNotFoundError);
    await jest.advanceTimersByTimeAsync(1000);
    await assertion;
  });

  it('getByCategory ne renvoie que la catégorie demandée', async () => {
    const desserts = await settle(recipeRepository.getByCategory('dessert'));
    expect(desserts.length).toBeGreaterThan(0);
    expect(desserts.every((recipe) => recipe.category === 'dessert')).toBe(true);
  });

  it('search cherche dans le titre ET dans les ingrédients', async () => {
    const all = await settle(recipeRepository.getAll());
    const sample = all[0];
    expect(sample).toBeDefined();
    const byIngredient = await settle(
      recipeRepository.search(sample?.ingredients[0]?.name.toUpperCase() ?? ''),
    );
    expect(byIngredient.map((recipe) => recipe.id)).toContain(sample?.id);
  });

  it('une requête sur trois échoue quand « Simuler des erreurs » est actif', async () => {
    const outcomes: boolean[] = [];
    for (let index = 0; index < 6; index += 1) {
      const pending = recipeRepository.getRandom(true).then(
        () => true,
        () => false,
      );
      await jest.advanceTimersByTimeAsync(1000);
      outcomes.push(await pending);
    }
    expect(outcomes.filter((ok) => !ok)).toHaveLength(2);
  });
});
