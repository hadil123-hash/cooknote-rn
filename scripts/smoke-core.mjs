import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(projectRoot, relativePath), 'utf8'));
const recipes = readJson('assets/data/recipes.json');
const requiredCategories = ['plat', 'entree', 'dessert', 'boisson', 'petit-budget'];
const errors = [];

if (!Array.isArray(recipes) || recipes.length < 20) errors.push('Le catalogue doit contenir au moins 20 recettes.');
const ids = new Set();
const categories = new Set();
for (const [index, recipe] of recipes.entries()) {
  if (!recipe || typeof recipe !== 'object') { errors.push(`Recette invalide à l'index ${index}.`); continue; }
  if (!recipe.id || ids.has(recipe.id)) errors.push(`Identifiant absent ou dupliqué à l'index ${index}.`);
  ids.add(recipe.id);
  categories.add(recipe.category);
  if (!recipe.title || !recipe.image || !Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0 || !Array.isArray(recipe.steps) || recipe.steps.length === 0) {
    errors.push(`Données incomplètes pour ${recipe.id ?? `index ${index}`}.`);
  }
  for (const ingredient of recipe.ingredients ?? []) {
    if (!ingredient.name || !ingredient.unit || !Number.isFinite(ingredient.quantity) || ingredient.quantity <= 0) {
      errors.push(`Ingrédient invalide dans ${recipe.id}.`);
    }
  }
  const recipeImage = path.join(projectRoot, 'assets/images/recipes', recipe.image);
  if (!recipe.image.startsWith('file://') && !fs.existsSync(recipeImage)) errors.push(`Image de recette absente : ${recipe.image}.`);
}
for (const category of requiredCategories) {
  if (!categories.has(category)) errors.push(`Catégorie obligatoire absente : ${category}.`);
}
if (categories.size < 5) errors.push('Le catalogue doit couvrir au moins cinq catégories.');

const categoryImages = ['pasta.jpg', 'quinoa.jpg', 'pancakes.jpg', 'smoothie.jpg', 'omelette.jpg', 'vegetarian.jpg'];
for (const image of categoryImages) {
  if (!fs.existsSync(path.join(projectRoot, 'assets/images/categories', image))) errors.push(`Image de catégorie absente : ${image}.`);
}
if (!fs.existsSync(path.join(projectRoot, 'assets/brand/illustrations/chef-mascot.png'))) errors.push('Mascotte CookNote absente.');

const iconSource = fs.readFileSync(path.join(projectRoot, 'src/components/atoms/Icon.tsx'), 'utf8');
for (const match of iconSource.matchAll(/assets\/icons\/([^']+\.png)/g)) {
  if (!fs.existsSync(path.join(projectRoot, 'assets/icons', match[1]))) errors.push(`Icône absente : ${match[1]}.`);
}

const sourceFiles = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (/\.(ts|tsx)$/.test(entry.name)) sourceFiles.push(target);
  }
}
walk(path.join(projectRoot, 'src'));
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (/\bany\b/.test(content)) errors.push(`Mot-clé any détecté : ${path.relative(projectRoot, file)}.`);
  if (/\bfetch\s*\(/.test(content) || /\baxios\b/i.test(content)) errors.push(`Appel réseau détecté : ${path.relative(projectRoot, file)}.`);
}

if (errors.length > 0) {
  console.error('CookNote smoke check: ÉCHEC');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('CookNote smoke check: OK');
console.log(`- ${recipes.length} recettes, ${categories.size} catégories, IDs uniques.`);
console.log(`- ${categoryImages.length} visuels de catégories, mascotte et pack d'icônes présents.`);
console.log(`- ${sourceFiles.length} fichiers TypeScript vérifiés : aucun any, fetch ou axios.`);
