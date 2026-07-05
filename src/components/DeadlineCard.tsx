import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useApp } from '@/src/context/AppContext';
import { daysUntilDeadline, deadlineUrgency } from '@/src/lib/validate';
import type { StoredAnalysis } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

interface DeadlineCardProps {
  analysis: StoredAnalysis;
  onPress: () => void;
}

export default function DeadlineCard({ analysis, onPress }: DeadlineCardProps) {
  const { t } = useApp();
  const days = daysUntilDeadline(analysis.result.deadline);
  if (days === null || !analysis.result.deadline) return null;

  const urgency = deadlineUrgency(days);
  const badgeColor =
    urgency === 'critical'
      ? COLORS.urgencyHigh
      : urgency === 'warning'
        ? COLORS.urgencyMedium
        : COLORS.urgencyLow;

  let daysLabel = t('daysLeft', { n: days });
  if (days === 0) daysLabel = t('today');
  else if (days < 0) daysLabel = t('daysOverdue', { n: Math.abs(days) });

  return (
    <Pressable style={s.card} onPress={onPress}>
      <View style={s.row}>
        <View style={s.info}>
          <Text style={s.department} numberOfLines={1}>
            {analysis.result.department}
          </Text>
          <Text style={s.date}>{analysis.result.deadline}</Text>
          <Text style={s.days}>{daysLabel}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: badgeColor }]}>
          <Text style={s.badgeText}>{days <= 7 ? '!' : days <= 30 ? '~' : 'OK'}</Text>
        </View>
        <ChevronRight size={18} color={COLORS.mutedDark} />
      </View>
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
    alignItems: 'center',
    gap: 12,
  },
  info: {
    flex: 1,
  },
  department: {
    color: COLORS.textDark,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  date: {
    color: COLORS.mutedDark,
    fontSize: 13,
  },
  days: {
    color: ACCENT.primary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
});
