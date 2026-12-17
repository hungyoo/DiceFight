/* DICE FIGHT 戰鬥場景：手牌：技能卡元件、扇形排列、出牌區 */
/* ---------- 畫面 ---------- */
function fxCardHTML(id,opt={}){const c=CARD[id],art=CARD_ART[id],at=ATTR[c.attr];
  return `<div class="fcard p${c.pts}${opt.mini?' mini':''}" style="--gc:${at.color}"><div class="fci">
    <div class="fart">${art?`<img src="${art}" alt="">`:`<span class="ficon">${CARD_ICON[id]||'✦'}</span>`}</div>
    <img class="ffr" src="${CARD_FRAME}" alt="">
    <span class="fpts">${c.pts}</span><span class="fname">${esc(c.name)}</span>
    <span class="fnum fa" title="傷害">${c.dmg}</span><span class="fnum fd" title="減傷">${c.block}</span>
    <img class="fgemi" src="${CARD_GEM[c.attr]}" alt="${at.name}" title="${at.name}"></div></div>`;}
function fxHex(src,alt,cls=''){return `<div class="fhex ${cls}"><img src="${src}" alt="${esc(alt)}"></div>`;}
/* 手牌沒有上限：在固定的手牌區內等距排列，張數多時互相重疊（卡寬 84、手牌區寬約 590） */
/* 手牌重疊到卡名會被下一張蓋住時，改用直排卡名，放在每張卡露出的左側 */
const fxTight=n=>fxGap(n)<-6?' tight':'';
/* 扇形排列：每張牌依位置旋轉，越往兩邊越低，像手上拿著一把牌 */
function fxFanVals(h,n){if(n<2)return {r:0,y:0};
  /* 牌的中心排在同一個大圓弧上，角度順著圓弧的切線：整把牌是滑順的扇形 */
  const pitch=112+fxGap(n),c=(n-1)/2,x=(h-c)*pitch,maxX=c*pitch,R=Math.max(900,maxX/Math.sin(11*Math.PI/180));
  const drop=v=>R-Math.sqrt(R*R-v*v),lift=drop(maxX)*0.6;
  return {r:+(Math.asin(x/R)*180/Math.PI).toFixed(2),y:+(drop(x)-lift).toFixed(1)};}
function fxFan(h,n){const v=fxFanVals(h,n);return `--r:${v.r}deg;--y:${v.y}px;`;}
function fxGap(n){const W=530,C=112;return n<2?0:Math.min(4,(W-C)/(n-1)-C);}
function fxHand(){const g=G,r=g.rep,ph=g.phase,p=g.P[0];
  if(F.anim&&!F.draw&&F.anim!=='tie')return '';
  if(F.draw){const el=Math.round(performance.now()-F.draw.t);
    const gap=fxGap(p.hand.length);
    return `<div class="fhand drawing${fxTight(p.hand.length)}">${p.hand.map((id,h)=>{const o=F.draw.idx.indexOf(h);return `<div class="fslot idle${o>=0?' fdraw':''}" data-h="${h}" style="${o>=0?`z-index:${4+o};`:''}${fxFan(h,p.hand.length)}margin-left:${h?gap:0}px">${fxCardHTML(id)}</div>`;}).join('')}</div>`;}
  if(ph==='CHOOSE'&&!F.peek){return `<div class="fhand rps">${RPS_ORDER.map(s=>`<button class="frps${F.sel===s?' on':''}" data-act="fxRps" data-s="${s}" aria-pressed="${F.sel===s}" aria-label="${TYPES[s].name}">${F.sel===s?'<span class="ford">✓</span>':''}<img class="rpsimg" src="${UIB}RPS_${RPS_IMG[s]}.webp" alt=""><span class="face">${ICON[s]}</span><small>克 ${ICON[TYPES[s].beats]}</small></button>`).join('')}</div>`;}
  const mode=ph==='PLAY'&&r.winner===0?'play':ph==='BLOCK'&&r.winner===1?'block':null;
  const bud=mode?r.roll[0].budget:null;
  const gap=fxGap(p.hand.length);
  /* 不能接著打出的牌（點數不足、或防守時不符升冪）蓋上半透明黑色遮罩，並且不能點 */
  const canAdd=h=>{const nx=[...seq,h];return mode==='play'?evalPlay(g,0,nx).ok:evalBlock(g,0,nx).ok;};
  /* 點選的牌滑到上方的出牌區，依點選順序由左往右排；剩下的手牌重新收攏成扇形。點出牌區的牌就放回手牌 */
  let cards;
  if(mode){const rest=p.hand.map((id,h)=>h).filter(h=>seq.indexOf(h)<0),rn=rest.length,rg=fxGap(rn);
    cards=rest.map((h,j)=>{const id=p.hand[h],dis=!canAdd(h);
      return `<button class="fslot" data-fk="c${h}" style="${fxFan(j,rn)}margin-left:${j?rg:0}px" data-act="fxCard" data-h="${h}" aria-pressed="false" ${dis?'disabled':''}><i class="fhit" style="width:${j<rn-1&&rg<0?112+rg:112}px"></i>${fxCardHTML(id)}</button>`;}).join('');
    F.pickHTML=`<div class="fpick">${seq.map((h,k)=>`<button class="fslot picked" data-fk="c${h}" data-act="fxCard" data-h="${h}" aria-pressed="true"><i class="fhit" style="width:100%"></i><span class="ford">${k+1}</span>${fxCardHTML(p.hand[h])}</button>`).join('')}</div>`;}
  else{F.pickHTML='';cards=p.hand.map((id,h)=>`<div class="fslot idle" style="${fxFan(h,p.hand.length)}margin-left:${h?gap:0}px">${fxCardHTML(id)}</div>`).join('');}
  if(ph==='ROUND_END'||ph==='GAME_OVER'){const gap=fxGap(p.hand.length);return `<div class="fhand${fxTight(p.hand.length)}">${p.hand.map((id,h)=>`<div class="fslot idle" style="${fxFan(h,p.hand.length)}margin-left:${h?gap:0}px">${fxCardHTML(id)}</div>`).join('')}</div>`;}
  const info=mode?`<div class="finfo${F.info?'':' empty'}" aria-live="polite">${F.info?fxInfo(F.info):''}</div>`:'';
  return `${info}${F.pickHTML||''}<div class="fhand">${cards||(mode&&seq.length?'':'<span class="fnone">沒有手牌</span>')}</div>`;}
/* 點牌後牌會移位，游標下面換成別張牌；在游標再移動前不觸發浮起，避免動畫結束時「跳一下」 */
function fxNoHover(){const st=$('#fightStage');if(!st)return;st.classList.add('nohover');const off=e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)<2)return;st.classList.remove('nohover');removeEventListener('pointermove',off);};removeEventListener('pointermove',fxNoHover.off||(()=>{}));fxNoHover.off=off;addEventListener('pointermove',off);}
