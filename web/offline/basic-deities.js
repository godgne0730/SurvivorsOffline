// Finishing moves are attached to the same ten-attack cadence as the basic-attack deity.
import {layers} from './classic-skill-data.js';
import {basicCues,playDeitySound} from './deity-sounds.js';

const moves = {
  atk_sword: {name:'劍格反斬', fx:245, power:1.2, follow:246, text:'十字斬後架劍 2 秒，減傷 15%。期間首次遭到敵人攻擊時，向來敵揮出反斬。'},
  atk_twohand: {name:'破陣橫掃', fx:70, power:1.4, area:'fan', status:{knock:90}, follow:149, text:'橫掃前方並震退一般敵人。只掃中一名敵人時，改接蓄力劈斬，半秒後砸向它原來站立的位置。'},
  atk_axe: {name:'回身飛斧', fx:'tower_axe_impact', flight:'axe', power:.9, area:'return', beats:2, gap:.36, text:'飛斧先命中目標，折返時再斬身邊的敵人。'},
  atk_axe2: {name:'裂地重輪', fx:'tower_axe_spin', power:.8, area:'self', beats:3, gap:.33, text:'以自身為中心連轉三圈，隨移動掃過附近的敵人。'},
  atk_spear: {name:'一線突刺', fx:148, flight:'ef_spear_projectile', power:1.4, area:'line', text:'貫穿自己、目標及目標後方同一直線上的敵人。'},
  atk_lance: {name:'震地槍陣', fx:147, power:.85, area:'ground', beats:2, gap:.65, status:{slow:2}, follow:'ef_mt_rush_quake', text:'在槍尖落點布陣並緩速。0.65 秒後地裂，兩次皆在陣內的敵人受到雙倍的第二擊。'},
  atk_dagger: {name:'影襲', fx:622, power:1.1, area:'weak', execute:true, text:'追擊附近生命比例最低的敵人。目標生命低於 35% 時追擊威力加倍。'},
  atk_katar: {name:'交牙連刃', fx:143, power:.68, beats:3, gap:.16, status:{mark:.12,markTime:2}, follow:622, text:'連刺三次使目標受到的傷害提高 12%。第三刺留下 2 秒牙印，普攻命中牙印可再斬一刀，並立即回復一次拳刃的普攻冷卻。'},
  atk_blunt: {name:'碎甲重擊', fx:'ef_mt_rush_quake_hit', power:1.45, status:{stun:1,weaken:.18,weakenTime:3}, follow:147, text:'重擊使一般敵人昏迷 1 秒，並削弱目標攻擊力 18% 達 3 秒。這段時間再以普攻敲中同一目標，碎甲會震傷它與周圍敵人。'},
  atk_fist: {name:'寸勁', fx:'ef_tk_counter', power:1.25, status:{knock:140}, fleet:true, follow:273, text:'寸勁震退一般目標，自身移速提高 20% 達 2 秒。半秒後若貼近同一目標，可再補一記掌擊。'},
  atk_knuckle: {name:'連環崩拳', fx:'ef_mt_rush_quake', power:.82, beats:2, gap:.28, status:{stun:.6}, follow:273, text:'第一拳使一般敵人短暫昏迷，0.28 秒後朝第一拳落點打出貫穿拳勁。兩拳之間走位可改變第二拳的路線。'},
  atk_bow: {ranged:true, name:'跳弦追矢', fx:1, flight:'arrow', power:.9, area:'chain', beats:3, gap:.13, follow:153, text:'箭矢最多跳向三名不同敵人。第一個落點沒有可接力的敵人時，收弦使這次普攻的剩餘冷卻減半。'},
  atk_gun: {ranged:true, name:'逐一點放', fx:647, flight:'bullet', power:.72, area:'sight', beats:3, gap:.22, follow:646, text:'標定附近生命比例最低的敵人連開三槍。同一目標連中三發時，最後一槍造成雙倍傷害。目標倒下會從上一個落點重新索敵。'},
  atk_shuriken: {ranged:true, name:'回天刃', fx:622, flight:613, power:1, area:'line', beats:2, gap:.36, text:'風魔手裡劍沿投出的路徑往返，兩次貫穿路線上的敵人。'},
  atk_rod: {name:'魔力共鳴', fx:29, magic:true, power:1.15, recharge:true, text:'打出魔力追擊，將目前冷卻最久的一項其他魔法技能縮短 1.5 秒。'},
  atk_book: {name:'聖典詠唱', fx:83, magic:true, power:1.1, follow:83, text:'以聖典追擊，在自己腳下留下聖所。之後 3 秒每秒為站在圈內的自己回復 5% 已損失的 HP。'},
  atk_infused: {name:'咒印連鎖', fx:52, magic:true, power:.85, area:'chain', beats:2, gap:.25, status:{mark:.15,markTime:3}, follow:246, text:'將咒印傳至兩名敵人，使其受到的傷害提高 15% 達 3 秒。咒印無法傳給第二個目標時回到施法者身上，給予 2 秒 15% 減傷。'},
  atk_infused_melee: {name:'刻印爆發', fx:97, magic:true, power:1.1, area:'ground', beats:2, gap:.55, follow:96, text:'在刀尖落點刻印，0.55 秒後引爆。引爆時若自己踏在印旁，爆炸半徑加倍。'},
  atk_instrument: {name:'輪奏', fx:'tower_music_note', power:.72, area:'self', beats:3, gap:.5, status:{slow:1.5}, text:'連奏三拍，音波隨演奏者移動，使附近敵人緩速。'},
  atk_whip: {name:'迴旋牽引', fx:'tower_dance_note', power:.95, area:'fan', status:{knock:-85,slow:2}, follow:'tower_music_note', text:'迴旋捲住前方敵人並緩速，將一般敵人向自己拉近。0.6 秒後鞭圈在起手處收緊，擊中圈內的敵人。'}
};

export function basicFinisherText(id,rank) {
  const move=moves[id];
  if(!move)return '';
  return '滿 10 層時發動「'+move.name+'」。'+move.text+' 每次追擊為 '+Math.round(move.power*(1+.08*(rank-1))*100)+'% '+(move.magic?'MATK':move.ranged?'遠距 ATK':'ATK')+'。';
}

const warmed=new Set();
export function warmBasicFinisher(id) {
  const native=globalThis.ROClassicNative,move=moves[id];
  if(!move||!native||warmed.has(id))return;
  if(move.flight==='arrow')globalThis.ROClassicProcedural?.preloadArrows();
  if(move.flight==='axe')for(const layer of layers.ef_nc_axeboomerang)for(const key of layer.keys)native.warm(key);
  for(const id of [move.fx,move.follow])for(const layer of layers[id]??[])for(const key of layer.keys)native.warm(key);
  warmed.add(id);
}

// One short response window per combat. Secondary hits carry a part and cannot spend it.
const responses=new WeakMap();
function living(game,e){return e&&!e.dead&&!e.removed&&e.hp>0&&!(e.hiddenUntil>game.time);}
function stillFighting(game){
  return !game.player.dead && !game.world?.destroyed && (!game.state||game.state==='playing') &&
    (!game.endless?.state||game.endless.state==='fight');
}
function eligible(game,response){
  return response && response.current() && game.time>=response.start && game.time<response.until;
}
export function basicFinisherHit(game,target,dealt,meta){
  if(!dealt||meta?.part||!meta?.src)return;
  const response=responses.get(game);
  if(response?.target!==target||response?.id!==meta.src||!eligible(game,response)||game.time<=response.start||!living(game,target))return;
  responses.delete(game);
  response.release(target);
}
export function basicFinisherHurt(game,dealt,enemy){
  if(dealt>0&&living(game,enemy)){
    const response=responses.get(game);
    if(response?.id==='atk_sword' && eligible(game,response)){
      responses.delete(game);
      response.release(enemy);
    }
  }
  return dealt;
}

export function basicFinisher(game,weapon,rank,unit) {
  const move=moves[weapon.id],cues=basicCues[weapon.id],actor=game.player;
  // Successful basic casts normally have an aim. Some projectile factories retain only their direction.
  if(!move||!actor||!stillFighting(game))return;
  const items=game.runItems,floor=game.endless?.wave?.n;
  const current=()=>stillFighting(game)&&game.player===actor&&game.runItems===items&&
    game.endless?.wave?.n===floor&&items?.deityLevel?.(weapon.id)>0&&game.weapons.includes(weapon);
  const live=e=>living(game,e);
  const aimed=weapon.shot?.e;
  const first=live(aimed)?aimed:game.nearestEnemy?.(weapon.reach?.(game)??4*unit);
  if(!live(first))return;
  const origin={x:actor.x,y:actor.y},spot={x:first.x,y:first.y};
  const dx=spot.x-origin.x,dy=spot.y-origin.y,len=Math.hypot(dx,dy)||1;
  const ux=dx/len,uy=dy/len,reach=2.6*unit;
  const end={x:origin.x+ux*(len+reach),y:origin.y+uy*(len+reach)};
  const visited=new Set();
  let center=spot,marked,streak=0,punchEnd;
  const attack=move.magic?game.stats.matk:move.ranged?game.stats.atkRanged:game.stats.atk;
  const damage=move.power*(1+.08*(rank-1))*Math.max(1,attack);
  const nearby=(point,radius)=>game.enemiesInRadius(point.x,point.y,radius).filter(live);
  function targets(beat){
    switch(move.area){
      case 'self': return nearby(actor,reach);
      case 'return': return beat?nearby(actor,reach):[first].filter(live);
      case 'ground': {
        const standingOnSeal=weapon.id==='atk_infused_melee'&&beat&&Math.hypot(actor.x-spot.x,actor.y-spot.y)<=1.5*unit;
        return nearby(spot,standingOnSeal?2*reach:reach);
      }
      case 'sight': {
        if(!live(marked)){
          marked=nearby(center,reach).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
          streak=0;
          if(marked)emit(move.follow,marked);
        }
        if(!marked)return [];
        center={x:marked.x,y:marked.y};streak++;return [marked];
      }
      case 'chain': {
        const next=!beat&&live(first)?first:nearby(center,reach).filter(e=>!visited.has(e))
          .sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y))[0];
        if(!next){
          if(beat===1&&visited.size===1){
            if(weapon.id==='atk_bow'){followSound();weapon.timer*=.5;emit(move.follow,actor);}
            if(weapon.id==='atk_infused'){followSound();game.addBuff('reduction',.15,2,weapon.id);emit(move.follow,actor);}
          }
          return [];
        }
        visited.add(next);center={x:next.x,y:next.y};return [next];
      }
      case 'weak': return nearby(spot,reach).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp).slice(0,1);
      case 'line':
      case 'fan': return nearby(origin,len+reach).filter(e=>{
        const x=e.x-origin.x,y=e.y-origin.y,along=x*ux+y*uy;
        return along>=0&&Math.abs(x*uy-y*ux)<=.45*unit+(move.area==='fan'?.65*along:0);
      });
      default: {
        if(weapon.id==='atk_knuckle'&&beat){
          const dx=spot.x-actor.x,dy=spot.y-actor.y,length=Math.hypot(dx,dy);
          const x=length?dx/length:ux,y=length?dy/length:uy;
          punchEnd={x:spot.x+x*reach,y:spot.y+y*reach};
          return game.enemiesOnSegment(actor.x,actor.y,punchEnd.x,punchEnd.y,unit*.55).filter(live);
        }
        return [first].filter(live);
      }
    }
  }
  function followSound(){playDeitySound(game,cues.follow);}
  function emit(id,point){if(game.fxRoom?.())globalThis.ROClassicSkills?.emit(game,id,point,actor);}
  function deal(enemy,multiple=1,status=move.status){
    if(live(enemy))game.damageEnemy(enemy,damage*multiple,
      {src:weapon.id,part:move.name,...status,fromX:actor.x,fromY:actor.y});
  }
  function later(seconds,action){
    game.schedule(seconds,()=>{
      if(current())action();
    });
  }
  function arm(target,seconds,release){
    responses.set(game,{current,id:weapon.id,start:game.time,until:game.time+seconds,target,release});
  }
  if(weapon.id==='atk_sword'){
    game.addBuff('reduction',.15,2,weapon.id);emit(move.follow,actor);
    arm(null,2,enemy=>{followSound();emit(move.fx,enemy);deal(enemy);});
  }
  if(move.fleet)game.addBuff('speed',.2,2,weapon.id);
  if(weapon.id==='atk_book'){
    emit(move.follow,origin);
    for(let beat=1;beat<=3;beat++)later(beat,()=>{
      emit(move.follow,origin);
      if(Math.hypot(actor.x-origin.x,actor.y-origin.y)<=reach && game.hp<game.stats.maxHp){
        followSound();game.healPlayer((game.stats.maxHp-game.hp)*.05);
      }
    });
  }
  if(move.recharge){
    const spell=game.weapons.filter(w=>w!==weapon&&!w.id.startsWith('atk_')&&w.has('magic')&&w.timer>0).sort((a,b)=>b.timer-a.timer)[0];
    if(spell){spell.timer=Math.max(0,spell.timer-1.5);emit(153,actor);}
  }
  function strike(beat){
    if(actor.dead||game.state==='over'||game.world?.destroyed)return;
    const previous=center,victims=targets(beat);
    if(!victims.length && !punchEnd && !['self','return','ground','line'].includes(move.area))return;
    const secondStage=beat>0 && (weapon.id==='atk_lance'||weapon.id==='atk_knuckle'||weapon.id==='atk_infused_melee');
    playDeitySound(game,secondStage?cues.follow:cues.strike);
    if(weapon.id==='atk_gun'&&streak===3)followSound();
    const effectAt=move.area==='ground'?spot:move.area==='self'||(move.area==='return'&&beat)?actor:victims[0]??spot;
    if(!beat&&weapon.id==='atk_infused_melee')emit(move.follow,spot);
    if(beat&&weapon.id==='atk_infused_melee'&&Math.hypot(actor.x-spot.x,actor.y-spot.y)<=1.5*unit){
      for(const side of [-1,1])emit(move.fx,{x:spot.x+side*reach*ux,y:spot.y+side*reach*uy});
    }
    if(game.fxRoom?.()) {
      const classic=globalThis.ROClassicSkills;
      if(move.flight==='arrow'&&victims.length) {
        const from=beat?previous:origin, to=victims[0],arrows=globalThis.ROClassicProcedural;
        if(arrows)arrows.shootArrow(game,from,to,arrows.arrowFlight(from,to));
      } else if(move.flight==='axe'||move.flight==='bullet') {
        const from=move.flight==='axe'&&beat?spot:{x:actor.x,y:actor.y};
        const to=move.flight==='axe'?(beat?{x:actor.x,y:actor.y}:spot):{x:effectAt.x,y:effectAt.y};
        const bullet=move.flight==='bullet',duration=bullet?Math.max(38,Math.min(160,Math.hypot(to.x-from.x,to.y-from.y)/.85)):240;
        const effect=bullet?{view:weapon.cfg.view(0),lift:28,upright:true}:globalThis.ROClassicNative?.str(layers.ef_nc_axeboomerang[0].keys[0],from.x,from.y);
        if(effect){
          const update=effect.update?.bind(effect),p=effect.anchor={...from};
          let elapsed=0;
          effect.update=ms=>{
            elapsed+=ms;const t=Math.min(1,elapsed/duration);
            p.x=from.x+(to.x-from.x)*t;p.y=from.y+(to.y-from.y)*t;
            if(bullet){const a=game.screenPos(from.x,from.y,28),b=game.screenPos(to.x,to.y,28);effect.view.rotation=Math.atan2(b.y-a.y,b.x-a.x);}
            return update?.(ms)||t>=1;
          };
          effect.pcVisible=true;effect.update(0);game.addFx(effect);
        }
      } else if(move.flight) {
        classic?.emit(game,move.flight,beat?origin:end,beat?end:origin);
      }
      // Impact animations belong at a real hit, except for a placed field or a swing at the caster.
      if(punchEnd){
        const from={x:actor.x,y:actor.y},target=punchEnd;
        const effect=globalThis.ROClassicNative?.str(layers[move.follow][0].keys[0],from.x,from.y);
        if(effect){
          const update=effect.update.bind(effect),point=effect.anchor={...from};
          let elapsed=0;
          effect.update=ms=>{
            elapsed+=ms;const t=Math.min(1,elapsed/220);
            point.x=from.x+(target.x-from.x)*t;point.y=from.y+(target.y-from.y)*t;
            return update(ms);
          };
          effect.pcVisible=true;game.addFx(effect);
        }
      }else if(victims.length||move.area==='self'||move.area==='return'||move.area==='ground'){
        classic?.emit(game,beat&&weapon.id==='atk_lance'?move.follow:move.fx,effectAt,actor);
      }
    }
    for(const enemy of victims){
      const planted=weapon.id==='atk_lance'&&beat&&visited.has(enemy);
      const critical=planted||(move.execute&&enemy.hp/enemy.maxHp<.35)||(move.area==='sight'&&streak===3);
      if(weapon.id==='atk_lance'&&!beat)visited.add(enemy);
      deal(enemy,critical?2:1);
    }
    if(weapon.id==='atk_twohand'&&victims.length===1){
      const at={x:victims[0].x,y:victims[0].y};
      emit(move.follow,at);
      later(.5,()=>{
        followSound();emit(move.fx,at);
        for(const next of nearby(at,unit))deal(next,1,{});
      });
    }
    if(move.fleet)later(.5,()=>{
      if(live(first)&&Math.hypot(actor.x-first.x,actor.y-first.y)<=unit){
        followSound();emit(move.follow,first);deal(first,1,{});
      }
    });
    if(weapon.id==='atk_whip'){
      emit(move.follow,origin);
      later(.6,()=>{
        followSound();emit(move.fx,origin);
        for(const next of nearby(origin,unit*1.4))deal(next,1,{});
      });
    }
    if(weapon.id==='atk_katar'&&beat===2&&live(first)){
      emit(move.follow,first);
      arm(first,2,enemy=>{followSound();emit(move.follow,enemy);deal(enemy);later(0,()=>{weapon.timer=0;});});
    }
    if(weapon.id==='atk_blunt'&&live(first)){
      emit(move.follow,first);
      arm(first,3,enemy=>{followSound();emit(move.fx,enemy);for(const next of nearby(enemy,reach))deal(next,1,{});});
    }
  }
  strike(0);
  for(let i=1;i<(move.beats??1);i++)later(i*move.gap,()=>strike(i));
}
