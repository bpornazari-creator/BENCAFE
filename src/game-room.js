import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { useLanguage } from './language';
import { Mafia } from './mafia';
import { shuffleDeck } from './mafia-decks';
import { addPoint, buildPack, drawPair, games, nextRound, rounds } from './table-games';
import { Button, Copy, Title, styles } from './ui';

function Score({ scores }) {
  const { t, number } = useLanguage();
  return <Copy style={styles.center}>{t('تیم یک')} {number(scores[0])} · {t('تیم دو')} {number(scores[1])}</Copy>;
}

function Flower() {
  const { t } = useLanguage();
  const [scores, setScores] = useState([0, 0]);
  const [holder, setHolder] = useState(0);
  const [secret, setSecret] = useState(null);
  const [guess, setGuess] = useState(null);
  const finished = scores.includes(5);

  function choose(hand) {
    if (secret === null || guess !== null || finished) return;
    setGuess(hand);
    setScores(current => addPoint(current, hand === secret ? 1 - holder : holder));
  }

  function advance() {
    setHolder(current => 1 - current);
    setSecret(null);
    setGuess(null);
  }

  function reset() {
    setScores([0, 0]);
    setHolder(0);
    setSecret(null);
    setGuess(null);
  }

  const team = ['تیم یک', 'تیم دو'];
  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>گل یا پوچ</Title>
      <Copy>دو تیم نوبتی گل را پنهان می‌کنند. اولین تیم با ۵ امتیاز برنده است.</Copy>
      <Score scores={scores} />
      {guess !== null ? (
        <>
          <Title>{guess === secret ? 'گل پیدا شد' : 'حدس پوچ بود'}</Title>
          <Copy>{t('گل در {hand} بود', { hand: t(secret) })}</Copy>
          {finished && <Title>{t('برنده: {team}', { team: t(team[scores.indexOf(5)]) })}</Title>}
          <Button label={finished ? 'بازی جدید' : 'دور بعد'} onPress={finished ? reset : advance} />
        </>
      ) : (
        <>
          <Copy>{t(secret === null ? '{team}، گل را مخفی کن' : 'گوشی را به {team} بده تا حدس بزند',
            { team: t(team[secret === null ? holder : 1 - holder]) })}</Copy>
          {['دست راست', 'دست چپ'].map(hand =>
            <Button key={hand} label={hand} secondary onPress={() => secret === null ? setSecret(hand) : choose(hand)} />
          )}
        </>
      )}
    </View>
  );
}

function CardMatch() {
  const { t, number } = useLanguage();
  const [pack, setPack] = useState(() => shuffleDeck(buildPack()));
  const [scores, setScores] = useState([0, 0]);
  const [round, setRound] = useState(null);
  const victor = scores.indexOf(5);

  function draw() {
    const next = drawPair(pack.length < 2 ? shuffleDeck(buildPack()) : pack);
    setRound(next);
    setPack(next.rest);
    setScores(current => addPoint(current, next.winner));
  }

  function reset() {
    setPack(shuffleDeck(buildPack()));
    setScores([0, 0]);
    setRound(null);
  }

  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>نبرد ورق</Title>
      <Copy>هر دور دو کارت رو می‌شود. کارت بالاتر یک امتیاز دارد و آس بالاترین کارت است. بازی تا ۵ امتیاز ادامه دارد.</Copy>
      <Score scores={scores} />
      {round && <>
        <Title style={styles.center}>{round.cards.map(({ suit, rank }) => (['J', 'Q', 'K', 'A'][rank - 11] ?? number(rank)) + suit).join('     ')}</Title>
        <Copy>{round.winner === null ? t('این دور مساوی شد') : t('برندهٔ دور: {team}', { team: t(round.winner === 0 ? 'تیم یک' : 'تیم دو') })}</Copy>
      </>}
      {victor >= 0 && <Title>{t('برنده: {team}', { team: t(victor === 0 ? 'تیم یک' : 'تیم دو') })}</Title>}
      <Button label={victor < 0 ? 'رو کردن کارت‌ها' : 'بازی جدید'} onPress={victor < 0 ? draw : reset} />
    </View>
  );
}

function Clue() {
  const { t, number } = useLanguage();
  const [count, setCount] = useState(4);
  const [game, setGame] = useState(null);
  const [player, setPlayer] = useState(0);
  const [visible, setVisible] = useState(false);
  const done = game && player === count;

  function start() {
    setGame({ topic: Math.floor(Math.random() * rounds.length), guest: Math.floor(Math.random() * count) });
    setPlayer(0);
    setVisible(false);
  }

  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>رد سرنخ</Title>
      {!game ? <>
        <Copy>همه یک واژه می‌بینند و یک نفر واژه‌ای نزدیک به آن. هر نفر فقط یک سرنخ بدهد، بعد رأی بگیرید.</Copy>
        <View style={[styles.row, styles.spread]}>
          <Button label="+" hint="افزایش تعداد بازیکنان" disabled={count === 12} onPress={() => setCount(count + 1)} />
          <Copy>{t('{n} بازیکن', { n: number(count) })}</Copy>
          <Button label="−" hint="کاهش تعداد بازیکنان" disabled={count === 3} onPress={() => setCount(count - 1)} />
        </View>
        <Button label="شروع تقسیم مخفیانه" onPress={start} />
      </> : done ? <>
        <Copy>حالا سرنخ بدهید و به کسی که واژهٔ متفاوت دارد رأی بدهید.</Copy>
        <Button label="نمایش پاسخ پس از رأی" onPress={() => setVisible(true)} disabled={visible} />
        {visible && <Title>{t('کارت متفاوت: بازیکن {n}', { n: number(game.guest + 1) })}</Title>}
        <Button label="بازی جدید" secondary onPress={() => { setGame(null); setVisible(false); }} />
      </> : <>
        <Copy>{t('بازیکن {player} از {total}', { player: number(player + 1), total: number(count) })}</Copy>
        {visible && <Title>{rounds[game.topic][player === game.guest ? 1 : 0]}</Title>}
        <Button label={visible ? 'پنهان کردن نقش و ادامه' : 'دیدن واژهٔ من'}
          onPress={() => { if (visible) setPlayer(player + 1); setVisible(!visible); }} />
      </>}
    </View>
  );
}

function TimedChallenge({ mime }) {
  const { t, number } = useLanguage();
  const [scores, setScores] = useState([0, 0]);
  const [team, setTeam] = useState(0);
  const [index, setIndex] = useState(() => Math.floor(Math.random() * rounds.length));
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const active = deadline !== 0;
  const finished = scores.includes(5);
  const duration = mime ? 45 : 30;

  useEffect(() => {
    if (!deadline) return;
    function tick() {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }
    const timer = setInterval(tick, 200);
    return () => clearInterval(timer);
  }, [deadline]);

  function stop(point) {
    if (point) setScores(current => addPoint(current, team));
    setDeadline(0);
    setIndex(nextRound(index));
    setTeam(1 - team);
  }

  return (
    <View style={styles.hero}>
      <Title style={styles.heroTitle}>{mime ? 'پانتومیم' : 'چالش واژه'}</Title>
      <Copy>{mime
        ? 'فقط اجراکننده صفحه را ببیند. واژه را بدون حرف‌زدن اجرا کند تا تیمش حدس بزند.'
        : 'تیم نوبت‌دار در زمان مشخص یک واژهٔ تازه با حرف شروع و موضوع داده‌شده بگوید. درستی پاسخ را جمع تعیین می‌کند.'}</Copy>
      <Score scores={scores} />
      {finished ? <>
        <Title>{t('برنده: {team}', { team: t(scores[0] === 5 ? 'تیم یک' : 'تیم دو') })}</Title>
        <Button label="بازی جدید" onPress={() => { setScores([0, 0]); setTeam(0); }} />
      </> : active ? <>
        <Title style={styles.center}>{mime ? t(rounds[index][0]) : t(rounds[index][2]) + ' · ' + Array.from(t(rounds[index][0]))[0]}</Title>
        <Copy style={styles.center}>{t('{n} ثانیه', { n: number(remaining) })}</Copy>
        <Button label="پاسخ درست" disabled={remaining === 0} onPress={() => stop(Date.now() < deadline)} />
        <Button label="بدون امتیاز" secondary onPress={() => stop(false)} />
      </> : <>
        <Title>{team === 0 ? 'تیم یک' : 'تیم دو'}</Title>
        <Button label="شروع زمان" onPress={() => { setRemaining(duration); setDeadline(Date.now() + duration * 1000); }} />
      </>}
    </View>
  );
}

export function GameRoom({ initialGame = null }) {
  const [game, setGame] = useState(initialGame);
  const [onlineError, setOnlineError] = useState(false);
  const onlineUrl = process.env.EXPO_PUBLIC_BENCAFE_ROOM_URL;
  if (!game) {
    return <>
      <Title style={styles.heroTitle}>بازی‌های بن‌کافه</Title>
      {onlineUrl?.startsWith('https://') && (
        <View style={styles.card}>
          <Title>تالار آنلاین بن‌کافه</Title>
          <Copy>با کد دعوت یک بازی دونفرهٔ رولت کارت شروع کنید.</Copy>
          <Button label="ورود به تالار آنلاین" onPress={async () => {
            setOnlineError(false);
            try {
              await Linking.openURL(onlineUrl);
            } catch {
              setOnlineError(true);
            }
          }} />
          {onlineError && <Copy>باز کردن تالار آنلاین ممکن نشد.</Copy>}
        </View>
      )}
      {games.map(({ id, title, detail }) => (
        <View key={id} style={styles.card}>
          <Title>{title}</Title>
          <Copy>{detail}</Copy>
          <Button label="باز کردن بازی" onPress={() => setGame(id)} />
        </View>
      ))}
    </>;
  }
  return <>
    <Button label="بازگشت به بازی‌ها" secondary onPress={() => setGame(null)} />
    {game === 'mafia' && <><Mafia /><Copy>برنامهٔ سانس‌های کافه هنوز اعلام نشده است.</Copy></>}
    {game === 'flower' && <Flower />}
    {game === 'cards' && <CardMatch />}
    {game === 'clue' && <Clue />}
    {game === 'mime' && <TimedChallenge mime />}
    {game === 'words' && <TimedChallenge />}
  </>;
}
