import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { JournalEntry } from '@/types';
import { mmkvStateStorage } from './storage';

interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
  addEntry: (entry: JournalEntry) => void;
  updateEntry: (userId: string, entryId: string, patch: Partial<JournalEntry>) => void;
  removeEntry: (userId: string, entryId: string) => void;
  clearEntries: (userId: string) => void;
}
export const selectAverageRating =
  (userId: string) =>
  (state: JournalState): number => {
    const entries = state.entriesByUser[userId] ?? [];
    if (entries.length === 0) return 0;
    return entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length;
  };
export const useJournalStore = create<JournalState>()(
  persist(
    (set) => ({
      entriesByUser: {},
      addEntry: (entry) =>
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [entry.userId]: [entry, ...(state.entriesByUser[entry.userId] ?? [])],
          },
        })),
      updateEntry: (userId, entryId, patch) =>
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: (state.entriesByUser[userId] ?? []).map((entry) =>
              entry.id === entryId ? { ...entry, ...patch } : entry,
            ),
          },
        })),
      clearEntries: (userId) =>
        set((state) => ({ entriesByUser: { ...state.entriesByUser, [userId]: [] } })),
      removeEntry: (userId, entryId) =>
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: (state.entriesByUser[userId] ?? []).filter((entry) => entry.id !== entryId),
          },
        })),
    }),
    {
      name: 'cooknote-journal',
      storage: createJSONStorage(() => mmkvStateStorage),
      version: 1,
    },
  ),
);
