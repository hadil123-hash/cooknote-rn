import { create } from 'zustand';

export type MediaPurpose = 'recipe' | 'journal';
interface MediaState {
  photoUri: string | null;
  photoPurpose: MediaPurpose | null;
  scannedRecipeId: string | null;
  setPhoto: (uri: string, purpose: MediaPurpose) => void;
  setScannedRecipeId: (id: string) => void;
  clearPhoto: () => void;
  clearScannedRecipeId: () => void;
}
export const useMediaStore = create<MediaState>()((set) => ({
  photoUri: null,
  photoPurpose: null,
  scannedRecipeId: null,
  setPhoto: (uri, purpose) => set({ photoUri: uri, photoPurpose: purpose }),
  setScannedRecipeId: (id) => set({ scannedRecipeId: id }),
  clearPhoto: () => set({ photoUri: null, photoPurpose: null }),
  clearScannedRecipeId: () => set({ scannedRecipeId: null }),
}));
