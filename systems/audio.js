/* DICE FIGHT 系統服務：背景音樂與音效
   跨畫面共用，任何場景都可以呼叫。 */
/* ====== 背景音樂：16 位元復古風電子音樂（Web Audio 即時合成，不需音檔） ======
   story：幽暗、奇幻（D 小調，76 BPM）；battle：恢宏（E 小調，140 BPM） */
const MUSIC=(()=>{
  const KEY='dicefight.mute';let muted=true;try{muted=localStorage.getItem(KEY)!=='0';}catch(e){} /* 預設靜音，玩家按 🔇 才開啟 */
  const MUSIC_VOL=.5; /* 背景音樂音量（音效不受影響） */
  let bus=null,out=null,ctx=null,master=null,pulse12=null,pulse25=null,noiseBuf=null,cur=null,want=null,timer=null,nextT=0,step=0;
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const CH={Dm:[62,65,69],Bb:[58,62,65],Gm:[55,58,62],A:[57,61,64],A7:[57,61,67],F:[53,57,60],Em:[64,67,71],C:[60,64,67],D:[62,66,69],B:[59,63,66],G:[55,59,62]};
  const mel=s=>{const out=[];let st=0;for(const tok of s.trim().split(/\s+/)){const [n,l]=tok.split(':');if(n!=='r')out.push([st,+n,+l]);st+=+l;}return out;};
  const TRACKS={
    story:{bpm:76,bars:8,chords:['Dm','Bb','Gm','A','Dm','F','Gm','A7'],
      lead:mel('69:8 65:4 64:4  62:8 65:4 70:4  69:6 67:2 65:4 67:4  64:16  69:4 74:4 72:4 69:4  72:8 69:4 65:4  67:4 70:4 69:4 67:4  69:12 r:4'),
      vol:{lead:.045,arp:.03,bass:.11,pad:.025},arpOct:12,drums:false,bassMode:'whole'},
    battle:{bpm:140,bars:8,chords:['Em','C','D','B','Em','C','D','B'],
      lead:mel('76:4 71:2 76:2 79:4 78:4  76:8 74:4 72:4  74:4 78:4 81:4 79:2 78:2  78:12 75:4  76:2 76:2 83:4 81:2 79:2 78:4  79:6 76:2 72:8  74:2 76:2 78:4 81:4 79:2 78:2  76:8 75:4 71:4'),
      vol:{lead:.055,arp:.028,bass:.13,pad:.02},arpOct:12,drums:true,bassMode:'drive'}};
  function init(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();
    master=ctx.createGain();master.gain.value=muted?0:.8;const comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);bus=ctx.createGain();bus.gain.value=MUSIC_VOL;bus.connect(master);
    const mk=duty=>{const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)im[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*duty);return ctx.createPeriodicWave(re,im);};
    pulse12=mk(.125);pulse25=mk(.25);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  function tone(wave,m,t,dur,vol,a=.005,r=.06){const o=ctx.createOscillator(),g=ctx.createGain();
    if(typeof wave==='string')o.type=wave;else o.setPeriodicWave(wave);o.frequency.value=hz(m);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+Math.max(a,dur-r));g.gain.linearRampToValueAtTime(0,t+dur);
    o.connect(g);g.connect(out||master);o.start(t);o.stop(t+dur+.02);}
  function noise(t,dur,vol,type,freq){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(out||master);s.start(t);s.stop(t+dur+.02);}
  function kick(t,vol){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+.18);}
  function schedStep(tr,s,t,sd){out=bus;try{schedNotes(tr,s,t,sd);}finally{out=null;}}
  function schedNotes(tr,s,t,sd){const bar=Math.floor(s/16)%tr.bars,i=s%16,ch=CH[tr.chords[bar]],v=tr.vol;
    // 主旋律
    for(const [st,m,l] of tr.lead)if(st===s%(tr.bars*16))tone(pulse12,m,t,l*sd*.95,v.lead,.01,.08);
    // 琶音（16 分音符，上下來回）
    const seq=[0,1,2,1+3,2,1,0,1];const n=seq[i%8],m=ch[n%3]+(n>2?12:0)+tr.arpOct;tone(pulse25,m,t,sd*.8,v.arp*(i%4===0?1.2:1),.003,.03);
    // 低音
    if(tr.bassMode==='whole'){if(i===0)tone('triangle',ch[0]-12,t,sd*16,v.bass,.02,.3);if(i===8)tone('triangle',ch[0]-5,t,sd*8,v.bass*.6,.02,.2);}
    else if(i%2===0)tone('triangle',ch[0]-12+(i%4===2?12:0),t,sd*1.8,v.bass,.003,.04);
    // 長音墊底
    if(i===0)ch.forEach(x=>tone('square',x,t,sd*16,v.pad,.25,.4));
    // 鼓
    if(tr.drums){if(i===0||i===8||(i===14&&bar%2))kick(t,.5);if(i===4||i===12)noise(t,.14,.18,'bandpass',1800);if(i%2===0)noise(t,.04,.05,'highpass',7000);}
    else if(i===0&&bar%2===0)noise(t,1.2,.03,'lowpass',600);}
  function tick(){if(!ctx||!cur)return;const tr=TRACKS[cur],sd=60/tr.bpm/4;
    while(nextT<ctx.currentTime+.15){schedStep(tr,step,nextT,sd);nextT+=sd;step=(step+1)%(tr.bars*16);}}
  function start(name){if(!ctx)return;if(cur===name)return;cur=name;step=0;nextT=ctx.currentTime+.1;clearInterval(timer);if(name)timer=setInterval(tick,25);}
  /* 測試用：離線算出一段音樂，檢查音量 */
  async function render(name,secs){const save=[ctx,master,pulse12,pulse25,noiseBuf,bus];
    ctx=new OfflineAudioContext(1,44100*secs,44100);master=ctx.createGain();master.gain.value=.8;const comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);bus=ctx.createGain();bus.gain.value=MUSIC_VOL;bus.connect(master);
    const mk=duty=>{const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)im[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*duty);return ctx.createPeriodicWave(re,im);};
    pulse12=mk(.125);pulse25=mk(.25);noiseBuf=ctx.createBuffer(1,22050,44100);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    if(name.startsWith('sfx:')){const m=muted;muted=false;sfx(name.slice(4),0);muted=m;}
    else{const tr=TRACKS[name],sd=60/tr.bpm/4;for(let st=0,t=0;t<secs;st++,t+=sd)schedStep(tr,st,t,sd);}
    const buf=await ctx.startRendering();[ctx,master,pulse12,pulse25,noiseBuf,bus]=save;return buf.getChannelData(0);}
  /* ---- 音效（共用同一個音量與靜音） ---- */
  function sfx(name,delay=0){if(!ctx||muted)return;const t=ctx.currentTime+delay+.01;
    if(name==='dice'){ // 骰子在桌上滾動：一串不規則的喀啦聲
      let x=t;for(let k=0;k<11;k++){noise(x,.04,.5-k*.025,'bandpass',2200+Math.random()*1800);tone('square',84+Math.floor(Math.random()*8),x,.02,.06,.001,.01);x+=.05+Math.random()*.06+k*.008;}}
    else if(name==='diceStop'){noise(t,.06,.45,'bandpass',1400);tone('triangle',52,t,.08,.35,.002,.06);}
    else if(name==='deal'){ // 發牌：紙牌滑過的唰聲
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type='bandpass';f.Q.value=1.2;
      f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(5200,t+.12);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.16);
      s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.2);noise(t+.13,.03,.04,'highpass',3000);}
    else if(name==='hit'){ // 攻擊命中：揮擊聲＋重擊
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type='bandpass';
      f.frequency.setValueAtTime(600,t);f.frequency.exponentialRampToValueAtTime(3000,t+.12);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.25,t+.1);g.gain.exponentialRampToValueAtTime(.001,t+.14);
      s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+.16);
      kick(t+.12,.7);noise(t+.12,.22,.45,'lowpass',2200);tone('square',40,t+.12,.12,.12,.001,.1);}
    else if(name==='block'){ // 被完全擋下：金屬撞擊
      kick(t,.4);[88,95,100].forEach((m,k)=>tone('square',m,t,.18-k*.03,.05,.001,.15));noise(t,.08,.25,'highpass',4000);}}
  const api={
    sfx,
    render,
    play(name){want=name;if(ctx){if(ctx.state==='suspended')ctx.resume();start(name);}},
    unlock(){if(!ctx){init();if(!ctx)return;}if(ctx.state==='suspended')ctx.resume();if(want&&cur!==want)start(want);},
    get muted(){return muted;},
    toggle(){muted=!muted;try{localStorage.setItem(KEY,muted?'1':'0');}catch(e){}if(master)master.gain.setTargetAtTime(muted?0:.8,ctx.currentTime,.05);return muted;}};
  /* 瀏覽器規定要使用者操作後才能出聲：第一次點擊或按鍵時啟動 */
  ['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>api.unlock(),{capture:true}));
  return api;})();
window.__mus=MUSIC; /* 測試用 */
const muteBtn=cls=>`<button class="fmute ${cls||''}" data-act="muteToggle" aria-pressed="${MUSIC.muted}" aria-label="${MUSIC.muted?'開啟音樂':'關閉音樂'}" title="${MUSIC.muted?'開啟音樂':'關閉音樂'}">${MUSIC.muted?'🔇':'🔊'}</button>`;
