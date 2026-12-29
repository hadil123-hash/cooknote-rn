import type { Ingredient } from '@/types';

/** « 1.5 » → « 1,5 » ; « 200 » → « 200 » (affichage en français). */
export function formatQuantity(quantity: number): string {
  return String(Math.round(quantity * 100) / 100).replace('.', ',');
}

const COUNTABLE_UNITS = ['pièce', 'pièces', 'petite'];
const startsWithVowelSound = (text: string): boolean => /^[aeiouyàâéèêëîïôöùûüh]/i.test(text);

/**
 * Phrase d'ingrédient lisible : « 200 g de pâtes », « 10 cl de crème fraîche »,
 * « 2 oignons », « 1 boîte d'olives ».
 */
export function formatIngredient(ingredient: Ingredient): string {
  const quantity = formatQuantity(ingredient.quantity);
  const name = ingredient.name.charAt(0).toLowerCase() + ingredient.name.slice(1);
  if (COUNTABLE_UNITS.includes(ingredient.unit)) return `${quantity} ${name}`;
  const particle = startsWithVowelSound(name) ? "d'" : 'de ';
  return `${quantity} ${ingredient.unit} ${particle}${name}`;
}

const MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

/** « 2025-12-12 » (ou ISO complet) → « 12 déc. 2025 ». Renvoie le texte tel quel si illisible. */
export function formatDateFr(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-');
  const label = MONTHS[Number(month) - 1];
  return year && day && label ? `${Number(day)} ${label} ${year}` : isoDate;
}

export const todayIso = (): string => new Date().toISOString().slice(0, 10);

/** Vrai pour une vraie date au format AAAA-MM-JJ (refuse 2026-02-31). */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
