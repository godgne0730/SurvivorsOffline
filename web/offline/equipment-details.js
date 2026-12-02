import {
  aS as items, bm as cards, aZ as isTwoHanded, aU as affixBonuses,
  be as damageReduction, comparisonCriticalDamage as criticalDamage,
  dT as bonusLines, cv as cardIcon, cx as cardName
} from '../build/soul_linker-BNTKE1pN.js';
import {sockets} from './last-ride.js';
import * as jewels from './last-ride-jewels.js';

const escape = value => String(value).replace(/[&<>"']/g, c => (
  {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]
));

export function bonusList(item, bonuses, skillName, isTowerGear) {
  const def = items[item.itemId], rows = bonusLines(bonuses(item)).map(text => '<li>'+escape(text)+'</li>');
  if (isTowerGear(item) && def?.towerEffect) rows.push('<li>'+escape(def.towerEffect)+'</li>');
  for (const id of item.cards ?? []) {
    if (!cards[id]) continue;
    const name = escape(cardName(id));
    rows.push('<li class="bon-card" title="'+name+'"><img src="'+escape(cardIcon(id))+'" alt="'+name+'">'+escape(bonusLines(cards[id].bonuses).join(' · '))+'</li>');
  }
  for (let i = 0; i < sockets(item); i++) {
    const gem = item.gems?.[i];
    if (!gem || !jewels.typeAllowed(gem,def?.slot)) {
      rows.push('<li class="bon-card bon-jewel empty">空寶石孔</li>');
      continue;
    }
    const info = escape(jewels.describe(gem,skillName,isTwoHanded(def)?2:1));
    const icon = new URL('../assets/icons/jewel_'+gem.color+'.png',import.meta.url).href;
    rows.push('<li class="bon-card bon-jewel" title="'+info+'"><img src="'+escape(icon)+'" alt="">'+info+'</li>');
  }
  return rows.length ? '<ul class="bon-list">'+rows.join('')+'</ul>' : '';
}

function properties(item, baseStats, bonuses, skillName, isTowerGear) {
  const values = new Map();
  if (!item) return values;
  function add(key,value,text,combine=(a,b)=>a+b,count=false) {
    const old = values.get(key);
    if (old) old.value = combine(old.value,value);
    else values.set(key,{value,text,count});
  }
  function bonus(effect) {
    const group = effect.group;
    if (group) add(group.id,group.value,group.text,group.add);
    else add('effect:'+effect.text(1),1,()=>effect.text(1),undefined,true);
  }
  const {atk,matk,def} = baseStats(item);
  if (atk) add('base:atk',atk,n=>'+'+n+' ATK');
  if (matk) add('base:matk',matk,n=>'+'+n+' MATK');
  if (def) add('base:def',def,n=>'DEF '+Number(n.toFixed(1)));
  for (const effect of bonuses(item)) bonus(effect);
  const gear = items[item.itemId];
  if (isTowerGear(item) && gear?.towerEffect) add('tower:'+gear.towerEffect,1,()=>gear.towerEffect,undefined,true);
  for (const id of item.cards ?? []) for (const effect of cards[id]?.bonuses ?? []) bonus(effect);
  for (const gem of (item.gems ?? []).slice(0,sockets(item))) {
    if (!gem || !jewels.typeAllowed(gem,gear?.slot)) continue;
    const value = jewels.value(gem) * (isTwoHanded(gear)?2:1);
    if (gem.color==='r' || gem.color==='y') {
      const stat = gem.color==='r'?'dmg':gem.util;
      add('skill:'+gem.what+':'+stat,value,n=>skillName(gem.what)+' '+jewels.stats[stat]+' +'+Math.round(n*1000)/10+'%');
    } else if (gem.what==='dr') bonus(damageReduction(value));
    else if (gem.what==='critDmg') bonus(criticalDamage(value));
    else for (const effect of affixBonuses([{stat:gem.what,value}])) bonus(effect);
  }
  return values;
}

export function compare(oldItem, newItem, baseStats, bonuses, skillName, isTowerGear) {
  const old = properties(oldItem,baseStats,bonuses,skillName,isTowerGear);
  const next = properties(newItem,baseStats,bonuses,skillName,isTowerGear);
  const gain = [], loss = [];
  for (const key of new Set([...next.keys(),...old.keys()])) {
    const delta = (next.get(key)?.value ?? 0) - (old.get(key)?.value ?? 0);
    if (Math.abs(delta)<1e-6) continue;
    const {text,count} = next.get(key) ?? old.get(key);
    const target = delta>0 ? gain : loss;
    if (count) for (let i=0; i<Math.abs(delta); i++) target.push(text(1));
    else target.push(text(Math.abs(delta)));
  }
  const section = (label,cls,symbol,lines) => lines.length ?
    '<div class="cmp-sec '+cls+'"><b>'+label+'</b><ul>'+lines.map(line=>'<li><i>'+symbol+'</i> '+escape(line)+'</li>').join('')+'</ul></div>' : '';
  return section('獲得','up','▲',gain)+section('失去','down','▼',loss) || '<div class="muted">裝備效果相同。</div>';
}
