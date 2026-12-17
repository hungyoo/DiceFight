/* DICE FIGHT 系統服務：共用小工具（選取元素、快速測試模式、文字跳脫）
   跨畫面共用，任何場景都可以呼叫。 */
const $=s=>document.querySelector(s);
/* 測試用快速模式：網址加上 ?fast=1 會跳過動畫與等待（一般遊玩不受影響） */
const FAST=/[?&]fast=1/.test(location.search);if(FAST){CONFIG.GAME_OVER_MS=30;}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
