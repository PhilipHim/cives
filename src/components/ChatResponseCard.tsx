import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Lightbulb } from 'lucide-react-native';
import type { ChatResponse } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

interface ChatResponseCardProps {
  response: ChatResponse;
}

export default function ChatResponseCard({ response }: ChatResponseCardProps) {
  const { t } = useApp();

  return (
    <View style={s.card}>
      <Text style={s.sectionLabel}>{t('answer')}</Text>
      <Text style={s.answer}>{response.answer}</Text>

      {response.steps.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>{t('steps')}</Text>
          {response.steps.map((step, index) => (
            <Text key={`${step}-${index}`} style={s.listItem}>
              {index + 1}. {step}
            </Text>
          ))}
        </View>
      )}

      {response.documents.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>{t('documents')}</Text>
          {response.documents.map((doc) => (
            <Text key={doc} style={s.listItem}>
              - {doc}
            </Text>
          ))}
        </View>
      )}

      <View style={s.tipBox}>
        <Lightbulb size={18} color={ACCENT.primary} />
        <View style={s.tipContent}>
          <Text style={s.sectionLabel}>{t('tip')}</Text>
          <Text style={s.tipText}>{response.tip}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ACCENT.border,
    padding: 16,
    gap: 12,
  },
  sectionLabel: {
    color: ACCENT.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  answer: {
    color: COLORS.textDark,
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    marginTop: 4,
  },
  listItem: {
    color: COLORS.textDark,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4,
  },
  tipBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: ACCENT.soft,
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  tipContent: {
    flex: 1,
  },
  tipText: {
    color: COLORS.textDark,
    fontSize: 14,
    lineHeight: 20,
  },
});
