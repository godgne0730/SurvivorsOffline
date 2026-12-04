import {trailBySheet, trailByItem} from "./weapon-trail-data.js";

export function weaponTrailPath(body, gender, gear, weaponSheet) {
  if (!weaponSheet) return;
  const selected = gear.offhand ? undefined : gear.weaponLook ?? gear.weapon;
  const trace = trailByItem[body + "|" + gender]?.[selected] ?? trailBySheet[weaponSheet];
  if (trace) return "wardrobe:weapon-trails/" + trace;
}

export function addWeaponTrail(layers, model, action, direction, tick) {
  const sheet = model.weaponTrail;
  const sequence = sheet?.actions[action]?.dirs[direction];
  if (!model.weapon || !sequence?.length) return;
  const [frame] = sequence[tick % sequence.length];
  if (frame < 0) return;
  const weapon = layers.at(-1);
  layers.push({role:"weaponTrail",sheet,frame,
    x:weapon?.role === "weapon" ? weapon.x : 0,
    y:weapon?.role === "weapon" ? weapon.y : 0});
}
