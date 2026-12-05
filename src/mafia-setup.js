import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useLanguage } from './language';
import { DeckBuilder } from './deck-builder';
import { adjustDeck, countRoles, scenarioCounts, scenarios } from './mafia-decks';
import { RoyalArt } from './royal-art';
import { Button, color, Copy, Title, styles } from './ui';

export function TableNotes({ notes }) {
  return (
    <View style={styles.card}>
      <Title>قوانین میز</Title>
      {notes.night.trim() !== '' && <><Title>ترتیب بیداری شب</Title><Copy>{notes.night}</Copy></>}
      {notes.win.trim() !== '' && <><Title>شرایط برد</Title><Copy>{notes.win}</Copy></>}
    </View>
  );
}

const localTableSizes = [10, 12];
const allowedSizes = option => scenarioCounts(option).filter(size => localTableSizes.includes(size));

export function MafiaSetup({ onStart }) {
  const { t, number, rtl } = useLanguage();
  const row = rtl ? styles.row : styles.ltrRow;
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [scenarioId, setScenarioId] = useState('classic');
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState('ready');
  const [customCount, setCustomCount] = useState(10);
  const [cards, setCards] = useState([]);
  const [notes, setNotes] = useState({ night: '', win: '' });
  const [review, setReview] = useState(false);
  const scenario = scenarios.find(option => option.id === scenarioId);
  const counts = allowedSizes(scenario);
  const search = query.trim().toLocaleLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک');
  const matches = scenarios.filter(option => {
    const sizes = allowedSizes(option);
    const group = filter === 'all' ||
      (filter === 'fixed' && sizes.length === 1) ||
      (filter === 'flexible' && sizes.length > 1) ||
      (filter === 'preset' && Object.keys(option.decks).length > 0) ||
      (filter === 'manual' && sizes.some(size => !option.decks[size]));
    return sizes.length > 0 && group && [option.name, t(option.name)].some(title => title.toLocaleLowerCase().includes(search));
  });
  const custom = mode !== 'ready';
  const selectionVisible = custom || matches.some(option => option.id === scenarioId);
  const name = custom ? 'سناریوی اختصاصی بن‌کافه' : scenario.name;
  const preset = custom ? undefined : scenario.decks[count];
  const target = custom ? customCount : count;
  const cardCount = cards.reduce((total, card) => total + card.quantity, 0);
  const deck = preset ?? cards.flatMap(({ name, side, quantity }) => Array(quantity).fill({ name, side }));
  const valid = selectionVisible && deck.length === target && (custom ? localTableSizes.includes(target) : counts.includes(target));
  const noteText = notes.night.trim() || notes.win.trim();
  const inputStyle = [styles.deckInput, { textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }];

  function chooseMode(next) {
    if (next === mode) return;
    setMode(next);
    setCustomCount(10);
    setCards([]);
    setNotes({ night: '', win: '' });
  }

  function chooseScenario(option) {
    if (option.id === scenarioId) return;
    setScenarioId(option.id);
    const sizes = allowedSizes(option);
    if (!sizes.includes(count)) setCount(sizes[0]);
    setCards([]);
  }

  function chooseCount(value) {
    if (value === count) return;
    setCount(value);
    setCards([]);
  }

  const deckEditor = (
    <DeckBuilder cards={cards} count={cardCount} target={target}
      change={(side, role, delta) => setCards(current => adjustDeck(current, side, role, delta, target))} />
  );

  if (review && valid) {
    return (
      <View style={styles.hero}>
        <Title style={styles.heroTitle}>مرور دک نقش‌ها</Title>
        <Copy style={styles.center}>{t(name)} · {t('{n} بازیکن', { n: number(target) })}</Copy>
        {(preset ? countRoles(preset).map(([name, quantity]) => ({ name, quantity })) : cards).map(({ name: role, side, quantity }) => (
          <View key={JSON.stringify([side, role])} style={[styles.card, row, styles.spread]}>
            <Copy style={styles.textColumn}>{side ? t(side) + ' · ' + t(role) : role}</Copy>
            <Copy>{number(quantity)}</Copy>
          </View>
        ))}
        {!!noteText && <TableNotes notes={notes} />}
        <Button label="شروع تقسیم مخفیانه" onPress={() => onStart(deck, notes)} />
        <Button label="بازگشت به تنظیمات" secondary onPress={() => setReview(false)} />
      </View>
    );
  }

  return (
    <View style={styles.hero}>
      <RoyalArt name="scenario" />
      <Title style={styles.heroTitle}>انتخاب سناریو</Title>
      <View style={[row, styles.wrap]}>
        {[
          ['ready', 'سناریوی آماده'],
          ['club', 'سناریوی اختصاصی بن‌کافه'],
        ].map(([value, label]) => (
          <Button key={value} label={label} secondary={mode !== value}
            selected={mode === value} onPress={() => chooseMode(value)} />
        ))}
      </View>
      {custom ? (
        <>
          <Title>تعداد هدف</Title>
          <View style={[row, styles.wrap]}>
            {localTableSizes.map(size => (
              <Button key={size} label={number(size)}
                hint={t('{n} بازیکن', { n: number(size) })}
                selected={customCount === size} secondary={customCount !== size}
                onPress={() => {
                  if (customCount === size) return;
                  setCustomCount(size);
                  setCards([]);
                }} />
            ))}
          </View>
        </>
      ) : (
        <>
          <Title>سناریو</Title>
          <TextInput accessibilityLabel={t('جستجوی سناریو')} value={query} onChangeText={setQuery}
            placeholder={t('جستجوی سناریو')} placeholderTextColor={color.soft}
            style={[inputStyle, { minHeight: 48 }]} />
          <View style={[row, styles.wrap]}>
            {[
              ['all', 'همه'], ['fixed', 'تعداد ثابت'], ['flexible', 'چند ظرفیت'],
              ['preset', 'دک آماده'], ['manual', 'نیاز به دک میز'],
            ].map(([value, label]) => (
              <Button key={value} label={label} selected={filter === value}
                secondary={filter !== value} onPress={() => setFilter(value)} />
            ))}
          </View>
          {matches.length === 0 && <Copy>سناریویی پیدا نشد.</Copy>}
          {matches.map(option => (
            <View key={option.id} style={styles.card}>
              <View style={[row, styles.spread]}>
                <Title style={styles.textColumn}>{option.name}</Title>
                <Button label={option.id === scenarioId ? 'انتخاب شده' : 'انتخاب'}
                  hint={t(option.name)} selected={option.id === scenarioId} secondary={option.id !== scenarioId}
                  onPress={() => chooseScenario(option)} />
              </View>
              {option.id === scenarioId && <>
                <View style={[row, styles.wrap]}>
                  {counts.map(value => (
                    <Button key={value} label={'♔ ' + number(value)}
                      hint={t('{n} بازیکن', { n: number(value) })}
                      selected={count === value} secondary={count !== value} onPress={() => chooseCount(value)} />
                  ))}
                </View>
                {!preset && deckEditor}
                <Button label="بررسی ترکیب نقش‌ها" disabled={!valid} onPress={() => setReview(true)} />
              </>}
            </View>
          ))}
        </>
      )}
      {custom && deckEditor}
      {custom && (
        <>
          <Title>قوانین میز</Title>
          {[
            ['night', 'ترتیب بیداری شب'],
            ['win', 'شرایط برد'],
          ].map(([field, label]) => (
            <View key={field} style={styles.textColumn}>
              <Copy>{label}</Copy>
              <TextInput accessibilityLabel={t(label)} multiline value={notes[field]}
                onChangeText={value => setNotes(current => ({ ...current, [field]: value }))}
                placeholder={t('یادداشت اختیاری')} placeholderTextColor={color.soft}
                style={[inputStyle, { minHeight: 68 }]} />
            </View>
          ))}
        </>
      )}
      {custom && <Button label="بررسی ترکیب نقش‌ها" disabled={!valid} onPress={() => setReview(true)} />}
    </View>
  );
}
