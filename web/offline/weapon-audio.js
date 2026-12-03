import {extendedMoves, extendedAwakenings} from './extended-jobs.js';
import {promotedRites} from './promoted-rites.js';
import {firstCues, basicCues} from './deity-sounds.js';

// The PC cue for a firearm already contains the report. In an expedition it belongs to
// the muzzle discharge, including shots whose target moves out of the bullet's path.
const gunShots = {
  권총: {swing:'shot_pistol'}, 라이플: {swing:'shot_rifle'}, 샷건: {swing:'shot_shotgun'},
  개틀링건: {swing:'shot_gatling'}, 그레네이드건: {swing:'shot_launcher'}
};
const bodyAttacks = {
  atk_dagger: {swing:'attack_dagger',hit:'hit_sword'},
  atk_shuriken: {swing:'nj_throw',hit:'hit_mace'},
  atk_fist: {swing:'attack_fist'},
  atk_knuckle: {swing:'attack_fist',hit:'hit_fist2'},
  atk_book: {swing:'attack_book',hit:'hit_mace'},
  atk_rod: {swing:'attack_rod',hit:'hit_rod'}
};
const extended = new Set(['ninja','ninja_blade','ninja_spell','taekwon','star_gladiator',
  'soul_linker','gunslinger','rebel_marksman','rebel_artillery']);

export function extendedBasicAudio(job, attack, type) {
  if (!extended.has(job)) return;
  if (attack==='atk_gun') return gunShots[type] ?? gunShots.권총;
  return bodyAttacks[attack];
}

// These classic callbacks choose sounds while applying a hit, a timed effect or a ward.
// Sounds on declarative move, talent and deity definitions are read from those definitions.
const fistHits = ['hit_fist1','hit_fist2','hit_fist3','hit_fist4'];
const callbackSounds = {
  atk_fist:fistHits, tornado_kick:fistHits, heel_drop:fistHits, roundhouse:fistHits,
  flaming_petals:['ef_firearrow','ef_firearrow2','ef_firearrow3'], sprint:['ef_incagility'],
  warmth_sun:['ef_firewall','ef_firehit'], full_moon_kick:fistHits, new_moon_kick:fistHits,
  union:['ef_angelus'], estin:fistHits, kaizel:['ef_angelus'], kaahi:['heal'], kaupe:['ef_hiding']
};

export function warmExtendedBattleAudio(audio, job, readLoadout, getWeapon) {
  if (!extended.has(job)) return;
  const {type, attack, skills} = readLoadout();
  const contact = extendedBasicAudio(job, attack, type);
  const keys = new Set(['ef_hit2','ef_hit4']); // default hit and critical hit
  for (const key of Object.values(contact ?? {})) keys.add(key);
  for (const id of new Set([attack, ...skills])) {
    const move = extendedMoves[id], rite = extendedAwakenings[id] ?? promotedRites[id];
    const weapon = getWeapon(id);
    if (weapon?.castTime > 0 || weapon?.castByLevel) keys.add('ef_beginspell');
    const swing = id === attack && contact?.swing ? contact.swing : weapon?.cfg?.sound;
    const hit = id === attack && contact?.hit ? contact.hit : weapon?.cfg?.hitSound;
    const phases = rite?.phaseSounds ?? [];
    for (const key of [move?.sound, move?.signature?.sound, rite?.sound, ...phases,
      swing, hit, ...(callbackSounds[id] ?? []),
      ...Object.values(firstCues[id] ?? basicCues[id] ?? {})]) {
      if (key) keys.add(key);
    }
  }
  return Promise.all([...keys].map(key => audio.loadBuffer(key)));
}
