import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppTabsParamList } from './types';
import { DiscoverStack } from './DiscoverStack';
import { RecipesStack } from './RecipesStack';
import { JournalStack } from './JournalStack';
import { ShoppingScreen } from '@/screens/shopping/ShoppingScreen';
import { useTheme } from '@/theme/ThemeContext';
import { Icon, type IconName } from '@/components/atoms/Icon';

const Tab = createBottomTabNavigator<AppTabsParamList>();
const tabs: Record<keyof AppTabsParamList, { label: string; icon: IconName }> = {
  DiscoverTab: { label: 'Découvrir', icon: 'home' },
  RecipesTab: { label: 'Mes recettes', icon: 'heart' },
  ShoppingTab: { label: 'Courses', icon: 'shopping-cart' },
  JournalTab: { label: 'Carnet', icon: 'book-open' },
};

export function MainTabs(): React.JSX.Element {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets(); // hauteur des boutons système du téléphone
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.primaryDark,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          height: 68 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 7,
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          elevation: 10,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarIcon: ({ color, focused }) => (
          <Icon name={tabs[route.name].icon} size={focused ? 23 : 21} color={color} />
        ),
        tabBarLabel: tabs[route.name].label,
      })}
    >
      <Tab.Screen name="DiscoverTab" component={DiscoverStack} />
      <Tab.Screen name="RecipesTab" component={RecipesStack} />
      <Tab.Screen name="ShoppingTab" component={ShoppingScreen} />
      <Tab.Screen name="JournalTab" component={JournalStack} />
    </Tab.Navigator>
  );
}
