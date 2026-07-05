import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { ACCENT } from '@/src/themes/rn-tokens';

interface FeedbackStarsProps {
  value: number;
  onChange: (rating: number) => void;
}

export default function FeedbackStars({ value, onChange }: FeedbackStarsProps) {
  return (
    <View style={s.row} accessibilityRole="adjustable">
      {[1, 2, 3, 4, 5].map((rating) => (
        <Pressable
          key={rating}
          onPress={() => onChange(rating)}
          style={({ pressed }) => [s.starBtn, pressed && s.starPressed]}
          accessibilityLabel={`${rating} stars`}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Star
            size={22}
            color={rating <= value ? ACCENT.primary : '#6B7F76'}
            fill={rating <= value ? ACCENT.primary : 'transparent'}
          />
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  starBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starPressed: {
    transform: [{ scale: 1.15 }],
  },
});
