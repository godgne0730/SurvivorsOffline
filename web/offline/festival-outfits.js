// Body costumes use their own visual IDs so they can never become equipment or change a job.
export const festivalOutfits = [
  [5800001, "wedding", "結婚禮服"],
  [5800002, "christmas", "聖誕服裝"],
  [5800003, "hanbok", "韓服"],
  [5800004, "summer", "涼涼的夏天衣服"],
  [5800005, "swimsuit", "夏日泳裝"],
  [5800006, "oktoberfest", "啤酒節服裝"]
].map(([id, form, name]) => ({id, form, name, slot:"outfit"}));

const forms = new Map(festivalOutfits.map(item => [item.id, item.form]));
export function festivalArt(id,gender) {
  const form=forms.get(id);
  if (form && (gender==="m" || gender==="f")) return "wardrobe:festival/"+form+"-"+gender;
}

// All twelve PC costume attack/cast tracks repeat a single standing cell.
// Real attacks must use the character's own job rig and its fitted hand layers.
const supported = new Set(["idle","walk","sit","pickup","ready","hurt","freeze","dead","freeze2"]);
export function festivalBody(sheets, action) {
  return supported.has(action) ? sheets.outfit : undefined;
}
