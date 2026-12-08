export function newGame() {
  const points = Array(24).fill(0);
  for (const [i, n] of [[23,2],[12,5],[7,3],[5,5],[0,-2],[11,-5],[16,-3],[18,-5]]) points[i]=n;
  return {points, bar:[0,0], off:[0,0], turn:0, dice:[], winner:null, opening:true};
}

function moves(game, die) {
  const {points,bar,turn}=game;
  const sign=turn===0?1:-1;
  const sources=bar[turn] ? [turn===0?24:-1] : points.flatMap((n,i)=>n*sign>0?[i]:[]);
  const home=!bar[turn] && sources.every(i=>turn===0?i<6:i>=18);
  return sources.flatMap(from=>{
    const to=from-sign*die;
    if(to>=0&&to<24) return points[to]*sign>=-1?[{from,to,die}]:[];
    if(!home) return [];
    const exact=to===(turn===0?-1:24);
    const furthest=sources.every(i=>(i-from)*sign<=0);
    return exact||furthest?[{from,to:-2,die}]:[];
  });
}

function apply(game,{from,to,die}) {
  const {turn}=game, sign=turn===0?1:-1;
  const points=[...game.points],bar=[...game.bar],off=[...game.off],dice=[...game.dice];
  if(from<0||from>=24) bar[turn]--; else points[from]-=sign;
  if(to===-2) off[turn]++;
  else {
    if(points[to]===-sign){bar[1-turn]++;points[to]=0;}
    points[to]+=sign;
  }
  dice.splice(dice.indexOf(die),1);
  return {...game,points,bar,off,dice,winner:off[turn]===15?turn:null};
}

function sequences(game) {
  const options=[...new Set(game.dice)].flatMap(die=>moves(game,die));
  if(!options.length||game.winner!==null) return [[]];
  return options.flatMap(move=>sequences(apply(game,move)).map(rest=>[move,...rest]));
}

export function legalMoves(game) {
  const lines=sequences(game);
  const max=Math.max(...lines.map(line=>line.length));
  if(!max) return [];
  let first=lines.filter(line=>line.length===max).map(line=>line[0]);
  if(max===1) first=first.filter(move=>move.die===Math.max(...first.map(x=>x.die)));
  return [...new Map(first.map(move=>[JSON.stringify(move),move])).values()];
}

export function roll(game,a,b) {
  if(game.dice.length||game.winner!==null) return game;
  if(![a,b].every(n=>Number.isInteger(n)&&n>=1&&n<=6)) throw new RangeError('die');
  if(game.opening&&a===b) return game;
  const next={...game,turn:game.opening?Number(b>a):game.turn,opening:false,
    dice:a===b?[a,a,a,a]:[a,b]};
  return legalMoves(next).length?next:pass(next);
}

function pass(game) {
  return {...game,dice:[],turn:1-game.turn};
}

export function play(game,requested) {
  const move=legalMoves(game).find(x=>x.from===requested.from&&x.to===requested.to&&x.die===requested.die);
  if(!move) return game;
  const next=apply(game,move);
  return next.winner!==null||legalMoves(next).length?next:pass(next);
}
