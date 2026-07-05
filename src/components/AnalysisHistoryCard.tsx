import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StoredAnalysis } from '@/src/types';
import UrgencyBadge from '@/src/components/UrgencyBadge';
import { COLORS } from '@/src/themes/rn-tokens';

interface AnalysisHistoryCardProps {
  analysis: StoredAnalysis;
  onPress: () => void;
}

export default function AnalysisHistoryCard({ analysis, onPress }: AnalysisHistoryCardProps) {
  const date = new Date(analysis.date).toLocaleDateString();

  return (
    <Pressable style={s.card} onPress={onPress}>
      <View style={s.row}>
        <UrgencyBadge urgency={analysis.urgency} />
        <Text style={s.date}>{date}</Text>
      </View>
      <Text style={s.title} numberOfLines={2}>
        {analysis.title}
      </Text>
      <Text style={s.summary} numberOfLines={2}>
        {analysis.result.summary}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  date: {
    color: COLORS.mutedDark,
    fontSize: 12,
  },
  title: {
    color: COLORS.textDark,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  summary: {
    color: COLORS.mutedDark,
    fontSize: 14,
    lineHeight: 20,
  },
});
