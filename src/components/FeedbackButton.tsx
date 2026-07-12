import React, { useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MessageSquare, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FeedbackStars from '@/src/components/FeedbackStars';
import { useToast } from '@/src/components/Toast';
import { useApp } from '@/src/context/AppContext';
import { COLORS, FEEDBACK_ACCENT } from '@/src/themes/rn-tokens';

const FEEDBACK_EMAIL = 'feedbackjph@gmail.com';
const MIN_CHARS = 10;
const MAX_CHARS = 500;

export default function FeedbackButton() {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(0);
  const [touched, setTouched] = useState(false);

  const trimmed = text.trim();
  const isValid = trimmed.length >= MIN_CHARS && trimmed.length <= MAX_CHARS;

  const reset = () => {
    setText('');
    setRating(0);
    setTouched(false);
  };

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  const handleSend = async () => {
    setTouched(true);
    if (!isValid) return;

    const stars = rating > 0 ? `${rating}/5` : '—';
    const subject = encodeURIComponent(`Acheron Feedback (${stars})`);
    const body = encodeURIComponent(
      [rating > 0 ? `Rating: ${rating}/5` : null, '', trimmed].filter(Boolean).join('\n'),
    );

    try {
      await Linking.openURL(`mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`);
      handleClose();
      showToast(t('feedbackThanks'));
    } catch {
      showToast(t('feedbackError'), 'error');
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[s.fab, { bottom: 100 + insets.bottom, backgroundColor: FEEDBACK_ACCENT.primary }]}
        onPress={() => setOpen(true)}
        activeOpacity={0.85}
        accessibilityLabel={t('feedbackTitle')}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MessageSquare size={24} color={COLORS.bgDark} strokeWidth={1.5} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={handleClose}>
        <Pressable style={s.backdrop} onPress={handleClose}>
          <Pressable style={s.cardFrame} onPress={(e) => e.stopPropagation()}>
            <View style={s.cardInner}>
              <Text style={s.title}>{t('feedbackTitle')}</Text>

              <View style={s.textareaWrap}>
                <TextInput
                  value={text}
                  onChangeText={(v) => setText(v.slice(0, MAX_CHARS))}
                  onBlur={() => setTouched(true)}
                  placeholder={t('feedbackPlaceholder')}
                  placeholderTextColor={COLORS.mutedDark}
                  multiline
                  maxLength={MAX_CHARS}
                  style={[
                    s.textarea,
                    touched && !isValid && trimmed.length > 0 && s.textareaError,
                  ]}
                />
                <Text style={[s.counter, text.length >= MAX_CHARS && s.counterMax]}>
                  {text.length}/{MAX_CHARS}
                </Text>
              </View>

              <View style={s.starsRow}>
                <FeedbackStars value={rating} onChange={setRating} />
              </View>

              <View style={s.sendRow}>
                <View style={s.sendSpacer} />
                <TouchableOpacity
                  style={[s.sendBtn, touched && !isValid && s.sendBtnDisabled]}
                  onPress={handleSend}
                  activeOpacity={0.85}
                >
                  <Send size={22} color={COLORS.bgDark} strokeWidth={1.5} />
                </TouchableOpacity>
              </View>

              {touched && trimmed.length > 0 && trimmed.length < MIN_CHARS && (
                <Text style={s.errorText}>{t('feedbackMinChars', { n: MIN_CHARS })}</Text>
              )}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    zIndex: 60,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: FEEDBACK_ACCENT.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: 24,
  },
  cardFrame: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: FEEDBACK_ACCENT.border,
    overflow: 'hidden',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  cardInner: {
    backgroundColor: COLORS.cardInner,
    padding: 12,
    gap: 8,
  },
  title: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
    paddingTop: 4,
    paddingBottom: 4,
  },
  textareaWrap: {
    position: 'relative',
  },
  textarea: {
    height: 112,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    backgroundColor: 'rgba(255,255,255,0.06)',
    color: COLORS.textDark,
    fontSize: 14,
    padding: 12,
    paddingBottom: 28,
    textAlignVertical: 'top',
  },
  textareaError: {
    borderColor: COLORS.error,
  },
  counter: {
    position: 'absolute',
    right: 10,
    bottom: 8,
    fontSize: 10,
    color: COLORS.mutedDark,
  },
  counterMax: {
    color: COLORS.error,
  },
  starsRow: {
    paddingVertical: 4,
  },
  sendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sendSpacer: {
    flex: 2,
  },
  sendBtn: {
    flex: 2,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: FEEDBACK_ACCENT.primary,
    borderWidth: 1,
    borderColor: FEEDBACK_ACCENT.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.error,
  },
});
