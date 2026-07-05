import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { UrgencyLevel } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { COLORS } from '@/src/themes/rn-tokens';

interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
}

export default function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  const { t } = useApp();
  const config = {
    high: { bg: COLORS.urgencyHigh, label: t('urgencyHigh') },
    medium: { bg: COLORS.urgencyMedium, label: t('urgencyMedium') },
    low: { bg: COLORS.urgencyLow, label: t('urgencyLow') },
  }[urgency];

  return (
    <View style={[s.badge, { backgroundColor: config.bg }]}>
      <Text style={s.text}>{config.label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  text: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
