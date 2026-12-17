/* DICE FIGHT 規則引擎：關卡與劇情設定、角色／魔物圖片路徑（第 4 階段會搬到各場景）
   只處理邏輯，不碰畫面；測試可以直接載入。 */
/* 冒險路線：起點 → 第一層二選一 → 第二層二選一 → 魔王 */
const ADV_MAP=[[{id:'a1',m:'m_golem'},{id:'a2',m:'m_hound'}],[{id:'b1',m:'m_ghost'},{id:'b2',m:'m_guard'}],[{id:'c1',m:'m_boss'}]];
const ADV={HP:50,HEAL_AFTER_WIN:20};
const poseImg=(S,pose)=>`art/Character/${S.code}/${S.code}_${S.poses.includes(pose)?pose:'普通'}.${S.ext||'webp'}`;
/* 怪物圖：art/Monster/<代號>/…；影觸依回合顯示分裂（出 ✌️）或聚合（出 ✊），魔王 HP 2/3 以下換第二階段 */
const MON_ART={m_cloud:()=>'art/Monster/Shade01/Shade01.webp',
  m_shade:g=>`art/Monster/Shade02/Shade02_${!g||g.round%2===1?'分裂':'聚合'}形態.webp`,
  m_lord:g=>`art/Monster/ShadeMaster/ShadeMaster${g&&g.form2?'_第二階段':''}.webp`};
const STORY_MONSTER=name=>name.includes('黑雲')?'m_cloud':name.includes('魔王')?'m_lord':(name.includes('魔物二')||name.includes('影觸'))?'m_shade':null;
const STORY_HP=50,STORY_HEAL=20;
