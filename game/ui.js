const $=s=>document.querySelector(s), main=$('main');
const names=Object.keys(bots), pages=['Arena','Replay','Leaderboard','Compare','Developer'];
const icon=name=>`<img src="./icons/${name}.svg" alt="">`;
const sprite=(p,i=0)=>`<canvas width="24" height="26" data-bot="${names.indexOf(p)}" data-side="${i}"></canvas>`;
const color=i=>['cyan','red'][i] || '';
const pad=n=>String(n).padStart(2,'0');
const signed=n=>n>0?'+'+n:n;
const button=(id,image,label,text='')=>`<button id="${id}" title="${label}" aria-label="${label}">${icon(image)}${text}</button>`;
const select=(id,p,options=names)=>`<select id="${id}" aria-label="${id}">${options.map(n=>`<option ${p===n?'selected':''}>${n}</option>`).join('')}</select>`;
const seedField=s=>`<label>Seed <input id="seed" type="number" min="0" max="4294967295" value="${s}" required></label>`;
let page=0, duel=playDuel(2026,['Taktik','Zufall-fix']), step=0, timer, speed='1x';
let base=2026, x='Taktik', y='Taktik+';
function stop(){clearInterval(timer);timer=null;}
function jump(n){stop();step=Math.min(60,Math.max(0,n));render();}
function toggle(){
  if(timer)stop();
  else {
    if(step===60)step=0;
    timer=setInterval(()=>{if(++step===60)stop();render();},1200/parseFloat(speed));
  }
  render();
}
function replay(d,n){page=1;duel=d;jump(n);scrollTo(0,0);}
function render(){
  $('nav').innerHTML=pages.map((name,i)=>`<button data-page="${i}" class="${page===i?'active':''}">${icon(['swords','history','trophy','git-compare','code-xml'][i])}${name}</button>`).join('');
  [stage,stage,league,compare,developer][page]();
  if($('#sky'))skyline($('#sky'));
  document.querySelectorAll('[data-bot]').forEach(c=>courier(c,+c.dataset.bot,+c.dataset.side));
}
function stage(){
  const {seed,players,frames,winner}=duel.log, f=frames[Math.max(0,step-1)];
  const who=i=>players[i]+(players[0]===players[1]?' '+('AB'[i]):'');
  function board(p,i){
    const cap=step?f.capacity[i]:24;
    const offer=f.offers[i];
    return `<div class="team ${color(i)}"><div class="line"><b>${who(i)}</b><small>SEAT ${f.first===i?1:2}</small><strong>${step?f.score[i]:0}</strong> PTS</div>
      <div class="meter"><div style="width:${100*cap/24}%"></div></div>
      <div class="line"><span>Capacity ${cap} / 24</span><span>${bots[p].strategy}</span></div></div>
      <div class="actor ${color(i)} ${step&&f.winner===i?'won':''}"><div class="bid">${step?(offer.bid===null?'PASS':'BID '+offer.bid):'SEALED'}</div>${sprite(p,i)}</div>`;
  }
  const track=leg=>`<div class="track"><small>LEG ${leg+1}</small>${frames.slice(30*leg,30*leg+30).map(r=>{
    const n=30*leg+r.order, show=page||step>=n;
    return `<button data-n="${n}" title="Order ${r.order}${show?' / '+r.rule:''}" class="${step===n?'current ':''}${show?(color(r.winner)||'empty'):''}">${r.order}</button>`;
  }).join('')}</div>`;
  const verdict=f.winner<0?'Unclaimed':`${who(f.winner)} wins +${f.gain}`;
  const reason=f.winner<0 ? `${f.offers.map((o,i)=>who(i)+': '+o.reason).join(' / ')}` :
    `${f.rule}${f.rule==='Only valid bid'?' ('+who(1-f.winner)+' '+f.offers[1-f.winner].reason+')':''} &nbsp; ${f.offers[f.winner].bid} − ${f.cost} = +${f.gain}`;
  main.innerHTML=`<form class="setup"><label class="cyan">A ${select('botA',players[0])}</label><label class="red">B ${select('botB',players[1])}</label>
    ${seedField(seed)}<button class="primary">${icon(page?'history':'rotate-ccw')}${page?'Load replay':'New duel'}</button>
    ${!page?`<div class="identity">Seed <b>${seed}</b> &nbsp; Hash <b>${duel.hash}</b></div>`:''}</form>
    ${page?`<h1 class="replay">Replay <span>Seed ${seed}</span><span>#${duel.hash}</span></h1>`:''}
    <section class="scene"><canvas id="sky" width="400" height="92"></canvas>${players.map(board).join('')}
    <div class="order"><small>LEG ${f.leg}/2 &nbsp; • &nbsp; ORDER ${pad(f.order)}/30</small>
      <b>${f.size} units · ${f.ceiling} max</b><span>Cost ${f.size} × 3 = ${f.cost}</span></div></section>
    <div class="verdict" aria-live="polite">${step?`<b class="${color(f.winner)}">${verdict}</b> ${reason}`:'Bids sealed • Ready to dispatch'}</div>
    <div class="controls"><b>${step===60?(winner<0?'Draw':who(winner)+' wins duel'):page?'Replay':timer?'Live duel':step?'Paused':'Live duel'}</b>
    <div>${button('start','skip-back','Restart')}${button('back','step-back','Previous order')}${button('play',timer?'pause':'play',timer?'Pause':'Play',timer?'Pause':'Play')}${button('next','step-forward','Next order')}${button('end','skip-forward','Finish duel')}${select('speed',speed,['0.5x','1x','2x','4x'])}</div>
    <small>${pad(step)} / 60</small></div>${track(0)}${track(1)}
    <footer>Sealed bids &nbsp; · &nbsp; Cost &lt; bid ≤ max &nbsp; · &nbsp; Lowest wins &nbsp; · &nbsp; Seat 1 breaks ties &nbsp; · &nbsp; Leg 2 swaps seats and resets capacity</footer>`;
  $('form').onsubmit=e=>{e.preventDefault();duel=playDuel(+$('#seed').value,[$('#botA').value,$('#botB').value]);jump(page?1:0);};
  $('form').onfocusin=()=>{if(timer){stop();$('#play').innerHTML=icon('play')+'Play';$('.controls b').textContent='Paused';}};
  $('#play').onclick=toggle;
  $('#back').disabled=!step;$('#next').disabled=step===60;
  $('#back').onclick=()=>jump(step-1);$('#next').onclick=()=>jump(step+1);
  $('#start').onclick=()=>jump(0);$('#end').onclick=()=>jump(60);
  $('#speed').onchange=e=>{speed=e.target.value;if(timer){stop();toggle();}};
}
function schedule(){return [base,(base+1)>>>0,(base+2)>>>0];}
function season(title,fields=''){
  return `<h1>${title}</h1><form class="setup">${fields}${seedField(base)}<button class="primary">${icon('rotate-ccw')}Run</button><span>Seeds ${schedule().join(' / ')} · Both seats</span></form>`;
}
function runSeason(e){
  e.preventDefault();
  if(page===3){x=$('#versionX').value;y=$('#versionY').value;}
  base=+$('#seed').value;render();
}
function league(){
  const {rows,fixtures}=roundRobin(names,schedule());
  main.innerHTML=season('Leaderboard')+`<h2>Round robin · ${fixtures.length} duels · Win 3 / Draw 1</h2>
    <table class="league"><thead><tr><th>#</th><th>Courier</th><th>W</th><th>D</th><th>L</th><th>Avg score</th><th>Points</th></tr></thead>
    <tbody>${rows.map(({name,w,d,l,pts,total},i)=>`<tr><td>${i+1}</td><td>${sprite(name,i%2)} ${name}</td><td>${w}</td><td>${d}</td><td>${l}</td><td>${(total/(w+d+l)).toFixed(1)}</td><td>${pts}</td></tr>`).join('')}</tbody></table>
    <h2>Match replays</h2><div class="fixtures">${fixtures.map(({log},i)=>`<button data-fixture="${i}">${log.seed} · ${log.players[0]} ${log.score.join(' : ')} ${log.players[1]} ${icon('history')}</button>`).join('')}</div>`;
  $('form').onsubmit=runSeason;
  $('.fixtures').onclick=e=>{const b=e.target.closest('button');if(b)replay(fixtures[+b.dataset.fixture],60);};
}
function compare(){
  const opponents=names.filter(n=>n!==x&&n!==y).slice(0,3);
  const {rows,changes}=compareVersions(x,y,opponents,schedule());
  const totals=[0,1].map(i=>rows.reduce((s,r)=>s+r.total[i],0));
  const diff=([a,b])=>`<b class="${b>=a?'green':'red'}">${signed(b-a)}</b>`;
  const outcome=(r,v)=>r.winner<0?'None':`${r.winner===0?v:'Rival'} +${r.gain}`;
  main.innerHTML=season('Version comparison',`<label class="cyan">X ${select('versionX',x)}</label><label class="red">Y ${select('versionY',y)}</label>`)+`
    <table class="totals"><thead><tr><th>Opponent</th><th class="cyan">X · ${x}</th><th class="red">Y · ${y}</th><th>Δ points</th></tr></thead>
    <tbody>${[...rows,{name:'Total',total:totals}].map(({name,total})=>`<tr><td>${name}</td><td>${total[0]}</td><td>${total[1]}</td><td>${diff(total)}</td></tr>`).join('')}</tbody></table>
    <h2>${changes.length} changed orders · winner or profit</h2>
    <table><thead><tr><th>Rival</th><th>Seed</th><th>Leg / Order</th><th>X result</th><th>Y result</th></tr></thead><tbody>
    ${changes.map(({name,seed,a,b},j)=>`<tr><td>${name}</td><td>${seed}</td><td>${a.leg} / ${pad(a.order)}</td>${[a,b].map((r,k)=>`<td><button data-open="${j}" data-v="${k}">${outcome(r,'XY'[k])} ${icon('history')}</button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('form').onsubmit=runSeason;
  $('main table:last-child').onclick=e=>{const el=e.target.closest('button');if(el){const c=changes[+el.dataset.open];replay(c.pair[+el.dataset.v],c.i+1);}};
}
function developer(){
  main.innerHTML=`<h1>Developer</h1><h2>Full duel log · ${duel.log.players.join(' vs ')} · Seed ${duel.log.seed} · #${duel.hash}</h2>
    <div class="setup">${button('export','download','Export JSON','Export JSON')}${button('import','upload','Import JSON','Import JSON')}<input hidden type="file" accept=".json" id="file"><output></output></div>
    <h2>Bot interface · game/bots.js</h2><pre>registerBot('Scout', 'Economy', ({size, ceiling, cost, capacity, left, roll}) => {
  if (capacity &lt; size || ceiling &lt;= cost) return null;
  return cost + 1;
});</pre><p>Frozen state: size in units, ceiling in points, cost = 3 × size, own remaining capacity, orders left including this one, and a seeded roll in [0, 1). Return an integer bid above cost up to the ceiling, or null to pass. Pure functions only.</p>
    <table>${names.map(n=>`<tr><td>${n}</td><td>${bots[n].strategy}</td></tr>`).join('')}</table>`;
  $('#export').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportDuelLog(duel)],{type:'application/json'}));
    a.download=`duel-${duel.hash}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{if(file.size>1000000)throw Error();replay(importDuelLog(await file.text()),1);}
    catch{if($('output'))$('output').textContent='Invalid log or incompatible bots.';}
  };
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.page){stop();page=+b.dataset.page;if(page===1&&!step)step=1;render();}
  if(b.dataset.n)jump(+b.dataset.n);
});
document.addEventListener('keydown',e=>{
  if(page>1 || /INPUT|SELECT|BUTTON/.test(e.target.tagName))return;
  if(e.key==='ArrowLeft')jump(step-1);
  if(e.key==='ArrowRight')jump(step+1);
  if(e.code==='Space'){e.preventDefault();toggle();}
});
render();
