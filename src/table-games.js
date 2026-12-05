export const games = [
  { id: 'mafia', title: 'مافیا', detail: 'سناریو و کارت‌های مخفی' },
  { id: 'flower', title: 'گل یا پوچ', detail: 'حدس دست و امتیاز دو تیم' },
  { id: 'cards', title: 'نبرد ورق', detail: 'رقابت دونفره با یک دسته ورق' },
  { id: 'clue', title: 'رد سرنخ', detail: 'بازی نقش مخفی برای ۳ تا ۱۲ نفر' },
  { id: 'mime', title: 'پانتومیم', detail: 'اجرای بی‌کلام با زمان‌سنج' },
  { id: 'words', title: 'چالش واژه', detail: 'کلمه‌سازی با حرف و موضوع' },
];

export const rounds = [
  ['گربه', 'ببر', 'حیوانات'],
  ['کتاب', 'دفتر', 'وسایل'],
  ['قطار', 'اتوبوس', 'رفت‌وآمد'],
  ['قهوه', 'چای', 'خوراکی‌ها'],
  ['باران', 'برف', 'طبیعت'],
  ['گیتار', 'پیانو', 'سازها'],
  ['کوه', 'تپه', 'طبیعت'],
  ['کیک', 'بیسکویت', 'خوراکی‌ها'],
];

export function nextRound(index) {
  return (index + 1) % rounds.length;
}

export function buildPack() {
  return ['♠', '♥', '♣', '♦'].flatMap(suit =>
    Array.from({ length: 13 }, (_, index) => ({ rank: index + 2, suit })),
  );
}

export function drawPair(pack) {
  const [first, second, ...rest] = pack;
  const winner = first.rank === second.rank ? null : Number(second.rank > first.rank);
  return { cards: [first, second], rest, winner };
}

export function addPoint(score, winner) {
  return score.map((points, index) => points + Number(index === winner));
}
