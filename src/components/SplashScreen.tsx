import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { ACCENT, COLORS } from '@/src/themes/rn-tokens';

const SPLASH_DURATION_MS = 1200;
const FADE_DURATION_MS = 500;

/** Soft crimson bloom behind the shark — same idea as Atrium MintGlow / Geminus splash-glow */
export function CrimsonGlow({ size = 320 }: { size?: number }) {
  return (
    <View pointerEvents="none" style={glow.wrap}>
      <View
        style={[glow.layer, { width: size, height: size, borderRadius: size / 2, opacity: 0.14 }]}
      />
      <View
        style={[
          glow.layer,
          { width: size * 0.82, height: size * 0.82, borderRadius: size * 0.41, opacity: 0.2 },
        ]}
      />
      <View
        style={[
          glow.layer,
          { width: size * 0.64, height: size * 0.64, borderRadius: size * 0.32, opacity: 0.28 },
        ]}
      />
    </View>
  );
}

interface SplashScreenProps {
  onComplete?: () => void;
}

/**
 * Atrium-style boot splash — dark surface, soft accent glow, tinted shark.
 * Crimson palette. Shows every cold start / QR scan (no session skip).
 */
export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_DURATION_MS,
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
        onComplete?.();
      });
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(fadeTimer);
  }, [onComplete, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[s.root, { opacity }]} accessibilityElementsHidden>
      <CrimsonGlow />
      <Image
        source={require('@/assets/jph-shark-splash.png')}
        style={s.logo}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <Text style={s.title}>Cives</Text>
      <Text style={s.tagline}>by JPH</Text>
    </Animated.View>
  );
}

const glow = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layer: {
    position: 'absolute',
    backgroundColor: `rgba(${ACCENT.rgb}, 0.25)`,
  },
});

const s = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgDark,
  },
  logo: {
    width: 224,
    height: 224,
    shadowColor: ACCENT.primary,
    shadowOpacity: 0.35,
    shadowRadius: 36,
    shadowOffset: { width: 0, height: 0 },
  },
  title: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: COLORS.textDark,
  },
  tagline: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 4.8,
    textTransform: 'uppercase',
    color: ACCENT.primary,
    opacity: 0.7,
  },
});
