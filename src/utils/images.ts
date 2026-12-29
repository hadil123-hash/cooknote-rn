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
  'riz-saute-legumes.jpg': require('../../assets/images/recipes/riz-saute-legumes.jpg'),
  'tartines-avocat-oeuf.jpg': require('../../assets/images/recipes/tartines-avocat-oeuf.jpg'),
  'soupe-lentilles-corail.jpg': require('../../assets/images/recipes/soupe-lentilles-corail.jpg'),
  'muffins-myrtilles.jpg': require('../../assets/images/recipes/muffins-myrtilles.jpg'),
  'citronnade-maison.jpg': require('../../assets/images/recipes/citronnade-maison.jpg'),
  'gratin-pommes-terre.jpg': require('../../assets/images/recipes/gratin-pommes-terre.jpg'),
  'cookies-pepites.jpg': require('../../assets/images/recipes/cookies-pepites.jpg'),
  'the-glace-peche.jpg': require('../../assets/images/recipes/the-glace-peche.jpg'),
  'wraps-legumes.jpg': require('../../assets/images/recipes/wraps-legumes.jpg'),
  'poulet-citron-semoule.jpg': require('../../assets/images/recipes/poulet-citron-semoule.jpg'),
  'salade-fruits-coloree.jpg': require('../../assets/images/recipes/salade-fruits-coloree.jpg'),
  'pates-ail-tomate.jpg': require('../../assets/images/recipes/pates-ail-tomate.jpg'),
  'bowl-mediterraneen.jpg': require('../../assets/images/recipes/bowl-mediterraneen.jpg'),
  'omelette-epinards.jpg': require('../../assets/images/recipes/omelette-epinards.jpg'),
  'smoothie-mangue-ananas.png': require('../../assets/images/recipes/smoothie-mangue-ananas.png'),
  'smoothie-vert-pomme-epinards-banane.png': require('../../assets/images/recipes/smoothie-vert-pomme-epinards-banane.png'),
  'smoothie-fruits-rouges-yaourt.png': require('../../assets/images/recipes/smoothie-fruits-rouges-yaourt.png'),
  'overnight-oats-banane-chia.png': require('../../assets/images/recipes/overnight-oats-banane-chia.png'),
  'pancakes-banane-avoine.png': require('../../assets/images/recipes/pancakes-banane-avoine.png'),
  'porridge-pomme-cannelle.png': require('../../assets/images/recipes/porridge-pomme-cannelle.png'),
  'buddha-bowl-patate-douce-pois-chiches.png': require('../../assets/images/recipes/buddha-bowl-patate-douce-pois-chiches.png'),
  'bowl-poulet-quinoa-avocat.png': require('../../assets/images/recipes/bowl-poulet-quinoa-avocat.png'),
  'salade-grecque-legere.png': require('../../assets/images/recipes/salade-grecque-legere.png'),
  'wrap-poulet-crudites-sauce-yaourt.png': require('../../assets/images/recipes/wrap-poulet-crudites-sauce-yaourt.png'),
  'ojja-merguez.png': require('../../assets/images/recipes/ojja-merguez.png'),
  'lablabi-tunisien.png': require('../../assets/images/recipes/lablabi-tunisien.png'),
  'tajine-tunisien.png': require('../../assets/images/recipes/tajine-tunisien.png'),
  'rouz-jerbi.jpg': require('../../assets/images/recipes/rouz-jerbi.jpg'),
  'mloukhia-tunisienne.jpg': require('../../assets/images/recipes/mloukhia-tunisienne.jpg'),
  'kafteji-tunisien.jpg': require('../../assets/images/recipes/kafteji-tunisien.jpg'),
  'slata-mechouia.jpg': require('../../assets/images/recipes/slata-mechouia.jpg'),
  'salade-tunisienne.png': require('../../assets/images/recipes/salade-tunisienne.png'),
  'poisson-charmoula.jpg': require('../../assets/images/recipes/poisson-charmoula.jpg'),
  'makroudh-tunisien.jpg': require('../../assets/images/recipes/makroudh-tunisien.jpg'),
  'assida-zgougou.jpg': require('../../assets/images/recipes/assida-zgougou.jpg'),
  'ananas-coco.jpg': require('../../assets/images/recipes/ananas-coco.jpg'),
  'delio-menthe.jpg': require('../../assets/images/recipes/delio-menthe.jpg'),
  'jus-carotte-gingembre.jpg': require('../../assets/images/recipes/jus-carotte-gingembre.jpg'),
  'pasteque-fraise.jpg': require('../../assets/images/recipes/pasteque-fraise.jpg'),
  'peche-framboise.jpg': require('../../assets/images/recipes/peche-framboise.jpg'),
  'the-glace-hibiscus.jpg': require('../../assets/images/recipes/the-glace-hibiscus.jpg'),
  'bouchees-yaourt-fruits.jpg': require('../../assets/images/recipes/bouchees-yaourt-fruits.jpg'),
  'energy-balls-dattes-amandes.jpg': require('../../assets/images/recipes/energy-balls-dattes-amandes.jpg'),
  'mousse-chocolat-avocat.jpg': require('../../assets/images/recipes/mousse-chocolat-avocat.jpg'),
  'pommes-au-four.jpg': require('../../assets/images/recipes/pommes-au-four.jpg'),
  'crudites-houmous.jpg': require('../../assets/images/recipes/crudites-houmous.jpg'),
  'pois-chiches-grilles.jpg': require('../../assets/images/recipes/pois-chiches-grilles.jpg'),
  'lentilles-legumes-roties.jpg': require('../../assets/images/recipes/lentilles-legumes-roties.jpg'),
  'tofu-brocoli.jpg': require('../../assets/images/recipes/tofu-brocoli.jpg'),
  'saumon-patate-douce.jpg': require('../../assets/images/recipes/saumon-patate-douce.jpg'),
};

const categoryImages: Record<Category, ImageSourcePropType> = {
  plat: require('../../assets/images/recipes/pasta.jpg'),
  entree: require('../../assets/images/recipes/quinoa.jpg'),
  dessert: require('../../assets/images/recipes/pancakes.jpg'),
  boisson: require('../../assets/images/recipes/smoothie-mangue-ananas.png'),
  'petit-budget': require('../../assets/images/recipes/riz-saute-legumes.jpg'),
  vegetarien: require('../../assets/images/recipes/bowl-mediterraneen.jpg'),
  healthy: require('../../assets/images/recipes/buddha-bowl-patate-douce-pois-chiches.png'),
  'petit-dejeuner': require('../../assets/images/recipes/overnight-oats-banane-chia.png'),
  tunisien: require('../../assets/images/recipes/slata-mechouia.jpg'),
};

const fallback = require('../../assets/images/recipes/pasta.jpg') as ImageSourcePropType;

export function getRecipeImage(name: string): ImageSourcePropType {
  if (name.startsWith('file://') || name.startsWith('content://')) return { uri: resolvePhotoUri(name) };
  return recipeImages[name] ?? fallback;
}

export function getCategoryImage(category: Category): ImageSourcePropType {
  return categoryImages[category];
}
