import type { ImageSourcePropType } from 'react-native';
import type { Category } from '@/types';
import { resolvePhotoUri } from '@/services/media';

const recipeImages: Record<string, ImageSourcePropType> = {
  'pasta.jpg': require('../../assets/images/recipes/pasta.jpg'),
  'quinoa.jpg': require('../../assets/images/recipes/quinoa.jpg'),
  'salad.jpg': require('../../assets/images/recipes/salad.jpg'),
  'pancakes.jpg': require('../../assets/images/recipes/pancakes.jpg'),
  'smoothie.jpg': require('../../assets/images/recipes/smoothie.jpg'),
  'brownies.jpg': require('../../assets/images/recipes/brownies.jpg'),
  'omelette.jpg': require('../../assets/images/recipes/omelette.jpg'),
  'couscous.jpg': require('../../assets/images/recipes/couscous.jpg'),
};

const categoryImages: Record<Category, ImageSourcePropType> = {
  plat: require('../../assets/images/categories/pasta.jpg'),
  entree: require('../../assets/images/categories/quinoa.jpg'),
  dessert: require('../../assets/images/categories/pancakes.jpg'),
  boisson: require('../../assets/images/categories/smoothie.jpg'),
  'petit-budget': require('../../assets/images/categories/omelette.jpg'),
  vegetarien: require('../../assets/images/categories/vegetarian.jpg'),
};

const fallback = require('../../assets/images/recipes/pasta.jpg') as ImageSourcePropType;

export function getRecipeImage(name: string): ImageSourcePropType {
  if (name.startsWith('file://') || name.startsWith('content://'))
    return { uri: resolvePhotoUri(name) };
  return recipeImages[name] ?? fallback;
}

export function getCategoryImage(category: Category): ImageSourcePropType {
  return categoryImages[category];
}
