/* DICE FIGHT 系統服務：存檔與讀檔（localStorage）
   跨畫面共用，任何場景都可以呼叫。 */
const SAVE={get(k,def=null){try{const v=localStorage.getItem(k);return v==null?def:JSON.parse(v);}catch(e){return def;}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const STORY_KEY='dicefight.story'; /* 劇情進度 */
function loadStory(){return SAVE.get(STORY_KEY);}
