import type { Ingredient } from '@/types';

export function scaleQuantity(
  ingredient: Ingredient,
  originalServings: number,
  targetServings: number,
): Ingredient {
  const safeOriginal = Math.max(1, originalServings);
  const safeTarget = Math.min(8, Math.max(1, targetServings));
  const scaled = (ingredient.quantity * safeTarget) / safeOriginal;
  return { ...ingredient, quantity: Math.round(scaled * 100) / 100 };
}
