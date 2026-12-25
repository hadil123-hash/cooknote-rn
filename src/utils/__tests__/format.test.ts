import { formatDateFr, formatIngredient, formatQuantity, isValidIsoDate } from '../format';

describe('format', () => {
  it('affiche les décimales à la française', () => {
    expect(formatQuantity(1.5)).toBe('1,5');
    expect(formatQuantity(200)).toBe('200');
  });
  it('écrit une phrase d’ingrédient avec « de » / « d’ »', () => {
    expect(formatIngredient({ name: 'Pâtes', quantity: 200, unit: 'g' })).toBe('200 g de pâtes');
    expect(formatIngredient({ name: 'Olives', quantity: 1, unit: 'boîte' })).toBe(
      "1 boîte d'olives",
    );
  });
  it('n’affiche pas l’unité pour un élément comptable', () => {
    expect(formatIngredient({ name: 'Oignon', quantity: 1, unit: 'pièce' })).toBe('1 oignon');
  });

  it('met les dates en forme et valide le format ISO', () => {
    expect(formatDateFr('2025-12-12')).toBe('12 déc. 2025');
    expect(formatDateFr('pas une date')).toBe('pas une date');
    expect(isValidIsoDate('2026-12-21')).toBe(true);
    expect(isValidIsoDate('2026-02-31')).toBe(false);
    expect(isValidIsoDate('21/12/2026')).toBe(false);
  });
});
