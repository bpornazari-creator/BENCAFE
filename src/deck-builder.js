import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useLanguage } from './language';
import { Button, color, Copy, styles, Title } from './ui';

const groups = [
  ['مافیا', ['مافیا', 'پدرخوانده', 'ناتو', 'شیاد', 'گروگان‌گیر']],
  ['شهروند', ['شهروند', 'کارآگاه', 'دکتر', 'تکاور', 'محافظ']],
  ['مستقل', ['زودیاک', 'نوستراداموس']],
];

export function DeckBuilder({ cards, change, count, target }) {
  const { t, number, rtl } = useLanguage();
  const row = rtl ? styles.row : styles.ltrRow;
  const [side, setSide] = useState('مافیا');
  const [name, setName] = useState('');
  const roles = groups.find(([key]) => key === side)[1];
  const full = count >= target;

  function add(nameToAdd) {
    if (!nameToAdd.trim() || full) return;
    change(side, nameToAdd.trim(), 1);
    setName('');
  }

  return (
    <View style={styles.card}>
      <Title>نقش‌های دک</Title>
      <Copy>{t('{n} کارت از {total}', { n: number(count), total: number(target) })}</Copy>
      <View style={[row, styles.wrap]}>
        {groups.map(([key]) => (
          <Button key={key} label={key} secondary={key !== side} selected={key === side} onPress={() => setSide(key)} />
        ))}
      </View>
      <View style={[row, styles.wrap]}>
        {roles.map(role => (
          <Button key={role} label={role} secondary disabled={full} onPress={() => add(role)} />
        ))}
      </View>
      <TextInput value={name} onChangeText={setName} maxLength={70}
        accessibilityLabel={t('نام نقش دلخواه')} placeholder={t('نام نقش دلخواه')}
        placeholderTextColor={color.soft}
        style={[styles.deckInput, { minHeight: 48, textAlign: rtl ? 'right' : 'left' }]} />
      <Button label="افزودن نقش" disabled={!name.trim() || full} onPress={() => add(name)} />
      {cards.map(({ side, name, quantity }) => (
        <View key={JSON.stringify([side, name])} style={[row, styles.wrap]}>
          <Copy style={styles.textColumn}>{t(side)} · {t(name)}</Copy>
          <Button label="−" hint={t('کم کردن {item}', { item: t(name) })} secondary onPress={() => change(side, name, -1)} />
          <Copy>{number(quantity)}</Copy>
          <Button label="+" hint={t('افزودن {item}', { item: t(name) })} disabled={full} onPress={() => change(side, name, 1)} />
        </View>
      ))}
    </View>
  );
}
