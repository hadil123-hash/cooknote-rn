import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { Category } from '@/types';
import type { MediaPurpose } from '@/store/useMediaStore';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};
export type DiscoverStackParamList = {
  Discover: undefined;
  Categories: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};
export type RecipesStackParamList = {
  MyRecipes: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};
export type JournalStackParamList = {
  Journal: undefined;
  JournalForm: undefined;
  JournalDetail: { entryId: string };
};
export type AppTabsParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList> | undefined;
  RecipesTab: NavigatorScreenParams<RecipesStackParamList> | undefined;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList> | undefined;
};
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  Main: NavigatorScreenParams<AppTabsParamList> | undefined;
  Profile: undefined;
  Camera: { purpose: MediaPurpose };
  QRScanner: undefined;
};
export type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;
export type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;
export type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;
export type DiscoverScreenProps = NativeStackScreenProps<DiscoverStackParamList, 'Discover'>;
export type CategoriesScreenProps = NativeStackScreenProps<DiscoverStackParamList, 'Categories'>;
export type CategoryScreenProps = NativeStackScreenProps<DiscoverStackParamList, 'Category'>;
export type DiscoverRecipeDetailProps = NativeStackScreenProps<
  DiscoverStackParamList,
  'RecipeDetail'
>;
export type RecipesScreenProps = NativeStackScreenProps<RecipesStackParamList, 'MyRecipes'>;
export type RecipeFormScreenProps = NativeStackScreenProps<RecipesStackParamList, 'RecipeForm'>;
export type RecipesRecipeDetailProps = NativeStackScreenProps<
  RecipesStackParamList,
  'RecipeDetail'
>;
export type JournalScreenProps = NativeStackScreenProps<JournalStackParamList, 'Journal'>;
export type JournalFormScreenProps = NativeStackScreenProps<JournalStackParamList, 'JournalForm'>;
export type JournalDetailScreenProps = NativeStackScreenProps<
  JournalStackParamList,
  'JournalDetail'
>;
export type ShoppingScreenProps = BottomTabScreenProps<AppTabsParamList, 'ShoppingTab'>;
