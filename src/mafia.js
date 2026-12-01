import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { dealRoles, number } from './cafe';
import { RoyalArt } from './royal-art';
import { Button, Copy, Title, styles } from './ui';

export function Mafia() {
  const [count, setCount] = useState(6);
  const [roles, setRoles] = useState([]);
  const [player, setPlayer] = useState(0);
  const [visible, setVisible] = useState(false);

  function reset() {
    setRoles([]);
    setPlayer(0);
    setVisible(false);
  }

  function pass() {
    setVisible(false);
    setPlayer(player + 1);
  }

  if (roles.length === 0) {
    return (
      <View style={styles.hero}>
        <RoyalArt name="scenario" />
        <Title style={styles.heroTitle}>آماده‌سازی بازی</Title>
        <Copy style={styles.center}>سناریوی کلاسیک · ۵ تا ۱۲ بازیکن</Copy>
        <View style={[styles.row, styles.spread]}>
          <Button label="+" hint="افزایش تعداد بازیکنان" disabled={count === 12} onPress={() => setCount(count + 1)} />
          <Title>{number(count)} بازیکن</Title>
          <Button label="−" hint="کاهش تعداد بازیکنان" disabled={count === 5} onPress={() => setCount(count - 1)} />
        </View>
        <Button label="شروع تقسیم نقش‌ها" onPress={() => setRoles(dealRoles(count))} />
      </View>
    );
  }

  if (player === roles.length) {
    return (
      <View style={styles.hero}>
        <Title style={styles.center}>نقش‌ها تقسیم شدند</Title>
        <Copy style={styles.center}>حالا گرداننده می‌تواند دور اول را شروع کند.</Copy>
        <Button label="بازی جدید" onPress={reset} />
      </View>
    );
  }

  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>تقسیم مخفیانهٔ نقش‌ها</Title>
      <Copy style={styles.center}>بازیکن {number(player + 1)} از {number(roles.length)}</Copy>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="پیشرفت تقسیم نقش‌ها"
        accessibilityValue={{ min: 0, max: roles.length, now: player }}
        style={styles.progress}
      >
        <View style={[styles.progressFill, { width: (100 * player / roles.length) + '%' }]} />
      </View>
      {visible ? (
        <View style={styles.card}>
          <Copy style={styles.center}>نقش تو</Copy>
          <Title style={styles.heroTitle}>{roles[player]}</Title>
        </View>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="دیدن نقش من" onPress={() => setVisible(true)}>
          {({ pressed }) => (
            <View style={pressed ? styles.dim : undefined}>
              <RoyalArt name="mask" />
            </View>
          )}
        </Pressable>
      )}
      <Copy style={styles.center}>
        {visible ? 'نقشت را به خاطر بسپار و گوشی را به نفر بعد بده.' : 'برای دیدن نقش خودت روی ماسک بزن.'}
      </Copy>
      {visible && <Button label="پنهان کردن نقش و ادامه" onPress={pass} />}
      <Button label="پایان تقسیم نقش‌ها" secondary onPress={reset} />
    </View>
  );
}
