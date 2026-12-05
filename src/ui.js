import { I18nManager, Pressable, StyleSheet, Text } from 'react-native';
import { useLanguage } from './language';

export const color = {
  paper: '#100809',
  card: '#211012',
  ink: '#ffe6ad',
  soft: '#e0c3a0',
  wine: '#75162a',
  gold: '#f1c475',
  line: '#a77541',
};

export function Button({ label, hint, onPress, secondary, disabled, selected }) {
  const { t, rtl, fontsLoaded } = useLanguage();
  return (
    <Pressable
      accessibilityLabel={t(hint ?? label)}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (disabled || pressed) && styles.dim,
      ]}
    >
      <Text style={[styles.buttonText, rtl && fontsLoaded && { fontFamily: 'BenCafeNaskh', fontWeight: 'normal', fontSize: 17 }]}>
        {selected === true ? '◆ ' : ''}{t(label)}{selected === true ? ' ◆' : ''}
      </Text>
    </Pressable>
  );
}

function useTextStyle() {
  const { rtl, fontsLoaded } = useLanguage();
  return {
    textAlign: rtl === I18nManager.isRTL ? 'left' : 'right',
    writingDirection: rtl ? 'rtl' : 'ltr',
    ...(rtl && fontsLoaded ? { fontFamily: 'BenCafeNaskh', fontWeight: 'normal' } : {}),
  };
}

export function Copy({ children, style }) {
  const { t } = useLanguage();
  const alignment = useTextStyle();
  return <Text style={[styles.copy, alignment, style]}>{typeof children === 'string' ? t(children) : children}</Text>;
}

export function Title({ children, style }) {
  const { t } = useLanguage();
  const alignment = useTextStyle();
  return <Text accessibilityRole="header" style={[styles.title, alignment, style]}>{typeof children === 'string' ? t(children) : children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.paper },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  header: { paddingHorizontal: 22, paddingVertical: 13, backgroundColor: color.card, borderBottomWidth: 1, borderColor: color.line },
  brand: { color: color.gold, fontSize: 27, fontWeight: '800', textAlign: 'center', writingDirection: 'rtl' },
  hero: { backgroundColor: color.card, padding: 16, borderRadius: 20, gap: 12, borderWidth: 1, borderColor: color.line },
  homeCrest: { width: 58, height: 58, resizeMode: 'contain' },
  languagePlaque: {
    justifyContent: 'center', minHeight: 44, paddingHorizontal: 14, paddingVertical: 8,
    flexShrink: 1, backgroundColor: color.card, borderWidth: 1, borderBottomWidth: 3,
    borderColor: color.line, borderRadius: 18,
  },
  homeHeader: { backgroundColor: color.paper },
  homeFrame: {
    padding: 5, borderWidth: 2, borderColor: color.line, borderRadius: 18,
    backgroundColor: '#36131a', marginHorizontal: -14,
  },
  royalCartouche: {
    alignSelf: 'center', width: '88%', marginTop: -15, paddingHorizontal: 10,
    paddingTop: 1, paddingBottom: 5, borderWidth: 2, borderBottomWidth: 4,
    borderColor: color.gold, backgroundColor: '#260d14',
    borderTopLeftRadius: 36, borderTopRightRadius: 36,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  homeTitle: { color: color.gold, textAlign: 'center', fontSize: 22, lineHeight: 34 },
  homeTagline: { textAlign: 'center', fontSize: 15, lineHeight: 23 },
  homeActions: { gap: 7, padding: 10 },
  flourish: { color: color.gold, textAlign: 'center', fontSize: 13 },
  heroTitle: { color: color.gold, fontSize: 28, lineHeight: 42, textAlign: 'center' },
  heroCopy: { color: color.soft, textAlign: 'center' },
  title: { color: color.ink, fontSize: 20, fontWeight: '800' },
  copy: { color: color.soft, fontSize: 15, lineHeight: 25 },
  button: {
    minHeight: 48,
    minWidth: 44,
    justifyContent: 'center',
    backgroundColor: color.wine,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: color.gold,
  },
  secondary: { backgroundColor: color.card, borderColor: color.line },
  dim: { opacity: 0.45 },
  buttonText: { color: color.ink, fontWeight: '700', textAlign: 'center' },
  row: { direction: 'ltr', flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  ltrRow: { direction: 'ltr', flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexWrap: 'wrap' },
  spread: { justifyContent: 'space-between' },
  card: { padding: 16, gap: 10, borderRadius: 18, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  textColumn: { flex: 1, gap: 4 },
  price: { color: color.gold, fontWeight: '700' },
  tabArea: { backgroundColor: color.paper, borderTopWidth: 1, borderColor: color.line },
  tabs: {
    direction: 'ltr',
    flexDirection: 'row-reverse',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  progress: { height: 6, borderRadius: 4, backgroundColor: '#4b2327', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: color.gold, alignSelf: 'flex-end' },
  deckInput: {
    minHeight: 140,
    padding: 12,
    color: color.ink,
    backgroundColor: color.paper,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 12,
    textAlign: 'right',
    textAlignVertical: 'top',
    writingDirection: 'rtl',
  },
  notice: { padding: 12, borderRadius: 12, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
});
