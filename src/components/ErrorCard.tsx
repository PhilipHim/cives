import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { useApp } from '@/src/context/AppContext';
import { COLORS } from '@/src/themes/rn-tokens';

interface ErrorCardProps {
  onRetry?: () => void;
}

export default function ErrorCard({ onRetry }: ErrorCardProps) {
  const { t } = useApp();

  return (
    <View style={s.card}>
      <AlertTriangle size={24} color={COLORS.error} />
      <Text style={s.title}>{t('analysisFailed')}</Text>
      <Text style={s.hint}>{t('analysisFailedHint')}</Text>
      {onRetry && (
        <Text style={s.retry} onPress={onRetry}>
          {t('retry')}
        </Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.error,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.textDark,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  hint: {
    color: COLORS.mutedDark,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  retry: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
});
