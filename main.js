/* DICE FIGHT 啟動：登記各場景、測試用接口，進入主畫面。這個檔案最後載入。 */
window.__G=()=>G;window.__rf=()=>renderFight();window.__F=()=>F;window.__DICE=()=>DICE; /* 測試用 */
/* ---------- screens ---------- */
function show(name){SCENE.show(name);}
SCENE.on('chars',()=>renderChars());SCENE.on('deck',()=>renderDeck());SCENE.on('hist',()=>renderHist());SCENE.on('adv',()=>renderAdv());
SCENE.on('hub',()=>renderHub());SCENE.on('story',()=>renderStory());SCENE.on('fight',()=>renderFight());
show('hub');
