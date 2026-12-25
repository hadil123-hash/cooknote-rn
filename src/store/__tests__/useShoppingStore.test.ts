import type { Recipe } from '@/types';

// MMKV est un module natif : en test on le remplace par une Map en mémoire.
jest.mock('react-native-mmkv', () => {
  const data = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string) => data.get(key),
      set: (key: string, value: string) => void data.set(key, value),
      remove: (key: string) => void data.delete(key),
    }),
  };
});

import { selectShoppingProgress, useShoppingStore } from '@/store/useShoppingStore';

const recipe: Recipe = {
  id: 'r-test',
  title: 'Pâtes test',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 10,
  servings: 2,
  image: 'pasta.jpg',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
  steps: ['Cuire.'],
} as Recipe;

describe('useShoppingStore', () => {
  beforeEach(() => useShoppingStore.setState({ itemsByUser: {} }));

  it('recalcule les quantités selon le nombre de personnes', () => {
    useShoppingStore.getState().addRecipe('u1', recipe, 4);
    const items = useShoppingStore.getState().itemsByUser.u1 ?? [];
    expect(items.find((item) => item.name === 'Pâtes')?.quantity).toBe(400);
  });

  it('donne un identifiant unique à chaque article (même sans id d’ingrédient)', () => {
    useShoppingStore.getState().addRecipe('u1', recipe, 2);
    const ids = (useShoppingStore.getState().itemsByUser.u1 ?? []).map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('coche un seul article à la fois et calcule le compteur dérivé', () => {
    const store = useShoppingStore.getState();
    store.addRecipe('u1', recipe, 2);
    const first = useShoppingStore.getState().itemsByUser.u1?.[0];
    store.toggleItem('u1', first?.id ?? '');
    expect(selectShoppingProgress('u1')(useShoppingStore.getState())).toEqual({
      checked: 1,
      total: 2,
    });
  });

  it('Tout cocher puis supprimer les cochés vide la liste', () => {
    const store = useShoppingStore.getState();
    store.addRecipe('u1', recipe, 2);
    store.checkAll('u1');
    store.removeChecked('u1');
    expect(useShoppingStore.getState().itemsByUser.u1).toEqual([]);
  });

  it('sépare les données de deux utilisateurs', () => {
    const store = useShoppingStore.getState();
    store.addRecipe('u1', recipe, 2);
    expect(useShoppingStore.getState().itemsByUser.u2 ?? []).toEqual([]);
  });
});
