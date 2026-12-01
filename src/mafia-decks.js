export const standardLimit = 15;

const classic = count => [
  ...Array(Math.floor(count / 3)).fill('مافیا'),
  'کارآگاه',
  'دکتر',
  ...Array(count - Math.floor(count / 3) - 2).fill('شهروند'),
];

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
];

export function parseDeck(text) {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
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
