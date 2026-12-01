import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import storage from './src/cart-storage';
import { cartLines, categories, changeQuantity, menu } from './src/cafe';
import { Language, useLanguage } from './src/language';
import { languages, localizer } from './src/locales';
import { RoyalArt } from './src/royal-art';
import { GameRoom } from './src/game-room';
import { Button, color, Copy, styles, Title } from './src/ui';

const languageKey = 'bencafe.language.v1';
const cartKey = 'bencafe.cart.v1';

export default function App() {
  const [language, setLanguage] = useState('fa');
  const locale = useMemo(() => localizer(language), [language]);

  useEffect(() => {
    try {
      const saved = storage.getItemSync(languageKey);
      if (Object.hasOwn(languages, saved)) setLanguage(saved);
    } catch {
      // The interface can still use Persian when local storage is unavailable.
    }
  }, []);

  function changeLanguage(value) {
    setLanguage(value);
    try {
      storage.setItemSync(languageKey, value);
    } catch {
      // This selection still applies until the app closes.
    }
  }

  return (
    <SafeAreaProvider>
      <Language.Provider value={locale}>
        <Cafe language={language} onLanguageChange={changeLanguage} />
      </Language.Provider>
    </SafeAreaProvider>
  );
}

function Cafe({ language, onLanguageChange }) {
  const { t, money, number, rtl } = useLanguage();
  const row = rtl ? styles.row : styles.ltrRow;
  const [showLanguages, setShowLanguages] = useState(false);
  const [tab, setTab] = useState('home');
  const [category, setCategory] = useState('همه');
  const [cart, setCart] = useState({});
  const [ready, setReady] = useState(false);
  const loadedCart = useRef(cart);
  const [storageError, setStorageError] = useState(false);
  const lines = cartLines(cart);
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);
  const total = lines.reduce((sum, item) => sum + item.subtotal, 0);

  useEffect(() => {
    try {
      const saved = JSON.parse(storage.getItemSync(cartKey) ?? '{}');
      const restored = Object.fromEntries(
        cartLines(saved ?? {}).map(item => [item.id, Math.min(99, item.quantity)]),
      );
      loadedCart.current = restored;
      setCart(restored);
    } catch {
      setStorageError(true);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready || cart === loadedCart.current) return;
    try {
      storage.setItemSync(cartKey, JSON.stringify(cart));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [cart, ready]);

  function adjust(id, delta) {
    setCart(current => changeQuantity(current, id, delta));
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.header}>
        <Text style={[styles.brand, { writingDirection: rtl ? 'rtl' : 'ltr' }]}>{t('بن‌کافه')}</Text>
        <Copy style={styles.heroCopy}>کافه‌ای برای دورهمی‌های خوب</Copy>
      </SafeAreaView>
      <SafeAreaView edges={['left', 'right']} style={styles.screen}>
        <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {storageError && <Copy style={styles.notice}>ذخیرهٔ سبد روی این دستگاه ممکن نشد.</Copy>}
          {!ready && <ActivityIndicator color={color.gold} accessibilityLabel={t('در حال خواندن سبد')} />}
          {tab === 'home' && (
            <>
              <View style={styles.card}>
                <Button label="❧ A · ا   Language / زبان" selected={showLanguages} secondary onPress={() => setShowLanguages(!showLanguages)} />
                {showLanguages && <View style={[row, styles.wrap, { justifyContent: 'center' }]}>
                  {Object.entries(languages).map(([code, label]) => (
                    <Button key={code} label={label} selected={language === code}
                      secondary={language !== code} onPress={() => { onLanguageChange(code); setShowLanguages(false); }} />
                  ))}
                </View>}
              </View>
              <View style={styles.hero}>
                <RoyalArt name="home" />
                <Title style={styles.heroTitle}>بن‌کافه مافیا</Title>
                <Copy style={styles.heroCopy}>بازی، قهوه و دورهمی</Copy>
                <Button label="بازی‌های بن‌کافه" onPress={() => setTab('games')} />
                <Button label="منوی کافه" secondary onPress={() => setTab('menu')} />
              </View>
            </>
          )}
          {ready && tab === 'menu' && (
            <>
              <Title>منوی بن‌کافه</Title>
              <Copy>اقلام و قیمت‌ها نمونه‌اند.</Copy>
              <View style={[row, styles.wrap]}>
                {categories.map(value => (
                  <Button key={value} label={value} selected={category === value}
                    secondary={category !== value} onPress={() => setCategory(value)} />
                ))}
              </View>
              {menu.filter(item => category === 'همه' || item.category === category).map(item => (
                <View key={item.id} style={[styles.card, row]}>
                  <View style={styles.textColumn}>
                    <Title>{item.name}</Title>
                    <Copy>{item.detail}</Copy>
                    <Copy style={styles.price}>{money(item.price)}</Copy>
                  </View>
                  <Button label={cart[item.id] ? '+' + number(cart[item.id]) : '+'}
                    hint={t('افزودن {item}', { item: t(item.name) })} disabled={cart[item.id] >= 99} onPress={() => adjust(item.id, 1)} />
                </View>
              ))}
            </>
          )}
          {ready && tab === 'cart' && (
            <>
              <Title>سبد سفارش</Title>
              {lines.length === 0 ? (
                <View style={styles.card}>
                  <Copy>سبدت خالیه.</Copy>
                  <Button label="دیدن منو" onPress={() => setTab('menu')} />
                </View>
              ) : (
                <>
                  {lines.map(item => (
                    <View key={item.id} style={[styles.card, row, styles.wrap]}>
                      <View style={styles.textColumn}>
                        <Title>{item.name}</Title>
                        <Copy style={styles.price}>{money(item.subtotal)}</Copy>
                      </View>
                      <View style={row}>
                        <Button label="+" hint={t('افزودن {item}', { item: t(item.name) })} disabled={item.quantity === 99} onPress={() => adjust(item.id, 1)} />
                        <Copy>{number(item.quantity)}</Copy>
                        <Button label="−" hint={t('کم کردن {item}', { item: t(item.name) })} secondary onPress={() => adjust(item.id, -1)} />
                      </View>
                    </View>
                  ))}
                  <View style={[styles.card, row, styles.spread, styles.wrap]}>
                    <Title>جمع سبد</Title>
                    <Copy style={styles.price}>{money(total)}</Copy>
                  </View>
                  <Copy style={styles.notice}>این سبد برای مرور انتخاب‌هاست. ارسال سفارش و پرداخت فعلاً فعال نیست.</Copy>
                </>
              )}
            </>
          )}
          {tab === 'games' && <GameRoom />}
        </ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.tabArea}>
          <View style={[styles.tabs, styles.wrap, !rtl && { flexDirection: 'row' }]}>
            <Button label="خانه" selected={tab === 'home'} secondary={tab !== 'home'} onPress={() => setTab('home')} />
            <Button label="منو" selected={tab === 'menu'} secondary={tab !== 'menu'} onPress={() => setTab('menu')} />
            <Button label={count ? t('سبد') + ' (' + number(count) + ')' : 'سبد'} selected={tab === 'cart'}
              secondary={tab !== 'cart'} onPress={() => setTab('cart')} />
            <Button label="بازی‌ها" selected={tab === 'games'} secondary={tab !== 'games'} onPress={() => setTab('games')} />
          </View>
        </SafeAreaView>
      </SafeAreaView>
    </View>
  );
}
