import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check, Crown } from 'lucide-react-native';
import { useApp } from '@/src/context/AppContext';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

interface UpgradeModalProps {
  visible: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export default function UpgradeModal({ visible, onClose, onUpgrade }: UpgradeModalProps) {
  const { t } = useApp();
  const benefits = [t('proBenefit1'), t('proBenefit2'), t('proBenefit3'), t('proBenefit4')];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.card} onPress={(e) => e.stopPropagation()}>
          <View style={s.iconWrap}>
            <Crown size={28} color={ACCENT.primary} />
          </View>
          <Text style={s.title}>{t('upgradeTitle')}</Text>
          <Text style={s.subtitle}>{t('upgradeSubtitle')}</Text>
          <Text style={s.price}>{t('proPrice')}</Text>

          <View style={s.benefits}>
            {benefits.map((benefit) => (
              <View key={benefit} style={s.benefitRow}>
                <Check size={16} color={ACCENT.primary} />
                <Text style={s.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={s.upgradeBtn} onPress={onUpgrade} activeOpacity={0.85}>
            <Text style={s.upgradeBtnText}>{t('upgradePro')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={s.laterBtn}>
            <Text style={s.laterText}>{t('maybeLater')}</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: ACCENT.border,
    padding: 24,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: ACCENT.soft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.mutedDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: ACCENT.primary,
    marginBottom: 16,
  },
  benefits: {
    alignSelf: 'stretch',
    gap: 10,
    marginBottom: 20,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitText: {
    color: COLORS.textDark,
    fontSize: 14,
    flex: 1,
  },
  upgradeBtn: {
    alignSelf: 'stretch',
    backgroundColor: ACCENT.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  upgradeBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  laterBtn: {
    paddingVertical: 8,
  },
  laterText: {
    color: COLORS.mutedDark,
    fontSize: 14,
  },
});
