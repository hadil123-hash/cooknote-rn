import type { ShoppingItem } from '@/types';

type UnitGroup = 'mass' | 'volume' | 'count';
interface UnitDefinition {
  group: UnitGroup;
  /** Facteur de conversion vers l'unité de base du groupe (g, ml ou pièce). */
  factor: number;
}

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('fr')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ');

const UNIT_DEFINITIONS: Record<string, UnitDefinition> = {
  mg: { group: 'mass', factor: 0.001 },
  g: { group: 'mass', factor: 1 },
  gr: { group: 'mass', factor: 1 },
  gramme: { group: 'mass', factor: 1 },
  grammes: { group: 'mass', factor: 1 },
  kg: { group: 'mass', factor: 1000 },
  kilo: { group: 'mass', factor: 1000 },
  kilos: { group: 'mass', factor: 1000 },
  kilogramme: { group: 'mass', factor: 1000 },
  kilogrammes: { group: 'mass', factor: 1000 },
  ml: { group: 'volume', factor: 1 },
  millilitre: { group: 'volume', factor: 1 },
  millilitres: { group: 'volume', factor: 1 },
  cl: { group: 'volume', factor: 10 },
  l: { group: 'volume', factor: 1000 },
  litre: { group: 'volume', factor: 1000 },
  litres: { group: 'volume', factor: 1000 },
  piece: { group: 'count', factor: 1 },
  pieces: { group: 'count', factor: 1 },
  unite: { group: 'count', factor: 1 },
  unites: { group: 'count', factor: 1 },
};

export function normalizeIngredientName(name: string): string {
  return normalize(name).replace(/[’']/g, "'");
}

/**
 * Retourne la quantité ajoutée exprimée dans l'unité de l'article déjà présent.
 * `null` signifie que les unités ne sont pas compatibles et qu'il faut garder deux lignes.
 */
export function mergeCompatibleQuantities(
  currentQuantity: number,
  currentUnit: string,
  incomingQuantity: number,
  incomingUnit: string,
): number | null {
  const currentKey = normalize(currentUnit);
  const incomingKey = normalize(incomingUnit);
  if (currentKey === incomingKey) {
    return Math.round((currentQuantity + incomingQuantity) * 100) / 100;
  }

  const currentDefinition = UNIT_DEFINITIONS[currentKey];
  const incomingDefinition = UNIT_DEFINITIONS[incomingKey];
  if (
    !currentDefinition ||
    !incomingDefinition ||
    currentDefinition.group !== incomingDefinition.group
  ) {
    return null;
  }

  const incomingInCurrentUnit =
    (incomingQuantity * incomingDefinition.factor) / currentDefinition.factor;
  return Math.round((currentQuantity + incomingInCurrentUnit) * 100) / 100;
}

export function canMergeShoppingItems(a: ShoppingItem, b: ShoppingItem): boolean {
  return (
    normalizeIngredientName(a.name) === normalizeIngredientName(b.name) &&
    mergeCompatibleQuantities(a.quantity, a.unit, b.quantity, b.unit) !== null
  );
}
