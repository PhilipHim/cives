import React from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { Copy, Share2, X } from 'lucide-react-native';
import LoadingOverlay from '@/src/components/LoadingOverlay';
import { useApp } from '@/src/context/AppContext';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

interface WiderspruchModalProps {
  visible: boolean;
  text: string | null;
  loading: boolean;
  onClose: () => void;
  onCopied: () => void;
}

export default function WiderspruchModal({
  visible,
  text,
  loading,
  onClose,
  onCopied,
}: WiderspruchModalProps) {
  const { t } = useApp();

  const handleCopy = async () => {
    if (!text) return;
    await Clipboard.setStringAsync(text);
    onCopied();
  };

  const handleShare = async () => {
    if (!text) return;
    await Share.share({ message: text, title: t('objectionTitle') });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={s.root} edges={['top', 'bottom']}>
        <View style={s.header}>
          <Text style={s.title}>{t('objectionTitle')}</Text>
          <TouchableOpacity onPress={onClose} style={s.closeBtn} hitSlop={8}>
            <X size={22} color={COLORS.textDark} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <LoadingOverlay message={t('objectionGenerating')} />
        ) : (
          <>
            <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
              <Text style={s.body}>{text ?? ''}</Text>
            </ScrollView>
            <View style={s.actions}>
              <TouchableOpacity style={s.actionBtn} onPress={handleCopy} activeOpacity={0.85}>
                <Copy size={18} color={COLORS.white} />
                <Text style={s.actionText}>{t('copy')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.actionBtnSecondary} onPress={handleShare} activeOpacity={0.85}>
                <Share2 size={18} color={ACCENT.primary} />
                <Text style={s.actionTextSecondary}>{t('share')}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </SafeAreaView>
    </Modal>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    color: COLORS.textDark,
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  closeBtn: {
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
  body: {
    color: COLORS.textDark,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ACCENT.primary,
    borderRadius: 14,
    paddingVertical: 14,
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ACCENT.soft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: ACCENT.border,
    paddingVertical: 14,
  },
  actionText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  actionTextSecondary: {
    color: ACCENT.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
