export const standardLimit = 15;

const classic = count => [
  ...Array(Math.floor(count / 3)).fill('مافیا'),
  'کارآگاه',
  'دکتر',
  ...Array(count - Math.floor(count / 3) - 2).fill('شهروند'),
];

const flexibleTable = [10, 12, 13, 15];
const capoBase = ['دون مافیا', 'جادوگر مافیا', 'جلاد', 'کارآگاه', 'مظنون', 'زره‌ساز', 'عطار', 'وارث'];
const capoTwelve = [...capoBase, 'خبرچین', 'کدخدا', ...Array(2).fill('شهروند ساده')];

const representativeTen = [
  'دون مافیا', 'یاغی', 'هکر', 'پزشک', 'راهنما', 'مین‌گذار', 'وکیل', 'محافظ',
  'شهروند ساده', 'شهروند ساده',
];
const representativeTwelve = [...representativeTen, 'ناتو', 'سرباز'];

export const scenarios = [
  {
    id: 'classic',
    name: 'کلاسیک ساده',
    decks: Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i + 5, classic(i + 5)])),
  },
  {
    id: 'godfather',
    name: 'پدرخوانده',
    decks: {
      11: [
        'پدرخوانده', 'ساول گودمن', 'ماتادور', 'دکتر واتسون', 'لئون حرفه‌ای',
        'همشهری کین', 'کنستانتین', 'نوستراداموس', ...Array(3).fill('شهروند ساده'),
      ],
    },
  },
  {
    id: 'inspector',
    name: 'بازپرس',
    counts: flexibleTable,
    decks: {
      10: [
        'رئیس مافیا', 'ناتو', 'شیاد', 'محقق', 'رویین‌تن', 'بازپرس',
        'پزشک', 'کارآگاه', ...Array(2).fill('شهروند ساده'),
      ],
      12: [
        'رئیس مافیا', 'ناتو', 'شیاد', 'مافیا ساده', 'محقق', 'رویین‌تن', 'بازپرس',
        'پزشک', 'کارآگاه', 'تک‌تیرانداز', ...Array(2).fill('شهروند ساده'),
      ],
    },
  },
  { id: 'mythic', name: 'متیک', counts: [12], decks: {} },
  {
    id: 'zodiac',
    name: 'زودیاک',
    counts: [12],
    decks: {
      12: [
        'آلکاپن', 'شعبده‌باز', 'بمب‌گذار', 'زودیاک', 'پزشک', 'کارآگاه',
        'حرفه‌ای', 'تفنگدار', 'محافظ', 'اوشن', ...Array(2).fill('شهروند ساده'),
      ],
    },
  },
  { id: 'excellency', name: 'عالیجناب', counts: [12], decks: {} },
  { id: 'hannibal', name: 'هانیبال', counts: flexibleTable, decks: {} },
  {
    id: 'ranger',
    name: 'تکاور',
    counts: flexibleTable,
    decks: {
      10: [
        'رئیس مافیا', 'ناتو', 'گروگان‌گیر', 'نگهبان', 'کارآگاه',
        'تکاور', 'پزشک', 'تفنگدار', ...Array(2).fill('شهروند ساده'),
      ],
    },
  },
  {
    id: 'capo',
    name: 'کاپو',
    counts: flexibleTable,
    decks: {
      10: [...capoBase, ...Array(2).fill('شهروند ساده')],
      12: capoTwelve,
      13: [...capoTwelve, 'شهروند ساده'],
    },
  },
  {
    id: 'representative', name: 'نماینده', counts: flexibleTable,
    decks: {
      10: representativeTen,
      12: representativeTwelve,
      13: [...representativeTwelve, 'شهروند ساده'],
    },
  },
  { id: 'negotiation', name: 'مذاکره', counts: flexibleTable, decks: {} },
  { id: 'shahnameh', name: 'شاهنامه', counts: [10], decks: {} },
  { id: 'prosecutor', name: 'دادستان', counts: [10], decks: {} },
];

export const scenarioCounts = scenario => scenario.counts ?? Object.keys(scenario.decks).map(Number);

export function playerCount(text) {
  const latin = text.trim().replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15));
  const result = /^\d+$/.test(latin) ? Number(latin) : 0;
  return Number.isSafeInteger(result) ? result : 0;
}

export function countRoles(deck) {
  const counts = new Map();
  for (const role of deck) counts.set(role, (counts.get(role) ?? 0) + 1);
  return [...counts];
}

export function shuffleDeck(deck, random = Math.random) {
  const shuffled = [...deck];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function adjustDeck(cards, side, name, delta, target) {
  const count = cards.reduce((sum, card) => sum + card.quantity, 0);
  if (delta > 0 && count >= target) return cards;
  const match = cards.find(card => card.name === name && card.side === side);
  if (!match) return delta > 0 ? [...cards, { side, name, quantity: 1 }] : cards;
  return cards.flatMap(card => {
    if (card !== match) return [card];
    const quantity = card.quantity + delta;
    return quantity > 0 ? [{ ...card, quantity }] : [];
  });
}
