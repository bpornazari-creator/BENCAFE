import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { languages } from './locales';
import { Button, color, styles, Title } from './ui';

export function LanguagePicker({ open, language, onSelect, onClose }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={picker.backdrop}>
        <View accessibilityViewIsModal style={[styles.hero, picker.panel]}>
          <Title style={styles.heroTitle}>Language / زبان</Title>
          <ScrollView contentContainerStyle={picker.options}>
            {Object.entries(languages).map(([code, label]) => (
              <Button key={code} label={label} selected={language === code}
                secondary={language !== code} onPress={() => onSelect(code)} />
            ))}
          </ScrollView>
          <Button label="بستن" secondary onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const picker = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#100809e8', alignItems: 'center', justifyContent: 'center', padding: 20 },
  panel: { width: '100%', maxWidth: 420, maxHeight: '90%', borderColor: color.gold },
  options: { gap: 8 },
});
