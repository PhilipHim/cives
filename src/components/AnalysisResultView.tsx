import React, { useState } from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';
import { Check, ChevronDown, ChevronUp, FileText } from 'lucide-react-native';
import type { LetterAnalysis } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { daysUntilDeadline } from '@/src/lib/validate';
import UrgencyBadge from '@/src/components/UrgencyBadge';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface AnalysisResultViewProps {
  result: LetterAnalysis;
  checkedActions: boolean[];
  onToggleAction: (index: number) => void;
  checkedDocuments: boolean[];
  onToggleDocument: (index: number) => void;
  onComposeObjection?: () => void;
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function AnalysisResultView({
  result,
  checkedActions,
  onToggleAction,
  checkedDocuments,
  onToggleDocument,
  onComposeObjection,
}: AnalysisResultViewProps) {
  const { t } = useApp();
  const [consequencesOpen, setConsequencesOpen] = useState(false);
  const [expandedTerm, setExpandedTerm] = useState<number | null>(null);

  const days = daysUntilDeadline(result.deadline);
  let deadlineLabel = t('noDeadline');
  if (days !== null) {
    if (days === 0) deadlineLabel = t('today');
    else if (days > 0) deadlineLabel = t('daysLeft', { n: days });
    else deadlineLabel = t('daysOverdue', { n: Math.abs(days) });
  }

  const toggleConsequences = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setConsequencesOpen((v) => !v);
  };

  return (
    <View style={s.wrap}>
      <View style={s.headerRow}>
        <UrgencyBadge urgency={result.urgency} />
        <Text style={s.department}>{result.department}</Text>
      </View>

      <SectionCard title={t('summary')}>
        <Text style={s.body}>{result.summary}</Text>
      </SectionCard>

      <SectionCard title={t('deadline')}>
        <Text style={s.deadline}>{deadlineLabel}</Text>
        {result.deadline && <Text style={s.deadlineDate}>{result.deadline}</Text>}
      </SectionCard>

      <SectionCard title={t('requiredActions')}>
        {result.required_actions.map((action, index) => {
          const checked = checkedActions[index] ?? false;
          return (
            <Pressable
              key={`${action}-${index}`}
              style={s.actionRow}
              onPress={() => onToggleAction(index)}
            >
              <View style={[s.checkbox, checked && s.checkboxChecked]}>
                {checked && <Check size={14} color={COLORS.white} />}
              </View>
              <Text style={[s.actionText, checked && s.actionTextChecked]}>
                {index + 1}. {action}
              </Text>
            </Pressable>
          );
        })}
      </SectionCard>

      {result.required_documents.length > 0 && (
        <SectionCard title={t('requiredDocuments')}>
          <Text style={s.progress}>
            {t('documentsProgress', {
              ready: checkedDocuments.filter(Boolean).length,
              total: result.required_documents.length,
            })}
          </Text>
          {result.required_documents.map((doc, index) => {
            const checked = checkedDocuments[index] ?? false;
            return (
              <Pressable
                key={`${doc}-${index}`}
                style={s.actionRow}
                onPress={() => onToggleDocument(index)}
              >
                <View style={[s.checkbox, checked && s.checkboxChecked]}>
                  {checked && <Check size={14} color={COLORS.white} />}
                </View>
                <Text style={[s.actionText, checked && s.actionTextChecked]}>{doc}</Text>
              </Pressable>
            );
          })}
        </SectionCard>
      )}

      {onComposeObjection && (
        <TouchableOpacity style={s.objectionBtn} onPress={onComposeObjection} activeOpacity={0.85}>
          <FileText size={20} color={COLORS.white} />
          <Text style={s.objectionBtnText}>{t('widerspruchVerfassen')}</Text>
        </TouchableOpacity>
      )}

      <Pressable style={s.card} onPress={toggleConsequences}>
        <View style={s.collapsibleHeader}>
          <Text style={s.cardTitle}>{t('consequences')}</Text>
          {consequencesOpen ? (
            <ChevronUp size={18} color={COLORS.mutedDark} />
          ) : (
            <ChevronDown size={18} color={COLORS.mutedDark} />
          )}
        </View>
        {consequencesOpen && <Text style={s.body}>{result.consequences}</Text>}
      </Pressable>

      {result.bureaucratic_terms.length > 0 && (
        <SectionCard title={t('bureaucraticTerms')}>
          {result.bureaucratic_terms.map((term, index) => {
            const open = expandedTerm === index;
            return (
              <Pressable
                key={`${term.term}-${index}`}
                style={s.termRow}
                onPress={() => setExpandedTerm(open ? null : index)}
              >
                <View style={s.termHeader}>
                  <Text style={s.termTitle}>{term.term}</Text>
                  {open ? (
                    <ChevronUp size={16} color={ACCENT.primary} />
                  ) : (
                    <ChevronDown size={16} color={ACCENT.primary} />
                  )}
                </View>
                {open && <Text style={s.termBody}>{term.simple_explanation}</Text>}
              </Pressable>
            );
          })}
        </SectionCard>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  department: {
    color: COLORS.textDark,
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  cardTitle: {
    color: ACCENT.primary,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  body: {
    color: COLORS.textDark,
    fontSize: 15,
    lineHeight: 22,
  },
  deadline: {
    color: COLORS.textDark,
    fontSize: 18,
    fontWeight: '700',
  },
  deadlineDate: {
    color: COLORS.mutedDark,
    fontSize: 13,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: ACCENT.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: ACCENT.primary,
    borderColor: ACCENT.primary,
  },
  actionText: {
    color: COLORS.textDark,
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  actionTextChecked: {
    textDecorationLine: 'line-through',
    color: COLORS.mutedDark,
  },
  listItem: {
    color: COLORS.textDark,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4,
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  termRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 10,
  },
  termHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  termTitle: {
    color: COLORS.textDark,
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  termBody: {
    color: COLORS.mutedDark,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  progress: {
    color: COLORS.mutedDark,
    fontSize: 13,
    marginBottom: 8,
  },
  objectionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: ACCENT.primary,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 4,
  },
  objectionBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
