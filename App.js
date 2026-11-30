import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import storage from './src/cart-storage';
import { cartLines, categories, changeQuantity, menu, money, number } from './src/cafe';
import { Mafia } from './src/mafia';
import { Button, color, Copy, styles, Title } from './src/ui';

const cartKey = 'bencafe.cart.v1';

export default function App() {
  return (
    <SafeAreaProvider>
      <Cafe />
    </SafeAreaProvider>
  );
}

function Cafe() {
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
        <Text style={styles.brand}>بن‌کافه</Text>
        <Copy style={styles.heroCopy}>کافه‌ای برای دورهمی‌های خوب</Copy>
      </SafeAreaView>
      <SafeAreaView edges={['left', 'right']} style={styles.screen}>
        <ScrollView key={tab} contentContainerStyle={styles.content}>
          {storageError && <Copy style={styles.notice}>ذخیرهٔ سبد روی این دستگاه ممکن نشد.</Copy>}
          {!ready && <ActivityIndicator color={color.wine} accessibilityLabel="در حال خواندن سبد" />}
          {tab === 'home' && (
            <>
              <View style={styles.hero}>
                <Title style={styles.heroTitle}>طعم خوبِ یک دورهمی</Title>
                <Copy style={styles.heroCopy}>قهوه، نوشیدنی سرد و دسر</Copy>
                <Button label="مشاهدهٔ منو" onPress={() => setTab('menu')} />
              </View>
              <View style={styles.card}>
                <Title>دورهمی مافیا</Title>
                <Copy>با دوستانت حضوری بازی کن و نقش‌ها را با اپ تقسیم کن.</Copy>
                <Button label="باز کردن مافیا" secondary onPress={() => setTab('mafia')} />
              </View>
            </>
          )}
          {ready && tab === 'menu' && (
            <>
              <Title>منوی بن‌کافه</Title>
              <Copy>اقلام و قیمت‌ها نمونه‌اند.</Copy>
              <View style={[styles.row, styles.wrap]}>
                {categories.map(value => (
                  <Button key={value} label={value} selected={category === value}
                    secondary={category !== value} onPress={() => setCategory(value)} />
                ))}
              </View>
              {menu.filter(item => category === 'همه' || item.category === category).map(item => (
                <View key={item.id} style={[styles.card, styles.row]}>
                  <View style={styles.textColumn}>
                    <Title>{item.name}</Title>
                    <Copy>{item.detail}</Copy>
                    <Copy style={styles.price}>{money(item.price)}</Copy>
                  </View>
                  <Button label={cart[item.id] ? '+' + number(cart[item.id]) : '+'}
                    hint={'افزودن ' + item.name} disabled={cart[item.id] >= 99} onPress={() => adjust(item.id, 1)} />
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
                    <View key={item.id} style={[styles.card, styles.row, styles.wrap]}>
                      <View style={styles.textColumn}>
                        <Title>{item.name}</Title>
                        <Copy style={styles.price}>{money(item.subtotal)}</Copy>
                      </View>
                      <View style={styles.row}>
                        <Button label="+" hint={'افزودن ' + item.name} disabled={item.quantity === 99} onPress={() => adjust(item.id, 1)} />
                        <Copy>{number(item.quantity)}</Copy>
                        <Button label="−" hint={'کم کردن ' + item.name} secondary onPress={() => adjust(item.id, -1)} />
                      </View>
                    </View>
                  ))}
                  <View style={[styles.card, styles.row, styles.spread, styles.wrap]}>
                    <Title>جمع سبد</Title>
                    <Copy style={styles.price}>{money(total)}</Copy>
                  </View>
                  <Copy style={styles.notice}>این سبد برای مرور انتخاب‌هاست. ارسال سفارش و پرداخت فعلاً فعال نیست.</Copy>
                </>
              )}
            </>
          )}
          {tab === 'mafia' && (
            <>
              <Mafia />
              <Copy>برنامهٔ سانس‌های کافه هنوز اعلام نشده است.</Copy>
            </>
          )}
        </ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.tabArea}>
          <View style={[styles.tabs, styles.wrap]}>
            <Button label="خانه" selected={tab === 'home'} secondary={tab !== 'home'} onPress={() => setTab('home')} />
            <Button label="منو" selected={tab === 'menu'} secondary={tab !== 'menu'} onPress={() => setTab('menu')} />
            <Button label={count ? 'سبد (' + number(count) + ')' : 'سبد'} selected={tab === 'cart'}
              secondary={tab !== 'cart'} onPress={() => setTab('cart')} />
            <Button label="مافیا" selected={tab === 'mafia'} secondary={tab !== 'mafia'} onPress={() => setTab('mafia')} />
          </View>
        </SafeAreaView>
      </SafeAreaView>
    </View>
  );
}
