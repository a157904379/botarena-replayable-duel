function exportDuelLog(duel) { return JSON.stringify(duel); }
function importDuelLog(json) {
  const {log:{seed, players}} = JSON.parse(json);
  const duel = playDuel(seed, players);
  if (JSON.stringify(JSON.parse(json)) !== exportDuelLog(duel)) throw Error('Log differs from this engine');
  return duel;
}
function fingerprint(text) {
  let h = 2166136261;
  for (let i=0; i<text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8,'0').toUpperCase();
}
function ordersFor(seed) {
  let n = seed;
  function draw(limit) {
    n = (Math.imul(n,1664525) + 1013904223) >>> 0;
    return Math.floor(n / 4294967296 * limit);
  }
  return Array.from({length:30}, () => ({size:1+draw(5), ceiling:8+draw(21), roll:draw(4294967296)/4294967296}));
}
function sealedBid(name, visible) {
  const {cost, size, capacity, ceiling} = visible;
  let bid;
  try { bid = bots[name].bid(Object.freeze(visible)); }
  catch { return {bid:null, reason:'bot error'}; }
  const reason = capacity < size ? 'short of capacity' : ceiling <= cost ? 'no profitable bid'
    : bid === null ? 'passed' : !Number.isInteger(bid) ? 'not an integer'
    : bid <= cost ? 'at or below cost' : bid > ceiling ? 'above ceiling' : 'valid';
  return {bid:Number.isInteger(bid) ? bid : null, reason};
}
function playDuel(seed, players) {
  if (!Number.isInteger(seed) || seed<0 || seed>4294967295 || !Array.isArray(players) || players.length!==2 ||
      !players.every(p=>typeof p==='string' && bots[p])) throw Error('Unknown matchup');
  const orders = ordersFor(seed), score = [0,0], frames = [];
  // All arrays stay indexed by player, not seat. Priority flips only between legs.
  for (const first of [0,1]) {
    const capacity = [24,24];
    orders.forEach(({size, ceiling, roll}, i) => {
      const cost = size*3;
      const offers = players.map((name,j) => sealedBid(name, {size, ceiling, cost, capacity:capacity[j], left:30-i, roll}));
      const valid = [first,1-first].filter(j=>offers[j].reason==='valid');
      valid.sort((a,b)=>offers[a].bid-offers[b].bid);
      const winner = valid[0] ?? -1;
      const rule = !valid.length ? 'No valid bid' : valid.length===1 ? 'Only valid bid'
        : offers[0].bid===offers[1].bid ? 'Equal bids: seat 1 priority' : 'Lowest valid bid';
      const gain = winner<0 ? 0 : offers[winner].bid-cost;
      if (winner>=0) { capacity[winner]-=size; score[winner]+=gain; }
      frames.push({leg:first+1, order:i+1, size, ceiling, cost, roll, first, offers, winner, rule, gain,
        capacity:[...capacity], score:[...score]});
    });
  }
  const log = {version:1,seed,players,frames,score,winner:score[0]===score[1] ? -1 : Number(score[1]>score[0])};
  return {hash:fingerprint(JSON.stringify(log)),log};
}
function roundRobin(names,seeds) {
  const rows = names.map(name=>({name,w:0,d:0,l:0,pts:0,total:0})), fixtures=[];
  for (const seed of seeds) rows.forEach((a,i)=>rows.slice(i+1).forEach(b=>{
    const duel=playDuel(seed,[a.name,b.name]);
    fixtures.push(duel);
    [a,b].forEach((row,j)=>{
      row.total+=duel.log.score[j];
      const result=duel.log.winner<0 ? 'd' : duel.log.winner===j ? 'w' : 'l';
      row[result]++;
      row.pts+={w:3,d:1,l:0}[result];
    });
  }));
  rows.sort((a,b)=>b.pts-a.pts || b.total-a.total);
  return {rows,fixtures};
}
function compareVersions(x,y,opponents,seeds) {
  const changes=[];
  const rows=opponents.map(name=>{
    const total=[0,0];
    for (const seed of seeds) {
      const pair=[x,y].map((bot,i)=>{
        const d=playDuel(seed,[bot,name]);
        total[i]+=d.log.score[0];
        return d;
      });
      pair[0].log.frames.forEach((a,i)=>{
        const b=pair[1].log.frames[i];
        if (a.winner!==b.winner || a.gain!==b.gain) changes.push({seed,name,i,a,b,pair});
      });
    }
    return {name,total};
  });
  return {rows,changes};
}
