import { promotedRites } from './promoted-rites.js';
import { extendedAwakenings } from './extended-jobs.js';

const riteFor=id=>promotedRites[id]??extendedAwakenings[id];

const alive = (game, enemy) => enemy && !enemy.dead && !enemy.removed && enemy.hp > 0 && !(enemy.hiddenUntil > game.time);
const point = ({x, y}) => ({x, y});
const step = (origin, angle, distance) => ({x:origin.x + Math.cos(angle)*distance, y:origin.y + Math.sin(angle)*distance});
const towards = (from, to) => Math.atan2(to.y-from.y, to.x-from.x);
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const reach = 680;

export function promotedRules(id) {return riteFor(id)?.rules;}

const warmed=new WeakSet(), warmedMoves=new WeakSet();
function warmMove(weapon,move) {
  if (warmedMoves.has(weapon)) return;
  const native=globalThis.ROClassicNative;
  if (!native) return;
  for (const key of [move.fx,...move.extraFx??[]]) native.warm(key);
  warmedMoves.add(weapon);
}
export function warmPromoted(weapon) {
  const rite=riteFor(weapon.id);
  if (!rite||warmed.has(weapon)) return;
  for (const key of [rite.fx,...rite.extraFx]) globalThis.ROClassicNative.warm(key);
  for (const key of rite.phaseSounds??[rite.sound]) globalThis.ROClassicNative.warmSound?.(key);
  warmed.add(weapon);
}

function inEncounter(game,weapon,needsDeity=true) {
  const player=game.player,items=game.runItems,tower=game.endless,floor=tower?.wave?.n;
  return ()=>game.player===player && game.runItems===items && game.endless===tower && tower?.wave?.n===floor &&
    (!tower?.state || tower.state==='fight') && !player.dead && game.state!=='over' && !game.world?.destroyed &&
    (!needsDeity || items?.deityLevel?.(weapon.id)>0) && game.weapons?.includes(weapon);
}
const playing=game=>game.state===undefined || game.state==='playing';

function battle(game, weapon, rite, sound, current=inEncounter(game,weapon),isDeity=true) {
  const player=game.player, source=point(player), mod=weapon.mod(game);
  const area=game.stats.areaMult*(1+mod.area), duration=1+mod.duration;
  const power=(1+.15*(weapon.level-1))*(1+mod.dmg);
  const available=e=>alive(game,e);
  const radius=(p,r)=>game.enemiesInRadius(p.x,p.y,r*area).filter(available);
  function nearest(p,r,exclude,scale=area) {
    let closest=null,best=Infinity;
    for(const e of game.enemiesInRadius(p.x,p.y,r*scale)){
      if(!available(e))continue;
      const d=distance(p,e);
      if(d<best&&!exclude?.has(e)){closest=e;best=d;}
    }
    return closest;
  }
  const shot=weapon.shot, ground=shot?.kind==='ground'?point(shot):null;
  const targetRange=(rite.range??reach)*(1+mod.reach)*(rite.aroundCaster?area:1);
  const target=available(shot?.e)?shot.e:nearest(ground||player,targetRange,null,1);
  const aim=ground|| (target&&point(target));
  const selected=()=>playing(game)&&current();
  function fx(p,key=rite.fx) {
    if (!p || !key || !selected() || (game.fxRoom && !game.fxRoom())) return;
    const effect=globalThis.ROClassicNative.str(key,p.x,p.y);
    if (effect) {
      // The 3D overlay projects anchor into view.position every frame.
      effect.anchor=p;
      const add=()=>game.addFx(effect);
      if (globalThis.ROClassicSkills) globalThis.ROClassicSkills.scope(game,null,add); else add();
    }
    return effect;
  }
  function sigil(p,seconds,key=rite.fx,active) {
    const effect=fx(p,key);
    if(!effect)return;
    effect.loopMs=seconds*1000;
    effect.inner.scale.set(.62);
    const update=effect.update.bind(effect);
    effect.update=ms=>!current() || (active&&!active()) || update(ms);
  }
  function later(delay, action) {
    game.schedule(delay,()=>{if(selected())action();});
  }
  function hit(enemy, value, status={}, from=source) {
    if (!selected() || !available(enemy)) return;
    const effect=isDeity?{part:rite.name,promotedDeity:true}:mod.hit;
    game.damageEnemy(enemy,value*power,{...effect,...status,src:weapon.id,power:weapon.power(game),fromX:from.x,fromY:from.y});
  }
  function pulse(p,r,value,status={},key=rite.fx) {
    const effect=fx(p,key);
    if(effect)effect.inner.scale.set(Math.max(.55,Math.min(1.65,r*area/105)));
    for (const e of radius(p,r)) hit(e,value,status,p);
  }
  function repeat(n,gap,action) {
    for (let i=0;i<n;i++) if(i) later(i*gap,()=>action(i)); else action(i);
  }
  function travel(from,to,key=rite.fx,ms=220) {
    const origin=point(from),end=point(to),anchor=point(from),effect=fx(anchor,key);
    if(!effect)return;
    const update=effect.update.bind(effect);
    let elapsed=0;
    effect.update=delta=>{
      elapsed+=delta;
      const t=Math.min(1,elapsed/ms);
      anchor.x=origin.x+(end.x-origin.x)*t;anchor.y=origin.y+(end.y-origin.y)*t;
      return update(delta);
    };
  }
  function line(from,to,width,value,status={},key=rite.fx) {
    travel(from,to,key);
    if(distance(from,to)<1)return;
    for(const e of game.enemiesOnSegment(from.x,from.y,to.x,to.y,width*area))hit(e,value,status,from);
  }
  function chain(first,n,r,value,status={},end) {
    const seen=new Set();
    function next(enemy) {
      if (!available(enemy)||seen.has(enemy)) return;
      const last=point(enemy);seen.add(enemy);fx(enemy);hit(enemy,value,status);
      later(.22,()=>{
        const other=seen.size<n&&nearest(last,r,seen);
        if(other){travel(last,other);next(other);}
        else end?.(enemy,last,seen.size);
      });
    }
    next(first);
  }
  function barrage(enemy,n,gap,value,status={}) {
    repeat(n,gap,()=>{if(available(enemy)){fx(enemy);hit(enemy,value,status);}});
  }
  function trail(from,to,n,gap,r,value,status={}) {
    const a=point(from),b=point(to);
    repeat(n,gap,i=>{const t=(i+1)/n;pulse({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},r,value,status);});
  }
  function cross(p,length,width,value,status={},key=rite.fx) {
    for(const axis of [0,Math.PI/2]) line(step(p,axis,-length),step(p,axis,length),width,value,status,key);
    fx(p,key);
  }
  // Use the same knockback physics and boss immunity as the base game, with the origin behind the enemy.
  function pull(p,r,strength) {
    for(const e of radius(p,r))if(distance(e,p)>8)
      game.applyStatus(e,{knock:strength,fromX:2*e.x-p.x,fromY:2*e.y-p.y});
  }
  function trap(p,r,seconds,trigger,key=rite.fx) {
    const pos=point(p),until=game.time+seconds*duration;
    let armed=true;
    sigil(pos,seconds*duration,key,()=>armed);
    function check(){
      const e=nearest(pos,r);
      if(e){armed=false;trigger(e,pos);}
      else if(game.time+.25<=until)later(.25,check);
    }
    later(.25,check);
  }
  function buff(key,value,seconds) {if(selected())game.addBuff(key,value,seconds*duration,isDeity?weapon.id+':deity':weapon.id);}
  function heal(fraction) {if(selected()&&game.hp>0) game.healPlayer(game.stats.maxHp*fraction);}
  function recover(seconds) {
    if(!selected())return;
    for(const w of game.weapons)if(w!==weapon && !w.id.startsWith('atk_') && w.timer>0)w.timer=Math.max(0,w.timer-seconds);
  }
  function wardVisual(lifetime) {
    const old=weapon.promotedWard;
    if(old)old.current=false;
    const ward=weapon.promotedWard={current:true};
    sigil(player,lifetime,rite.fx,()=>ward.current&&game.buffValue('promotedDeityCharge')>0);
  }
  function arm(count,seconds) {
    if(!selected())return;
    const lifetime=seconds*duration;
    game.addBuff('promotedDeityCharge',count,lifetime,weapon.id);
    const entry=game.buffs?.get('promotedDeityCharge');
    if(entry)entry.promotedActive=current;
    wardVisual(lifetime);
  }
  function strongest(p,r) {
    return radius(p,r).reduce((best,e)=>{
      if(!best || (!!e.def.boss!==!!best.def.boss ? e.def.boss : e.maxHp>best.maxHp))return e;
      return best;
    },null);
  }
  return {game,weapon,player,source,target,aim,targetRange,area,available,near:radius,nearest,point,step,towards,distance,fx,sigil,later,hit,pulse,repeat,travel,line,chain,barrage,trail,cross,pull,trap,buff,heal,recover,arm,wardVisual,strongest,
    voice:(key=rite.sound)=>sound(key,.32,2)};
}

export function castExtendedWeapon(game,weapon,move,sound,screenDirection) {
  const current=inEncounter(game,weapon,false);
  if(!playing(game)||!current())return false;
  warmMove(weapon,move);
  const context=battle(game,weapon,move,sound,current,false);
  if(!context.target)return false;
  const distance=context.distance(context.source,context.aim);
  if(distance>context.targetRange)return false;
  if(distance){
    game.player.facingX=(context.aim.x-context.source.x)/distance;
    game.player.facingY=(context.aim.y-context.source.y)/distance;
    game.player.sprite.dir=screenDirection(game.player.facingX,game.player.facingY);
  }
  context.voice();move.cast(context);
  const signature=move.signature,rank=signature&&game.stats.ext?.[signature.key];
  if(rank && (weapon.casts+1)%2===0){
    context.voice(signature.sound);
    signature.cast(context,rank);
  }
  return true;
}

export function promotedCast(game,weapon,sound) {
  const rite=riteFor(weapon.id);
  if(!rite||!playing(game)||!(game.runItems?.deityLevel?.(weapon.id)>0))return;
  const current=inEncounter(game,weapon);
  if(!current())return;
  const ctx=battle(game,weapon,rite,sound,current);
  if (!ctx.target&&!rite.support) return;
  if (!rite.phaseSounds) ctx.voice();
  rite.cast(ctx);
}

export function restorePromotedWard(game,id,seconds) {
  const weapon=game.weapons?.find(w=>w.id===id),rite=riteFor(id);
  if(!weapon || (!rite?.onHit&&!rite?.onHurt))return;
  const current=inEncounter(game,weapon),entry=game.buffs?.get('promotedDeityCharge');
  if(entry)entry.promotedActive=current;
  // The loader restores remaining bosses and player coordinates after it restores buffs.
  game.schedule(0,()=>{
    if(!current() || game.buffs?.get('promotedDeityCharge')!==entry || !game.buffValue('promotedDeityCharge'))return;
    const ctx=battle(game,weapon,rite,()=>{},current);
    ctx.wardVisual(seconds);rite.restore?.(ctx,seconds);
  });
}

// Charge ownership matters when a player replaces a deity before its old ward expires.
function reaction(game,kind,sound,enemy) {
  if(!game.buffValue?.('promotedDeityCharge')) return;
  const id=game.runItems?.skillDeity?.()?.item,rite=riteFor(id);
  const entry=game.buffs?.get('promotedDeityCharge');
  if(!playing(game)||!entry?.promotedActive?.()||entry.skill!==id||!rite?.[kind])return;
  const w=game.weapons.find(item=>item.id===id);
  if(!w)return;
  const ctx=battle(game,w,rite,sound);
  if(kind==='onHit' && enemy.hp<=0 && !rite.finishingHit)return;
  if(rite.accept && !rite.accept(ctx,enemy))return;
  if(game.spendBuff('promotedDeityCharge'))return {ctx,rite};
}
export function promotedHit(game,target,damage,meta,sound) {
  // Direct hit hooks run after HP subtraction, before the engine settles a kill.
  if(!target||target.dead||target.removed||target.hiddenUntil>game.time||damage<=0||!meta?.src||meta.part||meta.promotedDeity)return;
  const arm=reaction(game,'onHit',sound,target);
  if(arm)arm.rite.onHit(arm.ctx,target);
}
export function promotedHurt(game,damage,enemy,sound) {
  if(damage<=0||!alive(game,enemy))return damage;
  const arm=reaction(game,'onHurt',sound,enemy);
  return arm?arm.rite.onHurt(arm.ctx,enemy,damage):damage;
}
