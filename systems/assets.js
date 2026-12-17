/* DICE FIGHT 系統服務：圖片路徑與預先載入（技能卡）
   跨畫面共用，任何場景都可以呼叫。 */
/* 美術素材清單：檔案放進去後把名稱加到這裡，就會取代暫代圖 */
/* 技能卡新版型（458×640）：邊框共用一張，招式圖 424×565 墊在邊框下；沒有招式圖的卡先用屬性色底＋圖示 */
const CARD_ART=Object.fromEntries(Array.from({length:12},(_,i)=>{const n=String(i+1).padStart(2,'0');return ['k'+n,`art/Card/Card_${n}.webp`];}));
const CARD_FRAME='art/UI/Battle/Battle_Card_Frame.webp';
const CARD_GEM={str:'art/UI/Battle/Battle_Card_Gem_Str.webp',agi:'art/UI/Battle/Battle_Card_Gem_Agi.webp',tec:'art/UI/Battle/Battle_Card_Gem_Tec.webp'};
/* 卡牌圖預先載入：開遊戲就開始下載並解碼，第一次發牌前若還沒好就等一下（最多 4 秒），避免只看到框或光暈 */
const CARD_PRE=[CARD_FRAME,...Object.values(CARD_GEM),...Object.values(CARD_ART)].map(u=>{const im=new Image();im.decoding='async';im.src=u;return im;});
let cardImgOk=false;const CARD_IMG_READY=Promise.all(CARD_PRE.map(im=>(im.decode?im.decode():Promise.resolve()).catch(()=>{}))).then(()=>{cardImgOk=true;});
function cardArtWait(fn){if(cardImgOk||FAST)return fn();let done=false;const go=()=>{if(!done){done=true;fn();}};CARD_IMG_READY.then(go);setTimeout(go,4000);}
