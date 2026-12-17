/* DICE FIGHT 畫面填入：把各場景 view 檔的 HTML 放進 index.html 的空容器 */
function VIEW(id,html){const el=document.getElementById(id);if(!el)throw new Error('VIEW: 找不到 #'+id);el.innerHTML=html;}
