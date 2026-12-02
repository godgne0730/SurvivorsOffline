// First-job divine effects use the same offline STR player as the desktop skill animations.
const rules = {
  firebolt: '聚火：同一目標每累積受到三發火箭時，餘燼跳向附近最多兩隻魔物並引燃牠們。',
  coldbolt: '冰晶：同一目標每累積受到三發冰箭，冰晶便碎裂，凍結命中處與後方的一般魔物。',
  arcane_shot: '靈弦：奧術脈衝將目標和最近的另一隻魔物連線，短暫延遲後沿線引爆念力。',
  concentration: '貫星：狙殺瞄準期間，普通攻擊命中會向目標後方射出貫穿箭，每秒至多一次。',
  decrease_agi: '天使足枷：施放時鎖住附近兩隻一般魔物兩秒，阻止牠們追擊。',
  blessing: '祝福之路：在面前留下聖印四秒。踏入可回復 8% 最大 HP，並讓剩餘冷卻最久的另一招主動技能縮短兩秒。',
  envenom: '毒牙接力：施毒成功時，目標會把一枚毒牙傳給最近的另一隻魔物，每秒至多一次。',
  caltrops: '絆索：一般魔物在四秒內先後踩中兩處相隔一段距離的菱角時會被絆倒，並把身旁的魔物拉向自己。每隻魔物每兩秒最多觸發一次。',
  crazy_uproar: '回頭客：消耗最後一層叫賣充能時，若身旁聚集至少三隻魔物，就取回一層。每次大聲吶喊最多取回一層。',
  fan_of_knives: '迴刃：外圈的六把飛刀依序折返施放中心，刺穿歸途上的魔物。',
  tornado_kick: '風眼：先把周圍一般魔物捲入施放中心，半秒後踢散聚集的敵群。',
  heel_drop: '地裂：腳跟落下後，地面沿著目標方向連裂三段，擊暈裂線上的一般魔物。',
  roundhouse: '借力迴踢：將最近的一隻一般魔物踢向後方，撞開同一直線上的魔物。',
  counter_kick: '截招：發動還擊時，另一招剩餘冷卻最久的踢技縮短三秒，並取得兩秒減傷。',
  sprint: '殘步：衝刺時每半秒留下一個腳印，共三個。腳印在 0.6 秒內踢退追來的敵人，每個腳印對每隻魔物生效一次。',
  shuriken: '燕返：手裏劍從命中處跳往兩個不同目標，孤立的敵人會承受折返的一擊。每次投擲觸發一次。',
  kunai: '影縫：苦無命中後留下影釘四秒並定住一般魔物。普通攻擊可拔釘造成追加傷害。',
  huuma: '風魔雙輪：在目標位置形成吸引敵人的風眼，隨後沿施放者與風眼之間的回程斬擊。',
  flaming_petals: '花火步道：向瞄準的位置依序綻放三朵焰花，每朵持續兩秒，接觸時引燃敵人。',
  lightning_strike: '雷門：在最近兩隻魔物之間架設雷門，沿連線放電兩次。只有一個目標時，雷門從施放者起算。',
  triple_action: '三色彈匣：每次命中依序輪替穿甲彈、震盪彈及燃燒彈。穿甲彈貫穿後方，震盪彈擊退，燃燒彈引燃目標。',
  rapid_shower: '集火：同一目標連中三槍後，追加兩槍追擊。轉火會重新計數。',
  spread_attack: '夾擊散彈：兩側會各自向瞄準點補射一道交叉火線。',
  desperado: '雙槍禁區：在施放處留下兩對射擊位置，依序從橫軸與縱軸射穿四周。',
  ground_drift: '連鎖地雷：在著彈處周圍埋下三枚感應雷，四秒內有魔物踏入才會爆炸並使其緩速。',
  tracking: '定點狙擊：鎖定後保持原地 0.6 秒，追加一發貫穿狙擊。離開瞄準位置會取消這一槍。'
};

const alive = (game, enemy) => enemy && !enemy.dead && !enemy.removed &&
  enemy.hp > 0 && !(enemy.hiddenUntil > game.time);
const point = ({x,y}) => ({x,y});
function direction(from, to) {
  const dx=to.x-from.x, dy=to.y-from.y, length=Math.hypot(dx,dy);
  return length ? {x:dx/length,y:dy/length} : {x:1,y:0};
}
function step(from, unit, distance) {
  return {x:from.x+unit.x*distance,y:from.y+unit.y*distance};
}
function nearby(g, p, range) {
  return g.enemiesInRadius(p.x,p.y,range).filter(e=>alive(g,e));
}
function closest(g,p,range,skip) {
  let next, best=Infinity;
  for(const e of nearby(g,p,range)){
    const d=(e.x-p.x)**2+(e.y-p.y)**2;
    if(!skip?.has(e)&&d<best){next=e;best=d;}
  }
  return next;
}
function target(game,weapon) {
  const aim=weapon.shot;
  if(aim?.kind==='ground')return aim;
  return alive(game,aim?.e)?aim.e:game.nearestEnemy(600);
}
function visual(g,key,p) {
  if(!p || !g.fxRoom?.())return;
  const draw=()=>{
    const fx=globalThis.ROClassicNative?.str(key,p.x,p.y);
    if(fx)g.addFx(fx);
  };
  if(globalThis.ROClassicSkills)globalThis.ROClassicSkills.scope(g,null,draw);else draw();
}
function later(g,w,seconds,run) {
  g.schedule(seconds,()=>{if(!g.player.dead&&g.state!=='over'&&g.runItems.deityLevel(w.id)>0)run();});
}
function power(g,w,rank) {
  const base=w.cfg?.dmg?.(w.level) || 32;
  return base*(1+w.mod(g).dmg)*(1+.08*(rank-1));
}
function hit(g,w,e,amount,name,status={}) {
  if(alive(g,e))g.damageEnemy(e,amount,{...status,src:w.id,part:name});
}
function along(g,w,a,b,width,amount,name,status={},seen=new Set()) {
  const len=Math.hypot(b.x-a.x,b.y-a.y), u=direction(a,b);
  const center=step(a,u,len/2);
  for(const e of nearby(g,center,len/2+width+50)){
    if(seen.has(e))continue;
    const dx=e.x-a.x,dy=e.y-a.y,dot=dx*u.x+dy*u.y,r=(e.radius??0)+width;
    if(dot < -r || dot > len+r || Math.abs(dx*u.y-dy*u.x)>r)continue;
    seen.add(e);hit(g,w,e,amount,name,{fromX:a.x,fromY:a.y,...status});
  }
}
function line(g,w,a,b,fx,amount,name,status,width=24,seen){
  const u=direction(a,b),length=Math.hypot(b.x-a.x,b.y-a.y);
  for(const t of [.25,.62,1])visual(g,fx,step(a,u,length*t));
  along(g,w,a,b,width,amount,name,status,seen);
}
function shorten(g,w,seconds,ids) {
  const skills=g.weapons.filter(other=>other!==w&&!other.id.startsWith('atk_')&&other.timer>0&&(!ids||ids.includes(other.id)));
  const next=skills.sort((a,b)=>b.timer-a.timer)[0];
  if(next)next.timer=Math.max(0,next.timer-seconds);
}
const casts={
  arcane_shot(g,w,p,d) {
    const e=closest(g,p,170),other=e&&closest(g,e,220,new Set([e]));
    if(!other)return;
    visual(g,'str_energycoat',e);visual(g,'str_energycoat',other);
    later(g,w,.45,()=>{if(alive(g,e)&&alive(g,other))line(g,w,e,other,'str_dkhit',d*.65,'靈弦');});
  },
  concentration(g){visual(g,'str_tracking',g.player);},
  decrease_agi(g,w){
    const p=g.player;
    const enemies=nearby(g,p,225).filter(e=>!e.def.boss).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
    for(const e of enemies.slice(0,2)){visual(g,'pc_cross',e);g.applyStatus(e,{src:w.id,stun:2});}
  },
  blessing(g,w,p) {
    const caster=g.player,unit=direction(caster,p),at=step(caster,unit,85);
    if(g.walk&&!g.walk.walkable(at.x,at.y)){at.x=caster.x;at.y=caster.y;}
    visual(g,'pc_sanctuary',at);
    let used=false;
    for(let i=1;i<=8;i++)later(g,w,i*.5,()=>{
      if(used)return;
      if(Math.hypot(caster.x-at.x,caster.y-at.y)<=58){
        used=true;visual(g,'pc_impositio',caster);g.healPlayer(g.stats.maxHp*.08);shorten(g,w,2);
      }else if(i===4)visual(g,'pc_sanctuary',at);
    });
  },
  fan_of_knives(g,w,p,d){
    const center=point(g.player),radius=150*g.stats.areaMult*(1+w.mod(g).area),seen=new Set();
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3,edge=step(center,{x:Math.cos(angle),y:Math.sin(angle)},radius);
      later(g,w,.2+i*.065,()=>{visual(g,'str_setsudan',edge);visual(g,'str_setsudan',step(edge,direction(edge,center),radius*.55));along(g,w,edge,center,14,d*.8,'迴刃',{},seen);});
    }
  },
  tornado_kick(g,w,p,d){
    const center=point(g.player),radius=145*g.stats.areaMult*(1+w.mod(g).area);
    g.vortexPull?.(center.x,center.y,radius,.65);visual(g,'str_windhit2',center);
    later(g,w,.5,()=>{visual(g,'pc_fullmoon_kick_fullmoon_kick',center);for(const e of nearby(g,center,radius*.8))hit(g,w,e,d*.75,'風眼',{knock:130,fromX:center.x,fromY:center.y});});
  },
  heel_drop(g,w,p,d){
    const at=point(p),u=direction(g.player,at),seen=new Set();
    for(let i=0;i<3;i++)later(g,w,.12+i*.13,()=>{
      const a=step(at,u,i*52),b=step(a,u,52);visual(g,'pc_earthhit',a);
      along(g,w,a,b,26,d*.9,'地裂',{stun:1.2},seen);
    });
  },
  roundhouse(g,w,p,d){
    const e=nearby(g,g.player,165).filter(e=>!e.def.boss).sort((a,b)=>Math.hypot(a.x-g.player.x,a.y-g.player.y)-Math.hypot(b.x-g.player.x,b.y-g.player.y))[0];
    if(!e)return;
    const a=point(e),b=step(a,direction(g.player,a),170);
    g.applyStatus(e,{src:w.id,knock:170,fromX:g.player.x,fromY:g.player.y});
    later(g,w,.16,()=>line(g,w,a,b,'pc_bowling',d*.7,'借力迴踢',{knock:90}));
  },
  counter_kick(g,w){
    shorten(g,w,3,['heel_drop','roundhouse','tornado_kick']);
    visual(g,'str_counter_bottom',g.player);g.addBuff('reduction',.18,2,w.id);
  },
  sprint(g,w,p,d) {
    for(let i=1;i<=3;i++)later(g,w,i*.5,()=>{
      const at=point(g.player);visual(g,'pc_newmoon_kick_newmoon_kick',at);
      const touched=new Set();
      for(const delay of [0,.2,.4,.6])later(g,w,delay,()=>{
        for(const e of nearby(g,at,80))if(!touched.has(e)){
          touched.add(e);hit(g,w,e,d*.55,'殘步',{knock:110,fromX:at.x,fromY:at.y});
        }
      });
    });
  },
  huuma(g,w,p,d){
    const at=point(p);
    visual(g,'pc_new_axeboomerang_new_axeboomerang_cast_new_axeboomerang_cast',at);
    g.vortexPull?.(at.x,at.y,125,.8);
    later(g,w,.55,()=>line(g,w,at,g.player,'str_setsudan',d*.75,'風魔雙輪'));
  },
  flaming_petals(g,w,p,d){
    const from=point(g.player),at=point(p),axis=direction(from,at);
    const dist=Math.hypot(at.x-from.x,at.y-from.y);
    for(let i=1;i<=3;i++){
      const spot=step(from,axis,dist*i/3),hitHere=new Set();
      for(let pulse=0;pulse<=4;pulse++)later(g,w,.18*i+pulse*.5,()=>{
        if(pulse%2===0)visual(g,'pc_firepillar',spot);
        for(const e of nearby(g,spot,56))if(!hitHere.has(e)){hitHere.add(e);hit(g,w,e,d*.65,'花火步道',{burn:.24});}
      });
    }
  },
  lightning_strike(g,w,p,d){
    const victims=g.nearestEnemies(2,350).filter(e=>alive(g,e));
    if(!victims.length)return;
    const a=point(victims.length>1?victims[1]:g.player),b=point(victims[0]);
    visual(g,'str_lightning',a);visual(g,'str_lightning',b);
    for(const delay of [.15,.6])later(g,w,delay,()=>line(g,w,a,b,'pc_windhit1',d*.5,'雷門',{stun:.4}));
  },
  spread_attack(g,w,p,d){
    const a=point(g.player),b=point(p),u=direction(a,b),side={x:-u.y,y:u.x};
    for(const sign of [-1,1]){
      const muzzle=step(a,side,90*sign),end=step(b,direction(muzzle,b),80);
      later(g,w,sign<0?.15:.33,()=>line(g,w,muzzle,end,'fx_crit',d*.65,'夾擊散彈'));
    }
  },
  desperado(g,w,p,d){
    const at=point(g.player),radius=150*g.stats.areaMult*(1+w.mod(g).area);
    for(const [i,axis] of [{x:1,y:0},{x:0,y:1}].entries()){
      const a=step(at,axis,-radius),b=step(at,axis,radius);
      visual(g,'str_tracking',a);visual(g,'str_tracking',b);
      later(g,w,.25+i*.45,()=>line(g,w,a,b,'fx_crit',d*.8,'雙槍禁區'));
    }
  },
  ground_drift(g,w,p,d){
    const origin=point(p),axis=direction(g.player,p),side={x:-axis.y,y:axis.x};
    for(const at of [origin,step(origin,side,78),step(origin,side,-78)]){
      visual(g,'str_counter_bottom',at);
      let spent=false;
      for(let i=1;i<=8;i++)later(g,w,.5*i,()=>{
        if(spent||!closest(g,at,65))return;
        spent=true;visual(g,'pc_claymore',at);for(const e of nearby(g,at,95))hit(g,w,e,d*.8,'連鎖地雷',{slow:2});
      });
    }
  },
  tracking(g,w,p,d){
    const started=g.time,from=point(g.player),locked=w.shot?.e??g.nearestEnemy(600);
    if(!alive(g,locked))return;
    visual(g,'str_tracking',locked);
    later(g,w,.6,()=>{
      if(!alive(g,locked)||g.stillTime+.04<g.time-started||Math.hypot(g.player.x-from.x,g.player.y-from.y)>32)return;
      const end=step(locked,direction(from,locked),180);
      line(g,w,from,end,'pc_pierce',d*1.6,'定點狙擊',{mark:.12,markTime:3},16);
    });
  }
};

export function registerFirstDeities(table, bonuses){
  const aimed=new Set(['heel_drop','tracking']);
  const shots=new Set(['shuriken','kunai','triple_action','rapid_shower']);
  function baseline(id){
    if(id==='fan_of_knives')return table[id].slice(0,2);
    if(table[id])return table[id];
    if(id==='sprint')return bonuses.buff;
    if(aimed.has(id))return bonuses.single;
    if(shots.has(id))return bonuses.projectile;
    if(id==='huuma')return bonuses.returning;
    return bonuses.area;
  }
  const support=new Set(['blessing','counter_kick','crazy_uproar','decrease_agi']);
  for(const [id,text] of Object.entries(rules)){
    const base=baseline(id);
    const describe=rank=>rank>1&&!support.has(id)
      ? text+' 神祇追加傷害比第 1 階提高 '+(8*(rank-1))+'%。'
      : text;
    table[id]=[...base,{text:describe,mod:()=>{}}];
  }
}
// Called before the native weapon consumes its charge. Refunding here shares its existing HUD and timer.
function recoverMarketCharge(g,w){
  if(!(g.chargeDmg>0)||!w.usesTargetCharge()||g.buffValue('targets')!==1)return;
  if(!g.runItems?.deityLevel?.('crazy_uproar'))return;
  const merchant=g.weapons.find(skill=>skill.id==='crazy_uproar');
  if(!merchant||merchant.refundedCast===merchant.casts||nearby(g,g.player,165).length<3)return;
  merchant.refundedCast=merchant.casts;
  g.addChargeBuff('targets',2,merchant.id);
  visual(g,'str_maemor',g.player);
}
export function firstDeityCast(g,w){
  if(g.player.dead)return;
  recoverMarketCharge(g,w);
  const action=casts[w.id];
  if(!action)return;
  const rank=g.runItems?.deityLevel?.(w.id);
  if(!rank)return;
  const p=target(g,w);
  // A self buff may open before combat. Reserve attack and field effects for a live encounter.
  if(!p)return;
  action(g,w,p,power(g,w,rank));
}

const impacts={
  caltrops(g,w,e,d){
    if(e.def.boss||e.tripLock>g.time)return;
    const last=e.divineCaltrop;
    if(!last||last.until<g.time){e.divineCaltrop={...point(e),until:g.time+4};return;}
    if(Math.hypot(e.x-last.x,e.y-last.y)<40)return;
    e.divineCaltrop=null;e.tripLock=g.time+2;
    g.vortexPull?.(e.x,e.y,95,.65);
    visual(g,'pc_stun',e);hit(g,w,e,d*.75,'絆索',{stun:1.2});
  },
  firebolt(g,w,e,d){
    e.emberHits=((e.emberHits??0)+1)%3;if(e.emberHits)return;
    visual(g,'str_firehit3',e);
    for(const next of nearby(g,e,175).filter(other=>other!==e).slice(0,2)){
      visual(g,'str_firehit',next);hit(g,w,next,d*.45,'聚火',{burn:.3});
    }
  },
  coldbolt(g,w,e,d){
    e.iceHits=((e.iceHits??0)+1)%3;if(e.iceHits)return;
    const u=direction(g.player,e),end=step(e,u,185);
    line(g,w,e,end,'str_freeze',d*.55,'冰晶',{freeze:1.5});
  },
  concentration(g,w,e,d,meta){
    if(meta.src!==g.basicAttack||!g.buffValue('trueSight')||!ready(g,w,1))return;
    const u=direction(g.player,e),end=step(e,u,200);
    visual(g,'str_tracking',e);along(g,w,e,end,18,d*.65,'貫星',{},new Set([e]));
    visual(g,'pc_pierce',step(e,u,65));
  },
  envenom(g,w,e,d){
    if(!(e.poisonUntil>g.time))return;
    const next=closest(g,e,170,new Set([e]));if(!next||!ready(g,w,1))return;
    visual(g,'str_venomsplasher',next);hit(g,w,next,d*.55,'毒牙接力',{poison:5,power:g.stats.powerMelee});
  },
  shuriken(g,w,e,d,meta){
    const volley=meta.divineRicochet;
    if(!volley||volley.spent)return;
    volley.spent=true;
    const used=new Set([e]),next=closest(g,e,210,used);
    if(!next){later(g,w,.28,()=>{if(alive(g,e)){visual(g,'str_setsudan',e);hit(g,w,e,d*.38,'燕返');}});return;}
    used.add(next);const last=closest(g,next,195,used);
    for(const [i,victim] of [next,last].entries())if(victim)later(g,w,.12*(i+1),()=>{
      if(alive(g,victim)){visual(g,'str_setsudan',victim);hit(g,w,victim,d*(i?.4:.6),'燕返');}
    });
  },
  kunai(g,w,e,d,meta){
    if(meta.src===w.id){
      e.shadowPin=g.time+4;visual(g,'pc_setsudan',e);g.applyStatus(e,{src:w.id,stun:.8});return;
    }
    if(meta.src===g.basicAttack&&e.shadowPin>g.time){
      e.shadowPin=0;visual(g,'str_dkhit',e);hit(g,w,e,d*.95,'影縫');
    }
  },
  triple_action(g,w,e,d){
    w.divineCartridge=((w.divineCartridge??-1)+1)%3;
    if(w.divineCartridge===0){line(g,w,e,step(e,direction(g.player,e),180),'pc_pierce',d*.55,'穿甲彈',{},24,new Set([e]));}
    else if(w.divineCartridge===1){visual(g,'pc_stun',e);g.applyStatus(e,{src:w.id,knock:130,fromX:g.player.x,fromY:g.player.y});}
    else {visual(g,'str_firehit3',e);hit(g,w,e,d*.45,'燃燒彈',{burn:.35});}
  },
  rapid_shower(g,w,e,d){
    w.focusShots=w.focusEnemy===e?(w.focusShots??0)+1:1;w.focusEnemy=e;if(w.focusShots<3)return;
    w.focusShots=0;
    for(const delay of [.11,.24])later(g,w,delay,()=>{
      if(alive(g,e)){visual(g,'fx_crit',e);hit(g,w,e,d*.55,'集火');}
    });
  }
};
function ready(g,w,interval){
  if(w.nextDivineProc>g.time)return false;
  w.nextDivineProc=g.time+interval;return true;
}
export function firstDeityHit(g,e,dealt,meta) {
  if(!dealt||!meta?.src||meta.part)return;
  const id=g.runItems?.skillDeity?.()?.item;
  const action=impacts[id];
  if(!action||g.player.dead||(meta.src!==id&&!(meta.src===g.basicAttack&&(id==='concentration'||id==='kunai'))))return;
  const w=g.weapons.find(weapon=>weapon.id===id);
  if(w)action(g,w,e,power(g,w,g.runItems.deityLevel(id)),meta);
}
