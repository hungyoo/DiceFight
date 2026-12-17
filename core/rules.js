/* DICE FIGHT 規則引擎：規則基礎：參數、拳的克制、卡片與角色索引、擲骰、牌組工具
   只處理邏輯，不碰畫面；測試可以直接載入。 */
/* ====== 可調整參數（集中管理） ====== */
const CONFIG={HP:50,TEAM_HP:{1:50,2:25,3:20}, /* 每位角色的 HP 依隊伍人數而定 */
  DECK_SIZE:30,MAX_COPIES:3,START_HAND:5,DRAW_PER_ROUND:2,HAND_LIMIT:Infinity,DIE_SIDES:6,
  /* 姿態骰：D6 對應三種姿態，各 1/3 */
  STANCE_FACES:{1:'atk',2:'atk',3:'grb',4:'grb',5:'def',6:'def'},
  MIN_CHAIN:2, /* 升冪至少要 1→2 兩張 */
  NEXT_ROUND_MS:10000, /* 回合結果顯示多久後自動進入下一回合 */
  GAME_OVER_MS:2000, /* 擊倒後多久顯示勝負畫面 */
  /* 角色特性參數 */
  HAYATE_CHAIN_BONUS:5, /* 赤羽 隼「豪腕」：升冪成立時額外傷害 */
  RIN_BUDGET_BONUS:2, /* 蒼牙 凜「連擊」：靠姿態克制取得出牌權時，出牌預算加成 */
  ARASHI_TIE_BONUS:2, /* 翠嵐「洞察」：姿態相同比點數時的加成 */
  GOU_BLOCK_BONUS:3 /* 橙鐵 剛「鐵壁」：減傷值加成 */};
const TYPES={atk:{label:'✌️',name:'剪刀',beats:'grb'},grb:{label:'✋',name:'布',beats:'def'},def:{label:'✊',name:'石頭',beats:'atk'}};
const ASC={dmg:'傷害 +',draw:'抽 ',pts:'點數預算 +',none:''};
const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));
const CHAR=Object.fromEntries(CHARS.map(c=>[c.id,c]));
function ascText(c){return c.asc==='none'?'無':c.asc==='draw'?`下回合多抽 ${c.av} 張`:ASC[c.asc]+c.av;}


/* ====== 擲骰（可測試、可指定） ====== */
const DICE={queue:[],rand:()=>Math.random(),
  d6(){if(this.queue.length){const v=Math.round(+this.queue.shift());return Math.min(CONFIG.DIE_SIDES,Math.max(1,v||1));}return 1+Math.floor(this.rand()*CONFIG.DIE_SIDES);}};
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function deckCount(d){return Object.values(d).reduce((s,n)=>s+n,0);}
function deckValid(d){return deckCount(d)===CONFIG.DECK_SIZE&&Object.entries(d).every(([id,n])=>CARD[id]&&n>=0&&n<=CONFIG.MAX_COPIES);}
function expand(d){const out=[];for(const[id,n]of Object.entries(d))for(let i=0;i<n;i++)out.push(id);return out;}
function baseMatchup(a,b){return a===b?0:TYPES[a].beats===b?1:-1;}
MONSTERS.forEach(m=>{CHAR[m.id]=m;});
const CHEER_HEAL=2,FOCUS_BONUS=1;
const SKILL=Object.fromEntries(SKILLS.map(k=>[k.id,k]));
const RW_HEAD='art/Character/RedWind/RedWind_頭像.webp';
CHAR.akabane={id:'akabane',name:'赤羽',color:'#6b3fa0',cls:'力量',trait:'豪腕',desc:'升冪成立時，這一串攻擊額外 +5 傷害',as:'hayate',img:RW_HEAD};
