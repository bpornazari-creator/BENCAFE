import { useState } from 'react';
import { Linking, Share, TextInput, View } from 'react-native';
import storage from './cart-storage';
import { useLanguage } from './language';
import { DeckBuilder } from './deck-builder';
import { adjustDeck, countRoles, playerCount, scenarioCounts, scenarios, standardLimit } from './mafia-decks';
import { scenarioGuides } from './scenario-guide';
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

const editsKey = 'bencafe.scenario-edits.v1';
const releases = 'https://github.com/bpornazari-creator/BENCAFE/releases';

export function MafiaSetup({ onStart }) {
  const { t, number, rtl } = useLanguage();
  const row = rtl ? styles.row : styles.ltrRow;
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState('ready');
  const [customCount, setCustomCount] = useState('10');
  const [cards, setCards] = useState([]);
  const [notes, setNotes] = useState({ night: '', win: '' });
  const [review, setReview] = useState(false);
  const [edits, setEdits] = useState(() => {
    try { return JSON.parse(storage.getItemSync(editsKey)) ?? {}; }
    catch { return {}; }
  });
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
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
  const saved = edits[scenario.id];
  const baseGuide = scenarioGuides[scenario.id];
  const guide = { ...baseGuide, ...saved?.guide, roles: { ...baseGuide?.roles, ...saved?.guide?.roles } };
  const preset = custom ? undefined : saved?.decks?.[count] ?? scenario.decks[count];

  function saveEdit(draft, roles) {
    const next = {
      ...edits,
      [scenario.id]: { guide: draft, decks: { ...saved?.decks, [count]: roles } },
    };
    try {
      storage.setItemSync(editsKey, JSON.stringify(next));
      setEdits(next);
      setEditing(false);
      setMessage('تغییرات روی این دستگاه ذخیره شد.');
    } catch {
      setMessage('ذخیره انجام نشد. دوباره تلاش کن.');
    }
  }
  const target = custom ? playerCount(customCount) : count;
  const cardCount = cards.reduce((total, card) => total + card.quantity, 0);
  const deck = preset ?? cards.flatMap(({ name, side, quantity }) => Array(quantity).fill({ name, side }));
  const valid = selectionVisible && Boolean(custom || preset) && deck.length === target && (custom ? (standardCustom ? target >= 5 && target <= standardLimit : target > standardLimit) : counts.includes(target));
  const noteText = notes.night.trim() || notes.win.trim();
  const inputStyle = [styles.deckInput, { textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }];

  function chooseMode(next) {
    if (next === mode) return;
    setMode(next);
    setCustomCount(next === 'large' ? '16' : '10');
    setCards([]);
    setNotes({ night: '', win: '' });
  }

  function chooseScenario(option) {
    if (option.id === scenarioId) return;
    setEditing(false);
    setMessage('');
    setScenarioId(option.id);
    const sizes = scenarioCounts(option);
    if (!sizes.includes(count)) setCount(sizes[0]);
    setCards([]);
  }

  function chooseCount(value) {
    if (value === count) return;
    setEditing(false);
    setMessage('');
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
                <Button label="ویرایش سناریو و نقش‌ها" secondary onPress={() => setEditing(!editing)} />
                {editing && <ScenarioEditor key={scenario.id + ':' + count} guide={guide} preset={preset}
                  count={count} inputStyle={inputStyle} onSave={saveEdit} />}
                {!!message && <Copy>{message}</Copy>}
                <ScenarioGuide guide={guide} preset={preset} />
                <Button label="اشتراک اصلاحات با پشتیبانی" secondary onPress={() => {
                  Share.share({ message: JSON.stringify({ scenario: scenario.name, playerCount: count, deck: preset, guide }, null, 2) })
                    .catch(() => setMessage('اشتراک اصلاحات انجام نشد.'));
                }} />
                <Button label="دیدن نسخه‌های جدید اپ" secondary onPress={() => {
                  Linking.openURL(releases).catch(() => setMessage('صفحهٔ نسخه‌های جدید باز نشد.'));
                }} />
                <Button label="بررسی ترکیب نقش‌ها" disabled={!valid} onPress={() => setReview(true)} />
                {!preset && <Copy>ترکیب آماده نشده</Copy>}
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

function ScenarioGuide({ guide, preset }) {
  const { number } = useLanguage();

  return (
    <View style={styles.card}>
      <Title>راهنمای سناریو</Title>
      {guide.summary || guide.night || guide.win || guide.steps?.length ? <>
        <Copy>{guide.summary}</Copy>
        {guide.night && <Copy>{guide.night}</Copy>}
        {guide.steps?.map(([title, copy]) => (
          <View key={title} style={styles.card}>
            <Title>{title}</Title>
            <Copy>{copy}</Copy>
          </View>
        ))}
        {guide.win && <Copy>{guide.win}</Copy>}
      </> : <Copy>قوانین و توانایی نقش‌های این سناریو هنوز تأیید نشده‌اند.</Copy>}
      {preset && <>
        <Title>نقش‌ها و توانایی‌ها</Title>
        {countRoles(preset).map(([role, quantity]) => (
          <View key={role} style={styles.card}>
            <Title>{role}{quantity > 1 ? ' × ' + number(quantity) : ''}</Title>
            {guide?.roles?.[role] && <Copy>{guide.roles[role]}</Copy>}
          </View>
        ))}
      </>}
    </View>
  );
}

function ScenarioEditor({ guide, preset, count, inputStyle, onSave }) {
  const [draft, setDraft] = useState(guide);
  const [cards, setCards] = useState(preset?.join('\n') ?? '');
  const roles = cards.split('\n').map(role => role.trim()).filter(Boolean);
  return (
    <View style={styles.card}>
      {[
        ['summary', 'توضیح سناریو'],
        ['night', 'ترتیب شب'],
        ['win', 'شرایط برد'],
      ].map(([field, label]) => (
        <View key={field}>
          <Copy>{label}</Copy>
          <TextInput accessibilityLabel={label} multiline style={inputStyle} value={draft[field] ?? ''}
            onChangeText={value => setDraft(current => ({ ...current, [field]: value }))} />
        </View>
      ))}
      {draft.steps?.map(([title, copy], index) => (
        <View key={title}>
          <Copy>{title}</Copy>
          <TextInput accessibilityLabel={title} multiline style={inputStyle} value={copy}
            onChangeText={value => setDraft(current => ({
              ...current, steps: current.steps.map((step, position) => position === index ? [title, value] : step),
            }))} />
        </View>
      ))}
      <Copy>کارت‌ها را یکی در هر خط بنویس. کارت تکراری را دوباره بنویس.</Copy>
      <TextInput accessibilityLabel="کارت‌های دک" multiline style={inputStyle} value={cards} onChangeText={setCards} />
      <Copy>{roles.length} / {count} کارت</Copy>
      {[...new Set(roles)].map(role => (
        <View key={role}>
          <Copy>{role}</Copy>
          <TextInput accessibilityLabel={'توانایی ' + role} multiline style={inputStyle}
            value={Object.hasOwn(draft.roles, role) ? draft.roles[role] : ''}
            onChangeText={value => setDraft(current => ({ ...current, roles: { ...current.roles, [role]: value } }))} />
        </View>
      ))}
      <Button label="ذخیرهٔ تغییرات" disabled={roles.length !== count} onPress={() => onSave(draft, roles)} />
    </View>
  );
}
