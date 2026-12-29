import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(projectRoot, 'assets', 'data', 'recipes.json');
const additionsPath = path.join(projectRoot, 'scripts', 'cooknote-recipes-additions.json');
const recipesDirectory = path.join(projectRoot, 'assets', 'images', 'recipes');

const imageUpdates = {
  'r-005': 'riz-saute-legumes.jpg',
  'r-009': 'tartines-avocat-oeuf.jpg',
  'r-010': 'soupe-lentilles-corail.jpg',
  'r-011': 'muffins-myrtilles.jpg',
  'r-012': 'citronnade-maison.jpg',
  'r-013': 'gratin-pommes-terre.jpg',
  'r-015': 'cookies-pepites.jpg',
  'r-016': 'the-glace-peche.jpg',
  'r-017': 'wraps-legumes.jpg',
  'r-018': 'poulet-citron-semoule.jpg',
  'r-019': 'salade-fruits-coloree.jpg',
  'r-020': 'pates-ail-tomate.jpg',
  'r-021': 'bowl-mediterraneen.jpg',
  'r-022': 'omelette-epinards.jpg',
};

const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
const additions = JSON.parse(await fs.readFile(additionsPath, 'utf8'));
if (!Array.isArray(catalog) || !Array.isArray(additions)) {
  throw new Error('Le catalogue ou le fichier d’ajouts n’est pas un tableau JSON.');
}

const byId = new Map(catalog.map((recipe) => [recipe.id, recipe]));
for (const [id, image] of Object.entries(imageUpdates)) {
  const existing = byId.get(id);
  if (!existing) throw new Error(`Recette existante introuvable : ${id}`);
  existing.image = image;
}

for (const recipe of additions) {
  if (byId.has(recipe.id)) {
    throw new Error(`Identifiant déjà présent : ${recipe.id}. Aucune modification écrite.`);
  }
  const imagePath = path.join(recipesDirectory, recipe.image);
  await fs.access(imagePath);
  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0 ||
      !Array.isArray(recipe.steps) || recipe.steps.length === 0) {
    throw new Error(`Recette incomplète : ${recipe.title}`);
  }
  catalog.push(recipe);
  byId.set(recipe.id, recipe);
}

for (const recipe of catalog) {
  await fs.access(path.join(recipesDirectory, recipe.image));
}

await fs.writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`Catalogue mis à jour : ${catalog.length} recettes (${additions.length} ajoutées, 14 photos corrigées).`);
