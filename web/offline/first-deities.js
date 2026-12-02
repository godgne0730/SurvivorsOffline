// First-job divine effects use the same offline STR player as the desktop skill animations.
const rules = {
  bash: '護身反打：重擊守護期間受到直接攻擊，會蓄起一次反打。兩秒內用普通攻擊接招，可用劍柄壓制目標，讓它三秒內傷害降低 15%。',
  demoralizing_shout: '戰吼：奪取士氣後若在四秒內受到直接攻擊，消耗士氣抵擋該擊，減傷比例為士氣的兩倍，並獲得兩秒移速。',
  shield_bash: '盾陣：光盾展開後留下三秒盾陣。在陣內承受第一下直接攻擊時減傷四成，並將攻擊者向外震退。',
  provoke: '決鬥：挑釁到頭目後，四秒內首次承受該頭目的直接攻擊時擋下三成傷害，並回復 4% 最大 HP。',
  lightning: '雷極：命中時在腳下插下接地雷極。三秒內再命中仍留在雷極旁的目標，雷極便向施法者目前的位置放電，每兩秒最多設置一次。',
  soul_strike: '返魂：存活的頭目每承受三道聖靈，便送回一枚魂印。下次施放會消耗魂印，賦予三秒 15% 減傷。',
  napalm: '念動裂隙：心靈爆破打開一處維持兩秒的裂隙。以普通攻擊命中其中的魔物，便可關閉裂隙，引爆範圍內的詛咒；每兩秒可開啟一次。',
  frost_diver: '冰鏡：瞄準無法冰凍的頭目時，改在它腳下留下冰鏡。半秒後碎冰使其緩速，並沿原施法方向在後方形成冰線。',
  double_strafe: '後撤換矢：齊射後一秒半內，從起手位置往目標反方向後退一公尺，便會射出一支直線貫穿的回馬箭。',
  arrow_shower: '乘風：每次齊射打開一條前進風道。沿瞄準方向前進一公尺即可乘風加速兩秒，橫移不能觸發。',
  fire_arrow: '餘火：在仍存活的目標腳下留下火種。一秒後引燃仍留在火種上的魔物；每次施放最多留下一枚。',
  heal: '代禱：治癒術留下一道三秒護符。HP 低於六成時受到的第一下直接攻擊，會由護符抵消相當於一次治癒量的傷害。',
  holy_smite: '聖槌回響：神聖重擊留下三秒槌印。普通攻擊命中帶印目標時，近身可喚回守護；相距超過兩公尺時則讓槌印沿返程打擊。',
  signum_crucis: '還願：以普通攻擊命中帶有天使之光標記的敵人時，在原處立起聖印。兩秒內走近聖印，可回復 5% 最大 HP。每三秒可立一次。',
  throw_stone: '碎岩：命中後落下一枚碎岩。兩秒內從另一側用普通攻擊命中同一目標，碎岩會從背面擊中它並使它緩速。',
  mammonite: '找零：命中後在商人和目標之間彈出一枚金幣。兩秒內靠近撿取可讓金錢攻擊冷卻縮短一秒，每次施放限一枚。',
  cart_revolution: '回庫：手推車擊中孤立目標後折返商人目前的位置並沿路攻擊。車抵達時，若商人仍在回程終點附近，可取得兩秒 12% 減傷。',
  zeny_rain: '兌現：普通攻擊可兌現金幣雨留下的標記，讓冷卻最久的另一招主動技能縮短一秒。同一個標記每次降雨限兌現一次。',
  vending: '守攤：設攤兩秒後若仍在攤位附近，即取得兩秒 18% 減傷；也能在頭目面前守攤。',
  firebolt: '聚火：同一目標每累積受到三發火箭時，餘燼跳向附近最多兩隻魔物並引燃牠們。孤立目標改留下火柱，延遲半秒爆開。',
  coldbolt: '冰晶：同一目標每累積受到三發冰箭，冰晶便碎裂，凍結命中處與後方的一般魔物；頭目身上的冰晶碎裂時改使其緩速。',
  arcane_shot: '靈弦：奧術脈衝將目標和最近的另一隻魔物連線，短暫延遲後沿線引爆念力。孤立目標則與弓箭手連線，可走位改變引爆方向。',
  concentration: '貫星：狙殺瞄準期間，普通攻擊命中會向目標後方射出貫穿箭；若後方沒有其他魔物，則標出目標弱點三秒。每秒至多一次。',
  decrease_agi: '天使足枷：施放時鎖住附近兩隻一般魔物兩秒，阻止牠們追擊。若範圍內只有頭目，足枷會轉移其腳力，使其緩速並讓自己加速兩秒。',
  blessing: '祝福之路：在面前留下聖印四秒。踏入可回復 8% 最大 HP，並讓剩餘冷卻最久的另一招主動技能縮短兩秒。',
  envenom: '毒牙接力：施毒成功時，目標會把一枚毒牙傳給最近的另一隻魔物；孤立目標會留下可由普通攻擊拔除引爆的毒牙。每秒至多植入一次。',
  caltrops: '絆索：一般魔物在四秒內先後踩中兩處相隔一段距離的菱角時會被絆倒，並把身旁的魔物拉向自己。頭目連續踩中兩次時，改為收緊絆索並緩速。每隻魔物每兩秒最多觸發一次。',
  crazy_uproar: '回頭客：消耗最後一層叫賣充能時，若身旁聚集至少三隻魔物或有頭目在場，就取回一層。每次大聲吶喊最多取回一層。',
  fan_of_knives: '迴刃：外圈的六把飛刀依序折返施放中心，刺穿歸途上的魔物。',
  tornado_kick: '風眼：先把周圍一般魔物捲入施放中心，半秒後踢散聚集的敵群。',
  heel_drop: '地裂：腳跟落下後，地面沿著目標方向連裂三段，擊暈裂線上的一般魔物。',
  roundhouse: '借力迴踢：將最近的一隻一般魔物踢向後方，撞開同一直線上的魔物。若範圍內只有頭目，則用它當支點發動回身踢，並取得兩秒加速。',
  counter_kick: '截招：發動還擊時，另一招剩餘冷卻最久的踢技縮短三秒，並取得兩秒減傷。',
  sprint: '殘步：衝刺時每半秒留下一個腳印，共三個。腳印在 0.6 秒內踢退追來的敵人，每個腳印對每隻魔物生效一次。',
  shuriken: '燕返：手裏劍從命中處跳往兩個不同目標，孤立的敵人會承受折返的一擊。每次投擲觸發一次。孤立目標折返的飛鏢回到起手位置時，在附近接住可取得一秒加速。',
  kunai: '影縫：苦無命中後留下影釘四秒並定住一般魔物。普通攻擊可拔釘造成追加傷害。',
  huuma: '風魔雙輪：在目標位置形成吸引敵人的風眼，隨後沿施放者與風眼之間的回程斬擊。',
  flaming_petals: '花火步道：向瞄準的位置依序綻放三朵焰花，每朵持續兩秒，接觸時引燃敵人。',
  lightning_strike: '雷門：在最近兩隻魔物之間架設雷門，沿連線放電兩次。只有一個目標時，雷門從施放者起算。',
  triple_action: '三色彈匣：每次命中依序輪替穿甲彈、震盪彈及燃燒彈。穿甲彈貫穿後方，震盪彈擊退、對無法擊退的頭目改為標記弱點，燃燒彈引燃目標。',
  rapid_shower: '集火：同一目標連中三槍後，在它身上留下兩秒準星。以普通攻擊打中準星才會釋放兩槍追擊；轉火會重新計數。',
  spread_attack: '夾擊散彈：兩側會各自向瞄準點補射一道交叉火線。兩線都命中的目標會暴露弱點三秒。',
  desperado: '雙槍禁區：在施放處留下兩對射擊位置，先橫向射擊，再從前後兩側射向角色目前位置；第二道火線可隨走位改變。',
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
function within(a,b,radius) {
  return Math.hypot(a.x-b.x,a.y-b.y)<=radius;
}
function movedOnAxis(player,origin,axis,sign){
  const dx=player.x-origin.x,dy=player.y-origin.y;
  return sign*(dx*axis.x+dy*axis.y)>=60 && Math.abs(dx*axis.y-dy*axis.x)<=58;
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
function fighting(g){
  return !g.player.dead && (g.state===undefined||g.state==='playing') &&
    (!g.endless?.state||g.endless.state==='fight');
}
function later(g,w,seconds,run) {
  const player=g.player,items=g.runItems,floor=g.endless?.wave?.n;
  g.schedule(seconds,()=>{
    if(fighting(g)&&g.player===player&&g.runItems===items&&g.endless?.wave?.n===floor&&
       items.deityLevel(w.id)>0&&g.weapons.includes(w))run();
  });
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
  demoralizing_shout(g,w) {
    if(g.buffValue('morale')<=0)return;
    w.divineWarCry=g.time+4;visual(g,'str_provoke',g.player);
  },
  heal(g,w) {
    w.divinePrayer={until:g.time+3,value:w.eff('heal')*(1+g.stats.matk/150)};
    visual(g,'pc_impositio',g.player);
  },
  double_strafe(g,w,p,d) {
    const origin=point(g.player),axis=direction(origin,p),aim=point(p);
    let released=false;
    for(let tick=1;tick<=6;tick++)later(g,w,tick*.25,()=>{
      if(released||!movedOnAxis(g.player,origin,axis,-1))return;
      released=true;
      const enemy=alive(g,p)?p:closest(g,aim,110);
      if(!enemy)return;
      const end=step(enemy,direction(g.player,enemy),130);
      line(g,w,g.player,end,'pc_pierce',d*.7,'後撤換矢',{},16);
    });
  },
  arrow_shower(g,w,p) {
    const origin=point(g.player),axis=direction(origin,p);
    visual(g,'pc_windhit1',step(origin,axis,45));
    let used=false;
    for(let tick=1;tick<=6;tick++)later(g,w,tick*.25,()=>{
      if(used||!movedOnAxis(g.player,origin,axis,1))return;
      used=true;visual(g,'str_windhit2',g.player);g.addBuff('speed',.2,2,w.id);
    });
  },
  shield_bash(g,w) {
    w.divineShield={...point(g.player),until:g.time+3};
    visual(g,'str_guardstance',w.divineShield);
  },
  provoke(g,w) {
    const radius=w.cfg.radius(w.level)*g.stats.areaMult*(1+w.mod(g).area);
    const bosses=nearby(g,g.player,radius).filter(e=>e.def.boss);
    w.divineDuel=bosses.length?{enemies:new Set(bosses),until:g.time+4}:null;
    if(bosses.length)visual(g,'str_counter_bottom',g.player);
  },
  soul_strike(g,w) {
    if(!w.soulSeal)return;
    w.soulSeal=false;visual(g,'str_energycoat',g.player);
    g.addBuff('reduction',.15,3,w.id);
  },
  frost_diver(g,w,p,d) {
    if(!p.def?.boss)return;
    const at=point(p), end=step(at,direction(g.player,at),130);
    visual(g,'str_freeze',at);
    later(g,w,.55,()=>line(g,w,at,end,'str_freeze',d*.7,'冰鏡',{slow:3}));
  },
  cart_revolution(g,w,p,d) {
    const at=point(p), splash=w.cfg.splash(w.level)*g.stats.areaMult*(1+w.mod(g).area);
    // The native cart already bounces to targets outside its first impact.
    if(nearby(g,at,splash+240).some(e=>!within(e,at,splash)))return;
    later(g,w,.65,()=>{
      const end=point(g.player);
      line(g,w,at,end,'pc_cartrevolution',d*.55,'回庫');
      later(g,w,.32,()=>{
        if(!within(g.player,end,50))return;
        visual(g,'str_guardstance',g.player);g.addBuff('reduction',.12,2,w.id);
      });
    });
  },
  vending(g,w) {
    const stall=point(g.player);
    visual(g,'str_maemor',stall);
    later(g,w,2,()=>{
      if(within(g.player,stall,72)){
        visual(g,'str_guardstance',g.player);g.addBuff('reduction',.18,2,w.id);
      }
    });
  },
  arcane_shot(g,w,p,d) {
    const e=closest(g,p,170);
    if(!e)return;
    const endpoint=closest(g,e,220,new Set([e]))??g.player;
    visual(g,'str_energycoat',e);visual(g,'str_energycoat',endpoint);
    later(g,w,.45,()=>{
      if(alive(g,e)&&(endpoint===g.player||alive(g,endpoint)))line(g,w,e,endpoint,'str_dkhit',d*.65,'靈弦');
    });
  },
  concentration(g){visual(g,'str_tracking',g.player);},
  decrease_agi(g,w){
    const p=g.player,targets=nearby(g,p,225);
    const enemies=targets.filter(e=>!e.def.boss).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
    for(const e of enemies.slice(0,2)){visual(g,'pc_cross',e);g.applyStatus(e,{src:w.id,stun:2});}
    if(!enemies.length&&targets.length) {
      const boss=targets[0];visual(g,'pc_cross',boss);g.applyStatus(boss,{src:w.id,slow:4});
      visual(g,'pc_windhit1',p);g.addBuff('speed',.18,2,w.id);
    }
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
    if(!e){
      const boss=closest(g,g.player,165);
      if(!boss)return;
      const from=point(g.player);visual(g,'pc_bowling',boss);
      later(g,w,.24,()=>{
        if(!alive(g,boss)||!within(boss,from,200))return;
        visual(g,'pc_fullmoon_kick_fullmoon_kick',boss);hit(g,w,boss,d*.7,'借力迴踢');
        g.addBuff('speed',.24,2,w.id);
      });
      return;
    }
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
    const first=new Set();
    for(const sign of [-1,1]){
      const muzzle=step(a,side,90*sign),end=step(b,direction(muzzle,b),80);
      later(g,w,sign<0?.15:.33,()=>{
        const seen=sign<0?first:new Set();
        line(g,w,muzzle,end,'fx_crit',d*.65,'夾擊散彈',{},24,seen);
        if(sign>0)for(const e of seen)if(first.has(e)&&alive(g,e)){
          visual(g,'str_tracking',e);g.applyStatus(e,{src:w.id,mark:.12,markTime:3});
        }
      });
    }
  },
  desperado(g,w,p,d){
    const at=point(g.player),radius=150*g.stats.areaMult*(1+w.mod(g).area);
    for(const [i,axis] of [{x:1,y:0},{x:0,y:1}].entries()){
      const a=step(at,axis,-radius),b=step(at,axis,radius);
      visual(g,'str_tracking',a);visual(g,'str_tracking',b);
      later(g,w,.25+i*.45,()=>{
        if(!i){line(g,w,a,b,'fx_crit',d*.8,'雙槍禁區');return;}
        const meeting=point(g.player),seen=new Set();
        line(g,w,a,meeting,'fx_crit',d*.8,'雙槍禁區',{},24,seen);
        line(g,w,b,meeting,'fx_crit',d*.8,'雙槍禁區',{},24,seen);
      });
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
  const support=new Set(['blessing','counter_kick','crazy_uproar','decrease_agi','shield_bash','provoke','soul_strike','signum_crucis','mammonite','zeny_rain','vending','bash','demoralizing_shout','arrow_shower','heal']);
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
  if(!merchant||merchant.refundedCast===merchant.casts)return;
  const customers=nearby(g,g.player,165);
  if(customers.length<3&&!customers.some(e=>e.def.boss))return;
  merchant.refundedCast=merchant.casts;
  g.addChargeBuff('targets',2,merchant.id);
  visual(g,'str_maemor',g.player);
}
export function firstDeityCast(g,w){
  if(!fighting(g))return;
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

export function firstDeityHurt(g,damage,attacker){
  if(damage<=0||!alive(g,attacker)||!fighting(g))return damage;
  const id=g.runItems?.skillDeity?.()?.item;
  if(id!=='bash'&&id!=='shield_bash'&&id!=='provoke'&&id!=='demoralizing_shout'&&id!=='heal')return damage;
  const w=g.weapons.find(skill=>skill.id===id);
  if(!w||!g.runItems.deityLevel(id))return damage;
  if(id==='bash'&&g.buffValue('bashGuard')>0){
    if(!(w.divineHilt>g.time))visual(g,'str_guardstance',g.player);
    w.divineHilt=g.time+2;
  }
  if(id==='heal'&&w.divinePrayer?.until>g.time&&g.hp<g.stats.maxHp*.6) {
    const prayer=w.divinePrayer;w.divinePrayer=null;visual(g,'pc_sanctuary',g.player);
    return Math.max(0,Math.round(damage-prayer.value));
  }
  if(id==='demoralizing_shout'&&w.divineWarCry>g.time){
    const morale=g.buffValue('morale');
    if(morale>0){
      w.divineWarCry=0;g.clearBuff('morale');visual(g,'str_counter_bottom',g.player);
      g.addBuff('speed',.22,2,w.id);
      return Math.max(1,Math.round(damage*(1-Math.min(.6,2*morale))));
    }
  }
  if(id==='shield_bash'&&w.divineShield?.until>g.time&&within(g.player,w.divineShield,80)){
    w.divineShield=null;visual(g,'str_guardstance',g.player);visual(g,'pc_bowling',attacker);
    g.applyStatus(attacker,{src:id,knock:160,fromX:g.player.x,fromY:g.player.y});
    return Math.max(1,Math.round(damage*.6));
  }
  if(id==='provoke'&&w.divineDuel?.until>g.time&&w.divineDuel.enemies.has(attacker)){
    w.divineDuel=null;visual(g,'str_counter',attacker);g.healPlayer(g.stats.maxHp*.04);
    return Math.max(1,Math.round(damage*.7));
  }
  return damage;
}
function collectible(g,w,at,fx,collect){
  visual(g,fx,at);
  let spent=false;
  for(let tick=1;tick<=8;tick++)later(g,w,tick*.25,()=>{
    if(spent)return;
    if(within(g.player,at,48)){spent=true;collect();}
    else if(tick===4)visual(g,fx,at);
  });
}
const impacts={
  bash(g,w,e,d,meta){
    if(meta.src!==g.basicAttack||!(w.divineHilt>g.time))return;
    w.divineHilt=0;visual(g,'pc_bowling',e);g.applyStatus(e,{src:w.id,weaken:.15,weakenTime:3});
  },
  lightning(g,w,e,d){
    const rod=w.divineRod;
    if(rod?.until>g.time&&alive(g,e)&&within(e,rod,72)){
      w.divineRod=null;visual(g,'pc_lightning',rod);
      line(g,w,rod,g.player,'pc_windhit1',d*.7,'雷極');
    }else if(alive(g,e)&&ready(g,w,2)){
      const placed=w.divineRod={...point(e),until:g.time+3};visual(g,'str_lightning',placed);
      later(g,w,1.4,()=>{if(w.divineRod===placed)visual(g,'pc_lightning',placed);});
    }
  },
  soul_strike(g,w,e){
    if(!e.def.boss||!alive(g,e)||w.soulSeal)return;
    w.divineSoulHits=(w.divineSoulHits??0)+1;
    if(w.divineSoulHits<3)return;
    w.divineSoulHits=0;w.soulSeal=true;visual(g,'str_energycoat',e);visual(g,'str_counter_bottom',g.player);
  },
  napalm(g,w,e,d,meta){
    if(meta.src===w.id){
      if(!ready(g,w,2))return;
      w.divineRift={...point(e),until:g.time+2};visual(g,'str_energycoat',e);
    }else if(w.divineRift?.until>g.time&&within(e,w.divineRift,85)){
      const rift=w.divineRift;w.divineRift=null;
      visual(g,'str_dkhit',rift);
      for(const victim of nearby(g,rift,85))hit(g,w,victim,d*.65,'念動裂隙');
    }
  },
  fire_arrow(g,w,e,d) {
    if(!alive(g,e)||w.divineFuseCast===w.casts)return;
    w.divineFuseCast=w.casts;
    const at=point(e);visual(g,'str_firehit1',at);
    later(g,w,1,()=>{
      visual(g,'pc_firepillar',at);
      for(const victim of nearby(g,at,65))hit(g,w,victim,d*.5,'餘火',{burn:.3});
    });
  },
  holy_smite(g,w,e,d,meta){
    if(meta.src===w.id){e.divineHammer=g.time+3;visual(g,'pc_cross',e);return;}
    if(!(e.divineHammer>g.time))return;
    e.divineHammer=0;
    if(within(e,g.player,120)){
      visual(g,'str_guardstance',g.player);g.addBuff('reduction',.14,2,w.id);
    }else line(g,w,e,g.player,'pc_holyhit',d*.45,'聖槌回響');
  },
  signum_crucis(g,w,e,d,meta) {
    if(meta.src===w.id)return;
    if(!(e.signumUntil>g.time)||!ready(g,w,3))return;
    collectible(g,w,point(e),'pc_cross',()=>{
      visual(g,'pc_sanctuary',g.player);g.healPlayer(g.stats.maxHp*.05);
    });
  },
  throw_stone(g,w,e,d,meta){
    if(meta.src===w.id){
      const u=direction(e,g.player);
      e.divineRock={unit:u,until:g.time+2};visual(g,'pc_earthhit',e);return;
    }
    const rock=e.divineRock;
    if(!rock||rock.until<=g.time)return;
    const dx=g.player.x-e.x,dy=g.player.y-e.y;
    if(dx*rock.unit.x+dy*rock.unit.y>=0)return;
    e.divineRock=null;visual(g,'pc_bowling',e);hit(g,w,e,d*.75,'碎岩',{slow:2});
  },
  mammonite(g,w,e){
    if(w.divineCoinCast===w.casts)return;
    w.divineCoinCast=w.casts;
    const at={x:(e.x+g.player.x)/2,y:(e.y+g.player.y)/2};
    collectible(g,w,at,'str_maemor',()=>{
      visual(g,'pc_maemor',g.player);w.timer=Math.max(0,w.timer-1);
    });
  },
  zeny_rain(g,w,e,d,meta){
    if(meta.src===w.id){e.divineStamp=w.casts;return;}
    if(!(e.zenyMarkUntil>g.time)||e.divineStamp===undefined||e.divineStamp===e.divinePaid)return;
    e.divinePaid=e.divineStamp;visual(g,'str_maemor',e);shorten(g,w,1);
  },
  caltrops(g,w,e,d){
    if(e.tripLock>g.time)return;
    const last=e.divineCaltrop;
    if(!last||last.until<g.time){e.divineCaltrop={...point(e),until:g.time+4};return;}
    if(e.def.boss){
      e.divineCaltrop=null;e.tripLock=g.time+2;
      visual(g,'pc_setsudan',e);hit(g,w,e,d*.55,'絆索',{slow:3});return;
    }
    if(Math.hypot(e.x-last.x,e.y-last.y)<40)return;
    e.divineCaltrop=null;e.tripLock=g.time+2;
    g.vortexPull?.(e.x,e.y,95,.65);
    visual(g,'pc_stun',e);hit(g,w,e,d*.75,'絆索',{stun:1.2});
  },
  firebolt(g,w,e,d){
    e.emberHits=((e.emberHits??0)+1)%3;if(e.emberHits)return;
    visual(g,'str_firehit3',e);
    const others=nearby(g,e,175).filter(other=>other!==e).slice(0,2);
    if(!others.length){
      const at=point(e);later(g,w,.5,()=>{
        visual(g,'pc_firepillar',at);
        for(const victim of nearby(g,at,64))hit(g,w,victim,d*.7,'聚火',{burn:.3});
      });
    }
    for(const next of others){
      visual(g,'str_firehit',next);hit(g,w,next,d*.45,'聚火',{burn:.3});
    }
  },
  coldbolt(g,w,e,d){
    e.iceHits=((e.iceHits??0)+1)%3;if(e.iceHits)return;
    const u=direction(g.player,e),end=step(e,u,185);
    line(g,w,e,end,'str_freeze',d*.55,'冰晶',{freeze:1.5});
    if(e.def.boss&&alive(g,e))g.applyStatus(e,{src:w.id,slow:3});
  },
  concentration(g,w,e,d,meta){
    if(meta.src!==g.basicAttack||!g.buffValue('trueSight')||!ready(g,w,1))return;
    const u=direction(g.player,e),end=step(e,u,200);
    const seen=new Set([e]);
    visual(g,'str_tracking',e);along(g,w,e,end,18,d*.65,'貫星',{},seen);
    if(seen.size===1&&alive(g,e))g.applyStatus(e,{src:w.id,mark:.12,markTime:3});
    visual(g,'pc_pierce',step(e,u,65));
  },
  envenom(g,w,e,d,meta){
    if(meta.src===g.basicAttack){
      if(e.divineFang>g.time){
        e.divineFang=0;visual(g,'str_venomsplasher',e);hit(g,w,e,d*.75,'毒牙接力');
      }
      return;
    }
    if(!(e.poisonUntil>g.time)||!ready(g,w,1))return;
    const next=closest(g,e,170,new Set([e]));
    if(next){visual(g,'str_venomsplasher',next);hit(g,w,next,d*.55,'毒牙接力',{poison:5,power:g.stats.powerMelee});}
    else {e.divineFang=g.time+3;visual(g,'str_invenom',e);}
  },
  shuriken(g,w,e,d,meta){
    const volley=meta.divineRicochet;
    if(!volley||volley.spent)return;
    volley.spent=true;
    const used=new Set([e]),next=closest(g,e,210,used);
    if(!next){
      const origin=volley.origin??point(g.player);
      later(g,w,.28,()=>{if(alive(g,e)){visual(g,'str_setsudan',e);hit(g,w,e,d*.38,'燕返');}});
      later(g,w,.5,()=>{
        visual(g,'pc_setsudan',origin);
        if(within(g.player,origin,48))g.addBuff('speed',.24,1,w.id);
      });
      return;
    }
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
    else if(w.divineCartridge===1){visual(g,e.def.boss?'str_tracking':'pc_stun',e);g.applyStatus(e,e.def.boss?{src:w.id,mark:.12,markTime:3}:{src:w.id,knock:130,fromX:g.player.x,fromY:g.player.y});}
    else {visual(g,'str_firehit3',e);hit(g,w,e,d*.45,'燃燒彈',{burn:.35});}
  },
  rapid_shower(g,w,e,d,meta){
    if(meta.src===w.id){
      w.focusShots=w.focusEnemy===e?(w.focusShots??0)+1:1;w.focusEnemy=e;
      if(w.focusShots<3)return;
      w.focusShots=0;w.divineReticle={enemy:e,until:g.time+2};visual(g,'str_tracking',e);
      return;
    }
    if(w.divineReticle?.enemy!==e||w.divineReticle.until<=g.time)return;
    w.divineReticle=null;
    for(const delay of [.11,.24])later(g,w,delay,()=>{
      if(alive(g,e)){visual(g,'fx_crit',e);hit(g,w,e,d*.55,'集火');}
    });
  }
};
function ready(g,w,interval){
  if(w.nextDivineProc>g.time)return false;
  w.nextDivineProc=g.time+interval;return true;
}
const basicFollowups=new Set(['bash','napalm','concentration','holy_smite','signum_crucis','envenom','throw_stone','kunai','rapid_shower','zeny_rain']);
export function firstDeityHit(g,e,dealt,meta) {
  if(!dealt||!meta?.src||meta.part)return;
  const id=g.runItems?.skillDeity?.()?.item;
  const action=impacts[id];
  if(!action||!fighting(g)||(meta.src!==id&&!(meta.src===g.basicAttack&&basicFollowups.has(id))))return;
  const w=g.weapons.find(weapon=>weapon.id===id);
  if(w)action(g,w,e,power(g,w,g.runItems.deityLevel(id)),meta);
}
