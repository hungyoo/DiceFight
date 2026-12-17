/* DICE FIGHT 畫面內容：舊模式畫面（目前隱藏）：舊首頁、冒險、對戰紀錄、選角、牌組編輯、舊版戰鬥。載入時由 VIEW() 填進 index.html 裡同 id 的空容器。 */
VIEW('s-home',`
  <div class="hero">
    <div id="homeF1" class="f1"></div><div id="homeF2" class="f2"></div>
    <div style="position:relative;z-index:2">
      <div class="logo">DICE<span>FIGHT</span></div>
      <svg class="bigdie" viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="6" width="88" height="88" rx="18" fill="#fff" stroke="#141414" stroke-width="6"/><g fill="#141414"><circle cx="30" cy="30" r="8"/><circle cx="70" cy="30" r="8"/><circle cx="50" cy="50" r="8"/><circle cx="30" cy="70" r="8"/><circle cx="70" cy="70" r="8"/></g></svg>
      <div class="tag">1 對 1 回合制卡牌格鬥｜雙人本機對戰或挑戰電腦</div>
      <div class="menu">
        <button class="pri" data-act="go" data-to="hub">劇情模式・序章</button>
        <button class="pri" data-act="go" data-to="chars">開始遊戲</button>
        <button class="pri" data-act="go" data-to="adv">冒險模式</button>
        <button data-act="go" data-to="rules">遊戲規則</button>
        <button data-act="go" data-to="cards">卡牌資料</button>
        <button data-act="go" data-to="hist">對戰履歷</button>
      </div>
      <button class="ver" data-act="go" data-to="log" id="verBtn">v3.5.0・更新紀錄</button>
    </div>
  </div>
`);
VIEW('s-adv',`<div class="wrap">
  <div class="topbar"><h2>冒險模式</h2><button data-act="go" data-to="home">返回首頁</button></div>
  <div id="advBox"></div>
</div>`);
VIEW('s-hist',`<div class="wrap">
  <div class="topbar"><h2>對戰履歷</h2><div class="row"><button id="histClear" data-act="histClear">清除履歷</button><button data-act="go" data-to="home">返回首頁</button></div></div>
  <p class="mute">每場對戰的回合紀錄，點開對戰看每一回合；點開回合看詳細過程。紀錄存在這台裝置的瀏覽器裡。</p>
  <div id="histList"></div>
</div>`);
VIEW('s-chars',`<div class="wrap">
  <div class="topbar"><h2>角色選擇</h2><button data-act="go" data-to="home">返回首頁</button></div>
  <div class="teambar" id="teamBar"></div>
  <div class="chars" id="charsBox"></div>
  <div class="row" style="margin-top:18px;justify-content:flex-end"><button class="pri" data-act="go" data-to="deck">下一步：牌組管理</button></div>
</div>`);
VIEW('s-deck',`<div class="wrap">
  <div class="topbar"><h2>牌組管理</h2><div class="row"><button data-act="go" data-to="chars">上一步</button><button class="pri" id="startBtn" data-act="startGame">開始對戰</button></div></div>
  <div class="tabs" id="deckTabs"></div>
  <div class="deckhead" id="deckHead"></div>
  <div class="cardgrid" id="deckGrid"></div>
</div>`);
VIEW('s-battle',`
  <div class="cyclebar"><div class="cycle" id="cycle" aria-label="相剋關係：剪刀克布，布克石頭，石頭克剪刀"></div></div>
  <div class="hud" id="hud"></div>
  <div class="rpshist" id="rpsHist"></div>
  <div class="arena" id="arena"></div>
  <div class="hand" id="hand"></div>
  <div class="lower">
    <div class="box"><h3>戰鬥紀錄</h3><p class="mute" style="margin:0 0 6px;font-size:13px">點開回合看詳細過程</p><div class="log" id="log"></div></div>
    <div class="box dev">
      <details><summary><b>開發測試模式</b>：指定骰子結果</summary>
        <p class="mute" style="font-size:14px">依序填入接下來要擲出的點數骰（1–6，逗號分隔），每回合依序使用：P1 點數骰、P2 點數骰。出拳由玩家自己選。用完後恢復隨機。</p>
        <input id="devInput" placeholder="例如：3,5,6,6,1,2" inputmode="numeric">
        <div class="row" style="margin-top:8px"><button data-act="devSet">設定</button><button data-act="devClear">清除</button><span class="mute" id="devQ"></span></div>
      </details>
      <div class="row" style="margin-top:10px;justify-content:space-between"><button data-act="quit">結束對戰回首頁</button><span class="mute" id="verTag"></span></div>
    </div>
  </div>
`);
