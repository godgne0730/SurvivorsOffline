// Finishing moves are attached to the same ten-attack cadence as the basic-attack deity.
import {layers} from './classic-skill-data.js';

const moves = {
  atk_sword: {name:'劍格反斬', fx:245, power:1.2, guard:true, text:'十字斬擊，自己獲得 2 秒的 15% 減傷。'},
  atk_twohand: {name:'破陣橫掃', fx:70, power:1.4, area:'fan', status:{knock:90}, text:'掃過前方敵群，將一般敵人擊退。'},
  atk_axe: {name:'回身飛斧', fx:'tower_axe_impact', flight:'axe', power:.9, area:'return', beats:2, gap:.36, text:'飛斧先命中目標，折返時再斬身邊的敵人。'},
  atk_axe2: {name:'裂地重輪', fx:'tower_axe_spin', power:.8, area:'self', beats:3, gap:.33, text:'以自身為中心連轉三圈，隨移動掃過附近的敵人。'},
  atk_spear: {name:'一線突刺', fx:148, flight:'ef_spear_projectile', power:1.4, area:'line', text:'貫穿自己、目標及目標後方同一直線上的敵人。'},
  atk_lance: {name:'震地槍陣', fx:147, power:.85, area:'ground', beats:2, gap:.65, status:{slow:2}, text:'在槍尖落點留下槍陣，兩次地震使敵人緩速。'},
  atk_dagger: {name:'影襲', fx:622, power:1.1, area:'weak', execute:true, text:'追擊附近生命比例最低的敵人。目標生命低於 35% 時追擊威力加倍。'},
  atk_katar: {name:'交牙連刃', fx:143, power:.68, beats:3, gap:.16, status:{mark:.12,markTime:2}, text:'鎖定同一目標連刺三次，並留下 2 秒破綻，使其受到的傷害提高 12%。'},
  atk_blunt: {name:'碎甲重擊', fx:'ef_mt_rush_quake_hit', power:1.45, status:{stun:1,weaken:.18,weakenTime:3}, text:'使一般目標昏迷 1 秒，並使目標攻擊力降低 18% 達 3 秒。'},
  atk_fist: {name:'寸勁', fx:'ef_tk_counter', power:1.25, status:{knock:140}, fleet:true, text:'震退一般目標，同時提高自己 20% 移速 2 秒，可追擊或脫身。'},
  atk_knuckle: {name:'連環崩拳', fx:'ef_mt_rush_quake', power:.82, beats:2, gap:.28, status:{stun:.6}, text:'對同一目標打出兩記崩拳，使一般目標短暫昏迷。'},
  atk_bow: {ranged:true, name:'跳弦追矢', fx:1, flight:'arrow', power:.9, area:'chain', beats:3, gap:.13, text:'箭矢最多跳向三名不同敵人，每次從上一個目標尋找下一個。'},
  atk_gun: {ranged:true, name:'逐一點放', fx:647, flight:'bullet', power:.72, area:'weak', beats:3, gap:.18, text:'連開三槍，每發重新瞄準落點附近生命比例最低的敵人。'},
  atk_shuriken: {ranged:true, name:'回天刃', fx:622, flight:613, power:1, area:'line', beats:2, gap:.36, text:'風魔手裡劍沿投出的路徑往返，兩次貫穿路線上的敵人。'},
  atk_rod: {name:'魔力共鳴', fx:29, magic:true, power:1.15, recharge:true, text:'打出魔力追擊，將目前冷卻最久的一項其他魔法技能縮短 1.5 秒。'},
  atk_book: {name:'聖典詠唱', fx:83, magic:true, power:1.1, heal:true, text:'以聖典追擊，並回復自身 5% 已損失的 HP。'},
  atk_infused: {name:'咒印連鎖', fx:52, magic:true, power:.85, area:'chain', beats:2, gap:.25, status:{mark:.15,markTime:3}, text:'將咒印傳至兩名不同敵人，使被命中的敵人受到的傷害提高 15% 達 3 秒。'},
  atk_infused_melee: {name:'刻印爆發', fx:97, magic:true, power:1.1, area:'ground', beats:2, gap:.55, text:'在刀尖落點刻下法印，立即與半秒後各引爆一次。'},
  atk_instrument: {name:'輪奏', fx:'tower_music_note', power:.72, area:'self', beats:3, gap:.5, status:{slow:1.5}, text:'連奏三拍，音波隨演奏者移動，使附近敵人緩速。'},
  atk_whip: {name:'迴旋牽引', fx:'tower_dance_note', power:.95, area:'fan', status:{knock:-85,slow:2}, text:'捲住前方的敵人並使其緩速，將一般敵人向自己拉近。'}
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
  for(const layer of layers[move.fx]??[])for(const key of layer.keys)native.warm(key);
  warmed.add(id);
}

export function basicFinisher(game,weapon,rank,unit) {
  const move=moves[weapon.id],actor=game.player;
  // Successful basic casts normally have an aim. Some projectile factories retain only their direction.
  if(!move||!actor||actor.dead)return;
  const live=e=>e&&!e.dead&&!e.removed&&e.hp>0&&!(e.hiddenUntil>game.time);
  const aimed=weapon.shot?.e;
  const first=live(aimed)?aimed:game.nearestEnemy?.(weapon.reach?.(game)??4*unit);
  if(!live(first))return;
  const origin={x:actor.x,y:actor.y},spot={x:first.x,y:first.y};
  const dx=spot.x-origin.x,dy=spot.y-origin.y,len=Math.hypot(dx,dy)||1;
  const ux=dx/len,uy=dy/len,reach=2.6*unit;
  const end={x:origin.x+ux*(len+reach),y:origin.y+uy*(len+reach)};
  const visited=new Set();
  let center=spot;
  const attack=move.magic?game.stats.matk:move.ranged?game.stats.atkRanged:game.stats.atk;
  const damage=move.power*(1+.08*(rank-1))*Math.max(1,attack);
  const nearby=(point,radius)=>game.enemiesInRadius(point.x,point.y,radius).filter(live);
  function targets(beat){
    switch(move.area){
      case 'self': return nearby(actor,reach);
      case 'return': return beat?nearby(actor,reach):[first].filter(live);
      case 'ground': return nearby(spot,reach);
      case 'chain': {
        const next=!beat&&live(first)?first:nearby(center,reach).filter(e=>!visited.has(e))
          .sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y))[0];
        if(!next)return [];
        visited.add(next);center={x:next.x,y:next.y};return [next];
      }
      case 'weak': return nearby(spot,reach).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp).slice(0,1);
      case 'line':
      case 'fan': return nearby(origin,len+reach).filter(e=>{
        const x=e.x-origin.x,y=e.y-origin.y,along=x*ux+y*uy;
        return along>=0&&Math.abs(x*uy-y*ux)<=.45*unit+(move.area==='fan'?.65*along:0);
      });
      default: return [first].filter(live);
    }
  }
  if(move.guard)game.addBuff('reduction',.15,2,weapon.id);
  if(move.fleet)game.addBuff('speed',.2,2,weapon.id);
  if(move.heal)game.healPlayer((game.stats.maxHp-game.hp)*.05);
  if(move.recharge){
    const spell=game.weapons.filter(w=>w!==weapon&&!w.id.startsWith('atk_')&&w.has('magic')&&w.timer>0).sort((a,b)=>b.timer-a.timer)[0];
    if(spell)spell.timer=Math.max(0,spell.timer-1.5);
  }
  function strike(beat){
    if(actor.dead||game.state==='over'||game.world?.destroyed)return;
    const previous=center,victims=targets(beat);
    if(!victims.length && !['self','return','ground','line'].includes(move.area))return;
    const effectAt=move.area==='ground'?spot:move.area==='self'||(move.area==='return'&&beat)?actor:victims[0]??spot;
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
          effect.update(0);game.addFx(effect);
        }
      } else if(move.flight) {
        classic?.emit(game,move.flight,beat?origin:end,beat?end:origin);
      }
      // Impact animations belong at a real hit, except for a placed field or a swing at the caster.
      if(victims.length||move.area==='self'||move.area==='return'||move.area==='ground')
        classic?.emit(game,move.fx,effectAt,actor);
    }
    for(const e of victims)if(live(e))game.damageEnemy(e,damage*(move.execute&&e.hp/e.maxHp<.35?2:1),
      {src:weapon.id,part:move.name,...move.status,fromX:actor.x,fromY:actor.y});
  }
  strike(0);
  for(let i=1;i<(move.beats??1);i++)game.schedule(i*move.gap,()=>strike(i));
}
