import type { JournalEntry, Recipe, ShoppingItem } from '@/types';

// Shared immutable-by-convention empty arrays keep Zustand v5 selector snapshots stable.
export const EMPTY_RECIPES: Recipe[] = [];
export const EMPTY_IDS: string[] = [];
export const EMPTY_SHOPPING_ITEMS: ShoppingItem[] = [];
export const EMPTY_JOURNAL_ENTRIES: JournalEntry[] = [];
