import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useLanguage } from './language';
import { countRoles, parseDeck, playerCount, scenarioCounts, scenarios, standardLimit } from './mafia-decks';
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

export function MafiaSetup({ onStart }) {
  const { t, number, rtl } = useLanguage();
  const row = rtl ? styles.row : styles.ltrRow;
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [scenarioId, setScenarioId] = useState('classic');
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState('ready');
  const [customCount, setCustomCount] = useState('10');
  const [draft, setDraft] = useState('');
  const [notes, setNotes] = useState({ night: '', win: '' });
  const [review, setReview] = useState(false);
  const scenario = scenarios.find(option => option.id === scenarioId);
  const counts = scenarioCounts(scenario);
  const search = query.trim().toLocaleLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک');
  const matches = scenarios.filter(option => {
    const sizes = scenarioCounts(option);
    const group = filter === 'all' ||
      (filter === 'fixed' && sizes.length === 1) ||
      (filter === 'flexible' && sizes.length > 1) ||
      (filter === 'preset' && Object.keys(option.decks).length > 0) ||
      (filter === 'manual' && sizes.some(size => !option.decks[size]));
    return group && [option.name, t(option.name)].some(title => title.toLocaleLowerCase().includes(search));
  });
  const custom = mode !== 'ready';
  const selectionVisible = custom || matches.some(option => option.id === scenarioId);
  const standardCustom = mode === 'club';
  const name = custom ? (standardCustom ? 'سناریوی اختصاصی بن‌کافه' : 'دک اختصاصی ۱۶ نفر به بالا') : scenario.name;
  const preset = custom ? undefined : scenario.decks[count];
  const target = custom ? playerCount(customCount) : count;
  const deck = preset ?? parseDeck(draft);
  const valid = selectionVisible && deck.length === target && (custom ? (standardCustom ? target >= 5 && target <= standardLimit : target > standardLimit) : counts.includes(target));
  const noteText = notes.night.trim() || notes.win.trim();
  const inputStyle = [styles.deckInput, { textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }];

  function chooseMode(next) {
    if (next === mode) return;
    setMode(next);
    setCustomCount(next === 'large' ? '16' : '10');
    setDraft('');
    setNotes({ night: '', win: '' });
  }

  function chooseScenario(option) {
    if (option.id === scenarioId) return;
    setScenarioId(option.id);
    const sizes = scenarioCounts(option);
    if (!sizes.includes(count)) setCount(sizes[0]);
    setDraft('');
  }

  function chooseCount(value) {
    if (value === count) return;
    setCount(value);
    setDraft('');
  }

  if (review && valid) {
    return (
      <View style={styles.hero}>
        <Title style={styles.heroTitle}>مرور دک نقش‌ها</Title>
        <Copy style={styles.center}>{t(name)} · {t('{n} بازیکن', { n: number(target) })}</Copy>
        {countRoles(deck).map(([role, total]) => (
          <View key={role} style={[styles.card, row, styles.spread]}>
            <Copy style={styles.textColumn}>{role}</Copy>
            <Copy>{number(total)}</Copy>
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
          ['large', 'دک اختصاصی ۱۶ نفر به بالا'],
        ].map(([value, label]) => (
          <Button key={value} label={label} secondary={mode !== value}
            selected={mode === value} onPress={() => chooseMode(value)} />
        ))}
      </View>
      {custom ? (
        <>
          <Title>تعداد هدف</Title>
          <TextInput accessibilityLabel={t('تعداد هدف')} keyboardType="number-pad"
            value={customCount} onChangeText={setCustomCount} maxLength={3}
            style={[inputStyle, { minHeight: 48 }]} />
          {standardCustom && <Copy>{t('{n} بازیکن', { n: number(5) + '–' + number(15) })}</Copy>}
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
            <View key={option.id} style={[styles.card, row, styles.spread]}>
              <View style={styles.textColumn}>
                <Title>{option.name}</Title>
                <Copy>{scenarioCounts(option).map(number).join(' · ')}</Copy>
              </View>
              <Button label={option.id === scenarioId ? 'انتخاب شده' : 'انتخاب'}
                hint={t(option.name)} selected={option.id === scenarioId} secondary={option.id !== scenarioId}
                onPress={() => chooseScenario(option)} />
            </View>
          ))}
          {selectionVisible && <>
          <Title>{scenario.name}</Title>
          <Title>تعداد بازیکنان</Title>
          {counts.length === 1 ? <Copy>{t('دقیقاً {n} بازیکن', { n: number(counts[0]) })}</Copy> : (
            <View style={[row, styles.wrap]}>
              {counts.map(value => (
                <Button key={value} label={number(value)} hint={t('{n} بازیکن', { n: number(value) })}
                  selected={count === value} secondary={count !== value}
                  onPress={() => chooseCount(value)} />
              ))}
            </View>
          )}
          </>}
        </>
      )}
      {selectionVisible && !preset && (
        <>
          {!custom && <Copy>ترکیب آماده برای این تعداد ثبت نشده. فهرست نقش‌های میزت را وارد کن.</Copy>}
          <Copy>نام هر نقش را در یک خط بنویس. برای چند کارت از یک نقش، آن خط را به همان تعداد تکرار کن.</Copy>
          <TextInput accessibilityLabel={t('نقش‌های دک')} multiline value={draft} onChangeText={setDraft}
            placeholder={[t('پدرخوانده'), t('کارآگاه'), t('شهروند')].join('\n')}
            placeholderTextColor={color.soft} style={inputStyle} />
          <Copy style={styles.center}>{t('{n} کارت از {total}', { n: number(deck.length), total: number(target) })}</Copy>
        </>
      )}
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
      <Button label="بررسی ترکیب نقش‌ها" disabled={!valid} onPress={() => setReview(true)} />
    </View>
  );
}
