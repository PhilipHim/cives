import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Share2 } from 'lucide-react-native';
import AnalysisResultView from '@/src/components/AnalysisResultView';
import ErrorCard from '@/src/components/ErrorCard';
import LoadingOverlay from '@/src/components/LoadingOverlay';
import UpgradeModal from '@/src/components/UpgradeModal';
import WiderspruchModal from '@/src/components/WiderspruchModal';
import { useToast } from '@/src/components/Toast';
import { useApp } from '@/src/context/AppContext';
import { generateWiderspruch } from '@/src/services/geminiService';
import { exportAnalysisPdf } from '@/src/services/exportService';
import {
  getAnalysisById,
  getCheckedActions,
  getCheckedDocuments,
  saveCheckedActions,
  saveCheckedDocuments,
} from '@/src/services/storage';
import type { StoredAnalysis } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

export default function AnalysisDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const { t, isPro } = useApp();
  const [analysis, setAnalysis] = useState<StoredAnalysis | null>(null);
  const [checkedActions, setCheckedActions] = useState<boolean[]>([]);
  const [checkedDocuments, setCheckedDocuments] = useState<boolean[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [upgradeVisible, setUpgradeVisible] = useState(false);
  const [objectionVisible, setObjectionVisible] = useState(false);
  const [objectionText, setObjectionText] = useState<string | null>(null);
  const [objectionLoading, setObjectionLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      if (!id) return;
      const item = await getAnalysisById(id);
      setAnalysis(item);
      if (item) {
        const savedActions = await getCheckedActions(id);
        setCheckedActions(
          savedActions.length > 0
            ? savedActions
            : item.result.required_actions.map(() => false),
        );
        const savedDocs = await getCheckedDocuments(id);
        setCheckedDocuments(
          savedDocs.length > 0
            ? savedDocs
            : item.result.required_documents.map(() => false),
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

  const onToggleDocument = useCallback(
    async (index: number) => {
      if (!id) return;
      setCheckedDocuments((prev) => {
        const next = [...prev];
        next[index] = !next[index];
        void saveCheckedDocuments(id, next);
        return next;
      });
    },
    [id],
  );

  const handleComposeObjection = useCallback(async () => {
    if (!analysis) return;
    if (!isPro) {
      setUpgradeVisible(true);
      return;
    }

    setObjectionVisible(true);
    setObjectionText(null);
    setObjectionLoading(true);

    try {
      const text = await generateWiderspruch(analysis.result);
      setObjectionText(text);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'network_error';
      if (code === 'api_key_missing') {
        showToast(t('apiKeyMissing'), 'error');
      } else {
        showToast(t('networkError'), 'error');
      }
      setObjectionVisible(false);
    } finally {
      setObjectionLoading(false);
    }
  }, [analysis, isPro, showToast, t]);

  const handleExport = useCallback(async () => {
    if (!analysis) return;
    setExporting(true);
    try {
      await exportAnalysisPdf(analysis, t);
    } catch {
      showToast(t('exportFailed'), 'error');
    } finally {
      setExporting(false);
    }
  }, [analysis, showToast, t]);

  const handleUpgrade = () => {
    setUpgradeVisible(false);
    showToast(t('comingSoon'));
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} hitSlop={8}>
          <ArrowLeft size={22} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>
          {analysis?.title ?? ''}
        </Text>
        {analysis && (
          <TouchableOpacity onPress={handleExport} style={s.exportBtn} hitSlop={8}>
            <Share2 size={20} color={ACCENT.primary} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {loading ? null : !analysis ? (
          <ErrorCard onRetry={() => router.back()} />
        ) : (
          <AnalysisResultView
            result={analysis.result}
            checkedActions={checkedActions}
            onToggleAction={onToggleAction}
            checkedDocuments={checkedDocuments}
            onToggleDocument={onToggleDocument}
            onComposeObjection={handleComposeObjection}
          />
        )}
      </ScrollView>

      {exporting && <LoadingOverlay message={t('exportGenerating')} />}
      <WiderspruchModal
        visible={objectionVisible}
        text={objectionText}
        loading={objectionLoading}
        onClose={() => setObjectionVisible(false)}
        onCopied={() => showToast(t('copiedToClipboard'))}
      />
      <UpgradeModal
        visible={upgradeVisible}
        onClose={() => setUpgradeVisible(false)}
        onUpgrade={handleUpgrade}
      />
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
  exportBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: ACCENT.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
});
