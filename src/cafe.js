export const menu = [
  { id: 'espresso', name: 'اسپرسو', detail: 'دبل شات قهوه', category: 'قهوه', price: 95000 },
  { id: 'latte', name: 'لاته', detail: 'اسپرسو و شیر بخاردیده', category: 'قهوه', price: 135000 },
  { id: 'cappuccino', name: 'کاپوچینو', detail: 'اسپرسو، شیر و فوم شیر', category: 'قهوه', price: 125000 },
  { id: 'iced', name: 'آیس لاته', detail: 'اسپرسو، شیر سرد و یخ', category: 'نوشیدنی سرد', price: 145000 },
  { id: 'lemonade', name: 'لیموناد', detail: 'لیمو، نعناع و یخ', category: 'نوشیدنی سرد', price: 120000 },
  { id: 'cake', name: 'کیک شکلاتی', detail: 'یک برش کیک شکلاتی', category: 'دسر', price: 155000 },
  { id: 'cookie', name: 'کوکی شکلاتی', detail: 'کوکی با تکه‌های شکلات', category: 'دسر', price: 85000 },
];

export const categories = ['همه', ...new Set(menu.map(item => item.category))];

export const number = value => new Intl.NumberFormat('fa-IR').format(value);
export const money = value => number(value) + ' تومان';

export function cartLines(cart) {
  return menu.flatMap(item => {
    const quantity = cart[item.id];
    return Number.isInteger(quantity) && quantity > 0
      ? [{ ...item, quantity, subtotal: quantity * item.price }]
      : [];
  });
}

export function changeQuantity(cart, id, delta) {
  const next = { ...cart };
  const quantity = Math.max(0, Math.min(99, (next[id] ?? 0) + delta));
  if (quantity === 0) delete next[id];
  else next[id] = quantity;
  return next;
}
