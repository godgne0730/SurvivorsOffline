import {arenaBosses, monsters, regions, aliases} from './last-ride-data.js';
import {monsterAttributes} from './monster-attributes.js';
import {restorePromotedWard} from './promoted-deities.js';
export {monsterAttributes};

export const prizeCard = 94147;
export const regionNames = {geffen:'吉芬平原',goblin_camp:'哥布靈營地',goblin_throne:'哥布靈王座'};
export const modifiers = {boss:'更強的首領',revenge:'復仇',totem:'薩滿圖騰',caster:'薩滿施法者'};
export const descriptions = {boss:'首領生命增加 75%、傷害增加 50%、施法頻率增加 20%。',revenge:'死亡的怪物有機會治療附近同伴，使其暫時變強。',totem:'奇數分鐘出現圖騰，每十秒強化敵群五秒。',caster:'偶數分鐘出現薩滿，擊倒他可中止連續轟擊。'};
let equipment;
export function register(stages, enemies, addEnemy, cards, catalog) {
  equipment=catalog;
  for (const def of Object.values(monsters)) if (!enemies[def.id]) addEnemy(def);
  for (const [id,sprite,name] of [['ride_totem','t3_totem','薩滿圖騰'],['ride_caster','t3_caster','薩滿施法者'],['ride_banner','kobold_banner','犬妖戰旗']]) {
    addEnemy({id,sprite,name,level:83,hp:50000,damage:65,exp:0,speed:0,radius:22});
  }
  const throne=stages.goblin_throne;
  // The three kobolds fight together, and the camp king retreats with 10% HP.
  const bossStats={
    gef_argiope:   {level:83,hp:480000,damage:108,exp:1650},
    kobold_axe:    {level:84,hp:310000,damage:112,exp:1050},
    kobold_hammer: {level:84,hp:350000,damage:119,exp:1150},
    kobold_mace:   {level:84,hp:325000,damage:116,exp:1100},
    kobold_leader: {level:85,hp:3400000,damage:133,exp:3500},
    goblin_leader: {level:84,hp:720000,damage:125,exp:2100},
    goblin_king:   {level:85,hp:4200000,damage:139,exp:4400},
  };
  const regionMvp=new Set(['kobold_leader','goblin_king']);
  for(const [id,data] of Object.entries(regions)){
    const ids=new Set([...data.waves.flatMap(w=>w.pool),...data.bosses.map(b=>b.id)]);
    const mobStats={};
    const fieldScale=id==='geffen'?.90:.96;
    for(const key of ids){
      const base=enemies[key], boss=bossStats[key];
      // Use the corresponding Lv 81–85 throne monster as the field baseline.
      const reference=throne.mobStats[aliases[key]??key]??throne.mobStats[key+'_t'];
      const stats=boss??{level:reference.level,hp:Math.round(reference.hp*fieldScale),
        damage:Math.round(reference.damage*fieldScale),exp:reference.exp};
      mobStats[key]={...base,...stats,...regionMvp.has(key)?{boss:'mvp'}:{}};
      if(key==='goblin_king') delete mobStats[key].flee;
      if(aliases[key] && cards[aliases[key]] && !cards[key])cards[key]=cards[aliases[key]];
    }
    stages[id]={...data,mobStats,jobCap:50,jobExp:1,gemExp:.9,ramp:throne.ramp};
  }
  // Forty simultaneous bosses share two health bands, preserving their original relative strength.
  const logHp=arenaBosses.map(id=>Math.log(enemies[id].hp));
  const minHp=Math.min(...logHp),maxHp=Math.max(...logHp);
  const arenaStats=Object.fromEntries(arenaBosses.map((id,index)=>{
    const original=enemies[id],boss=regionMvp.has(id)?'mvp':original.boss;
    const power=(logHp[index]-minHp)/(maxHp-minHp);
    const hp=Math.round(boss==='mvp'?1800000+4000000*power:650000+1200000*power);
    const damage=Math.round((boss==='mvp'?172:140)+32*power);
    return [id,{...original,boss,level:100,hp,damage}];
  }));
  // Prefer the regional encounter represented in the finale when a boss appears on multiple maps.
  const sourceStages=['prontera','sewer','sunken','byalan','payon','payon_cave','louyang','geffen','goblin_camp','orcs'];
  const lootSources=Object.fromEntries(arenaBosses.map(id=>[id,sourceStages.find(stage=>stages[stage].bosses.some(b=>b.id===id))]));
  stages.mvp_arena={lootSources,map:'endless',bgm:'endless',runLength:1e9,jobExp:0,gemExp:12,eliteEvery:2.9,
    waves:[{from:0,to:45,pool:['poring'],perSecond:8,maxAlive:90},{from:45,to:1e9,pool:['poring'],perSecond:0,maxAlive:0}],
    mobStats:arenaStats,bosses:arenaBosses.map(id=>({t:60,id}))};
}
const weak={fire:['earth'],water:['fire'],wind:['water'],earth:['wind'],holy:['dark','undead'],ghost:['ghost']};
const labels={neutral:'無',water:'水',fire:'火',earth:'地',wind:'風',holy:'聖',dark:'暗',undead:'不死',ghost:'念',poison:'毒'};
export function affinity(id, fallback) {
  const el = (monsterAttributes[id] ?? fallback)?.element;
  return el === 'shadow' ? 'dark' : el;
}
export function factor(element,target,fallback){const attr=affinity(target,fallback);return weak[element]?.includes(attr)?1.5:element===attr&&['water','earth','fire','wind','holy'].includes(element)?.75:1;}
export function affinityLabel(id, fallback) {
  const data = monsterAttributes[id] ?? fallback;
  if (!data?.element) return '';
  const el = affinity(id, data);
  const counters = Object.keys(weak).filter(key=>weak[key].includes(el)).map(key=>labels[key]).join('、');
  const size = {small:'小型', medium:'中型', large:'大型'}[data.size];
  const level = data.elementLv ? ' '+data.elementLv+' 級' : '';
  return [labels[el]+'屬性'+level, size, counters&&'弱點 '+counters,
    ['water','fire','earth','wind','holy'].includes(el)&&'抗性 '+labels[el]].filter(Boolean).join(' · ');
}
export function mark(enemy,key,amount,until,now){
  const list=enemy.rideMarks??={};
  list[key??'skill']={amount,until};return markSum(enemy,now);
}
export function markSum(enemy,now){
  if(!enemy.rideMarks)return enemy.markUntil>now?enemy.mark:0;
  let value=0;for(const [key,m] of Object.entries(enemy.rideMarks)){if(m.until>now)value+=m.amount;else delete enemy.rideMarks[key];}
  return value;
}
const allChallenges=Object.freeze(Object.keys(modifiers));
export function highLevelExpedition(stage){
 return !!stage && !stage.storyOnly && !stage.season && parseInt(stage.levels,10)>80;
}
export function expeditionRules(stage){
 if(!highLevelExpedition(stage))return stage;
 return {...stage,fixedChallenges:true,gsMin:Math.round(stage.gsMin*(1+.2*allChallenges.length))};
}
export const relicQuality = {name:'聖物',color:0xe0394f};
export function isRelic(item){return item?.tier===5?towerGear(item):item?.relic===true;}
export function qualityIndex(item){return isRelic(item)?5:item?.quality??0;}
export function qualityName(item,qualities){return isRelic(item)?relicQuality.name:qualities[item.quality??0].name;}
export function qualityColor(item,normal,fallback='inherit'){
 return isRelic(item)?'#e0394f':item.quality?normal(item.quality):fallback;
}
export function towerGear(item){return item?.tier===5&&item.towerReward===true&&!!equipment?.[item.itemId]?.towerPrice;}
export function sockets(item){
 if(towerGear(item))return 2;
 if(item?.tier===4)return item.relic?2:1;
 return item?.tier===3?1:0;
}
export function scoredGem(item){return (item.gems??[]).slice(0,sockets(item)).filter(Boolean).reduce((n,g)=>n+5*(g.rank+1),0);}
export function rollDrop(game,base,random){
 const count=game.ride?.checks?.length??0;
 if(count!==allChallenges.length||game.itemTier()!==4)return {quality:base,relic:false};
 const relic=random()<.01;
 return {quality:relic?4:base,relic};
}
export function initRun(game,stage,saved){
  game.ride={checks:stage?.fixedChallenges?allChallenges:[],greens:saved?.greens??0,banished:saved?.banished??[],minute:saved?.minute??0,shamans:saved?.shamans??[],retreated:saved?.retreated??false};
}
export function saveRun(game){
 const shamans=game.enemies.filter(e=>e.rideAnchor&&!e.dead).map(e=>({id:e.def.id,pos:e.rideAnchor,hp:e.hp,max:e.maxHp,next:e.nextRitual}));
 const active=game.runItems?.skillDeity?.()?.item;
 const rush=game.buffs?.get('basicRush'),charge=game.buffs?.get('promotedDeityCharge');
 const snapshot={...game.ride,shamans:[...(game.ride.shamans??[]),...shamans]};
 if(active && rush?.skill===active && rush.until>game.time && rush.stacks>0)
   snapshot.deityBuff={skill:active,stacks:rush.stacks};
 if(active && charge?.skill===active && charge.until>game.time && charge.value>0 && (!charge.promotedActive||charge.promotedActive()))
   snapshot.deityBuff={skill:active,charges:charge.value,remaining:charge.until-game.time};
 return snapshot;
}
export function restoreDeityBuff(game,saved){
 const id=game.runItems.skillDeity()?.item;
 if(!id || id!==saved?.skill)return;
 if(id.startsWith('atk_')){
   if(Number.isInteger(saved.stacks) && saved.stacks>=1 && saved.stacks<=10){
     const step=.05+.01*(game.runItems.deityLevel(id)-1);
     game.addBuff('basicRush',step*saved.stacks,Infinity,id,saved.stacks);
   }
 }else if(Number.isInteger(saved.charges) && saved.charges>0 && Number.isFinite(saved.remaining) && saved.remaining>0){
   game.addBuff('promotedDeityCharge',saved.charges,saved.remaining,id);
   restorePromotedWard(game,id,saved.remaining);
 }
}
export function extendedSpawn(game,enemy,hpAlreadyBoosted=false){
 if(!game.ride?.checks.includes('boss')||!enemy.def.boss)return;
 const brain=game.bossBrains?.get(enemy);if(brain)brain.gcdMult/=1.2;
 if(!hpAlreadyBoosted)enemy.maxHp=enemy.hp=Math.round(enemy.maxHp*1.75);
 enemy.damage=Math.round(enemy.damage*1.5);
}
export function arenaPoint(game,index){
 const b=game.bounds, f=n=>n-Math.floor(n);
 // Two coprime strides distribute the cohort across the walkable map.
 for(let i=0;i<16;i++){
  const x=b.x0+(b.x1-b.x0)*(.08+.84*f((index+1)*.618034+i*.137));
  const y=b.y0+(b.y1-b.y0)*(.08+.84*f((index+1)*.414214+i*.239));
  if(game.walk?.walkable(x,y)&&game.walk.reachable(x,y))return {x,y};
 }
 return game.spawnPoint();
}
function shamanPoint(game,random){
 for(let i=0;i<24;i++){
  const angle=random()*2*Math.PI,radius=900+random()*600;
  const x=game.player.x+Math.cos(angle)*radius,y=game.player.y+Math.sin(angle)*radius;
  if(game.walk?.walkable(x,y)&&game.walk.reachable(x,y))return {x,y};
 }
 return game.spawnPoint();
}
function updateBuff(mob,now){
 if(mob.rideBaseDamage===undefined)return;
 if(mob.revengeUntil&&mob.revengeUntil<=now){mob.revengeUntil=0;mob.speedMult/=1.22;}
 if(mob.totemUntil&&mob.totemUntil<=now)mob.totemUntil=0;
 mob.damage=Math.round(mob.rideBaseDamage*(mob.revengeUntil?1.22:1)*(mob.totemUntil?1.25:1));
 if(!mob.revengeUntil&&!mob.totemUntil)delete mob.rideBaseDamage;
}
export function tick(game,attack,random){
 const state=game.ride;
 if(!state?.checks?.length||!game.player||game.closeAt>=0||game.time<(state.nextUpdate??0))return;
 const now=game.time;state.nextUpdate=now+.25;
 for(const saved of state.shamans??[]){
   const mob=game.spawnEnemy(saved.id,1,false,saved.pos);
   if(mob)Object.assign(mob,{rideAnchor:saved.pos,hp:saved.hp,maxHp:saved.max,nextRitual:saved.next});
 }
 state.shamans=[];
 const final=game.stageId!=='mvp_arena'&&!game.script.throne&&game.bosses.some(b=>b.def.boss==='mvp'&&!b.dead);
 const minute=Math.floor(now/60);const next=minute%2?'totem':'caster';
 if(!final&&minute>(state.minute??0)&&minute*60<game.script.runLength&&state.checks.includes(next)){
   const pos=shamanPoint(game,random);
   const mob=pos&&game.spawnEnemy(next==='totem'?'ride_totem':'ride_caster',1,false,pos);
   if(mob){mob.rideAnchor=pos;mob.nextRitual=now+(next==='totem'?10:7);game.events.onAnnounce(mob.def.name+'出現了！');}
 }
 state.minute=minute;
 for(const e of game.enemies){
   if(e.dead)continue;
   updateBuff(e,now);
   if(game.stageId==='goblin_camp'&&e.def.id==='goblin_king'&&!state.retreated&&e.hp<=e.maxHp*.1){
     state.retreated=true;game.events.onAnnounce('國王哥布靈撤退，退往哥布靈王座！');game.killEnemy(e);continue;
   }
   if(!e.rideAnchor)continue;
   if(final){e.killed=true;e.setState('dead');continue;}
   e.x=e.rideAnchor.x;e.y=e.rideAnchor.y;e.kx=e.ky=0;
   if(now<e.nextRitual)continue;
   if(e.def.id==='ride_totem'){
     e.nextRitual=now+10;
     for(const ally of game.enemies)if(!ally.dead&&!ally.def.id.startsWith('ride_')){
       ally.rideBaseDamage??=ally.damage;ally.totemUntil=now+5;updateBuff(ally,now);
     }
   }else{
     e.nextRitual=now+9;
     for(let i=0;i<9;i++)game.schedule(.25*i,()=>{if(!e.dead&&!e.removed&&game.closeAt<0)attack(game,e,115,1400,.8)});
   }
 }
}
export function death(game,e,random){
 const state=game.ride;if(!state)return;
 if(regionNames[game.stageId]&&e.def.boss)state.greens+=e.def.id==='goblin_king'?3:e.def.lootRolls??1;
 if(!state.checks.includes('revenge')||e.def.id.startsWith('ride_')||random()>=.1)return;
 for(const mob of game.enemies){
  if(mob===e||mob.dead||mob.def.id.startsWith('ride_')||Math.hypot(e.x-mob.x,e.y-mob.y)>160)continue;
  if(!mob.def.boss)mob.hp=Math.min(mob.maxHp,mob.hp+Math.round(mob.maxHp*.3));
  mob.rideBaseDamage??=mob.damage;
  if(!mob.revengeUntil)mob.speedMult*=1.22;
  mob.revengeUntil=game.time+5;updateBuff(mob,game.time);
 }
}

export function strip(hero,itemUid){
 let count=0;
 const uids=itemUid===undefined?new Set(Object.values(hero.equipped)):[itemUid];
 for(const uid of uids){
   const item=hero.inventory.find(i=>i.uid===uid);if(!item)continue;
   for(const [i,id] of item.cards.entries()){if(!id)continue;hero.cards[id]=(hero.cards[id]??0)+1;item.cards[i]=null;count++;}
 }
 return count;
}
export function savePreset(hero,slot,name,cos){
 (hero.ridePresets??=[])[slot]={name:name.trim().slice(0,24)||'配置 '+(slot+1),stats:{...hero.stats},talents:{...hero.talents},spec:hero.spec,job:hero.job,
 equipped:{...hero.equipped},cards:Object.fromEntries(Object.values(hero.equipped).map(uid=>[uid,[...(hero.inventory.find(i=>i.uid===uid)?.cards??[])]])),pet:hero.pet,cloth:hero.look.cloth,look:{...hero.rideLook},cos:{...cos}};
}
export function loadPreset(hero,slot,api){
 const p=hero.ridePresets?.[slot];if(!p)return '配置不存在。';
 if(p.job!==hero.job||!api.validBuild(hero,p))return '此配置的職業或點數與角色不符。';
 const bag=Object.fromEntries(hero.inventory.map(i=>[i.uid,i]));
 const other=api.otherEquipped(hero),equip={};
 for(const [pos,uid] of Object.entries(p.equipped)){
   const i=bag[uid];if(!i||other.has(uid)||(i.owner&&i.owner!==hero.id)||!api.canWear(hero,i,pos))return '有裝備遺失或正由其他角色穿戴。';
   equip[pos]=uid;
 }
 const balances={...hero.cards},changes=new Map();
 for(const uid of new Set([...Object.values(hero.equipped),...Object.values(equip)])){
   const item=bag[uid];if(!item)continue;
   const next=p.cards[uid]??item.cards.map(()=>null);
   if(next.length!==item.cards.length||!api.canSocket(item,next))return '卡槽已變更。';
   for(const card of item.cards)if(card)balances[card]=(balances[card]??0)+1;
   for(const card of next)if(card)balances[card]=(balances[card]??0)-1;
   changes.set(item,[...next]);
 }
 if(Object.values(balances).some(n=>n<0))return '卡冊內的卡片不足。';
 for(const [item,cards] of changes)item.cards=cards;
 hero.cards=balances;Object.assign(hero,{stats:{...p.stats},talents:{...p.talents},spec:p.spec,equipped:equip,pet:p.pet,rideLook:{...p.look}});
 hero.look.cloth=p.cloth;api.saveCos(hero,p.cos);return '';
}

export function arenaDeath(game,enemy){
 enemy.killed=enemy.netPaid=true;enemy.setState('dead');game.kills++;
 game.killsBy.set(enemy.def.id,(game.killsBy.get(enemy.def.id)??0)+1);
 if(enemy.def.boss){game.bossKills++;game.bosses=game.bosses.filter(b=>b!==enemy);game.events.onBosses(game.bosses);return;}
 game.dropGem(enemy.x,enemy.y,Math.round((enemy.elite?5:1)*enemy.def.exp*(enemy.gemMult??12)));
 if(enemy.elite){game.dropPickup('chest',enemy.x,enemy.y+6,0);game.dropPickup('zeny',enemy.x+12,enemy.y,1);}
}
export function collectFloor(game){
 for(const p of game.pickups)if(!p.dead&&['loot','card','egg'].includes(p.kind)){p.dead=true;game.collect(p,undefined,true);}
}
export function hitFactor(game,enemy,hit,canInfuse,infusions,fallback){
 const base=game.elementFor(hit.src,game.weapons?.find(w=>w.id===hit.src)),list=canInfuse(hit.src)?infusions(game.stats):[];
 return Math.max(...(list.length?list:[base]).map(el=>factor(el,enemy.def.id,fallback)));
}
// Resume exclusions saved by versions that offered a separate affix-banish action.
export function syncBans(game){
 for(const w of game.weapons){const entries=game.ride.banished.filter(([id])=>id===w.id).map(([,key])=>key);w.rideExcluded=entries;}
}
