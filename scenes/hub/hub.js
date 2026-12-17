/* DICE FIGHT 主畫面場景：章節面板、開始／繼續；以及卡牌資料、遊戲規則、更新紀錄頁的內容 */
function renderHub(){
  const sv=loadStory(),going=sv&&!sv.done&&sv.i>0,pct=sv?Math.round((sv.done?SL().length:sv.i)/SL().length*100):0;
  $('#hubStage').innerHTML=`<div class="hub">${bgHTML('日常街道（傍晚）')}
    <div class="logo">DICE FIGHT<small>骰子格鬥・劇情原型</small></div><div class="ver">v${VERSION}</div>${muteBtn('hubm')}
    <img class="hubhero" src="art/Character/Hero/Hero_${sv&&sv.cleared?'笑':'普通'}.webp" alt="主角"><div class="bub">${sv&&sv.cleared?'剛剛那一切……真的結束了嗎？':'最近總覺得……有什麼地方不太對勁。'}</div>
    <div class="chap"><div class="k">PROLOGUE</div><h2>序章　裂隙之境</h2><p>平凡的傍晚，熟悉的街道開始扭曲。墜入黑暗虛無的你，在那裡遇見了另一個自己——赤羽。</p>
      <div class="prog">${sv&&sv.cleared?'✓ 已通關':going?`進度 ${pct}%・赤羽 HP ${sv.hp}/${STORY_HP}`:'全 3 場戰鬥・約 10 分鐘'}</div>
      <div class="row" style="gap:8px">${going?`<button class="big" data-act="stCont">繼續</button><button data-act="stNew">從頭開始</button>`:`<button class="big" data-act="stNew">${sv&&sv.cleared?'重新遊玩':'開始'}</button>`}</div></div>
    <div class="menu"><button data-act="go" data-to="cards">卡牌資料</button><button data-act="go" data-to="rules">遊戲規則</button></div></div>`;
}

/* 頁面內容（開遊戲時填入） */
$('#traitRules').innerHTML=CHARS.map(c=>`<li><b>${esc(c.name)}</b>（${c.cls}）「${esc(c.trait)}」：${esc(c.desc)}</li>`).join('');
$('#verTag').textContent=`DICE FIGHT v${VERSION}`;
$('#verBtn').textContent=`v${VERSION}・更新紀錄`;
$('#clog').innerHTML=CHANGELOG.map(c=>`<article><h3>v${c.v}${c.v===VERSION?'<span class="now">目前版本</span>':''}<small>${c.date}・${c.prd}</small></h3><ul>${c.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></article>`).join('');
$('#libGrid').innerHTML=CARDS.map(c=>`<div class="libcard" style="--gc:${ATTR[c.attr].color}">${CardView.html(c.id,{w:140})}<div class="libtxt"><div class="lname">${esc(c.name)}<span class="fgem s" title="${ATTR[c.attr].name}"></span><span class="mute">${ATTR[c.attr].name}</span></div><div class="lstat"><span>點數 ${c.pts}</span><span>傷害 ${c.dmg}</span><span>減傷 ${c.block}</span></div><div class="ctext"><span class="ascl">升冪</span>${esc(ascText(c))}</div><div class="ctext"><span class="skl sp">出牌技能</span>${esc(c.pt)}</div><div class="ctext"><span class="skl sb">減傷技能</span>${esc(c.bt)}</div></div></div>`).join('');
