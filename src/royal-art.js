import { Image, StyleSheet, View } from 'react-native';
import { color } from './ui';

const illustrations = {
  home: { source: require('./art/royal-home.jpg'), ratio: 1199 / 627 },
  scenario: { source: require('./art/royal-scenario.jpg'), ratio: 540 / 446 },
  mask: { source: require('./art/royal-mask.jpg'), ratio: 784 / 373 },
};

export function RoyalArt({ name }) {
  const { source, ratio } = illustrations[name];
  return (
    <View style={[styles.frame, { aspectRatio: ratio }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={source} resizeMode="cover" style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: color.card,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: color.line,
  },
  image: { width: '100%', height: '100%' },
});
