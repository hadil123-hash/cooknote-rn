import type { Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';

const EXPORT_FORMAT = 'cooknote-recipes';
const EXPORT_VERSION = 1;

interface RecipeExportPayload {
  format: typeof EXPORT_FORMAT;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  recipes: Recipe[];
}

/** Produit un JSON versionné qui ne contient que les recettes fournies. */
export function serializeRecipeCollection(
  recipes: Recipe[],
  exportedAt = new Date().toISOString(),
): string {
  const payload: RecipeExportPayload = {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt,
    recipes,
  };
  return JSON.stringify(payload, null, 2);
}

/** Valide le contenu importé avant toute modification du store local. */
export function parseRecipeCollectionJson(content: string): Recipe[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content) as unknown;
  } catch {
    throw new Error('Le fichier ne contient pas un JSON valide.');
  }

  let values: unknown[];
  if (Array.isArray(parsed)) {
    // Accepte également un tableau de recettes brut pour faciliter l'import de sauvegardes simples.
    values = parsed;
  } else if (typeof parsed === 'object' && parsed !== null) {
    const payload = parsed as Record<string, unknown>;
    if (payload.format !== EXPORT_FORMAT || payload.version !== EXPORT_VERSION) {
      throw new Error('Format CookNote inconnu ou version JSON non prise en charge.');
    }
    if (!Array.isArray(payload.recipes)) {
      throw new Error('Le fichier JSON ne contient pas de tableau « recipes ».');
    }
    values = payload.recipes;
  } else {
    throw new Error('Le JSON doit contenir une collection de recettes.');
  }

  if (values.length === 0) {
    throw new Error('Le fichier ne contient aucune recette.');
  }

  const seenIds = new Set<string>();
  const recipes: Recipe[] = [];
  values.forEach((value, index) => {
    if (!isRecipe(value)) {
      throw new Error(`La recette n°${index + 1} est invalide (champs ou valeurs incorrects).`);
    }
    if (seenIds.has(value.id)) {
      throw new Error(`Le fichier contient plusieurs fois l'identifiant « ${value.id} ».`);
    }
    seenIds.add(value.id);
    recipes.push(value);
  });
  return recipes;
}
