import { access, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const catalogPath = path.join(root, 'assets', 'data', 'recipes.json');
const imageMapPath = path.join(root, 'src', 'utils', 'images.ts');
const additionsPath = path.join(root, 'scripts', 'cooknote-healthy-recipes.json');
const imageDirectory = path.join(root, 'assets', 'images', 'recipes');

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function writeAtomically(filePath, content) {
  const temporaryPath = `${filePath}.cooknote-tmp`;
  await writeFile(temporaryPath, content, 'utf8');
  await rename(temporaryPath, filePath);
}

async function main() {
  const [catalogText, imageMapText, additionsText] = await Promise.all([
    readFile(catalogPath, 'utf8'),
    readFile(imageMapPath, 'utf8'),
    readFile(additionsPath, 'utf8'),
  ]);

  const catalog = JSON.parse(catalogText);
  const additions = JSON.parse(additionsText);

  if (!Array.isArray(catalog) || !Array.isArray(additions)) {
    throw new Error('Le catalogue et le fichier des ajouts doivent contenir des tableaux JSON.');
  }

  const validCategories = new Set(['boisson', 'healthy', 'dessert']);
  const ids = new Set(catalog.map((recipe) => recipe.id));
  const titles = new Set(catalog.map((recipe) => recipe.title.trim().toLocaleLowerCase('fr')));
  const filenames = new Set();

  for (const recipe of additions) {
    if (!recipe.id || !recipe.title || !validCategories.has(recipe.category) || !recipe.image) {
      throw new Error(`Structure ou catégorie invalide pour la recette ${recipe.id ?? '(sans ID)'}.`);
    }
    if (!Array.isArray(recipe.ingredients) || !Array.isArray(recipe.steps)) {
      throw new Error(`Ingrédients ou étapes invalides pour ${recipe.title}.`);
    }
    if (filenames.has(recipe.image)) {
      throw new Error(`Nom d'image dupliqué dans les ajouts : ${recipe.image}`);
    }
    filenames.add(recipe.image);

    const existingRecipe = catalog.find((item) => item.id === recipe.id);
    if (existingRecipe && existingRecipe.title !== recipe.title) {
      throw new Error(`L'identifiant ${recipe.id} existe déjà pour une autre recette.`);
    }
    if (!existingRecipe && titles.has(recipe.title.trim().toLocaleLowerCase('fr'))) {
      throw new Error(`Le titre existe déjà dans le catalogue : ${recipe.title}`);
    }
  }

  const missingImages = [];
  for (const recipe of additions) {
    const imagePath = path.join(imageDirectory, recipe.image);
    if (!(await fileExists(imagePath))) missingImages.push(recipe.image);
  }
  if (missingImages.length > 0) {
    throw new Error(
      'Ajoute d’abord ces 15 fichiers dans assets/images/recipes :\n- ' +
        missingImages.join('\n- '),
    );
  }

  const recipeImagesStart = imageMapText.indexOf('const recipeImages:');
  const categoryImagesStart = imageMapText.indexOf('\n};\n\nconst categoryImages', recipeImagesStart);
  if (recipeImagesStart < 0 || categoryImagesStart < 0) {
    throw new Error('Impossible de localiser le bloc recipeImages dans src/utils/images.ts.');
  }

  const newRecipeImages = additions
    .filter((recipe) => !imageMapText.includes(`'${recipe.image}':`))
    .map(
      (recipe) =>
        `  '${recipe.image}': require('../../assets/images/recipes/${recipe.image}'),`,
    );

  const recipesToAdd = additions.filter((recipe) => !ids.has(recipe.id));
  const updatedCatalog = [...catalog, ...recipesToAdd];
  let updatedImageMap = imageMapText;

  if (newRecipeImages.length > 0) {
    updatedImageMap =
      imageMapText.slice(0, categoryImagesStart) +
      '\n' +
      newRecipeImages.join('\n') +
      imageMapText.slice(categoryImagesStart);
  }

  if (recipesToAdd.length === 0 && newRecipeImages.length === 0) {
    console.log('Les 15 recettes et leurs références d’images sont déjà intégrées.');
    return;
  }

  await writeAtomically(catalogPath, `${JSON.stringify(updatedCatalog, null, 2)}\n`);
  await writeAtomically(imageMapPath, updatedImageMap);

  console.log(`${recipesToAdd.length} recette(s) ajoutée(s) au catalogue.`);
  console.log(`${newRecipeImages.length} référence(s) d’image ajoutée(s) dans src/utils/images.ts.`);
  console.log(`Nouveau total : ${updatedCatalog.length} recettes.`);
}

main().catch((error) => {
  console.error(`Échec : ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
