import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RecipesStackParamList } from './types';
import { MyRecipesScreen } from '@/screens/recipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/recipes/RecipeFormScreen';
import { RecipeDetailScreen } from '@/screens/recipes/RecipeDetailScreen';
const Stack = createNativeStackNavigator<RecipesStackParamList>();
export function RecipesStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen} />
      <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
