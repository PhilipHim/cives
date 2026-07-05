import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send } from 'lucide-react-native';
import ChatResponseCard from '@/src/components/ChatResponseCard';
import ErrorCard from '@/src/components/ErrorCard';
import UpgradeModal from '@/src/components/UpgradeModal';
import { useToast } from '@/src/components/Toast';
import { useApp } from '@/src/context/AppContext';
import { askBureaucracyQuestion } from '@/src/services/geminiService';
import { incrementQuestions } from '@/src/services/storage';
import type { ChatMessage } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

export default function FragenScreen() {
  const { showToast } = useToast();
  const { t, language, canQuestion, refreshUsage } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [upgradeVisible, setUpgradeVisible] = useState(false);

  const sendQuestion = useCallback(async () => {
    const question = input.trim();
    if (!question || loading) return;

    if (!canQuestion) {
      setUpgradeVisible(true);
      return;
    }

    const messageId = `msg_${Date.now()}`;
    const pending: ChatMessage = {
      id: messageId,
      question,
      response: null,
      error: false,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, pending]);
    setInput('');
    setLoading(true);

    try {
      const response = await askBureaucracyQuestion(question, language);
      await incrementQuestions();
      await refreshUsage();
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, response, error: false } : m)),
      );
    } catch (err) {
      const code = err instanceof Error ? err.message : 'network_error';
      if (code === 'api_key_missing') {
        showToast(t('apiKeyMissing'), 'error');
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, error: true } : m)),
      );
    } finally {
      setLoading(false);
    }
  }, [canQuestion, input, language, loading, refreshUsage, showToast, t]);

  const handleUpgrade = () => {
    setUpgradeVisible(false);
    showToast(t('comingSoon'));
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={s.title}>{t('questionsTitle')}</Text>
          <Text style={s.subtitle}>{t('questionsSubtitle')}</Text>

          {messages.map((msg) => (
            <View key={msg.id} style={s.messageBlock}>
              <View style={s.questionBubble}>
                <Text style={s.questionText}>{msg.question}</Text>
              </View>
              {msg.error ? (
                <ErrorCard />
              ) : msg.response ? (
                <ChatResponseCard response={msg.response} />
              ) : (
                <View style={s.loadingRow}>
                  <ActivityIndicator color={ACCENT.primary} />
                </View>
              )}
            </View>
          ))}
        </ScrollView>

        <View style={s.inputRow}>
          <TextInput
            style={s.input}
            value={input}
            onChangeText={setInput}
            placeholder={t('questionPlaceholder')}
            placeholderTextColor={COLORS.muted}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[s.sendBtn, (!input.trim() || loading) && s.sendBtnDisabled]}
            onPress={sendQuestion}
            disabled={!input.trim() || loading}
            activeOpacity={0.85}
          >
            <Send size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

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
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.mutedDark,
    marginBottom: 20,
    lineHeight: 20,
  },
  messageBlock: {
    marginBottom: 20,
    gap: 10,
  },
  questionBubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    backgroundColor: ACCENT.primary,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    padding: 14,
  },
  questionText: {
    color: COLORS.white,
    fontSize: 15,
    lineHeight: 22,
  },
  loadingRow: {
    padding: 16,
    alignItems: 'flex-start',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 16,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.cardDark,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: COLORS.bgDark,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textDark,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ACCENT.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
});
