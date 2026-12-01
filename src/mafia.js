import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLanguage } from './language';
import { shuffleDeck } from './mafia-decks';
import { MafiaSetup, TableNotes } from './mafia-setup';
import { RoyalArt } from './royal-art';
import { Button, Copy, Title, styles } from './ui';

export function Mafia() {
  const { number, t } = useLanguage();
  const [notes, setNotes] = useState(null);
  const [roles, setRoles] = useState([]);
  const [player, setPlayer] = useState(0);
  const [visible, setVisible] = useState(false);

  function reset() {
    setNotes(null);
    setRoles([]);
    setPlayer(0);
    setVisible(false);
  }

  function pass() {
    setVisible(false);
    setPlayer(player + 1);
  }

  if (roles.length === 0) {
    return <MafiaSetup onStart={(deck, rules) => {
      setNotes(rules.night.trim() || rules.win.trim() ? rules : null);
      setRoles(shuffleDeck(deck));
    }} />;
  }

  if (player === roles.length) {
    return (
      <View style={styles.hero}>
        <Title style={styles.center}>نقش‌ها تقسیم شدند</Title>
        <Copy style={styles.center}>حالا گرداننده می‌تواند دور اول را شروع کند.</Copy>
        {notes && <TableNotes notes={notes} />}
        <Button label="بازی جدید" onPress={reset} />
      </View>
    );
  }

  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>تقسیم مخفیانهٔ نقش‌ها</Title>
      <Copy style={styles.center}>{t('بازیکن {player} از {total}', { player: number(player + 1), total: number(roles.length) })}</Copy>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={t('پیشرفت تقسیم نقش‌ها')}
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
        <Pressable accessibilityRole="button" accessibilityLabel={t('دیدن نقش من')} onPress={() => setVisible(true)}>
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
