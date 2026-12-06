import { Image, StyleSheet, View } from 'react-native';
import { color } from './ui';

const illustrations = {
  home: { source: require('./art/royal-home.jpg'), ratio: 1199 / 627 },
  scenario: { source: require('./art/royal-scenario.jpg'), ratio: 540 / 446 },
  mask: { source: require('./art/royal-mask.jpg'), ratio: 784 / 373 },
};

export function RoyalArt({ name, featured = false }) {
  const { source, ratio } = illustrations[name];
  return (
    <View style={[styles.frame, { aspectRatio: featured ? 1.25 : ratio }, featured && styles.featured]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={source} resizeMode="cover" style={styles.image} />
      {featured && [styles.topLeft, styles.topRight, styles.bottomLeft, styles.bottomRight].map((position, index) => (
        <Image key={index} accessible={false} source={require('./art/royal-corner.png')}
          style={[styles.corner, position]} />
      ))}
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
  featured: { borderWidth: 0, borderRadius: 12 },
  corner: { position: 'absolute', width: 52, height: 54, borderRadius: 9 },
  topLeft: { top: 0, left: 0 },
  topRight: { top: 0, right: 0, transform: [{ scaleX: -1 }] },
  bottomLeft: { bottom: 0, left: 0, transform: [{ scaleY: -1 }] },
  bottomRight: { bottom: 0, right: 0, transform: [{ rotate: '180deg' }] },
  image: { width: '100%', height: '100%' },
});
