import { deletePhotoFiles } from '@/services/media';
import { useAuthStore } from './useAuthStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { useRecipesStore } from './useRecipesStore';
import { useShoppingStore } from './useShoppingStore';

/**
 * BONUS — suppression du compte ET de toutes ses données (stores + photos copiées).
 * Dans un fichier à part pour éviter une dépendance circulaire avec useAuthStore.
 */
export async function deleteAccountAndData(userId: string): Promise<void> {
  const journalPhotos = (useJournalStore.getState().entriesByUser[userId] ?? [])
    .map((entry) => entry.photoUri)
    .filter((uri): uri is string => typeof uri === 'string' && uri.length > 0);
  const recipePhotos = (useRecipesStore.getState().personalByUser[userId] ?? [])
    .map((recipe) => recipe.image)
    .filter((image) => image.startsWith('file://'));

  useFavoritesStore.getState().clearFavorites(userId);
  useShoppingStore.getState().clearAll(userId);
  useJournalStore.getState().clearEntries(userId);
  useRecipesStore.getState().clearPersonalRecipes(userId);
  useAuthStore.getState().removeAccount(userId);

  await deletePhotoFiles([...journalPhotos, ...recipePhotos]);
}
