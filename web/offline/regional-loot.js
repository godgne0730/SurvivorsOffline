// Pre-Renewal regional drops. The field also supplies weapons for careers absent from the desktop tables.
const equipmentPools = {
  niflheim: {
    quve: [1610, 13301, 2305], lude: [2282, 1909, 1958, 1801],
    hylozoist: [5113, 2511, 13104], disguise: [2529, 5085, 2502, 2508, 2504, 1125],
    gibbet: [1715, 1528, 1377, 1556], dullahan: [2614, 2505, 2506, 1162, 2114],
    loli_ruri: [2718, 1610, 2407, 1812, 1258], bloody_murderer: [1229, 13002, 2288, 13164, 1477],
    lord_of_death: [1230, 2621, 1417, 1304, 1529, 2529, 2718],
  },
  abyss_lake: {
    novus: [13301, 1801, 2305], novus_: [1610, 1556, 13104],
    ferus: [5122, 1377, 1125, 1812], ferus_: [1477, 2268, 1162, 1958, 2407],
    acidus: [1269, 2114, 1715, 1528, 1909], acidus_: [1610, 13164, 1529],
    dragon_egg: [2614, 5085, 2506, 1226], mimic: [2504, 2305, 2604],
    hydro: [5126, 5127, 5124, 1269, 2114],
    detale: [2648, 2649, 5002, 1417, 5124, 5127],
  },
};

export function installRegionalLoot({stages, defineItem, defineCard, cardByMonster, affixes, effects, hooks, roll, attributes}) {
  const {damage, haste, hp, armor, guard, crit, pierce, criticalDamage, flee, regen, maxHp, cast, stun, bonus} = effects;
  const gear = (id, slot, sockets, base, perks, rollKeys, extra = {}) => {
    defineItem(id, slot, sockets, perks, {base: {atk: 0, matk: 0, def: 0, ...base}, ...extra});
    affixes[id] = rollKeys;
  };
  const dagger = {wtype:'단검',jobs:['swordsman','thief','merchant','ninja','rogue','assassin']};
  gear(1229,'weapon',0,{atk:75,wlv:4,elv:36},[crit(.08)],['crit','str'],dagger);
  gear(1230,'weapon',0,{atk:80,wlv:4,elv:36},[pierce(.12)],['crit','str'],dagger);
  gear(13002,'weapon',0,{atk:148,wlv:4,elv:70},[stun(.03)],['str','crit'],dagger);
  gear(1269,'weapon',0,{atk:140,wlv:4,elv:55},[crit(.04),stun(.02)],['crit','str'],{wtype:'카타르',jobs:['assassin']});
  gear(2529,'garment',0,{def:4,elv:55},[flee(.04)],['armor','spd']);
  gear(2621,'acc',1,{elv:90},[damage(.04)],['str','crit']);
  gear(2718,'acc',1,{elv:65},[crit(.04)],['luk','crit']);
  gear(5122,'head_top',0,{def:5,elv:65},[damage(.03)],['str','armor']);
  gear(5124,'head_top',0,{def:3,elv:65},[guard(.03),cast(.03)],['int','armor']);
  gear(5126,'head_top',0,{def:3,elv:33},[cast(.03)],['int','cast']);
  gear(5127,'head_top',0,{def:4,elv:61},[crit(.03),damage(.02)],['luk','str']);
  gear(5002,'head_top',0,{def:4,elv:0},[crit(.03),cast(.03)],['int','luk']);
  gear(2648,'acc',0,{elv:33},[cast(.04)],['int','cd']);
  gear(2649,'acc',0,{elv:33},[haste(.03)],['int','cd']);

  for (const [stage, pools] of Object.entries(equipmentPools)) {
    stages[stage].mobGear = Object.fromEntries(Object.entries(pools).map(([mob, ids]) =>
      [mob, ids.map((id, index) => ({id, rate: index === 0 ? 5 : 3}))]));
  }

  // Passive magnitudes scale through the same stat-build path as the original socketed cards.
  const trait = (key, label) => bonus((stats, value) => {
    stats.ext[key] = (stats.ext[key] ?? 0) + value;
  }, value => label(Math.round(value * 100)));
  const spry = trait('fieldSpry', p => '受擊時有 '+p+'% 機率加速 4 秒');
  const endure = trait('fieldEndure', p => '受擊時有 '+p+'% 機率獲得 3 秒霸體減傷');
  const bewilder = trait('fieldBewilder', p => '直接命中普通魔物時有 '+p+'% 機率使其致盲 2 秒');
  const seal = trait('fieldSeal', p => '受擊時有 '+p+'% 機率使攻擊者虛弱 3 秒');
  const mend = trait('fieldMend', p => '受擊時有 '+p+'% 機率回復 6% 最大 HP');
  const dragon = trait('fieldDragon', p => '對龍族造成的傷害增加 '+p+'%');
  const insect = trait('fieldInsect', p => '對昆蟲造成的傷害增加 '+p+'%');
  const curse = trait('fieldCurse', p => '直接命中時有 '+p+'% 機率使敵人虛弱、緩速並短暫暈眩');
  const fire = trait('fieldFire', p => '火柱攻擊與隕石術傷害增加 '+p+'%');
  const confuse = trait('fieldConfuse', p => '受擊時有 '+p+'% 機率使普通攻擊者致盲 2 秒');
  const forage = trait('fieldForage', p => '擊敗龍族時有 '+p+'% 機率以藥草茶回復 5% 最大 HP');
  const interrupt = trait('fieldInterrupt', p => '直接命中時有 '+p+'% 機率使普通魔物暈眩 1 秒');
  const land = trait('fieldLand', p => '受擊時有 '+p+'% 機率展開 3 秒地元素防護，減傷 35%');
  const cards = [
    [4294,'quve','accessory',[spry(.10)]], [4193,'lude','accessory',[endure(.20)]],
    [4321,'hylozoist','accessory',[bewilder(.08)]], [4181,'disguise','armor',[seal(.08)]],
    [4278,'gibbet','headgear',[armor(1),guard(.04)]], [4176,'dullahan','weapon',[criticalDamage(.10),dragon(.07)]],
    [4191,'loli_ruri','armor',[mend(.05)]], [4214,'bloody_murderer','weapon',[criticalDamage(.10),insect(.07)]],
    [4276,'lord_of_death','weapon',[curse(.08)]], [4383,'novus','armor',[confuse(.25)]],
    [4382,'novus_','armor',[hp(50),regen(.5)]], [4380,'ferus','weapon',[fire(.05)]],
    [4381,'ferus_','shoes',[maxHp(.10)]], [4378,'acidus','shoes',[maxHp(.08),regen(.3)]],
    [4379,'acidus_','headgear',[haste(.05)]], [4385,'dragon_egg','accessory',[forage(.10)]],
    [4384,'hydro','accessory',[interrupt(.10)]], [4386,'detale','armor',[land(.07),guard(.04)]],
  ];
  for (const [id, monster, slot, bonuses] of cards) {
    defineCard(id,monster,slot,bonuses);
    cardByMonster[monster] = id;
  }

  const succeeds = chance => chance > 0 && roll() < chance;
  const race = target => attributes[target?.def?.id]?.race;
  hooks.damageMult.push((g, target, hit) => {
    const e = g.stats?.ext;
    if (!e || !(e.fieldDragon || e.fieldInsect || e.fieldFire)) return 1;
    const species = race(target);
    return 1 + (species === 'dragon' ? e.fieldDragon ?? 0 : species === 'insect' ? e.fieldInsect ?? 0 : 0)
      + (['fire_pillar','meteor_storm'].includes(hit?.src) ? e.fieldFire ?? 0 : 0);
  });
  hooks.hurt.push((g, dealt, attacker) => {
    if (dealt <= 0 || !attacker || attacker.dead) return dealt;
    const e = g.stats?.ext;
    if (!e) return dealt;
    if (succeeds(e.fieldSpry)) g.addBuff('speed',.15,4,'quve');
    if (succeeds(e.fieldEndure)) g.addBuff('reduction',.15,3,'lude');
    if (succeeds(e.fieldSeal)) g.applyStatus(attacker,{weaken:.2,weakenTime:3});
    if (succeeds(e.fieldMend)) g.healPlayer(g.stats.maxHp*.06);
    if (!attacker.def?.boss && succeeds(e.fieldConfuse)) g.applyStatus(attacker,{blind:2});
    if (succeeds(e.fieldLand)) g.addBuff('reduction',.35,3,'detale');
    return dealt;
  });
  hooks.hit.push((g, target, dealt, hit) => {
    if (dealt <= 0 || !hit?.src || hit.part || target.dead) return;
    const e = g.stats?.ext;
    if (!e) return;
    if (!target.def?.boss && succeeds(e.fieldBewilder)) g.applyStatus(target,{blind:2});
    if (!target.def?.boss && succeeds(e.fieldInterrupt)) g.applyStatus(target,{stun:1});
    if (succeeds(e.fieldCurse)) g.applyStatus(target,{stun:1,slow:2,weaken:.18,weakenTime:3});
  });
  hooks.kill.push((g, target) => {
    if (g.stats?.ext?.fieldForage && race(target) === 'dragon' && succeeds(g.stats.ext.fieldForage)) g.healPlayer(g.stats.maxHp*.05);
  });
}
