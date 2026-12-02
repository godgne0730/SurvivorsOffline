import { promotedRites } from './promoted-rites.js';

const alive = enemy => enemy && !enemy.dead && !enemy.removed && enemy.hp > 0;
const point = ({x, y}) => ({x, y});
const step = (origin, angle, distance) => ({x:origin.x + Math.cos(angle)*distance, y:origin.y + Math.sin(angle)*distance});
const towards = (from, to) => Math.atan2(to.y-from.y, to.x-from.x);
const reach = 680;

export function promotedRules(id) {return promotedRites[id]?.rules;}

const warmed=new WeakSet();
export function warmPromoted(weapon) {
  const rite=promotedRites[weapon.id];
  if (!rite||warmed.has(weapon)) return;
  for (const key of [rite.fx,...rite.extraFx]) globalThis.ROClassicNative.warm(key);
  warmed.add(weapon);
}

// Every follow-up uses the original skill ID, its actual combat modifiers, and the engine's hit/status pipeline.
function battle(game, weapon, rite, sound) {
  const player=game.player, source=point(player);
  const target=alive(weapon.shot?.e)?weapon.shot.e:game.nearestEnemy(reach);
  const area=game.stats.areaMult*(1+weapon.mod(game).area);
  const power=(1+.15*(weapon.level-1))*(1+weapon.mod(game).dmg);
  const radius=(p,r)=>game.enemiesInRadius(p.x,p.y,r*area).filter(alive);
  function fx(p, key=rite.fx) {
    if (game.fxRoom && !game.fxRoom()) return;
    const effect=globalThis.ROClassicNative.str(key,p.x,p.y);
    if (effect) {
      const add=()=>game.addFx(effect);
      if (globalThis.ROClassicSkills) globalThis.ROClassicSkills.scope(game,null,add); else add();
    }
    return effect;
  }
  function later(delay, action) {
    game.schedule(delay,()=>{
      if (!game.player.dead && game.state!=='over' && !game.world?.destroyed) action();
    });
  }
  function hit(enemy, value, status={}, from=source) {
    if (!alive(enemy)) return;
    game.damageEnemy(enemy,value*power,{...status,src:weapon.id,part:rite.name,promotedDeity:true,fromX:from.x,fromY:from.y});
  }
  function pulse(p,r,value,status={},key=rite.fx) {
    fx(p,key);
    for (const e of radius(p,r)) hit(e,value,status,p);
  }
  function repeat(n,gap,action) {
    for (let i=0;i<n;i++) if(i) later(i*gap,()=>action(i)); else action(i);
  }
  function line(from,to,width,value,status={}) {
    const effect=fx(from);
    if(effect) {
      // Move the actual desktop effect in world coordinates so the trail survives camera turns.
      const origin=point(from),end=point(to),anchor=effect.anchor=point(from),update=effect.update.bind(effect);
      let elapsed=0;
      effect.update=ms=>{
        elapsed+=ms;
        const t=Math.min(1,elapsed/220);
        anchor.x=origin.x+(end.x-origin.x)*t;anchor.y=origin.y+(end.y-origin.y)*t;
        return update(ms);
      };
    }
    if(Math.hypot(to.x-from.x,to.y-from.y)<1) return;
    for(const e of game.enemiesOnSegment(from.x,from.y,to.x,to.y,width*area)) hit(e,value,status,from);
  }
  function chain(first,n,distance,value,status={}) {
    const seen=new Set();
    function next(enemy) {
      if (!alive(enemy)||seen.has(enemy)) return;
      const last=point(enemy);seen.add(enemy);fx(last);hit(enemy,value,status);
      if(seen.size<n) later(.16,()=>next(radius(last,distance).find(e=>!seen.has(e))));
    }
    next(first);
  }
  function barrage(enemy,n,gap,value,status={}) {
    repeat(n,gap,()=>{if(alive(enemy)){fx(enemy);hit(enemy,value,status);}});
  }
  function trail(from,to,n,gap,r,value,status={}) {
    repeat(n,gap,i=>{const t=(i+1)/n;pulse({x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t},r,value,status);});
  }
  function cross(p,length,width,value,status={}) {
    for(const axis of [0,Math.PI/2]) line(step(p,axis,-length),step(p,axis,length),width,value,status);
    fx(p);
  }
  function buff(key,value,seconds) {game.addBuff(key,value,seconds,weapon.id+':deity');}
  function heal(fraction) {if(game.hp>0) game.healPlayer(game.stats.maxHp*fraction);}
  function recover(seconds) {
    for(const w of game.weapons) if(w!==weapon && w.timer>0) w.timer=Math.max(0,w.timer-seconds);
  }
  function arm(count,seconds) {game.addBuff('promotedDeityCharge',count,seconds,weapon.id);}
  function strongest(p,r) {
    return radius(p,r).reduce((best,e)=>!best||e.maxHp>best.maxHp?e:best,null);
  }
  return {game,player,source,target,area,near:radius,point,step,towards,fx,later,hit,pulse,repeat,line,chain,barrage,trail,cross,buff,heal,recover,arm,strongest,
    voice:()=>sound(rite.sound,.32,2)};
}

export function promotedCast(game,weapon,sound) {
  const rite=promotedRites[weapon.id];
  if (!rite||!game.runItems?.deityLevel?.(weapon.id)||game.player.dead) return;
  const ctx=battle(game,weapon,rite,sound);
  if (!ctx.target&&!rite.support) return;
  ctx.voice();
  rite.cast(ctx);
}

// Persist reaction charges in the existing per-run buff store. They are spent before secondary damage can trigger other hits.
function reaction(game,kind,sound) {
  if(!game.buffValue?.('promotedDeityCharge')) return;
  const id=game.runItems?.skillDeity?.()?.item,rite=promotedRites[id];
  if(!rite?.[kind])return;
  const w=game.weapons.find(item=>item.id===id);
  if(w&&game.spendBuff('promotedDeityCharge')) return {ctx:battle(game,w,rite,sound),rite};
}
export function promotedHit(game,target,damage,meta,sound) {
  if(!alive(target)||damage<=0||!meta?.src||meta.part||meta.promotedDeity||!game.buffValue?.('promotedDeityCharge')) return;
  const arm=reaction(game,'onHit',sound);
  if(arm) arm.rite.onHit(arm.ctx,target);
}
export function promotedHurt(game,damage,enemy,sound) {
  if(damage<=0||!alive(enemy)||!game.buffValue?.('promotedDeityCharge')) return damage;
  const arm=reaction(game,'onHurt',sound);
  return arm?arm.rite.onHurt(arm.ctx,enemy,damage):damage;
}
