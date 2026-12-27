import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const {playDuel,roundRobin,importDuelLog,sealedBid,bots}=runInNewContext(
  ['bots','duel'].map(n=>readFileSync(`game/${n}.js`,'utf8')).join('\n') +
  '\n({playDuel,roundRobin,importDuelLog,sealedBid,bots})');
for (const seed of [0,1,2026,4294967295]) {
  const {rows,fixtures}=roundRobin(Object.keys(bots),[seed]);
  assert.equal(fixtures.length,10);
  for (const r of rows) {
    assert.equal(r.pts,3*r.w+r.d);
    assert.equal(r.w+r.d+r.l,4);
  }
  for(const d of fixtures){
    const {frames,players}=d.log;
    assert.equal(frames.length,60);
    assert.equal(JSON.stringify(d),JSON.stringify(playDuel(seed,players)));
    assert.equal(importDuelLog(JSON.stringify(d)).hash,d.hash);
    assert.throws(()=>importDuelLog(JSON.stringify({...d,hash:'altered'})));
    const score=[0,0];
    let capacity;
    frames.forEach((f,i)=>{
      if(i%30===0)capacity=[24,24];
      const {size,ceiling,offers}=f;
      assert.ok(size>=1 && size<=5 && ceiling>=8 && ceiling<=28);
      assert.equal(size,frames[i%30].size);
      assert.equal(ceiling,frames[i%30].ceiling);
      const bids=offers.map(({bid},j)=>Number.isInteger(bid)&&bid>size*3&&bid<=ceiling&&capacity[j]>=size?bid:Infinity);
      const low=Math.min(...bids);
      const w=low===Infinity?-1:bids[0]===bids[1]?Number(i>=30):bids.indexOf(low);
      assert.equal(f.winner,w);
      if(w>=0){capacity[w]-=size;score[w]+=low-size*3;}
      assert.deepEqual([...f.capacity],capacity);
      assert.deepEqual([...f.score],score);
    });
  }
}
for(const price of [3,9,4.5,NaN,null]){
  bots.invalid={bid:()=>price};
  assert.notEqual(sealedBid('invalid',{cost:3,size:1,capacity:1,ceiling:8}).reason,'valid');
}
console.log('Passed: 40 duels / 2400 frames, scoring, league, replay and invalid offers');
