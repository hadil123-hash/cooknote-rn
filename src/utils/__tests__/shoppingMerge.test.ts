import type { ShoppingItem } from '@/types';
import { canMergeShoppingItems, mergeCompatibleQuantities } from '@/utils/shoppingMerge';

const item = (patch: Partial<ShoppingItem> = {}): ShoppingItem => ({
  id: 'item-1',
  userId: 'user-1',
  recipeId: 'recipe-1',
  recipeTitle: 'Recette A',
  name: 'Farine',
  quantity: 500,
  unit: 'g',
  checked: false,
  ...patch,
});

describe('shoppingMerge', () => {
  it('additionne deux quantités exprimées dans la même unité', () => {
    expect(mergeCompatibleQuantities(100, 'g', 250, 'g')).toBe(350);
  });

  it('convertit les kg en g sans perdre l’unité déjà affichée', () => {
    expect(mergeCompatibleQuantities(500, 'g', 1.2, 'kg')).toBe(1700);
  });

  it('convertit les litres et centilitres', () => {
    expect(mergeCompatibleQuantities(50, 'cl', 1, 'l')).toBe(150);
  });

  it('ne fusionne pas les unités incompatibles', () => {
    expect(mergeCompatibleQuantities(100, 'g', 10, 'ml')).toBeNull();
  });

  it('reconnaît le même ingrédient sans tenir compte des accents et de la casse', () => {
    expect(canMergeShoppingItems(item({ name: 'ÉPINARDS' }), item({ name: 'épinards', recipeId: 'recipe-2' }))).toBe(true);
  });

  it('ne fusionne pas deux ingrédients différents', () => {
    expect(canMergeShoppingItems(item({ name: 'Farine' }), item({ name: 'Sucre' }))).toBe(false);
  });
});
