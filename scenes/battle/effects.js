/* DICE FIGHT 戰鬥場景：戰鬥動畫：發牌（收攏→發牌→展開）、KO 勝敗 */
/* 發牌三段：手牌先收攏成一疊 → 新牌一張張從牌庫飛到牌堆上 → 一起展開到排序後的位置 */
const DEAL_FLY=315,DEAL_GAP=210,DEAL_GATHER=245,DEAL_HOLD=105,DEAL_SPREAD=300; /* 每張飛 0.315 秒；前一張飛到約 2/3 就發下一張 */
function fxDrawStart(){const p=G&&G.P[0];if(!p||!p.newIdx||!p.newIdx.length||FAST){F.draw=null;return false;}
  /* 一張一張發：每張間隔 DEAL_GAP，飛行 DEAL_FLY */
  const n=p.newIdx.length,spread=DEAL_GATHER+(n-1)*DEAL_GAP+DEAL_FLY+DEAL_HOLD;
  F.draw={t:performance.now(),idx:p.newIdx.slice(),round:G.round,spread,total:spread+DEAL_SPREAD+60};clearTimeout(F.drawTimer);
  p.newIdx.forEach((_,k)=>MUSIC.sfx('deal',(DEAL_GATHER+k*DEAL_GAP)/1000));
  return true;}
const KO_HOLD=1000; /* 最後一擊後先停 1 秒再淡出 */
function fxKoHTML(){if(!F.ko||!G||G.phase!=='GAME_OVER'||G.winner===0)return '';/* 勝利不顯示字樣，怪物淡出後直接進獲勝畫面 */const el=Math.round(performance.now()-F.ko.t),w=G.winner===0;
  return `<div class="fko ${w?'win':'lose'}" data-act="fxKo" role="button" tabindex="0" aria-label="${w?'勝利':'敗北'}，點一下繼續" style="--d:${-el}ms"><b>${w?'勝利':'敗北'}</b><small>點一下繼續</small></div>`;}
function fxKoNext(g){g=g||G;if(!g||G!==g||g.showOver||!F.ko)return;F.ko=null;clearTimeout(F.timer);g.showOver=true;renderFight();}
/* 依經過時間播放發牌動畫（重新繪製時從同一個時間點接著播） */
function fxDealAnim(st){const D=F.draw,p=G.P[0],hand=st.querySelector('.fhand');if(!hand||!p)return;
  const sc=st.getBoundingClientRect().width/844,C=112,hr=hand.getBoundingClientRect(),cx=(hr.left+hr.width/2)/sc;
  const deck=st.querySelector('.fpile'),dX=deck?deck.getBoundingClientRect().left/sc:hr.left/sc;
  const n=p.hand.length,oldIds=[];for(let h=0;h<n;h++)if(D.idx.indexOf(h)<0)oldIds.push(h);
  const on=oldIds.length,og=fxGap(on),ow=on*C+Math.max(0,on-1)*og,stackL=cx-C/2,T=D.total,el=performance.now()-D.t;
  const f=ms=>Math.min(1,Math.max(0,ms/T)),pile=k=>`translate(${(k%3-1)*1.5}px,${-k*1.2}px) rotate(${(k%2?1:-1)*(1+k%3)}deg)`;
  st.querySelectorAll('.fhand.drawing .fslot').forEach(slot=>{const h=+slot.dataset.h,fv=fxFanVals(h,n),fin=`translateY(${fv.y}px) rotate(${fv.r}deg)`,L=hr.left/sc+slot.offsetLeft,o=D.idx.indexOf(h);
    const toStack=stackL-L,spread0=f(D.spread),spread1=f(D.spread+DEAL_SPREAD);let kf;
    if(o<0){const oi=oldIds.indexOf(h),oldL=cx-ow/2+oi*(C+og),from=oldL-L;
      kf=[{offset:0,transform:`translate(${from}px,0)`},{offset:f(DEAL_GATHER),transform:`translate(${toStack}px,0) ${pile(oi)}`,easing:'linear'},
          {offset:spread0,transform:`translate(${toStack}px,0) ${pile(oi)}`,easing:'cubic-bezier(.2,.8,.3,1)'},{offset:spread1,transform:fin},{offset:1,transform:fin}];
      kf[0].easing='cubic-bezier(.4,0,.2,1)';}
    else{const k=on+o,t0=DEAL_GATHER+o*DEAL_GAP,from=dX-L,a=f(t0),b=f(t0+DEAL_FLY);
      kf=[{offset:0,transform:`translate(${from}px,30px) rotate(-10deg) scale(.7)`,opacity:0},{offset:a,transform:`translate(${from}px,30px) rotate(-10deg) scale(.7)`,opacity:0,easing:'cubic-bezier(.2,.8,.3,1)'},
          {offset:Math.min(b,a+.0001+(b-a)*.12),opacity:1},{offset:b,transform:`translate(${toStack}px,0) ${pile(k)}`,opacity:1,easing:'linear'},
          {offset:spread0,transform:`translate(${toStack}px,0) ${pile(k)}`,opacity:1,easing:'cubic-bezier(.2,.8,.3,1)'},{offset:spread1,transform:fin,opacity:1},{offset:1,transform:fin,opacity:1}];}
    const an=slot.animate(kf,{duration:T,fill:'both'});an.currentTime=Math.min(T,el);});}
