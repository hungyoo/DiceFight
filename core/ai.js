/* DICE FIGHT 規則引擎：電腦對手：魔物出拳習慣、選牌與減傷判斷
   只處理邏輯，不碰畫面；測試可以直接載入。 */
/* ====== 電腦 AI ====== */
const beats=t=>({atk:'def',grb:'atk',def:'grb'})[t]; /* 能克制 t 的拳 */
function habitStance(g,i,hb){
  const P=g.P[i],O=g.P[1-i],R=()=>['atk','grb','def'][Math.floor(DICE.rand()*3)],last=g.log.find(e=>typeof e==='object');
  if(hb==='rock')return DICE.rand()<0.5?'def':R();
  if(hb==='rock80')return DICE.rand()<0.8?'def':R();
  if(hb==='alt')return DICE.rand()<0.8?(g.round%2===1?'atk':'def'):R();
  if(hb==='lord')return P.hp>P.maxHp*2/3||!last?R():beats(last.roll[1-i].stance);
  if(hb==='cycle')return DICE.rand()<0.8?['atk','grb','def'][(g.round-1)%3]:R();
  if(hb==='mirror')return last&&DICE.rand()<0.75?last.roll[1-i].stance:R();
  if(hb==='guard')return P.hp<=P.maxHp/2?'def':R();
  if(hb==='boss'){if(P.hp>P.maxHp/2)return R();const h=O.hand;
    if(h.includes('k07')&&!h.includes('k05'))return beats('grb');if(h.includes('k05')&&!h.includes('k07'))return beats('atk');
    return last?beats(last.roll[1-i].stance):R();}
  return R();
}
const AI={DRAW_VALUE:2,CARD_COST:0.6,KILL_BONUS:40};
/* 電腦選拳與換人 */
function aiChoose(g,i){
  const hb=CHAR[g.P[i].char]&&CHAR[g.P[i].char].habit;if(hb)return {stance:habitStance(g,i,hb),sw:null};
  const P=g.P[i],al=alive(P);let sw=null;
  if(P.hp<=0)sw=al.slice().sort((a,b)=>P.team[b].hp-P.team[a].hp)[0];
  else{const best=al.filter(k=>k!==P.active).sort((a,b)=>P.team[b].hp-P.team[a].hp)[0];
    if(best!=null&&P.hp<=P.maxHp*0.25&&P.team[best].hp>=P.hp*3&&DICE.rand()<0.5)sw=best;}
  const hand=sw!=null?P.team[sw].hand:P.hand,w={atk:1,grb:1,def:1};
  if(hand.includes('k05'))w.atk+=0.5;if(hand.includes('k07'))w.grb+=0.6;
  const tot=w.atk+w.grb+w.def;let x=DICE.rand()*tot,stance='def';
  for(const k of ['atk','grb','def']){if(x<w[k]){stance=k;break;}x-=w[k];}
  return {stance,sw};
}
function aiPlayChoice(g,i){
  const P=g.P[i],O=g.P[1-i],n=P.hand.length;let best=[],bv=0;
  const rec=(seq)=>{
    if(seq.length){const ev=evalPlay(g,i,seq);if(!ev.ok)return;
      const v=Math.min(ev.dmg,O.hp)+(ev.dmg>=O.hp+3?AI.KILL_BONUS:0)+ev.draws*AI.DRAW_VALUE-seq.length*AI.CARD_COST;
      if(v>bv){bv=v;best=seq.slice();}}
    if(seq.length>=4)return;
    for(let h=0;h<n;h++)if(!seq.includes(h))rec([...seq,h]);
  };
  rec([]);return best;
}
function aiBlockChoice(g,i){
  const P=g.P[i],opts=[],wb=g.rep.roll[1-i].budget,dmg=Math.min(g.P[1-i].hand.length?wb*3.2+(g.P[1-i].tr==='hayate'&&wb>=3?CONFIG.HAYATE_CHAIN_BONUS:0):0,99);/* 看不到攻擊牌：用對手的點數預算估計傷害 */
  P.hand.forEach((_,h)=>opts.push([h]));
  const by=n=>P.hand.map((id,h)=>[id,h]).filter(([id])=>CARD[id].pts===n).map(([,h])=>h);
  by(1).forEach(a=>by(2).forEach(b=>{opts.push([a,b]);by(3).forEach(c=>opts.push([a,b,c]));}));
  let best=null,bv=0;
  opts.forEach(o=>{const ev=evalBlock(g,i,o);if(!ev.ok)return;
    const SKV={k03:1.5,k06:1.5,k07:1.5,k08:2,k09:3.5,k10:1.5,k11:1.5,k12:1.5};const v=Math.min(ev.block,dmg)+ev.ids.reduce((t,id)=>t+(SKV[id]||0)-CARD[id].dmg*0.15,0)-(o.length-1)*1.2;if(v>bv){bv=v;best=o;}});
  return best;
}
