import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Button, Copy, Title, styles } from './ui';

const instagram = process.env.EXPO_PUBLIC_CAFE_INSTAGRAM?.trim();
const telegram = process.env.EXPO_PUBLIC_CAFE_TELEGRAM?.trim();
const phone = process.env.EXPO_PUBLIC_CAFE_PHONE?.trim();
const contacts = [
  ['اینستاگرام', /^[A-Za-z0-9._]{1,30}$/.test(instagram ?? '') ? 'https://www.instagram.com/' + instagram + '/' : null],
  ['تلگرام', /^[A-Za-z0-9_]{5,32}$/.test(telegram ?? '') ? 'https://t.me/' + telegram : null],
  ['تماس با کافه', /^\+?[0-9]{7,15}$/.test(phone ?? '') ? 'tel:' + phone : null],
];

export function CafeContact() {
  const [failed, setFailed] = useState(false);

  async function open(url) {
    setFailed(false);
    try {
      await Linking.openURL(url);
    } catch {
      setFailed(true);
    }
  }

  return (
    <View style={styles.card}>
      <Title>ارتباط با بن‌کافه</Title>
      {contacts.map(([label, url]) => (
        <Button key={label} label={label} secondary disabled={!url} onPress={() => open(url)} />
      ))}
      {contacts.some(([, url]) => !url) && <Copy>اطلاعات تماس هنوز تکمیل نشده است.</Copy>}
      {failed && <Copy>باز کردن راه ارتباطی ممکن نشد.</Copy>}
    </View>
  );
}
