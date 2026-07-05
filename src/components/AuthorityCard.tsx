import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import type { AuthorityResult } from '@/src/types';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

interface AuthorityCardProps {
  authority: AuthorityResult;
}

export default function AuthorityCard({ authority }: AuthorityCardProps) {
  const openWebsite = () => {
    const url = authority.website.startsWith('http')
      ? authority.website
      : `https://${authority.website}`;
    void Linking.openURL(url);
  };

  return (
    <Pressable style={s.card} onPress={openWebsite}>
      <View style={s.row}>
        <View style={s.info}>
          <Text style={s.name}>{authority.name}</Text>
          <Text style={s.hint}>{authority.address_hint}</Text>
          <Text style={s.url} numberOfLines={1}>
            {authority.website}
          </Text>
        </View>
        <ExternalLink size={18} color={ACCENT.primary} />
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
  name: {
    color: COLORS.textDark,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  hint: {
    color: COLORS.mutedDark,
    fontSize: 13,
    lineHeight: 18,
  },
  url: {
    color: ACCENT.primary,
    fontSize: 12,
    marginTop: 6,
  },
});
