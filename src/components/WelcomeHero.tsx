import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getThemeColors, type ColorScheme } from '../theme/colors';

// Preserve the original visual identity supplied by the professor.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const brand = require('../../assets/branding/ari-sten-mark-original.png');

interface WelcomeHeroProps {
  scheme: ColorScheme;
  onStart: () => void;
  demo?: boolean;
}

/** Entry animation does not block accessibility or delay navigation. */
export function WelcomeHero({ scheme, onStart, demo = false }: WelcomeHeroProps) {
  const theme = getThemeColors(scheme);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    const sequence = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 420, useNativeDriver: true }),
    ]);
    sequence.start();
    return () => sequence.stop();
  }, [opacity, translateY]);

  const styles = StyleSheet.create({
    hero: { backgroundColor: '#003A4A', borderRadius: 22, padding: 23, gap: 13, overflow: 'hidden' },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    logo: { width: 65, height: 65 },
    eyebrow: { color: '#C5EFF0', fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
    name: { color: '#FFFFFF', fontSize: 31, fontWeight: '800' },
    heading: { color: '#FFFFFF', fontSize: 23, lineHeight: 30, fontWeight: '800' },
    caption: { color: '#D3ECEE', fontSize: 15, lineHeight: 23 },
    action: { minHeight: 54, paddingHorizontal: 20, justifyContent: 'center', alignItems: 'center',
      borderRadius: 13, backgroundColor: theme.primary, alignSelf: 'stretch' },
    actionText: { color: theme.primaryText, fontSize: 16, fontWeight: '800' },
  });
  return <Animated.View style={[styles.hero, { opacity, transform: [{ translateY }] }]}>
    <View style={styles.brand}>
      <Image source={brand} style={styles.logo} resizeMode="contain" accessibilityLabel="Logotipo original Ari Sten" />
      <View>
        <Text style={styles.eyebrow}>{demo ? 'PRÉVIA DE INTERFACE' : 'AVALIAÇÃO FISIOTERAPÊUTICA'}</Text>
        <Text style={styles.name}>Ari Sten</Text>
      </View>
    </View>
    <Text style={styles.heading}>{demo ? 'Explore a experiência do aplicativo' : 'Bem-vindo, professor'}</Text>
    <Text style={styles.caption}>{demo
      ? 'Conheça as perguntas e as silhuetas com respostas fictícias. Sem dados clínicos.'
      : 'Suas avaliações, organizadas em um só lugar e disponíveis offline.'}</Text>
    <TouchableOpacity accessibilityRole="button" style={styles.action} onPress={onStart}>
      <Text style={styles.actionText}>{demo ? 'Explorar demonstração' : 'Nova avaliação +'}</Text>
    </TouchableOpacity>
  </Animated.View>;
}
