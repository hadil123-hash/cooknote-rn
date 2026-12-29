import React from 'react';
import { AppLayout } from '@/components/templates/AppLayout';
import { CategoryGrid } from '@/components/organisms/CategoryGrid';
import { ScreenHeader } from '@/components/organisms/ScreenHeader';
import type { CategoriesScreenProps } from '@/navigation/types';

/** Grille des catégories (FlatList à 2 colonnes) → liste des recettes de la catégorie. */
export function CategoriesScreen({ navigation }: CategoriesScreenProps): React.JSX.Element {
  return (
    <AppLayout>
      <ScreenHeader title="Catégories" onBack={() => navigation.goBack()} />
      <CategoryGrid onSelect={(category) => navigation.navigate('Category', { category })} />
    </AppLayout>
  );
}
