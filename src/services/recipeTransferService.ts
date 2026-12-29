import * as RNFS from '@dr.pogodin/react-native-fs';
import { keepLocalCopy, pick, saveDocuments } from '@react-native-documents/picker';
import type { Recipe } from '@/types';
import { parseRecipeCollectionJson, serializeRecipeCollection } from '@/utils/recipeJson';

const toFilePath = (uri: string): string => (uri.startsWith('file://') ? uri.slice(7) : uri);

/** Ouvre la boîte de dialogue native « Enregistrer sous » pour créer un vrai fichier .json. */
export async function exportRecipesJsonFile(recipes: Recipe[]): Promise<void> {
  if (recipes.length === 0) {
    throw new Error('Il n’y a aucune recette personnelle à exporter.');
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `CookNote-recettes-${stamp}.json`;
  const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
  await RNFS.writeFile(filePath, serializeRecipeCollection(recipes), 'utf8');

  try {
    await saveDocuments({
      sourceUris: [`file://${filePath}`],
      copy: true,
      mimeType: 'application/json',
      fileName,
    });
  } finally {
    try {
      if (await RNFS.exists(filePath)) await RNFS.unlink(filePath);
    } catch {
      // Le fichier temporaire sera supprimé automatiquement avec le cache de l'application.
    }
  }
}

/** Sélectionne un fichier .json, le copie dans l'espace privé puis le valide entièrement. */
export async function importRecipesJsonFile(): Promise<Recipe[]> {
  const [selected] = await pick({ type: ['application/json'] });
  if (!selected) throw new Error('Aucun fichier sélectionné.');

  const [copy] = await keepLocalCopy({
    files: [{ uri: selected.uri, fileName: selected.name ?? 'cooknote-import.json' }],
    destination: 'documentDirectory',
  });
  if (!copy || copy.status !== 'success') {
    throw new Error('Impossible de lire le fichier sélectionné.');
  }

  const json = await RNFS.readFile(toFilePath(copy.localUri), 'utf8');
  return parseRecipeCollectionJson(json);
}
