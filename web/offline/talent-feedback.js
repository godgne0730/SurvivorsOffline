import { promotedRites } from './promoted-rites.js';

// Small desktop impact sprites keep the main cast readable when many talents trigger together.
const impact = {
  double_strafe:'str_tracking', phantasmic_arrow:'pc_pierce', detecting:'str_concentration',
  fire_pillar:'str_firehit1', frost_nova:'str_freeze', lord_of_vermilion:'str_lightning',
  grand_cross:'str_holyhit', magnus_exorcismus:'pc_holyhit', heavens_drive:'pc_earthhit',
  rush_quake:'pc_earthhit', dissonance:'str_concentration', asura_strike:'str_maemor',
  spear_boomerang:'pc_pierce', shield_boomerang:'pc_shield_charge', jupitel_thunder:'str_lightning',
  summon_flora:'str_invenom', acid_terror:'str_venomsplasher', greed:'pc_steal_coin'
};
const recent=new WeakMap();

export function talentCue(game, event, skill, point, destination) {
  if (game.player.dead || game.state==='over' || game.world?.destroyed || game.fxRoom && !game.fxRoom()) return;
  const key=impact[skill] ?? promotedRites[skill]?.fx;
  if (!key) return;
  let times=recent.get(game);
  if (!times) recent.set(game,times=new Map());
  const id=event+'.'+skill;
  const age=game.time-(times.get(id) ?? -Infinity);
  if (age>=0 && age<.4) return;
  const effect=globalThis.ROClassicNative.str(key,point.x,point.y);
  if (!effect) return;
  times.set(id,game.time);
  effect.inner.scale.set(event==='field'?.57:.4);
  effect.pcVisible=true;
  if (destination) {
    const source={x:point.x,y:point.y},anchor=effect.anchor={...source};
    const update=effect.update.bind(effect);
    let elapsed=0;
    effect.update=ms=>{
      elapsed+=ms;
      const t=Math.min(1,elapsed/180);
      anchor.x=source.x+(destination.x-source.x)*t;
      anchor.y=source.y+(destination.y-source.y)*t;
      return update(ms);
    };
  } else if (point===game.player) effect.anchor=point;
  game.addFx(effect);
}
