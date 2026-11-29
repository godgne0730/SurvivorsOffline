// Each effect belongs to an equipment instance at tower level 100. Distance is in map metres.
import {layers} from './classic-skill-data.js';

export const towerWeaponHits = {
  1141: {name:'渾沌十字斬', fx:245, atk:.8, status:{weaken:.15,weakenTime:2},
    description:'十字斬追加 80% ATK 傷害，目標攻擊力降低 15%，持續 2 秒。'},
  1164: {name:'血月拔刀', fx:149, atk:.9, status:{bleed:.45},
    description:'追加 90% ATK 的刀傷，並使目標流血 3 秒。'},
  1237: {name:'闇影突刺', fx:'ef_sj_newmoonkick', atk:.65, status:{blind:.7},
    description:'影刃追加 65% ATK 傷害，使一般目標致盲 0.7 秒。'},
  1263: {name:'殘影連刃', fx:143, atk:.48, hits:2, gap:.12,
    description:'拳刃殘影連斬兩次，每斬造成 48% ATK 傷害。'},
  1306: {name:'血斧虹吸', fx:'tower_axe_impact', atk:.7, drain:.02,
    description:'追加 70% ATK 傷害，並回復已損失 HP 的 2%。'},
  1366: {name:'天使迴旋斧', fx:'tower_axe_spin', atk:.8, radius:1.6, status:{undeadMult:1.5},
    description:'旋斧對目標周圍 1.6 公尺造成 80% ATK 傷害，對不死系傷害再提高 50%。'},
  1413: {name:'神槍貫穿', fx:148, atk:.9, line:2.4,
    description:'追加 90% ATK 的穿刺，並沿槍尖方向貫穿目標後方 2.4 公尺的敵人。'},
  1466: {name:'死神橫掃', fx:70, atk:.95, cone:1.8, status:{weaken:.12,weakenTime:3},
    description:'向命中方向橫掃，對目標及其後方 1.8 公尺扇形內的敵人造成 95% ATK 傷害，降低其攻擊力 12% 達 3 秒。'},
  1530: {name:'雷神之怒', fx:30, atk:1.2, radius:2, delay:.12, sound:'magician_thunderstorm',
    description:'對目標周圍 2 公尺降下雷擊，造成 120% ATK 傷害。'},
  1551: {name:'聖言審判', fx:152, matk:.85, status:{undeadMult:2},
    description:'聖光追加 85% MATK 傷害，對不死系造成雙倍傷害。'},
  1613: {name:'噬魂波', fx:15, matk:.9, status:{mark:.1,markTime:2},
    description:'念波追加 90% MATK 傷害，並使目標接下來 2 秒受到的傷害提高 10%。'},
  1720: {name:'聖弓治癒', fx:[312,320], heal:.06, sound:'heal',
    description:'受傷時回復 6% 最大 HP。'},
  1806: {name:'反擊震腳', fx:'ef_tk_counter', atk:.7, status:{knock:90},
    description:'震腳追加 70% ATK 傷害，並擊退一般目標。'},
  1813: {name:'風靈彈指', fx:265, atk:.85, bounce:1.6,
    description:'發出 85% ATK 的氣彈，彈向 1.6 公尺內另一個最近的敵人。'},
  1913: {name:'電弦共鳴', fx:'tower_music_note', matk:.7, radius:1.8, status:{slow:.8},
    description:'音波對目標周圍 1.8 公尺造成 70% MATK 傷害，並使敵人緩速 0.8 秒。'},
  1964: {name:'眷戀之舞', fx:'tower_dance_note', atk:.7, status:{mark:.14,markTime:2},
    description:'舞鞭追加 70% ATK 傷害，標記目標，使其接下來 2 秒受到的傷害提高 14%。'},
  2020: {name:'魔蛇毒霧', fx:124, matk:.65, radius:1.4, status:{poison:5},
    description:'毒霧對目標周圍 1.4 公尺造成 65% MATK 傷害，並使敵人中毒。'},
  2021: {name:'極寒崩解', fx:28, matk:1.1, radius:1.5, status:{freeze:.7},
    description:'冰晶對目標周圍 1.5 公尺造成 110% MATK 傷害，使一般敵人冰凍 0.7 秒。'},
  13103: {name:'赤電快拔', fx:643, atk:.45, hits:2, gap:.1,
    description:'快速補射兩發，每發造成 45% ATK 傷害。'},
  13153: {name:'暮光狙擊', fx:647, atk:1.15, status:{mark:.08,markTime:3},
    description:'精準狙擊追加 115% ATK 傷害，使目標接下來 3 秒受到的傷害提高 8%。'},
  13155: {name:'黑玫瑰散射', fx:645, atk:.75, cone:2.2, status:{knock:75},
    description:'霰彈向目標後方 2.2 公尺散開，造成 75% ATK 傷害並擊退一般敵人。'},
  13158: {name:'格林掃射', fx:648, atk:.32, hits:3, gap:.08,
    description:'連射三發彈丸，每發造成 32% ATK 傷害。'},
  13160: {name:'破壞榴彈', fx:107, atk:.85, radius:2.1, status:{burn:.4},
    description:'榴彈在目標周圍 2.1 公尺爆炸，造成 85% ATK 傷害並點燃敵人。'},
  13303: {name:'炎輪折返', fx:615, atk:.55, hits:2, gap:.2, returning:true, status:{burn:.15},
    description:'風魔飛鏢往返各造成 55% ATK 傷害，並點燃目標。'}
};

export function warmTowerWeapon(id) {
  const spec=towerWeaponHits[id];
  if (!spec) return;
  const ids=Array.isArray(spec.fx)?spec.fx:[spec.fx];
  for (const fx of ids) for (const layer of layers[fx]??[]) {
    for (const key of layer.keys) globalThis.ROClassicNative?.warm(key);
  }
}

function live(enemy) {
  return !enemy.dead && !enemy.removed && enemy.hp>0;
}

function targets(game,enemy,center,aim,spec,unit) {
  const range=spec.radius??spec.line??spec.cone??spec.bounce;
  if (!range) return [enemy];
  const nearby=game.enemiesInRadius(center.x,center.y,range*unit).filter(live);
  if (spec.radius) return nearby;
  if (spec.bounce) {
    let closest, distance=Infinity;
    for (const other of nearby) {
      const squared=(other.x-center.x)**2+(other.y-center.y)**2;
      if (other!==enemy && squared<distance) {closest=other; distance=squared;}
    }
    return closest?[enemy,closest]:[enemy];
  }
  const length=Math.hypot(aim.x,aim.y)||1;
  return [enemy,...nearby.filter(other=>{
    if (other===enemy) return false;
    const x=other.x-center.x, y=other.y-center.y;
    const forward=(x*aim.x+y*aim.y)/length;
    const side=Math.abs(x*aim.y-y*aim.x)/length;
    return forward>=0 && side<=(spec.line ? .42*unit : .3*unit+forward*.82);
  })];
}

export function towerWeaponHit(game,enemy,id,unit,play,hit={},direction) {
  const spec=towerWeaponHits[id];
  if (!spec) return;
  const actor=game.player, center={x:enemy.x,y:enemy.y}, source={x:actor.x,y:actor.y};
  const aim={x:hit.towerAimX??(enemy.x-source.x),y:hit.towerAimY??(enemy.y-source.y)};
  if (!aim.x && !aim.y) {aim.x=actor.facingX??0; aim.y=actor.facingY??1;}
  const visualSource=hit.towerAimX===undefined?actor:{...source,sprite:{dir:direction(aim.x,aim.y)}};
  const emit=(target,from)=>globalThis.ROClassicSkills?.emit(game,spec.fx,target,from);
  if (spec.heal) {
    if (game.hp>=game.stats.maxHp) return;
    game.healPlayer(game.stats.maxHp*spec.heal);
    emit(actor,actor);
    play(spec.sound);
    return;
  }
  emit(spec.radius?center:enemy,visualSource);
  if (spec.sound) play(spec.sound);
  if (spec.drain && game.hp<game.stats.maxHp) game.healPlayer((game.stats.maxHp-game.hp)*spec.drain);
  const damage=Math.max(1,spec.matk?spec.matk*game.stats.matk:spec.atk*game.stats.atk);
  const meta={...spec.status,src:'tower_weapon',part:spec.name,fromX:center.x-aim.x,fromY:center.y-aim.y};
  if (spec.status?.poison) meta.power=game.stats.powerMagic;
  // HP is debited before the hit event, but the original call has yet to settle the kill.
  for (let i=0;i<(spec.hits??1);i++) game.schedule((spec.delay??.04)+i*(spec.gap??0),()=>{
    for (const target of targets(game,enemy,center,aim,spec,unit)) {
      if (!live(target)) continue;
      if (spec.bounce && target!==enemy) emit(target,center);
      if (i && spec.returning) emit(actor,target);
      game.damageEnemy(target,damage,meta);
    }
  });
}
