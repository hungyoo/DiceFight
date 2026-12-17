/* DICE FIGHT 系統服務：場景切換與畫面縮放
   跨畫面共用，任何場景都可以呼叫。 */
/* 各場景用 SCENE.on(名稱, 函式) 登記「進入這個畫面時要做什麼」；切換一律呼叫 SCENE.show(名稱) */
const SCENE={hooks:{},on(name,fn){this.hooks[name]=fn;},
  show(name){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('hide',s.id!=='s-'+name));window.scrollTo(0,0);
    MUSIC.play(name==='fight'||name==='battle'?'battle':'story');
    if(this.hooks[name])this.hooks[name]();fitStage();}};
function fitStage(){const sc=Math.min(innerWidth/844,innerHeight/475);document.querySelectorAll('.stage').forEach(e=>e.style.transform=`translate(-50%,-50%) scale(${sc})`);}
addEventListener('resize',fitStage);
