import { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useLanguage } from './language';
import { shuffleDeck } from './mafia-decks';
import { MafiaSetup, TableNotes } from './mafia-setup';
import { RoyalArt } from './royal-art';
import { Button, color, Copy, Title, styles } from './ui';

function Role({ role }) {
  const name = typeof role === 'string' ? role : role.name;
  return <>
    <Title style={styles.heroTitle}>{name}</Title>
    {role.side && <Copy style={styles.center}>{role.side}</Copy>}
  </>;
}

export function Mafia() {
  const { number, t, rtl } = useLanguage();
  const [session, setSession] = useState(null);
  const [turn, setTurn] = useState({ picks: [], active: null, visible: false });
  const [report, setReport] = useState(false);

  function deal(deck, notes) {
    setSession({ deck, notes, roles: shuffleDeck(deck) });
    setTurn({ picks: [], active: null, visible: false });
    setReport(false);
  }

  if (!session) return <MafiaSetup onStart={deal} />;

  const { deck, notes, roles } = session;
  const { picks, active, visible } = turn;
  const maskLabel = index => t('ماسک {n}', { n: number(index + 1) });

  function select(index) {
    setTurn(current => current.active !== null || current.picks.includes(index)
      ? current
      : { ...current, active: index, visible: true });
  }

  function pass() {
    setTurn(current => current.active === null ? current : {
      picks: [...current.picks, current.active], active: null, visible: false,
    });
  }

  if (picks.length === roles.length) {
    return (
      <View style={styles.hero}>
        <Title style={styles.center}>نقش‌ها تقسیم شدند</Title>
        <Button label={report ? 'پنهان کردن گزارش' : 'نمایش گزارش گرداننده'} onPress={() => setReport(!report)} />
        {report && picks.map((mask, index) => (
          <View key={mask} style={styles.card}>
            <Copy>{number(index + 1)} · {maskLabel(mask)}</Copy>
            <Role role={roles[mask]} />
          </View>
        ))}
        {notes && (notes.night.trim() || notes.win.trim()) ? <TableNotes notes={notes} /> : null}
        <Button label="پخش دوباره" onPress={() => deal(deck, notes)} />
        <Button label="بازی جدید" secondary onPress={() => setSession(null)} />
      </View>
    );
  }

  function hide() {
    setTurn(current => ({ ...current, visible: false }));
  }

  const nextMask = roles.findIndex((_, index) => !picks.includes(index));
  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>تقسیم مخفیانهٔ نقش‌ها</Title>
      <Copy style={styles.center}>{t('بازیکن {player} از {total}', { player: number(picks.length + 1), total: number(roles.length) })}</Copy>
      {active === null ? <>
        <Pressable accessibilityRole="button" accessibilityLabel={t('باز کردن ماسک بعدی')} onPress={() => select(nextMask)}>
          <View pointerEvents="none"><RoyalArt name="mask" /></View>
        </Pressable>
        <Copy>یکی از ماسک‌های باقی‌مانده را انتخاب کن.</Copy>
        <View style={[rtl ? styles.row : styles.ltrRow, styles.wrap]}>
          {roles.map((_, index) => {
            const used = picks.includes(index);
            return (
              <Pressable key={index} accessibilityRole="button"
                accessibilityLabel={maskLabel(index)} accessibilityState={{ disabled: used }}
                disabled={used} onPress={() => select(index)}
                style={({ pressed }) => [roleModal.maskTile, (used || pressed) && styles.dim]}>
                <Image source={require('./art/royal-mask.jpg')} resizeMode="cover"
                  accessible={false} style={roleModal.maskImage} />
                <Copy style={styles.center}>{number(index + 1)}</Copy>
              </Pressable>
            );
          })}
        </View>
        <Button label="پایان تقسیم نقش‌ها" secondary onPress={() => setSession(null)} />
      </> : <>
        <Copy style={styles.center}>{maskLabel(active)}</Copy>
        <Button label="نفر بعد" onPress={pass} disabled={visible} />
        <Button label="دیدن دوبارهٔ همین نقش" secondary onPress={() => setTurn(current => ({ ...current, visible: true }))} />
      </>}
      <Modal visible={active !== null && visible} transparent animationType="fade" onRequestClose={hide}>
        <View style={roleModal.backdrop}>
          <View accessibilityViewIsModal style={[styles.hero, roleModal.panel]}>
            {active !== null && <>
              <Copy style={styles.center}>{maskLabel(active)}</Copy>
              <Role role={roles[active]} />
            </>}
            <Button label="پنهان کردن نقش" onPress={hide} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const roleModal = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#100809', padding: 20, justifyContent: 'center', alignItems: 'center' },
  maskTile: {
    width: '30%', minHeight: 66, overflow: 'hidden', borderRadius: 10,
    borderWidth: 1, borderColor: color.line, backgroundColor: color.card,
  },
  maskImage: { width: '100%', aspectRatio: 1.65 },
  panel: { width: '100%', maxWidth: 420 },
});
