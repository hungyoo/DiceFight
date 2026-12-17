/* DICE FIGHT 主角技能：每個主角一個，規則都寫在這裡，戰鬥程式照這份資料判斷能不能施放
   use     可以施放的時機（可多選）：
             'rps'   猜拳階段（出拳之前）
             'play'  自己是進攻方、選擇出牌時
             'block' 自己是防守方、選擇減傷時
   charge  計量表格數：用掉後每回合回復一格，回滿才能再用
   start   關卡開始時：'full' 全滿／'empty' 空的
   desc    效果說明（長按技能時顯示，可用時機會自動接在後面） */
const HERO_SKILLS={
  akabane:{id:'observe',name:'觀察',icon:'👁',use:['rps'],charge:4,start:'full',
    desc:'看穿怪物的出拳策略，以及這回合牠要出的拳。'},
};
const HERO_USE_TEXT={rps:'猜拳階段（出拳前）',play:'進攻出牌時',block:'防守選減傷時'};
