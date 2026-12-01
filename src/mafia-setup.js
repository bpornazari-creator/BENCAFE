import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { number } from './cafe';
import { countRoles, parseDeck, scenarios, standardLimit } from './mafia-decks';
import { RoyalArt } from './royal-art';
import { Button, color, Copy, Title, styles } from './ui';

export function MafiaSetup({ onStart }) {
  const [scenarioId, setScenarioId] = useState('classic');
  const [count, setCount] = useState(10);
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState('');
  const [review, setReview] = useState(false);
  const scenario = scenarios.find(option => option.id === scenarioId);
  const deck = custom ? parseDeck(draft) : scenario.decks[count];
  const valid = custom ? deck.length > standardLimit : Boolean(deck);

  function chooseScenario(option) {
    setScenarioId(option.id);
    if (!option.decks[count]) setCount(Number(Object.keys(option.decks)[0]));
  }

  if (review && valid) {
    return (
      <View style={styles.hero}>
        <Title style={styles.heroTitle}>مرور دک نقش‌ها</Title>
        <Copy style={styles.center}>{custom ? 'دک اختصاصی' : scenario.name} · {number(deck.length)} بازیکن</Copy>
        {countRoles(deck).map(([role, total]) => (
          <View key={role} style={[styles.card, styles.row, styles.spread]}>
            <Copy style={styles.textColumn}>{role}</Copy>
            <Copy>{number(total)}</Copy>
          </View>
        ))}
        <Button label="شروع تقسیم مخفیانه" onPress={() => onStart(deck)} />
        <Button label="بازگشت به تنظیمات" secondary onPress={() => setReview(false)} />
      </View>
    );
  }

  return (
    <View style={styles.hero}>
      <RoyalArt name="scenario" />
      <Title style={styles.heroTitle}>انتخاب سناریو</Title>
      <View style={[styles.row, styles.wrap]}>
        <Button label="سناریوی آماده" secondary={custom} selected={!custom} onPress={() => setCustom(false)} />
        <Button label="دک اختصاصی" secondary={!custom} selected={custom} onPress={() => setCustom(true)} />
      </View>
      {custom ? (
        <>
          <Copy>برای ۱۶ نفر به بالا، نام هر نقش را در یک خط بنویس. نقش تکراری را به تعداد کارت‌ها بنویس.</Copy>
          <TextInput
            accessibilityLabel="نقش‌های دک اختصاصی، یک نقش در هر خط"
            multiline
            value={draft}
            onChangeText={setDraft}
            placeholder={'پدرخوانده\nکارآگاه\nشهروند'}
            placeholderTextColor={color.soft}
            style={styles.deckInput}
          />
          <Copy style={styles.center}>{number(deck.length)} کارت برای {number(deck.length)} بازیکن</Copy>
        </>
      ) : (
        <>
          <Title>سناریو</Title>
          <View style={[styles.row, styles.wrap]}>
            {scenarios.map(option => (
              <Button key={option.id} label={option.name} selected={option.id === scenarioId}
                secondary={option.id !== scenarioId} onPress={() => chooseScenario(option)} />
            ))}
          </View>
          <Title>تعداد بازیکنان</Title>
          <View style={[styles.row, styles.wrap]}>
            {Object.keys(scenario.decks).map(value => (
              <Button key={value} label={number(Number(value))} hint={number(Number(value)) + ' بازیکن'}
                selected={count === Number(value)} secondary={count !== Number(value)}
                onPress={() => setCount(Number(value))} />
            ))}
          </View>
        </>
      )}
      <Button label="بررسی ترکیب نقش‌ها" disabled={!valid} onPress={() => setReview(true)} />
    </View>
  );
}
