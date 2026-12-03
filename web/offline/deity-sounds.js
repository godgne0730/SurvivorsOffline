// A first-job rite emits these STRs only when its extra gameplay condition resolves.
export const firstCues={
  bash: {str_guardstance:'autocounter', pc_bowling:'bowling_bash'},
  shield_bash: {str_guardstance:'ef_angelus', pc_bowling:'autocounter'},
  provoke: {str_counter_bottom:'ef_endure', str_counter:'autocounter'},
  demoralizing_shout: {str_provoke:'mc_loud', str_counter_bottom:'autocounter'},
  firebolt: {str_firehit3:'ef_fireball', pc_firepillar:'fire_pillar'},
  coldbolt: {str_freeze:'ef_frostdiver2'},
  lightning: {str_lightning:'ef_sight', pc_windhit1:'magician_thunderstorm'},
  soul_strike: {str_energycoat:'ef_angelus'},
  napalm: {str_energycoat:'ef_portal', str_dkhit:'ef_hit4'},
  frost_diver: {str_freeze:'ef_icearrow3'},
  arrow_shower: {pc_windhit1:'attack_bow2', str_windhit2:'ef_incagility'},
  arcane_shot: {str_energycoat:'ef_beginspell', str_dkhit:'ef_napalmbeat'},
  fire_arrow: {str_firehit1:'ef_firehit', pc_firepillar:'fire_pillar'},
  concentration: {pc_pierce:'attack_bow2'},
  heal: {pc_impositio:'ef_blessing', pc_sanctuary:'ef_angelus'},
  decrease_agi: {pc_cross:'ef_stonecurse', pc_windhit1:'ef_incagility'},
  signum_crucis: {pc_cross:'bell_ding', pc_sanctuary:'heal'},
  holy_smite: {pc_cross:'bell_ding', str_guardstance:'ef_endure', pc_holyhit:'magnus'},
  envenom: {str_venomsplasher:'ef_venomsplasher', str_invenom:'ef_detoxication'},
  throw_stone: {pc_earthhit:'hammerfall', pc_bowling:'bowling_bash'},
  caltrops: {pc_setsudan:'attack_dagger', pc_stun:'hammerfall'},
  mammonite: {str_maemor:'bell_ding', pc_maemor:'ef_steal'},
  cart_revolution: {pc_cartrevolution:'bowling_bash', str_guardstance:'ef_endure'},
  zeny_rain: {str_maemor:'ef_steal'},
  vending: {str_maemor:'bell_ding', str_guardstance:'ef_endure'},
  crazy_uproar: {str_maemor:'ef_coin2'},
  roundhouse: {pc_bowling:'bowling_bash', pc_fullmoon_kick_fullmoon_kick:'ef_bash'},
  shuriken: {str_setsudan:'ef_dancingknife', pc_setsudan:'attack_dagger'},
  triple_action: {pc_pierce:'gs_rapidshower', pc_stun:'hammerfall', str_tracking:'hammerfall', str_firehit3:'ef_firehit'},
  rapid_shower: {str_tracking:'hunter_detecting', fx_crit:'shot_pistol'},
  spread_attack: {fx_crit:'gs_tripleaction', str_tracking:'hunter_detecting'},
  desperado: {fx_crit:'gs_rapidshower'},
  blessing: {pc_sanctuary:'bell_ding', pc_impositio:'heal'},
  fan_of_knives: {str_setsudan:'attack_dagger'},
  tornado_kick: {str_windhit2:'wx_wind1', pc_fullmoon_kick_fullmoon_kick:'ef_bash'},
  heel_drop: {pc_earthhit:'hammerfall'},
  counter_kick: {str_counter_bottom:'autocounter'},
  sprint: {pc_newmoon_kick_newmoon_kick:'hit_fist2'},
  huuma: {pc_new_axeboomerang_new_axeboomerang_cast_new_axeboomerang_cast:'spear_boomerang', str_setsudan:'ef_dancingknife'},
  flaming_petals: {pc_firepillar:'fire_pillar'},
  lightning_strike: {str_lightning:'ef_lightbolt', pc_windhit1:'magician_thunderstorm'},
  kunai: {pc_setsudan:'attack_dagger', str_dkhit:'sonicblow'},
  ground_drift: {str_counter_bottom:'ef_trapon', pc_claymore:'ef_magnumbreak'},
  tracking: {str_tracking:'hunter_detecting', pc_pierce:'gs_tripleaction'},
};

// Finisher strike and, where applicable, its conditional follow-up.
export const basicCues={
  atk_sword: {strike:'autocounter', follow:'bowling_bash'},
  atk_twohand: {strike:'bowling_bash', follow:'hammerfall'},
  atk_lance: {strike:'spear_boomerang', follow:'hammerfall'},
  atk_katar: {strike:'sonicblow', follow:'ef_dancingknife'},
  atk_blunt: {strike:'hammerfall', follow:'ef_hit4'},
  atk_fist: {strike:'ef_bash', follow:'ef_hit4'},
  atk_knuckle: {strike:'ef_hit2', follow:'ef_hit4'},
  atk_bow: {strike:'arrowstorm', follow:'ac_concentration'},
  atk_gun: {strike:'gs_tripleaction', follow:'ef_hit4'},
  atk_book: {strike:'bell_toll', follow:'heal'},
  atk_infused: {strike:'ef_soulstrike', follow:'ef_angelus'},
  atk_infused_melee: {strike:'ef_beginspell', follow:'ef_magnumbreak'},
  atk_whip: {strike:'ef_dancingknife', follow:'ef_hit4'},
  atk_axe: {strike:'spear_boomerang'},
  atk_axe2: {strike:'bowling_bash'},
  atk_spear: {strike:'spear_boomerang'},
  atk_dagger: {strike:'ef_dancingknife'},
  atk_shuriken: {strike:'ef_dancingknife'},
  atk_rod: {strike:'ef_soulstrike'},
  atk_instrument: {strike:'bell_ding'},
};

// Multiple enemies or STR layers can resolve on the same frame. Play once per sound,
// while leaving consecutive volleys, floor changes and a new combat audible.
const lastSounds=new WeakMap();
export function playDeitySound(game,key) {
  if(!key)return;
  const items=game.runItems, native=globalThis.ROClassicNative;
  if(!native?.sound)return;
  let times=lastSounds.get(items);
  if(!times)lastSounds.set(items,times=new Map());
  const age=game.time-(times.get(key)??-Infinity);
  if(age>=0 && age<.11)return;
  times.set(key,game.time);
  if(!native.audioReady()||native.soundBuffered(key)){
    native.sound(key,.52,3);
    return;
  }
  // A first proc can land in the same frame as the deity pick or a restored save.
  const time=game.time,player=game.player,floor=game.endless?.wave?.n;
  native.warmSound(key).then(buffer=>{
    if(buffer&&game.runItems===items&&game.player===player&&!player.dead&&!game.world?.destroyed&&
       (!game.state||game.state==='playing')&&(!game.endless?.state||game.endless.state==='fight')&&
       game.endless?.wave?.n===floor&&game.time>=time&&game.time-time<=.45&&times.get(key)===time)
      native.sound(key,.52,3);
  });
}

const warmed=new WeakSet();
export function warmDeitySounds(weapon){
  const cues=firstCues[weapon.id]??basicCues[weapon.id], native=globalThis.ROClassicNative;
  if(!cues||warmed.has(weapon)||!native?.warmSound)return;
  // The AudioContext can still be asleep while the game is restoring a saved run.
  if(!native.audioReady())return;
  for(const key of new Set(Object.values(cues)))native.warmSound(key);
  warmed.add(weapon);
}
