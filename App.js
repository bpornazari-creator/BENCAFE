import { useFonts } from 'expo-font';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StatusBar, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import storage from './src/cart-storage';
import { cartLines, categories, changeQuantity, menu } from './src/cafe';
import { prepareDraft } from './src/cafe-order';
import { CafeContact } from './src/cafe-contact';
import { LanguagePicker } from './src/language-picker';
import { Language, useLanguage } from './src/language';
import { languages, localizer } from './src/locales';
import { RoyalArt } from './src/royal-art';
import { GameRoom } from './src/game-room';
import { Button, color, Copy, styles, Title } from './src/ui';

const languageKey = 'bencafe.language.v1';
const draftKey = 'bencafe.order-draft.v1';
const cartKey = 'bencafe.cart.v1';

export default function App() {
  const [language, setLanguage] = useState('fa');
  const [fontsLoaded] = useFonts({ BenCafeNaskh: require('./src/fonts/NotoNaskhArabic-Regular.ttf') });
  const locale = useMemo(() => ({ ...localizer(language), fontsLoaded }), [language, fontsLoaded]);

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
  const [entryGame, setEntryGame] = useState(null);
  const [category, setCategory] = useState('همه');
  const [cart, setCart] = useState({});
  const [ready, setReady] = useState(false);
  const loadedCart = useRef(cart);
  const [storageError, setStorageError] = useState(false);
  const [note, setNote] = useState('');
  const [draftStatus, setDraftStatus] = useState(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);

  useEffect(() => {
    try {
      const draft = JSON.parse(storage.getItemSync(draftKey) ?? 'null');
      setHasDraft(Array.isArray(draft?.items) && draft.items.length > 0);
    } catch {
      // The cart remains usable if the draft cannot be read.
    }
  }, []);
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

  function reviewOrder() {
    setDraftStatus(null);
    setTab('checkout');
  }

  function saveDraft() {
    const draft = prepareDraft(lines, note);
    if (!draft) return;
    try {
      storage.setItemSync(draftKey, JSON.stringify(draft));
      setHasDraft(true);
      setDraftStatus('پیش‌نویس روی این دستگاه ذخیره شد.');
    } catch {
      setDraftStatus('ذخیرهٔ پیش‌نویس ممکن نشد.');
    }
  }

  function restoreDraft() {
    setConfirmRestore(false);
    try {
      const draft = JSON.parse(storage.getItemSync(draftKey) ?? 'null');
      if (!Array.isArray(draft?.items)) return;
      const quantities = Object.fromEntries(draft.items.map(item => [item.id, item.quantity]));
      const restored = Object.fromEntries(
        cartLines(quantities).map(item => [item.id, Math.min(99, item.quantity)]),
      );
      setCart(restored);
      setNote(typeof draft.note === 'string' ? draft.note.slice(0, 300) : '');
      setDraftStatus(null);
      setTab('cart');
    } catch {
      setDraftStatus('بازیابی پیش‌نویس ممکن نشد.');
    }
  }

  function adjust(id, delta) {
    setCart(current => changeQuantity(current, id, delta));
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView edges={['top', 'left', 'right']} style={tab === 'home' ? styles.homeHeader : styles.header}>
        {tab !== 'home' && <><Text style={[styles.brand, { writingDirection: rtl ? 'rtl' : 'ltr' }]}>{t('بن‌کافه')}</Text>
        <Copy style={styles.heroCopy}>کافه‌ای برای دورهمی‌های خوب</Copy></>}
      </SafeAreaView>
      <SafeAreaView edges={['left', 'right']} style={styles.screen}>
        <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {storageError && <Copy style={styles.notice}>ذخیرهٔ سبد روی این دستگاه ممکن نشد.</Copy>}
          {!ready && <ActivityIndicator color={color.gold} accessibilityLabel={t('در حال خواندن سبد')} />}
          {tab === 'home' && (
            <>
              <View style={[row, styles.spread]}>
                <Image source={require('./src/art/launcher-logo.png')} accessible={false} style={styles.homeCrest} />
                <Pressable accessibilityRole="button" accessibilityLabel="Language / زبان"
                  onPress={() => setShowLanguages(true)}
                  style={({ pressed }) => [styles.languagePlaque, pressed && styles.dim]}>
                  <Text style={styles.buttonText}>❧  A · ا   Language / زبان  ⌄</Text>
                </Pressable>
              </View>
              <View style={styles.homeFrame}>
                <RoyalArt name="home" featured />
                <View style={styles.royalCartouche}>
                  <Text accessible={false} style={styles.flourish}>❧  ◆  ❧</Text>
                  <Title style={styles.homeTitle}>بن‌کافه مافیا</Title>
                  <Copy style={styles.homeTagline}>کافه‌ای برای دورهمی‌های خوب</Copy>
                </View>
                <View style={styles.homeActions}>
                  <Button label="ورود به بازی مافیا" onPress={() => { setEntryGame('mafia'); setTab('games'); }} />
                  <Button label="بازی‌های بن‌کافه" secondary onPress={() => { setEntryGame(null); setTab('games'); }} />
                  <Button label="منوی کافه" secondary onPress={() => setTab('menu')} />
                </View>
              </View>
              <CafeContact compact />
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
              {hasDraft && !confirmRestore && <Button label="بازیابی پیش‌نویس در سبد" secondary
                onPress={() => lines.length ? setConfirmRestore(true) : restoreDraft()} />}
              {confirmRestore && <View style={styles.card}>
                <Copy>پیش‌نویس جایگزین اقلام فعلی سبد می‌شود.</Copy>
                <Button label="جایگزینی سبد" onPress={restoreDraft} />
                <Button label="انصراف" secondary onPress={() => setConfirmRestore(false)} />
              </View>}
              {draftStatus === 'بازیابی پیش‌نویس ممکن نشد.' && <Copy>{draftStatus}</Copy>}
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
                  <Button label="مرور نهایی سفارش" onPress={reviewOrder} />
                </>
              )}
            </>
          )}
          {ready && tab === 'checkout' && (
            <>
              <Title>مرور نهایی سفارش</Title>
              {lines.map(item => (
                <View key={item.id} style={[styles.card, row, styles.spread]}>
                  <Title style={styles.textColumn}>{item.name}</Title>
                  <Copy>{number(item.quantity)}</Copy>
                  <Copy style={styles.price}>{money(item.subtotal)}</Copy>
                </View>
              ))}
              <View style={[styles.card, row, styles.spread]}>
                <Title>جمع سبد</Title>
                <Copy style={styles.price}>{money(total)}</Copy>
              </View>
              <Title>توضیحات سفارش</Title>
              <TextInput value={note} onChangeText={value => { setNote(value); setDraftStatus(null); }}
                accessibilityLabel={t('توضیحات سفارش')} placeholder={t('یادداشت اختیاری')}
                maxLength={300} multiline placeholderTextColor={color.soft}
                style={[styles.deckInput, { minHeight: 88, textAlign: rtl ? 'right' : 'left' }]} />
              <Button label="ذخیرهٔ پیش‌نویس سفارش" onPress={saveDraft} />
              {draftStatus && <Copy style={styles.notice}>{draftStatus}</Copy>}
              <Copy style={styles.notice}>ارسال به صندوق هنوز فعال نیست.</Copy>
              <Button label="بازگشت به سبد" secondary onPress={() => setTab('cart')} />
              <CafeContact />
            </>
          )}
          {tab === 'games' && <GameRoom initialGame={entryGame} />}
        </ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.tabArea}>
          <View style={[styles.tabs, styles.wrap, !rtl && { flexDirection: 'row' }]}>
            <Button label="خانه" selected={tab === 'home'} secondary={tab !== 'home'} onPress={() => setTab('home')} />
            <Button label="منو" selected={tab === 'menu'} secondary={tab !== 'menu'} onPress={() => setTab('menu')} />
            <Button label={count ? t('سبد') + ' (' + number(count) + ')' : 'سبد'} selected={tab === 'cart' || tab === 'checkout'}
              secondary={tab !== 'cart' && tab !== 'checkout'} onPress={() => setTab('cart')} />
            <Button label="بازی‌ها" selected={tab === 'games'} secondary={tab !== 'games'} onPress={() => { if (tab !== 'games') setEntryGame(null); setTab('games'); }} />
          </View>
        </SafeAreaView>
      </SafeAreaView>
      <LanguagePicker open={showLanguages} language={language} onClose={() => setShowLanguages(false)}
        onSelect={code => { onLanguageChange(code); setShowLanguages(false); }} />
    </View>
  );
}
