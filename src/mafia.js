import { useState } from 'react';
import { View } from 'react-native';
import { dealRoles, number } from './cafe';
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
      <View style={styles.card}>
        <Title>مافیا دورهمی</Title>
        <Copy>با یک گوشی، نقش‌ها را بین ۵ تا ۱۲ بازیکن تقسیم کنید.</Copy>
        <View style={styles.row}>
          <Button label="+" hint="افزایش تعداد بازیکنان" disabled={count === 12} onPress={() => setCount(count + 1)} />
          <Copy>{number(count)} بازیکن</Copy>
          <Button label="−" hint="کاهش تعداد بازیکنان" disabled={count === 5} onPress={() => setCount(count - 1)} />
        </View>
        <Button label="تقسیم نقش‌ها" onPress={() => setRoles(dealRoles(count))} />
      </View>
    );
  }

  if (player === roles.length) {
    return (
      <View style={styles.card}>
        <Title>نقش‌ها تقسیم شدند</Title>
        <Copy>حالا گرداننده می‌تواند دور اول را شروع کند.</Copy>
        <Button label="بازی جدید" onPress={reset} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Title>بازیکن {number(player + 1)} از {number(roles.length)}</Title>
      <Copy>{visible ? 'نقشت را به خاطر بسپار و گوشی را به نفر بعد بده.' : 'گوشی را به این بازیکن بدهید تا نقش خودش را ببیند.'}</Copy>
      {visible && <Title>{roles[player]}</Title>}
      <Button
        label={visible ? 'پنهان کردن نقش و ادامه' : 'دیدن نقش من'}
        onPress={visible ? pass : () => setVisible(true)}
      />
      <Button label="پایان تقسیم نقش‌ها" secondary onPress={reset} />
    </View>
  );
}
