import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import AnalysisResultView from '@/src/components/AnalysisResultView';
import ErrorCard from '@/src/components/ErrorCard';
import {
  getAnalysisById,
  getCheckedActions,
  saveCheckedActions,
} from '@/src/services/storage';
import type { StoredAnalysis } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

export default function AnalysisDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<StoredAnalysis | null>(null);
  const [checkedActions, setCheckedActions] = useState<boolean[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      if (!id) return;
      const item = await getAnalysisById(id);
      setAnalysis(item);
      if (item) {
        const saved = await getCheckedActions(id);
        setCheckedActions(
          saved.length > 0
            ? saved
            : item.result.required_actions.map(() => false),
        );
      }
      setLoading(false);
    })();
  }, [id]);

  const onToggleAction = useCallback(
    async (index: number) => {
      if (!id) return;
      setCheckedActions((prev) => {
        const next = [...prev];
        next[index] = !next[index];
        void saveCheckedActions(id, next);
        return next;
      });
    },
    [id],
  );

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} hitSlop={8}>
          <ArrowLeft size={22} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>
          {analysis?.title ?? ''}
        </Text>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {loading ? null : !analysis ? (
          <ErrorCard onRetry={() => router.back()} />
        ) : (
          <AnalysisResultView
            result={analysis.result}
            checkedActions={checkedActions}
            onToggleAction={onToggleAction}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: ACCENT.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: COLORS.textDark,
    fontSize: 17,
    fontWeight: '700',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
});
