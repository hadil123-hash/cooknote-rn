import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
interface RatingStarsProps {
  value: number;
  onChange?: (value: 1 | 2 | 3 | 4 | 5) => void;
  size?: 'sm' | 'md';
}
export function RatingStars({ value, onChange, size = 'md' }: RatingStarsProps): React.JSX.Element {
  return (
    <View
      accessibilityLabel={`Note : ${value} sur 5`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const content = (
          <AppText
            size={size === 'md' ? 'xl' : 'sm'}
            style={{ color: star <= value ? '#E8A849' : '#D9D2DF' }}
          >
            ★
          </AppText>
        );
        return onChange ? (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={`${star} étoile${star > 1 ? 's' : ''}`}
            onPress={() => onChange(star as 1 | 2 | 3 | 4 | 5)}
          >
            {content}
          </Pressable>
        ) : (
          <View key={star}>{content}</View>
        );
      })}
    </View>
  );
}
