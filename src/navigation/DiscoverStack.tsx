import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from './types';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { CategoriesScreen } from '@/screens/discover/CategoriesScreen';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';
import { RecipeDetailScreen } from '@/screens/recipes/RecipeDetailScreen';
const Stack = createNativeStackNavigator<DiscoverStackParamList>();
export function DiscoverStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Discover" component={DiscoverScreen} />
      <Stack.Screen name="Categories" component={CategoriesScreen} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
