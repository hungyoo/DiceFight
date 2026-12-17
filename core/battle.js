/* DICE FIGHT 規則引擎：戰鬥流程：開局、抽牌、猜拳、出牌、減傷、結算、下一回合
   只處理邏輯，不碰畫面；測試可以直接載入。 */
/* ====== 遊戲狀態 ====== */
/* setup[i] = {team:[角色 id…], decks:{角色 id: 牌組}, ai} ；舊格式 {char, deck, ai} 視為一人隊伍 */
function newGame(setup){
  const g={phase:'ROUND_START',round:0,log:[],rep:null,winner:null,
    P:setup.map((s,i)=>{const team=s.team||[s.char],hp=s.hp||CONFIG.TEAM_HP[team.length]||CONFIG.HP,mx=s.max||hp;
      const P={idx:i,label:s.label||(s.ai?'電腦':'玩家 '+(i+1)),fx:{},passive:s.passive||[],ai:!!s.ai,active:0,drew:0,penalty:false,next:{point:0,blockMinus:0},cur:{point:0,blockMinus:0},
        team:team.map(c=>({char:c,hp,max:mx,drawPile:shuffle(expand((s.decks&&s.decks[c])||s.deck)),hand:[],discard:[]}))};
      /* 對戰中的屬性一律指向「目前上場的角色」 */
      for(const k of ['char','hp','hand','drawPile','discard'])Object.defineProperty(P,k,{get(){return this.team[this.active][k];},set(v){this.team[this.active][k]=v;},enumerable:false});
      Object.defineProperty(P,'maxHp',{get(){return this.team[this.active].max;},enumerable:false});
      Object.defineProperty(P,'tr',{get(){const c=CHAR[this.char];return (c&&c.as)||this.char;},enumerable:false}); /* 特性：怪物可借用角色特性 */
      return P;})};
  g.P.forEach(p=>p.team.forEach((m,k)=>{p.active=k;draw(g,p,CONFIG.START_HAND,true);sortHand(p,p.hand.length);}));
  g.P.forEach(p=>p.active=0);
  startRound(g);return g;
}
const alive=p=>p.team.map((m,k)=>k).filter(k=>p.team[k].hp>0);
const canSwitchTo=(p,k)=>k!==p.active&&p.team[k]&&p.team[k].hp>0;
/* 抽牌：手牌達上限時不再抽 */
function draw(g,p,n,initial){
  let got=0;
  for(let k=0;k<n;k++){
    if(p.hand.length>=CONFIG.HAND_LIMIT)break;
    if(!p.drawPile.length){if(!p.discard.length)break;p.drawPile=shuffle(p.discard);p.discard=[];if(!initial)g.log.push(`${p.label} 牌庫耗盡，棄牌堆洗回牌庫。`);}
    p.hand.push(p.drawPile.pop());got++;
  }
  return got;
}
/* 手牌依點數由小到大排列；新抽到的牌排在同點數的最右邊，newIdx 記下新牌的位置（給抽牌動畫用） */
function sortHand(p,before){const tagged=p.hand.map((id,k)=>({id,isNew:k>=before}));
  tagged.sort((a,b)=>CARD[a.id].pts-CARD[b.id].pts||(a.isNew-b.isNew));
  p.hand=tagged.map(x=>x.id);p.newIdx=tagged.map((x,k)=>x.isNew?k:-1).filter(k=>k>=0);}
function startRound(g){
  g.round++;g.rep=null;
  g.P.forEach(p=>{p.penalty=false;p.newIdx=[];});/* 抽牌改在猜拳結果出來之後（stepMatchup） */
  g.phase='CHOOSE';
}
const trWho=(P,id)=>CHAR[id].name.startsWith(P.label)||P.label===CHAR[id].name?P.label:`${P.label}（${CHAR[id].name}）`;
const budgetOf=(p,point)=>point; /* 凜「連擊」的 +1 在姿態克制取得出牌權後才加（見 stepMatchup） */
const tieValue=(p,point)=>point+(p.tr==='arashi'?CONFIG.ARASHI_TIE_BONUS:0);
const blockValue=(p,id)=>CARD[id].block+(p.tr==='gou'?CONFIG.GOU_BLOCK_BONUS:0);

/* 選拳（與換人）：choices[i] = {stance:'atk'|'grb'|'def', sw: 換上場的隊員索引或 null}；之後擲點數骰 */
function stepChoose(g,choices){
  if(g.phase!=='CHOOSE')return false;
  for(let i=0;i<2;i++){const P=g.P[i],c=choices[i]||{};
    if(!TYPES[c.stance])return false;
    if(c.sw!=null&&!canSwitchTo(P,c.sw))return false;
    if(P.hp<=0&&c.sw==null)return false;}
  const lines=[];
  g.P.forEach((P,i)=>{const sw=choices[i].sw;if(sw==null)return;
    const from=CHAR[P.char].name,forced=P.hp<=0;P.active=sw;
    if(forced)lines.push(`${P.label} 派出「${CHAR[P.char].name}」上場（${from} 已倒下）`);
    else{P.penalty=true;lines.push(`${P.label} 換人：${from} → ${CHAR[P.char].name}（本回合不能出牌）`);}
    if(P.drew!==g.round){draw(g,P,CONFIG.DRAW_PER_ROUND+(P.pendingDraw||0));P.pendingDraw=0;P.drew=g.round;}});
  g.rep={roll:g.P.map((p,i)=>{p.cur=p.next;p.next={point:0,blockMinus:0};let die=DICE.d6();
    if(p.fx.reroll||p.passive.includes('reroll')){const d2=DICE.d6();p.rr=[die,d2];lines.push(`${p.label} 輔助技能「重擲」：點數骰 ${die} 與 ${d2}，取 ${Math.max(die,d2)}`);die=Math.max(die,d2);}else p.rr=null;
    const point=die;/* 比點只看骰子本身；卡牌效果只加在行動點數（出牌預算） */
    const act=Math.max(1,die+p.cur.point);
    if(p.cur.point)lines.push(`${p.label} 上回合技能影響：行動點數 ${die} ${p.cur.point>0?'+':'−'} ${Math.abs(p.cur.point)} = ${act}`);
    if(p.cur.blockMinus)lines.push(`${p.label} 上回合技能影響：本回合減傷合計 −${p.cur.blockMinus}`);
    let budget=budgetOf(p,act);
    p.fx={};
    const rr=p.rr;p.rr=null;return{stance:choices[i].stance,die,point,mod:p.cur.point,budget,sw:choices[i].sw,rr};}),lines};
  g.phase='ROLLED';return true;
}
/* 測試用：用骰子決定雙方的拳（佇列順序：P1 拳、P1 點數、P2 拳、P2 點數） */
function stepRoll(g){
  if(g.phase!=='CHOOSE')return false;
  const q=DICE.queue,st=[],pts=[];
  for(let i=0;i<2;i++){st.push(CONFIG.STANCE_FACES[DICE.d6()]);pts.push(q.length?q.shift():null);}
  pts.slice().reverse().forEach(v=>{if(v!=null)q.unshift(v);});
  return stepChoose(g,st.map((stance,i)=>({stance,sw:g.P[i].hp<=0?alive(g.P[i])[0]:null})));
}
/* 姿態對決：相剋 → 同姿態比點數（含洞察）→ 平手 */
function stepMatchup(g){
  if(g.phase!=='ROLLED')return false;
  /* 每回合抽 2 張，加上一回合技能累積的「下回合多抽」 */
  /* 平手時不抽牌（下回合照常抽，累積的「下回合多抽」也保留） */
  const doDraw=()=>g.P.forEach(p=>{if(p.hp>0&&p.drew!==g.round){const before=p.hand.length,extra=p.pendingDraw||0;draw(g,p,CONFIG.DRAW_PER_ROUND+extra);p.pendingDraw=0;p.drew=g.round;p.drewExtra=extra;sortHand(p,before);}});
  g.P.forEach(p=>{p.newIdx=[];});
  const r=g.rep,[a,b]=r.roll,base=baseMatchup(a.stance,b.stance);
  r.tie=g.P.map((p,i)=>tieValue(p,r.roll[i].point));
  if(base!==0){r.winner=base>0?0:1;r.reason='stance';}
  else if(r.tie[0]!==r.tie[1]){r.winner=r.tie[0]>r.tie[1]?0:1;r.reason='point';}
  else{r.winner=null;r.reason='tie';}
  if(r.winner!=null)doDraw();
  if(r.reason==='stance'){r.lines.push(`${g.P[r.winner].label} 的「${TYPES[r.roll[r.winner].stance].label}」克制「${TYPES[r.roll[1-r.winner].stance].label}」，成為進攻方`);
    if(g.P[r.winner].tr==='rin'){r.roll[r.winner].budget+=CONFIG.RIN_BUDGET_BONUS;r.rinBonus=true;}
    if(g.P[r.winner].passive.includes('focus')){r.roll[r.winner].budget+=FOCUS_BONUS;r.focusBonus=true;r.lines.push(`${g.P[r.winner].label} 輔助技能「集中」：出牌預算 +${FOCUS_BONUS}`);}}
  else if(r.reason==='point'){r.lines.push(`雙方都是「${TYPES[a.stance].label}」，比點數骰 ${r.tie[0]} : ${r.tie[1]}，${g.P[r.winner].label} 成為進攻方`);
    g.P.forEach((p,i)=>{if(p.tr==='arashi')r.lines.push(`${trWho(p,'arashi')}特性「洞察」：比點數時 +${CONFIG.ARASHI_TIE_BONUS}`);});}
  else{r.lines.push(`雙方都是「${TYPES[a.stance].label}」，點數也相同（${r.tie[0]} : ${r.tie[1]}），平手，雙方都不能出牌`);finishRound(g);return true;}
  if(g.P[r.winner].penalty){r.lines.push(`${g.P[r.winner].label} 本回合換人，無法出牌`);r.play={ids:[],dmg:0,draws:0,trig:[],runs:[],sk:[]};r.block=null;r.revealed=true;finishRound(g);return true;}
  g.phase='PLAY';return true;
}
/* 評估一組依序打出的手牌（索引）：是否合法、升冪、傷害、抽卡 */
/* 角色基礎攻擊／防禦：有出牌的回合加一次，沒出牌就是 0（數值見角色基礎數值表，空白為 0） */
const baseAtk=P=>((BASE_STATS[P.char]||{}).atk)||0, baseDef=P=>((BASE_STATS[P.char]||{}).def)||0;
const ascNext=(prev,pts,len)=>pts===prev+1||(prev===3&&pts===1&&len>=2);
function evalPlay(g,i,idxs){
  const P=g.P[i],r=g.rep,base=r.roll[i].budget;
  const out={ok:true,reason:'',ids:[],chain:0,active:false,base,budget:base,spent:0,dmg:0,draws:0,trig:[]};
  if(new Set(idxs).size!==idxs.length||idxs.some(h=>h==null||h<0||h>=P.hand.length)){out.ok=false;out.reason='選牌不正確';return out;}
  out.ids=idxs.map(h=>P.hand[h]);
  /* 升冪：出牌順序中任何位置、點數依序 +1 的連續段都算：1→2、2→3、1→2→3（例如 1→1→2 只有後面的 1→2 觸發）。
     已經形成升冪並到 3 時（1→2→3 或 2→3），接著出 1 也算延續（例如 2→3→1）；單獨 3→1 不算 */
  const runs=[];let cur=null;
  for(let k=0;k<out.ids.length;k++){
    const c=CARD[out.ids[k]];out.spent+=c.pts;
    if(cur&&k>0&&cur[0]+cur[1]===k&&ascNext(CARD[out.ids[k-1]].pts,c.pts,cur[1]))cur[1]++;
    else cur=[k,1];
    if(cur&&cur[1]>=CONFIG.MIN_CHAIN){const last=runs[runs.length-1];if(last&&last[0]===cur[0])last[1]=cur[1];else runs.push([cur[0],cur[1]]);}
    const trigNow=out.ids.map((id,j)=>runs.some(([a,n])=>j>=a&&j<a+n));
    const bonus=out.ids.reduce((sum,id,j)=>sum+(trigNow[j]&&CARD[id].asc==='pts'?CARD[id].av:0),0);
    out.budget=base+bonus;
    if(out.spent>out.budget){out.ok=false;out.reason=`點數不足：已用 ${out.spent}，預算 ${out.budget}`;}
  }
  out.runs=runs;out.active=runs.length>0;out.chain=runs.reduce((m,[a,n])=>Math.max(m,n),0);
  out.trig=out.ids.map((id,j)=>runs.some(([a,n])=>j>=a&&j<a+n));
  const bAtk=out.ids.length?baseAtk(P):0;out.baseAtk=bAtk;out.dmg+=bAtk;
  out.ids.forEach((id,k)=>{const c=CARD[id];out.dmg+=c.dmg;if(out.trig[k]){if(c.asc==='dmg')out.dmg+=c.av;if(c.asc==='draw')out.draws+=c.av;}});
  if(out.active&&P.tr==='hayate')out.dmg+=CONFIG.HAYATE_CHAIN_BONUS;
  /* 卡片出牌技能（傷害加成類） */
  out.sk=bAtk?[`基礎攻擊 +${bAtk}`]:[];const st=r.roll[i].stance,add=(id,v)=>{out.dmg+=v;out.sk.push(`「${CARD[id].name}」出牌技能：傷害 +${v}`);};
  out.ids.forEach((id,k)=>{
    if(id==='k01'&&k===0)add(id,1);
    if(id==='k02'&&out.ids.length>=3)add(id,2);
    if(id==='k05'&&st==='atk')add(id,2);
    if(id==='k06'&&out.active)add(id,2);
    if(id==='k07'&&st==='grb')add(id,3);
    if(id==='k10'&&r.reason==='stance')add(id,2);});
  return out;
}
function runText(ev){return ev.runs.map(([a,n])=>ev.ids.slice(a,a+n).map(id=>CARD[id].pts).join('→')).join('、');}
function canBlockWith(g,i,h){const P=g.P[i];return h!=null&&h>=0&&h<P.hand.length&&CARD[P.hand[h]].pts<=g.rep.roll[i].budget;}
/* 贏家出牌（idxs 依出牌順序；空陣列 = 不出牌） */
function stepPlay(g,idxs){
  if(g.phase!=='PLAY')return false;
  const w=g.rep.winner,P=g.P[w],ev=evalPlay(g,w,idxs||[]);if(!ev.ok)return false;
  [...idxs].sort((a,b)=>b-a).forEach(h=>P.discard.push(P.hand.splice(h,1)[0]));
  g.rep.play=ev;const r=g.rep,PL=r.playLines=[];
  if(!ev.ids.length)PL.push(`${P.label} 沒有出牌`);
  else{
    PL.push(`${P.label} 依序打出 ${ev.ids.map(id=>`「${CARD[id].name}」(${CARD[id].pts})`).join(' → ')}，點數 ${ev.spent} / ${ev.budget}`);
    if(ev.active){PL.push(`升冪 ${runText(ev)} 成立！${ev.ids.filter((id,k)=>ev.trig[k]).map(id=>`「${CARD[id].name}」${ascText(CARD[id])}`).join('、')}`);
      if(P.tr==='hayate')PL.push(`${trWho(P,'hayate')}特性「豪腕」：升冪額外 +${CONFIG.HAYATE_CHAIN_BONUS} 傷害`);}
    PL.push(...ev.sk);
    if(r.rinBonus)PL.push(`${trWho(P,'rin')}特性「連擊」：出牌預算 +${CONFIG.RIN_BUDGET_BONUS}`);
  }
  const L=g.P[1-w];
  /* 攻擊牌先蓋著：輸家在看不到攻擊牌的情況下選減傷，結算時一起揭露 */
  g.phase=L.hand.some((_,h)=>canBlockWith(g,L.idx,h))?'BLOCK':'RESOLVE';
  if(g.phase==='RESOLVE'){r.block=null;r.blockLines=[`${L.label} 沒有點數 ≤ ${r.roll[L.idx].budget} 的卡，無法減傷`];}
  return true;
}
/* 輸家減傷：可出多張，但必須是升冪順序（單張，或 1→2、2→3、1→2→3），點數加總 ≤ 自己的點數預算；減傷累加，不觸發升冪技能 */
function evalBlock(g,i,idxs){
  const P=g.P[i],budget=g.rep.roll[i].budget,out={ok:true,reason:'',ids:[],spent:0,block:0,budget};
  if(new Set(idxs).size!==idxs.length||idxs.some(h=>h==null||h<0||h>=P.hand.length)){out.ok=false;out.reason='選牌不正確';return out;}
  out.ids=idxs.map(h=>P.hand[h]);
  const bDef=out.ids.length?baseDef(P):0;out.baseDef=bDef;out.block+=bDef;
  out.ids.forEach(id=>{out.spent+=CARD[id].pts;out.block+=CARD[id].block;});
  if(out.ids.length&&P.tr==='gou')out.block+=CONFIG.GOU_BLOCK_BONUS;
  /* 卡片減傷技能（減傷加成類） */
  out.sk=bDef?[`基礎防禦 +${bDef}`]:[];const ost=g.rep.roll[1-i].stance,add=(id,v)=>{out.block+=v;out.sk.push(`「${CARD[id].name}」減傷技能：減傷 +${v}`);};
  out.ids.forEach(id=>{
    if(id==='k01'&&out.ids.length===1)add(id,2);
    if(id==='k02')add(id,2);
    if(id==='k04'&&ost==='grb')add(id,3);
    if(id==='k05'&&ost==='atk')add(id,2);});
  if(out.ids.length&&P.cur&&P.cur.blockMinus){const m=Math.min(out.block,P.cur.blockMinus);out.block-=m;out.sk.push(`「鐵山靠」出牌技能影響：減傷 −${m}`);}
  if(out.ids.length>1&&!out.ids.every((id,k)=>k===0||ascNext(CARD[out.ids[k-1]].pts,CARD[id].pts,k))){out.ok=false;out.reason='多張減傷必須依升冪順序：1→2、2→3、1→2→3（到 3 之後可再接 1）';}
  else if(out.spent>budget){out.ok=false;out.reason=`點數不足：已用 ${out.spent}，預算 ${budget}`;}
  return out;
}
function stepBlock(g,idxs){
  if(g.phase!=='BLOCK')return false;
  if(typeof idxs==='number')idxs=[idxs];
  const l=1-g.rep.winner,L=g.P[l],r=g.rep;
  if(!idxs||!idxs.length){r.block=null;r.blockLines=[`${L.label} 不減傷`];}
  else{const ev=evalBlock(g,l,idxs);if(!ev.ok)return false;
    [...idxs].sort((a,b)=>b-a).forEach(h=>L.discard.push(L.hand.splice(h,1)[0]));
    r.block={ids:ev.ids,value:ev.block};
    r.blockLines=[`${L.label} ${ev.ids.length>1?'依序':''}打出 ${ev.ids.map(id=>`「${CARD[id].name}」(${CARD[id].pts})`).join(' → ')} 減傷 ${ev.ids.map(id=>CARD[id].block).join(' + ')}${L.char==='gou'?` + ${CONFIG.GOU_BLOCK_BONUS}（${CHAR.gou.name}「鐵壁」）`:''} = ${ev.block}`,...ev.sk];}
  g.phase='RESOLVE';return true;
}
function stepResolve(g){
  if(g.phase!=='RESOLVE')return false;
  const r=g.rep,w=r.winner,W=g.P[w],L=g.P[1-w],raw=r.play.dmg,bl=r.block?r.block.value:0,pids=r.play.ids,bids=r.block?r.block.ids:[];
  let d=Math.max(0,raw-bl);
  r.revealed=true;r.lines.push('雙方同時揭露出牌',...(r.playLines||[]),...(r.blockLines||[]));
  if(pids.includes('k09')&&d<Math.min(4,raw)){d=Math.min(4,raw);r.lines.push(`「重拳」出牌技能：至少造成 4 點傷害`);}
  const hpBefore=g.P.map(p=>p.hp),taken=[0,0]; /* taken：本回合各自受到的傷害（以造成的傷害計，不受剩餘 HP 限制） */
  L.hp=Math.max(0,L.hp-d);taken[L.idx]+=d;
  if(raw>0)r.lines.push(`傷害 ${raw}${bl?` − 減傷 ${bl}`:''} = ${d}，${L.label} 受到 ${d} 點傷害${L.hp<=0?`，HP 歸零`:`（剩餘 HP ${L.hp}）`}`);
  const dealt=hpBefore[L.idx]-L.hp,full=raw>0&&bl>=raw,sk=(t)=>r.lines.push(t);
  const heal=(p,v,id,n)=>{if(p.hp<=0){sk(`${p.label}「${CARD[id].name}」${n}：已被擊倒，無法回復`);return;}const b=p.hp;p.hp=Math.min(p.maxHp,p.hp+v);sk(`${p.label}「${CARD[id].name}」${n}：${p.hp>b?`回復 ${p.hp-b} HP`:'HP 已滿，沒有回復'}`);};
  const hurt=(p,v,id,n)=>{p.hp=Math.max(0,p.hp-v);taken[p.idx]+=v;sk(`${p.label === W.label?L.label:W.label}「${CARD[id].name}」${n}：${p.label} 受到 ${v} 點傷害`);};
  /* 出牌技能（結算效果） */
  pids.forEach(id=>{
    if(id==='k03'){W.next.point+=1;sk(`${W.label}「蓄氣」出牌技能：下回合行動點數 +1`);}
    if(id==='k04'&&dealt>0){L.next.point-=1;sk(`${W.label}「掃腿」出牌技能：${L.label} 下回合行動點數 −1`);}
    if(id==='k08')heal(W,2,id,'出牌技能');
    if(id==='k11'&&dealt>0&&L.hand.length){const h=Math.floor(DICE.rand()*L.hand.length);const c=L.hand.splice(h,1)[0];L.discard.push(c);sk(`${W.label}「過肩摔」出牌技能：${L.label} 隨機棄掉「${CARD[c].name}」`);}
    if(id==='k12'){L.next.blockMinus+=3;sk(`${W.label}「鐵山靠」出牌技能：${L.label} 下回合減傷合計 −3`);}});
  /* 減傷技能（結算效果） */
  bids.forEach(id=>{
    if(id==='k03')heal(L,2,id,'減傷技能');
    if(id==='k06'){L.pendingDraw=(L.pendingDraw||0)+1;sk(`${L.label}「側踢」減傷技能：下回合多抽 1 張`);}
    if(id==='k07'){W.next.point-=1;sk(`${L.label}「抱摔」減傷技能：${W.label} 下回合行動點數 −1`);}
    if(id==='k08')hurt(W,2,id,'減傷技能');
    if(id==='k09')hurt(W,4,id,'減傷技能');
    if(id==='k10'){L.pendingDraw=(L.pendingDraw||0)+1;sk(`${L.label}「迴旋踢」減傷技能：下回合多抽 1 張`);}
    if(id==='k11'){W.next.point-=1;sk(`${L.label}「過肩摔」減傷技能：${W.label} 下回合行動點數 −1`);}
    if(id==='k12'){const v=Math.floor(Math.min(bl,raw)/2);if(v>0)hurt(W,v,id,'減傷技能');}});
  r.damage=taken;
  if(r.play.draws){W.pendingDraw=(W.pendingDraw||0)+r.play.draws;r.drew=r.play.draws;r.lines.push(`${W.label} 升冪抽卡：下回合多抽 ${r.play.draws} 張`);}
  finishRound(g);return true;
}
function finishRound(g){
  const r=g.rep;r.damage=r.damage||[0,0];
  const atk=[0,0],blk=[0,0];if(r.winner!=null&&r.play){atk[r.winner]=r.play.dmg;blk[1-r.winner]=r.block?r.block.value:0;}
  const out=[];g.P.forEach(p=>{if(p.hp<=0){if(alive(p).length)r.lines.push(`${p.label} 的「${CHAR[p.char].name}」倒下了！下回合開始時派出下一位`);else out.push(p);}});
  if(!out.length)g.P.forEach(p=>{if(p.passive.includes('cheer')&&p.hp>0&&p.hp<p.maxHp){const b=p.hp;p.hp=Math.min(p.maxHp,p.hp+CHEER_HEAL);r.lines.push(`${p.label} 輔助技能「鼓舞」：回復 ${p.hp-b} HP（HP ${p.hp}）`);}});
  g.log.unshift({round:g.round,roll:r.roll,winner:r.winner,reason:r.reason,lines:r.lines,hp:g.P.map(p=>p.hp),team:g.P.map(p=>p.team.map(m=>({char:m.char,hp:m.hp}))),active:g.P.map(p=>p.active),atk,blk,dmg:r.damage.slice()});
  if(out.length){g.winner=out.length===2?null:1-out[0].idx;g.phase='GAME_OVER';}else g.phase='ROUND_END';
}
function nextRound(g){if(g.phase!=='ROUND_END')return false;startRound(g);return true;}
