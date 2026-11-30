import { Pressable, StyleSheet, Text } from 'react-native';

export const color = {
  paper: '#fff8ef',
  card: '#fffdfa',
  ink: '#35131f',
  soft: '#735660',
  wine: '#571b32',
  gold: '#efcc86',
  line: '#eadbd4',
};

export function Button({ label, hint, onPress, secondary, disabled, selected }) {
  return (
    <Pressable
      accessibilityLabel={hint ?? label}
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
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function Copy({ children, style }) {
  return <Text style={[styles.copy, style]}>{children}</Text>;
}

export function Title({ children, style }) {
  return <Text accessibilityRole="header" style={[styles.title, style]}>{children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.paper },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  header: { paddingHorizontal: 22, paddingVertical: 13, backgroundColor: color.wine },
  brand: { color: color.gold, fontSize: 27, fontWeight: '800', textAlign: 'right' },
  hero: { backgroundColor: color.wine, padding: 24, borderRadius: 24, gap: 12 },
  heroTitle: { color: color.gold, fontSize: 30, lineHeight: 45 },
  heroCopy: { color: color.paper },
  title: { color: color.ink, fontSize: 20, fontWeight: '800', textAlign: 'right', writingDirection: 'rtl' },
  copy: { color: color.soft, fontSize: 15, lineHeight: 25, textAlign: 'right', writingDirection: 'rtl' },
  button: {
    minHeight: 48,
    minWidth: 44,
    justifyContent: 'center',
    backgroundColor: color.gold,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: color.gold,
  },
  secondary: { backgroundColor: color.card, borderColor: color.line },
  dim: { opacity: 0.45 },
  buttonText: { color: color.ink, fontWeight: '700', textAlign: 'center' },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  wrap: { flexWrap: 'wrap' },
  spread: { justifyContent: 'space-between' },
  card: { padding: 16, gap: 10, borderRadius: 18, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  textColumn: { flex: 1, gap: 4 },
  price: { color: color.wine, fontWeight: '700' },
  tabArea: { backgroundColor: color.paper, borderTopWidth: 1, borderColor: color.line },
  tabs: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
    justifyContent: 'center',
  },
  notice: { padding: 12, borderRadius: 12, backgroundColor: '#f7e9d4' },
});
