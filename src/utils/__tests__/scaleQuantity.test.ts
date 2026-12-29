import { scaleQuantity } from '../scaleQuantity';

describe('scaleQuantity', () => {
  it('recalcule la quantité selon le nombre de portions', () => {
    const result = scaleQuantity({ id: 'i-1', name: 'Pâtes', quantity: 200, unit: 'g' }, 2, 4);
    expect(result.quantity).toBe(400);
  });
  it('limite le nombre de portions à la plage 1–8', () => {
    const result = scaleQuantity({ id: 'i-1', name: 'Pâtes', quantity: 200, unit: 'g' }, 2, 12);
    expect(result.quantity).toBe(800);
  });
});
