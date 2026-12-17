/* DICE FIGHT 共用畫面元件與狀態：目前的戰鬥 G、出牌順序 seq、拳的圖示、技能卡文字、魔物圖與特性說明、全畫面提示、對戰紀錄 */
let deckTab=CHARS[0].id,G=null,seq=[],sel=null,rolling=false,auto=false,choice=[null,null],chooser=null,handoff=false,draft={stance:null,sw:null};
const charOf=id=>CHAR[id];
const isMon=c=>!!(c&&c.habit);
const ICON={atk:'✌️',grb:'✋',def:'✊'};
const ASC_LABEL={dmg:'加傷害',draw:'抽卡',pts:'加點數',none:'無'};
function cardHTML(id,extra=''){
  const c=CARD[id];
  return `<div class="ptsb">${c.pts}</div><div class="cname">${esc(c.name)}</div>
  <div class="cstat"><b>傷害 ${c.dmg}</b><b>減傷 ${c.block}</b></div><div class="ctext"><span class="ascl">升冪</span>${esc(ascText(c))}</div><div class="ctext"><span class="skl sp">出牌技能</span>${esc(c.pt)}</div><div class="ctext"><span class="skl sb">減傷技能</span>${esc(c.bt)}</div>${extra}`;
}

/* ---------- 冒險模式：怪物圖、路線地圖、獎勵 ---------- */
function monsterArt(id,flip){
  if(MON_ART[id]){const g=typeof G!=='undefined'&&G&&G.P[1]&&G.P[1].char===id?G:null;return `<img class="ftr mimg m-${id}" src="${MON_ART[id](g,g&&g.P[1])}" alt="${esc(CHAR[id].name)}">`;}
  const T=flip?'transform="translate(120,0) scale(-1,1)"':'';const sh='<ellipse cx="60" cy="153" rx="44" ry="6" fill="#0000004d"/>';
  const art={
    m_golem:`${sh}<g fill="#7b6a56" stroke="#141414" stroke-width="3"><rect x="28" y="62" width="64" height="70" rx="10"/><rect x="38" y="24" width="44" height="40" rx="8"/><rect x="10" y="68" width="22" height="48" rx="8"/><rect x="88" y="68" width="22" height="48" rx="8"/><rect x="34" y="128" width="20" height="22" rx="5"/><rect x="66" y="128" width="20" height="22" rx="5"/></g><path d="M44 80 L58 96 M74 78 L66 104" stroke="#141414" stroke-width="2" fill="none"/><circle cx="52" cy="42" r="4" fill="#ffd400"/><circle cx="70" cy="42" r="4" fill="#ffd400"/>`,
    m_hound:`${sh}<g fill="#b8371f" stroke="#141414" stroke-width="3"><path d="M18 104 Q20 72 58 74 L90 72 Q108 70 108 90 L104 108 Q96 116 80 112 L34 114 Q20 114 18 104 Z"/><path d="M84 74 L92 44 L104 54 L112 50 L114 72 Q110 86 96 84 Z"/><path d="M30 110 L26 148 M44 112 L46 148 M78 110 L76 148 M94 106 L100 148" stroke-width="9" stroke="#b8371f"/><path d="M18 100 L4 82" stroke-width="7" stroke="#b8371f"/></g><circle cx="102" cy="64" r="4" fill="#ffd400"/><path d="M104 78 L114 76" stroke="#fff" stroke-width="3"/>`,
    m_ghost:`${sh}<path d="M24 140 L24 66 Q24 22 60 22 Q96 22 96 66 L96 140 L84 128 L72 142 L60 128 L48 142 L36 128 Z" fill="#6b5bd6" stroke="#141414" stroke-width="3" opacity=".92"/><ellipse cx="48" cy="62" rx="8" ry="11" fill="#fff"/><ellipse cx="74" cy="62" rx="8" ry="11" fill="#fff"/><circle cx="50" cy="64" r="4" fill="#141414"/><circle cx="76" cy="64" r="4" fill="#141414"/><path d="M46 92 Q60 102 76 92" stroke="#fff" stroke-width="3" fill="none"/>`,
    m_guard:`${sh}<g stroke="#141414" stroke-width="3"><path d="M50 98 L40 148 M70 98 L82 148" stroke="#3b4a5a" stroke-width="15"/><path d="M34 50 Q60 38 86 50 L82 104 L38 104 Z" fill="#3b4a5a"/><rect x="40" y="10" width="40" height="40" rx="10" fill="#5d6d7e"/><path d="M8 58 L36 54 L38 112 L20 122 L8 108 Z" fill="#8a97a6"/><path d="M86 56 L110 40" stroke="#8a97a6" stroke-width="8"/></g><rect x="46" y="26" width="28" height="5" fill="#141414"/>`,
    m_cloud:`${sh}<g fill="#1d1a24" stroke="#000" stroke-width="2"><circle cx="40" cy="92" r="26"/><circle cx="68" cy="76" r="32"/><circle cx="90" cy="100" r="22"/><circle cx="58" cy="112" r="24"/></g><path d="M30 132 Q36 146 42 132 M62 136 Q68 150 74 136 M88 124 Q94 140 98 124" stroke="#1d1a24" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="56" cy="80" rx="5" ry="3" fill="#ff3b3b"/><ellipse cx="78" cy="80" rx="5" ry="3" fill="#ff3b3b"/>`,
    m_shade:`${sh}<g stroke="#2a2138" stroke-linecap="round" fill="none"><path d="M60 84 Q30 100 18 140" stroke-width="9"/><path d="M60 84 Q50 120 44 150" stroke-width="8"/><path d="M60 84 Q72 120 80 150" stroke-width="8"/><path d="M60 84 Q92 98 104 138" stroke-width="9"/><path d="M60 84 Q36 60 22 66" stroke-width="7"/><path d="M60 84 Q86 56 100 62" stroke-width="7"/></g><ellipse cx="60" cy="74" rx="22" ry="28" fill="#2a2138" stroke="#000" stroke-width="2"/><path d="M50 70 L58 74 M70 70 L62 74" stroke="#c77dff" stroke-width="3"/>`,
    m_lord:`${sh}<g stroke="#000" stroke-width="2"><path d="M14 150 Q8 90 30 60 Q60 20 90 60 Q112 90 106 150 Z" fill="#100d16"/><path d="M22 150 Q20 100 38 76 Q60 46 82 76 Q100 100 98 150 Z" fill="#1c1626"/><path d="M32 150 Q32 112 46 94 Q60 76 74 94 Q88 112 88 150 Z" fill="#2a2036"/></g><path d="M40 40 L30 14 L50 34 M80 40 L90 14 L70 34" fill="#100d16" stroke="#000" stroke-width="2"/><path d="M44 58 L54 62 M76 58 L66 62" stroke="#ff2a2a" stroke-width="4" stroke-linecap="round"/><path d="M48 76 Q60 84 72 76" stroke="#ff2a2a" stroke-width="2" fill="none"/>`,
    m_boss:fighter('#2a2a33',false).replace(/^<svg[^>]*><g[^>]*>/,'').replace(/<\/g><\/svg>$/,'')+'<circle cx="64" cy="27" r="3.5" fill="#ff2a2a"/><path d="M50 60 L58 74 L52 86 M66 52 L70 66" stroke="#ff2a2a" stroke-width="2" fill="none"/>'};
  return `<svg class="ftr" viewBox="0 0 120 160" aria-hidden="true"><g ${T}>${art[id]||''}</g></svg>`;
}
function monTraitText(c){
  if(c.id==='m_boss'){const t=CHAR[c.as];return `使用你的異我的特性「${t?t.trait:''}」${t?'：'+t.desc:''}；HP 剩一半以下時會讀你的手牌出拳`;}
  if(c.id==='m_guard')return '擁有「鐵壁」（減傷 +3）；出拳習慣：觀察看看';
  if(c.id==='m_lord')return '擁有「層疊之軀」（減傷 +3）；HP 降低後出拳方式似乎會改變';
  if(G&&G.tutorial&&c.id==='m_cloud')return c.desc;
  return '出拳有固定習慣，觀察戰鬥紀錄找出規律';
}
/* 對戰履歷（首頁） */
const HIST='dicefight.history';
function loadHist(){try{return JSON.parse(localStorage.getItem(HIST)||'[]')||[];}catch(e){return [];}}
function saveMatch(g){if(g.saved)return;g.saved=true;
  const rec={at:new Date().toISOString(),rounds:g.round,winner:g.winner,P:g.P.map(p=>({label:p.label,char:p.char,hp:p.hp,ai:p.ai,team:p.team.map(m=>({char:m.char,hp:m.hp}))})),
    log:g.log.filter(e=>typeof e==='object').map(e=>({round:e.round,roll:e.roll.map(q=>({stance:q.stance,point:q.point})),hp:e.hp,team:e.team,atk:e.atk,blk:e.blk,dmg:e.dmg,lines:e.lines}))};
  const h=[rec,...loadHist()].slice(0,20);try{localStorage.setItem(HIST,JSON.stringify(h));}catch(e){}}
function renderOverlay(){
  const ov=$('#ov');
  if(G&&G.phase==='GAME_OVER'&&G.showOver&&G.story){ov.className='ov'+(G.winner===0?' storywin':'');ov.innerHTML=storyOverlayHTML();return;}
  if(G&&G.phase==='GAME_OVER'&&G.showOver&&G.adv){ov.className='ov'+(G.winner===0?' p1':'');ov.innerHTML=advOverlayHTML();return;}
  if(G&&G.phase==='GAME_OVER'&&G.showOver){const w=G.winner;const c=w!=null?charOf(G.P[w].char):null;
    ov.className='ov'+(w!=null?' p'+(w+1):'');ov.innerHTML=`<div class="ovbox">${c?fighter('#ffffff',w===1):''}<h2>${w!=null?(G.P[w].ai?'電腦勝利！':G.P[w].label+' 勝利！'):'雙方倒地，平手！'}</h2><p>${c?'隊伍剩餘 '+G.P[w].team.filter(m=>m.hp>0).map(m=>esc(CHAR[m.char].name)+' '+m.hp+' HP').join('、')+'。':''}共進行 ${G.round} 回合。</p><div class="row" style="justify-content:center"><button class="pri" data-act="rematch">再戰一場</button><button data-act="quit">回到首頁</button></div></div>`;return;}
  ov.className='ov hide';ov.innerHTML='';
}
