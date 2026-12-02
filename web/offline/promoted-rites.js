// Each awakening runs after its own successful cast (after the orbit for Call Spirits).
// Distances are in world units. Positions captured with point() stay on the ground if the target moves.
const rites={};
function rite(id,name,fx,sound,text,cast,options={}) {
  const rules=[{text:rank=>name+'：'+text+'（此技能冷卻加速 +'+(5*rank)+'%）',mod:(mod,rank)=>{mod.cd+=.05*rank;}}];
  rites[id]={name,fx,sound,text,cast,rules,extraFx:[],...options};
}
const support={support:true};
const mark=(value,time)=>({mark:value,markTime:time});
const weaken=(value,time)=>({weaken:value,weakenTime:time});
const shield=(c,e,d,pct)=>{c.fx(c.player);c.hit(e,18,{knock:100},c.player);return d*(1-pct);};
const ward=(c,n,t)=>{c.fx(c.player);c.arm(n,t);};
const ahead=(c,a,b,dist)=>c.step(a,c.towards(a,b),dist);

// Knight
rite('brandish_spear','雙翼騎陣','pc_brandish2','spear_boomerang','兩翼騎槍由側後交錯刺向前方，將陣線上的敵人擊退。',c=>{
  const p=c.point(c.target),a=c.towards(c.source,p);
  for(const side of [-1,1]){
    const wing=c.step(c.source,a+side*Math.PI/2,84),end=c.step(p,c.towards(wing,p),100);
    c.later(.18,()=>c.line(wing,end,28,24,{knock:110}));
  }
});
rite('charge_attack','鐵騎踏痕','pc_shield_charge','ef_shieldpress','衝鋒後沿退路留下三段蹄震，追兵會被震暈。',c=>{const p=c.point(c.target);c.trail(c.source,p,3,.18,70,17,{stun:.6});});
rite('pierce','破甲穿心','pc_pierce','hit_sword','在目標身上留下破甲槍印，接續兩次穿心刺。',c=>{c.fx(c.target);c.hit(c.target,12,mark(.18,4));c.later(.22,()=>c.barrage(c.target,2,.16,24));});
rite('spear_boomerang','往復穿陣','pc_spearboomerang','spear_boomerang','幻槍貫穿前方，延遲後從盡頭飛回你當前的位置。',c=>{const p=ahead(c,c.source,c.target,380);c.line(c.source,p,24,23);c.later(.7,()=>c.line(p,c.player,36,31,{knock:70}));});
rite('auto_counter','反擊架勢','pc_new_counter_slash_new_counter_slash_new_counter_slash','autocounter','反擊後架起一次招架。再次受擊時減傷四成，震退攻擊者。',c=>ward(c,1,5),{onHurt:(c,e,d)=>shield(c,e,d,.4)});
rite('bowling_bash','連鎖撞擊','pc_bowling','bowling_bash','衝擊沿敵群最多撞翻四個不同目標，每次撞擊都會擊退。',c=>c.chain(c.target,4,145,28,{knock:120}));

// Crusader
rite('spear_quicken','迅槍殘影','pc_twohand','adrenaline','接下來三次直接命中會在目標後方追加一條穿刺。',c=>ward(c,3,10),{onHit:(c,e)=>c.line(c.player,ahead(c,c.player,e,360),18,24)});
rite('shield_charge','聖盾壁壘','pc_shield_charge','ef_shieldpress','衝鋒終點產生盾震，並架盾抵擋下一擊六成傷害。',c=>{c.pulse(c.player,110,21,{stun:.7});c.arm(1,5);},{onHurt:(c,e,d)=>shield(c,e,d,.6)});
rite('holy_cross','十字烙印','pc_holy_cross','ef_blessing','以目標為中心烙下兩道交叉聖痕。站在交點會受到兩次打擊與破防。',c=>c.cross(c.point(c.target),120,22,23,mark(.15,4)));
rite('grand_cross','殉道聖壇','pc_cross','magnus','在施放處留下聖壇，連續三次審判。留在壇內每次恢復 2% 生命。',c=>{const altar=c.source;c.repeat(3,.8,()=>{c.pulse(altar,130,19);if(Math.hypot(c.player.x-altar.x,c.player.y-altar.y)<=130*c.area)c.heal(.02);});});
rite('shield_boomerang','跳盾守護','str_guardstance','ef_shieldpress','盾光在三個不同敵人之間跳躍，返回時給予三秒減傷。',c=>{c.chain(c.target,3,185,28,{stun:.5});c.later(.65,()=>{c.fx(c.player);c.buff('reduction',.18,3);});});
rite('auto_guard','守衛裁決','str_counter','autocounter','建立兩層反震。受擊消耗一層，使該次傷害減少三成並暈眩身旁敵人。',c=>ward(c,2,10),{onHurt:(c,e,d)=>{c.pulse(c.player,115,18,{stun:.8});return d*.7;}});

// Wizard
rite('meteor_storm','隕星坑','pc_meteor3','meteor','瞄準敵群留下灼熱隕坑，三次擴大爆圈。最後一次震暈坑內敵人。',c=>{const p=c.point(c.target);c.repeat(3,.65,i=>c.pulse(p,65+i*44,24+i*4,i===2?{stun:1}:{}));});
rite('fire_pillar','引火導線','pc_firepillar','fire_pillar','從施法處通向敵方的路徑依序升起四根火柱，最後一柱將敵人定身。',c=>{const p=c.point(c.target);c.trail(c.source,p,4,.16,52,21);c.later(.6,()=>c.pulse(p,82,17,{stun:.8},'pc_firepillarbomb'));});
rite('frost_nova','碎冰新星','str_freeze','ef_frostdiver','先凍結近敵，再引爆仍留在原地的冰晶。被凍結的目標承受雙倍碎冰傷害。',c=>{const p=c.source;c.pulse(p,155,13,{freeze:1.4});c.later(.65,()=>{c.fx(p,'pc_stormgust');for(const e of c.near(p,155))c.hit(e,e.freezeUntil>c.game.time?50:25);});});
rite('storm_gust','冰眼遷移','pc_stormgust','ef_frostdiver2','冰眼從目標開始連續移動三次，每次重新追蹤附近敵人並逐步凍住他們。',c=>{let p=c.point(c.target);c.repeat(3,.65,i=>{const e=c.near(p,175).at(-1);if(e)p=c.point(e);c.pulse(p,100,24,i===2?{freeze:1.3}:{slow:1.4});});});
rite('jupitel_thunder','磁弧接力','pc_lightning','ef_lightbolt','雷球命中後在最多五個不同敵人之間接力放電，同一目標只接一次。',c=>c.chain(c.target,5,160,27,{stun:.45}));
rite('lord_of_vermilion','四極雷獄','str_pc_lord','magician_thunderstorm','在鎖定點四側布下雷極，雷擊先橫向、再縱向貫穿中心。留在十字中央最後再承受一次裁決。',c=>{const p=c.point(c.target);for(let i=0;i<4;i++)c.fx(c.step(p,i*Math.PI/2,125),'str_lightning');c.later(.45,()=>c.line(c.step(p,0,-150),c.step(p,0,150),36,33));c.later(.8,()=>c.line(c.step(p,Math.PI/2,-150),c.step(p,Math.PI/2,150),36,33));c.later(1.15,()=>c.pulse(p,62,36,{stun:.9}));});

// Sage
rite('volcano','熔岩裂脈','pc_firewall1','ef_firewall','火脈自腳下向敵群蔓延，在盡頭留下兩次爆發。',c=>{const p=c.point(c.target);c.trail(c.source,p,3,.27,75,19);c.later(1.1,()=>c.repeat(2,.6,()=>c.pulse(p,105,21)));});
rite('deluge','回潮','str_waterhit','water_spray','兩次潮汐以你為中心推開敵人，每次潮汐恢復 3% 生命。',c=>c.repeat(2,1.2,()=>{c.pulse(c.player,155,16,{knock:120,slow:1.3});c.heal(.03);}),support);
rite('earth_spike','斷層矛','pc_earthhit','hammerfall','岩矛由目標處向後隆起三次，沿斷層前進的敵人會被暈眩。',c=>{const end=ahead(c,c.source,c.target,Math.hypot(c.target.x-c.source.x,c.target.y-c.source.y)+210);c.fx(c.target);c.trail(c.point(c.target),end,3,.21,68,24,{stun:.65});});
rite('heavens_drive','地殼收束','pc_earthhit','ef_stonecurse','先從兩側震擊，最後在斷層交會處引發大地震並削弱敵人。',c=>{const p=c.point(c.target),a=c.towards(c.source,p)+Math.PI/2;for(const d of [-85,85])c.pulse(c.step(p,a,d),95,21);c.later(.8,()=>c.pulse(p,115,38,weaken(.25,4)));});
rite('hindsight','元素覆寫','str_concentration','ef_beginspell','下三次直接命中依序附加火焰、冰結與雷電追擊。',c=>ward(c,3,12),{onHit:(c,e)=>{const i=c.game.buffValue('promotedDeityCharge');const fx=['str_lightning','str_freeze','str_firehit'][Math.min(2,i)];c.fx(e,fx);c.hit(e,30,i===1?{freeze:1}:i===0?{stun:.7}:{burn:5});}});
rite('abracadabra','雙重咒式','str_devil','ef_beginspell','原咒語後再依生命施展附咒。低於半血時恢復 9% 生命，其餘時在三個敵人間引發重力連鎖。',c=>{if(c.game.hp<c.game.stats.maxHp*.5){c.fx(c.player,'str_angelus');c.heal(.09);}else c.chain(c.target,3,190,28,{stun:.9});});

// Hunter
rite('blitz_beat','獵鷹折返','str_tracking','hunter_blitzbeat','獵鷹留下攻擊標記，再從目標折返你身旁，沿途敵人皆受創。',c=>{const p=c.point(c.target);c.fx(p);c.hit(c.target,18,mark(.15,4));c.later(.48,()=>c.line(p,c.player,50,33));});
rite('detecting','狩獵號令','str_tracking','hunter_detecting','鎖定最強目標並暴露弱點，下一次直接命中會召來兩次定點追擊。',c=>{const e=c.strongest(c.player,600)||c.target;c.fx(e);c.hit(e,10,mark(.23,5));c.arm(1,8);},{onHit:(c,e)=>c.barrage(e,2,.17,26)});
rite('claymore_trap','連鎖雷區','pc_claymore','ef_trapon','在敵群與兩側各埋一雷，依序爆破並將魔物推向外圍。',c=>{const p=c.point(c.target),a=c.towards(c.source,p)+Math.PI/2;c.repeat(3,.48,i=>c.pulse(c.step(p,a,[0,-90,90][i]),105,27,{knock:110}));});
rite('sandman','夢境陷阱','pc_sandman','sandman','在目標腳下留置夢沙。三次沙塵脈衝會削弱留在陷阱內敵人的攻擊。',c=>{const p=c.point(c.target);c.repeat(3,1.05,()=>c.pulse(p,122,14,weaken(.3,3)));});
rite('beast_strafing','狩王雙矢','str_tracking','attack_bow1','鎖定周圍最強目標並追射兩次。對首領或菁英的追射威力加倍。',c=>{const e=c.strongest(c.player,620)||c.target;c.barrage(e,2,.42,e.def.boss||e.elite?52:26);});
rite('phantasmic_arrow','三叉幻矢','str_windhit2','ef_firearrow','幻矢分成三道，沿扇面貫穿目標，近距離敵人可同時被多道命中。',c=>{const a=c.towards(c.source,c.target);for(const da of [-.25,0,.25])c.line(c.source,c.step(c.source,a+da,410),17,23,{knock:72});});

// Bard and Dancer share the performer skill tree.
rite('arrow_vulcan','安可終奏','str_dkb1','arrowstorm','齊射後追加三拍尾奏。目標仍存活時集中補箭，倒下時改向最近敵人。',c=>{c.repeat(3,.24,()=>{const e=c.target.hp>0&&!c.target.dead?c.target:c.game.nearestEnemy(540);if(e){c.fx(e);c.hit(e,25);}});});
rite('dissonance','逆相聲波','str_loud','mc_loud','三道衝擊波由遠到近回收。最後一拍震暈身旁敵人。',c=>c.repeat(3,.38,i=>c.pulse(c.player,200-50*i,18+i*5,i===2?{stun:1}:{})));
rite('lullaby','夢醒和絃','pc_sandman','bell_ding','在施放處留下終止和絃。一秒半後，仍在範圍內的敵人受傷並被削弱。',c=>{const p=c.source;c.fx(p);c.later(1.5,()=>c.pulse(p,210,36,weaken(.3,4)));});
rite('lokis_veil','沉默巡演','str_devil','bell_toll','帷幕隨演奏者移動，四次節拍使靠近的敵人短暫致盲。',c=>c.repeat(4,.8,()=>c.pulse(c.player,102,13,{blind:1.3})));
rite('drum_battlefield','進軍三拍','str_loud','mc_loud','每一拍傳出一道向前擴散的鼓波，最後一拍讓其他技能冷卻縮短一秒。',c=>{c.repeat(3,.52,i=>{c.pulse(c.player,80+55*i,16,{knock:45});if(i===2)c.recover(1);});});
rite('siegfried','英雄頌','str_angelus','ef_angelus','接下來兩次受擊化為守護和絃，各減傷 35% 並恢復 2% 生命。',c=>ward(c,2,12),{onHurt:(c,e,d)=>{c.fx(c.player);c.heal(.02);return d*.65;}});

// Priest
rite('sanctuary','朝聖之路','pc_sanctuary','heal','在腳下與施放時的敵人之間展開三座聖泉。站在泉旁時每座可恢復 3% 生命。',c=>{const end=c.target||c.source;c.repeat(3,.55,i=>{const p={x:c.source.x+(end.x-c.source.x)*i/2,y:c.source.y+(end.y-c.source.y)*i/2};c.pulse(p,88,21);if(Math.hypot(c.player.x-p.x,c.player.y-p.y)<=88*c.area)c.heal(.03);});},support);
rite('safety_wall','聖壁反照','str_energycoat','ef_angelus','障壁之外再留下兩次反照。真正受擊時減傷 40%，並在攻擊者腳下展開聖光。',c=>ward(c,2,15),{onHurt:(c,e,d)=>{c.pulse(e,90,24);return d*.6;}});
rite('benedictio','洗禮聖印','pc_benedictio','ef_blessing','在面前三個不同目標之間傳遞祈福印記，使其在五秒內受到更多傷害。',c=>c.chain(c.target,3,210,16,mark(.22,5)));
rite('magnus_exorcismus','雙重驅魔陣','pc_magnus','magnus','十字陣先在目標處展開，再於你腳下重現。兩陣交會處可以連續命中。',c=>{c.cross(c.point(c.target),135,28,24);c.later(1,()=>c.cross(c.player,130,28,22));});
rite('impositio','聖槌加護','pc_impositio','ef_blessing','下三次直接命中降下聖槌，震暈敵人。',c=>ward(c,3,12),{onHit:(c,e)=>{c.fx(e,'str_holyhit');c.hit(e,28,{stun:.65});}});
rite('magnificat','聖歌回響','pc_magnificat','bell_toll','四拍聖歌各使其他技能冷卻縮短半秒。留在起唱處附近每拍恢復 1% 生命。',c=>{const p=c.source;c.repeat(4,.8,()=>{c.fx(p);c.recover(.5);if(Math.hypot(c.player.x-p.x,c.player.y-p.y)<140)c.heal(.01);});},support);

// Monk
rite('call_spirits','離體氣彈','str_dkhit','ef_soulstrike','氣彈環繞結束時放出三顆追魂彈，各尋找一個敵人。',c=>{const ids=c.near(c.player,400).slice(0,3);c.repeat(ids.length,.14,i=>{const e=ids[i];if(!e.dead){c.fx(e);c.hit(e,34);}});});
rite('finger_offensive','氣脈透勁','str_dkb1','hit_fist2','將氣勁打入最強敵人，三次內勁先後爆發，末段削弱其攻擊。',c=>{const e=c.strongest(c.player,480)||c.target;c.repeat(3,.38,i=>{if(e.dead)return;c.fx(e);c.hit(e,19+i*5,i===2?weaken(.24,4):{});});});
rite('chain_combo','截拳連式','str_counter','hit_fist3','掌勁牽引出下一招，下一次直接命中引爆一記重拳並使其他技能冷卻縮短一秒。',c=>ward(c,1,6),{onHit:(c,e)=>{c.pulse(e,82,37,{knock:80});c.recover(1);}});
rite('combo_finish','寸勁崩山','str_dkhit','hit_fist4','在目標背後爆出三層向外傳遞的拳勁，最後一層震退追兵。',c=>{const p=c.point(c.target),end=c.step(p,c.towards(c.source,p),150);c.trail(p,end,3,.18,66,25,{knock:100});});
rite('fury','羅剎勢','str_guardstance','ef_rageburst','接下來四次直接命中會汲取氣血。每擊恢復 1% 生命，最後一擊震開身旁敵人。',c=>ward(c,4,12),{onHit:(c,e)=>{c.fx(e);c.heal(.01);if(!c.game.buffValue('promotedDeityCharge'))c.pulse(c.player,160,34,{knock:150});}});
rite('asura_strike','終焉一擊','str_setsudan','hit_fist4','以殘影鎖定最強敵人，半秒後追加一拳。對生命不足四成的目標追加拳威力加倍。',c=>{const e=c.strongest(c.player,500)||c.target;c.fx(e);c.later(.5,()=>{if(e.dead)return;c.fx(e,'pc_bowling');c.hit(e,e.hp<e.maxHp*.4?120:60,{stun:1});});});

// Assassin
rite('sonic_blow','殘影八刃','pc_sonicblow','sonicblow','殘影在原目標上快刺四擊，再從反方向斬穿同一直線。',c=>{const p=c.point(c.target);c.barrage(c.target,4,.09,12);c.later(.46,()=>c.line(c.step(p,c.towards(c.source,p),80),c.source,27,31));});
rite('grimtooth','地牙夾擊','str_invenom','ef_poisonattack','兩側毒牙沿斜線會合在目標身上。站在交點時會受到兩路毒傷。',c=>{const p=c.point(c.target),a=c.towards(c.source,p);for(const side of [-1,1])c.line(c.step(c.source,a+side*Math.PI/2,110),p,25,26,{poison:6});});
rite('enchant_poison','猛毒催化','str_venomsplasher','ef_venomsplasher','接下來三次直接命中追加毒傷。若目標已中毒，催化傷害加倍。',c=>ward(c,3,12),{onHit:(c,e)=>{c.fx(e);c.hit(e,e.poisonUntil>c.game.time?50:25,{poison:7});}});
rite('venom_dust','擴散毒霧','pc_venomdust','ef_poisonattack','以原目標的位置為中心，毒霧擴張四次。末次毒霧同時使敵人致盲。',c=>{const p=c.point(c.target);c.repeat(4,.78,i=>c.pulse(p,50+i*34,13,{poison:5,...i===3?{blind:1.5}:{}}));});
rite('cloaking','破隱刺殺','str_devil','cloaking','偽裝後的第一記直接命中召出殘影。殘影斬下重擊並暴露目標弱點。',c=>ward(c,1,9),{onHit:(c,e)=>{c.fx(e,'pc_sonicblow');c.hit(e,58,mark(.2,4));}});
rite('venom_knife','跳刃淬毒','str_invenom','attack_dagger','毒刃從原目標開始反彈，最多命中四個不同敵人並下毒。',c=>c.chain(c.target,4,148,21,{poison:9}));

// Rogue
rite('back_stab','影縫','str_dkhit','attack_dagger','將受害者釘在原地，稍後刺穿該處。仍停在影縫上的敵人承受終結一刺。',c=>{const p=c.point(c.target);c.fx(p);c.hit(c.target,18,{stun:.9});c.later(.7,()=>c.pulse(p,56,52));});
rite('raid','煙幕游擊','str_dust','ef_hiding','在施放地留下兩次致盲煙幕，自己則在三秒內獲得移速。',c=>{const p=c.source;c.buff('speed',.25,3);c.repeat(2,1.1,()=>c.pulse(p,155,22,{blind:1.6}));});
rite('divest_weapon','奪刃反制','pc_strip_weapon','ef_steal','以最強敵人的攻擊削弱換取自身短暫增傷，再擲回奪取的刀刃。',c=>{const e=c.strongest(c.player,520)||c.target;c.fx(e);c.hit(e,14,weaken(.4,5));c.buff('damage',.18,4);c.later(.6,()=>{if(!e.dead)c.line(c.player,e,20,32);});});
rite('intimidate','綁架伏擊','str_provoke','swordman_provoke','讓目標暈眩，然後沿目標退路追加兩次伏擊。',c=>{const p=c.point(c.target),a=c.towards(c.source,p);c.fx(p);c.hit(c.target,14,{stun:1.1});c.later(.45,()=>c.trail(p,c.step(p,a,100),2,.35,88,29));});
rite('steal_coin','金幣誘餌','pc_steal_coin','ef_coin','在敵人身上留下金幣印記。下兩次直接命中各回收兩枚戰鬥金幣。',c=>{c.fx(c.target);c.arm(2,8);},{onHit:(c,e)=>{c.fx(e);c.game.dropPickup('zeny',e.x,e.y,2);}});
rite('graffiti','塗鴉封街','str_dust','ef_steal','將目標處塗成十字封鎖線，兩秒後再啟動一次，標記踩線的敵人。',c=>{const p=c.point(c.target);c.repeat(2,2,()=>c.cross(p,128,26,22,mark(.2,3)));});

// Blacksmith
rite('axe_tornado','雙環旋斧','pc_new_axetornado_new_axetornado_new_axetornado','hammerfall','內環在施放點留下，外環隨你移動。兩環交會時敵人可承受兩次打擊。',c=>{const p=c.source;c.repeat(3,.47,()=>{c.pulse(p,72,17);c.pulse(c.player,145,16,{knock:46},'pc_new_axetornado_new_axetornado_bottom_new_axetornado_bottom');});});
rite('axe_boomerang','迴斧研磨','pc_new_axeboomerang_new_axeboomerang_hit_new_axeboomerang_hit','spear_boomerang','在回力斧折返處研磨三次，接著回到你當前位置並貫穿沿途敵人。',c=>{const p=c.point(c.target);c.repeat(3,.2,()=>c.pulse(p,73,16));c.later(.75,()=>c.line(p,c.player,30,33));});
rite('weapon_perfection','武器刻印','pc_weaponperfection','bs_refinesuccess','接下來三次直接命中追加鍛壓。首領或菁英受到雙倍追加傷害。',c=>ward(c,3,12),{onHit:(c,e)=>{c.fx(e);c.hit(e,e.def.boss||e.elite?52:26,mark(.12,3));}});
rite('rush_quake','震源遷移','pc_new_rush_quake_new_rush_quake_hit_new_rush_quake_hit','hammerfall','震源由你身旁逐段移往目標。最後一次餘震使該處的敵人暈眩。',c=>{const p=c.point(c.target);c.trail(c.source,p,3,.32,91,21);c.later(1.1,()=>c.pulse(p,112,27,{stun:1.2}));});
rite('greed','磁力熔爐','pc_cartrevolution','ef_coin2','三次磁力脈衝吸引戰場上的經驗寶石與戰利品，同時使近敵減速。',c=>c.repeat(3,.65,()=>{c.game.vacuum();c.pulse(c.player,110,15,{slow:1});}));
rite('ore_discovery','礦脈崩落','pc_earthhit','hammerfall','在敵群腳下依序引爆三座礦脈，末段爆出兩枚戰鬥金幣。',c=>{const p=c.point(c.target);c.repeat(3,.45,i=>{c.pulse(p,65+25*i,19+i*4,{knock:45});if(i===2)c.game.dropPickup('zeny',p.x,p.y,2);});});

// Alchemist
rite('acid_terror','腐蝕傳導','str_bubble2','ef_poisonattack','強酸在三個不同敵人之間傳導，降低其攻擊並標記護甲弱點。',c=>c.chain(c.target,3,136,23,{...weaken(.2,4),...mark(.18,4)}));
rite('demonstration','烈焰封鎖','pc_firewall2','ef_firewall','在目標兩側點燃酒精，兩道火線輪流掃過中央。',c=>{const p=c.point(c.target),a=c.towards(c.source,p)+Math.PI/2,left=c.step(p,a,-120),right=c.step(p,a,120);c.trail(left,right,3,.22,70,18,{burn:5});c.later(.95,()=>c.trail(right,left,3,.22,70,18,{burn:5}));});
rite('call_homunculus','生命體協攻','str_tracking','vanilmirth_attack1','召喚後的四次直接命中會指揮生命體追擊同一目標，兼恢復主人 1% 生命。',c=>ward(c,4,15),{onHit:(c,e)=>{c.fx(e,'str_bubble1');c.hit(e,25);c.heal(.01);}});
rite('summon_flora','根網','str_stonecurse','monster_plant','魔花根網分三次延伸。仍停在根網裡的敵人會先減速、再陷入暈眩。',c=>{const p=c.source;c.repeat(3,.8,i=>c.pulse(p,90+35*i,17,i===2?{stun:1.2}:{slow:1.5}));});
rite('potion_pitcher','緩釋藥劑','str_bubble3','heal','藥水投擲後留下四次緩釋藥效，每秒恢復 2% 最大生命。',c=>c.repeat(4,1,()=>{c.fx(c.player);c.heal(.02);}),support);
rite('chemical_protection','中和藥膜','str_energycoat','ef_detoxication','藥膜能中和接下來兩次來襲攻擊的一半傷害，並使攻擊者虛弱。',c=>ward(c,2,12),{onHurt:(c,e,d)=>{c.fx(e,'str_bubble1');c.hit(e,14,weaken(.22,3));return d*.5;}});

// Star Gladiator
rite('warmth_sun','日輪行道','pc_solar_burst_solar_burst','ef_firehit','三圈日輪隨你移動，半徑逐次擴大。邊移動邊戰鬥可將火圈帶入新敵群。',c=>c.repeat(3,.85,i=>c.pulse(c.player,78+i*39,23,{burn:4})));
rite('solar_burst','雙日交輝','pc_solar_burst_solar_burst','ef_fireball','以目標與施放地為兩個日核。兩處先後爆發，再以日光連線灼擊。',c=>{const p=c.point(c.target);c.pulse(p,85,25);c.later(.48,()=>{c.pulse(c.source,85,25);c.line(c.source,p,27,22);});});
rite('full_moon_kick','月相迴轉','pc_fullmoon_kick_fullmoon_kick','hit_fist3','月輪先向外推開近敵，再在更遠的環帶造成額外傷害。立於內圈可避開第二擊。',c=>{const p=c.source;c.pulse(p,100,24,{knock:160});c.later(.55,()=>{c.fx(p);for(const e of c.near(p,205))if(Math.hypot(e.x-p.x,e.y-p.y)>75*c.area)c.hit(e,43);});});
rite('new_moon_kick','月影落點','pc_newmoon_kick_newmoon_kick','hit_fist2','落地後在原目標留下月影，月影延遲再次重踏。同時短暫提高閃避。',c=>{const p=c.point(c.target);c.fx(p);c.buff('flee',.25,3);c.later(.7,()=>c.pulse(p,110,43,{stun:.8}));});
rite('falling_star','流星導引','pc_falling_star_falling_star','meteor','鎖定最強的敵人，使三顆流星逐顆追蹤。目標移動時落點也會改變。',c=>{const e=c.strongest(c.player,620)||c.target;c.repeat(3,.6,()=>{if(!e.dead)c.pulse(e,80,24);});});
rite('union','日月星三相','str_angelus','ef_rageburst','依序引燃日輪、恢復 5% 生命並在三個敵人之間傳遞星火。',c=>{c.pulse(c.player,125,28,{burn:6},'pc_solar_burst_solar_burst');c.later(.75,()=>{c.fx(c.player,'pc_fullmoon_kick_fullmoon_kick');c.heal(.05);});c.later(1.5,()=>c.chain(c.game.nearestEnemy(520),3,150,26));});

// Soul Linker
rite('esma','靈魂織網','str_dkb1','ef_soulstrike','靈箭在最多四個敵人間織成靈網，使被串起的目標暴露弱點。',c=>c.chain(c.target,4,170,24,mark(.16,4)));
rite('estin','迴靈風道','str_windhit2','ef_steal','靈風先推開目標，再從前方逆向掃回，命中回程的敵人會減速。',c=>{const p=ahead(c,c.source,c.target,330);c.line(c.source,p,38,23,{knock:145});c.later(.65,()=>c.line(p,c.player,58,28,{slow:2}));});
rite('estun','靈縛','pc_stun','ef_soulstrike','鎖住最強敵人的靈魂，隨後施加雙重靈擊。若敵人仍在暈眩，第二擊更重。',c=>{const e=c.strongest(c.player,620)||c.target;c.fx(e);c.hit(e,19,{stun:1.2});c.later(.55,()=>{if(!e.dead){c.fx(e,'str_dkhit');c.hit(e,e.stunUntil>c.game.time?55:30);}});});
rite('kaizel','返魂燈','str_angelus','ef_angelus','留下守命燈。下次受擊且生命低於一半時恢復 12% 生命。其餘情況則使該擊減傷四成。',c=>ward(c,1,28),{onHurt:(c,e,d)=>{c.fx(c.player);if(c.game.hp<c.game.stats.maxHp*.5){c.heal(.12);return d;}return d*.6;}});
rite('kaahi','魂息反哺','str_bubble4','heal','接下來三次受擊各恢復 2% 最大生命，並讓攻擊者承受一次靈魂反噬。',c=>ward(c,3,12),{onHurt:(c,e,d)=>{c.fx(c.player);c.heal(.02);c.fx(e,'str_devil');c.hit(e,23);return d;}});
rite('kaupe','靈衛還擊','str_guardstance','ef_angelus','迴避護符之外再召來一次靈衛。真正受擊時將傷害減半並擊退周圍所有敵人。',c=>ward(c,1,20),{onHurt:(c,e,d)=>{c.pulse(c.player,145,27,{knock:160});return d*.5;}});

// Secondary phases use additional original STRs. Only the selected awakening is preloaded.
const secondaryArt={
  fire_pillar:['pc_firepillarbomb'], frost_nova:['pc_stormgust'], lord_of_vermilion:['str_lightning'],
  hindsight:['str_lightning','str_freeze','str_firehit'], abracadabra:['str_angelus'],
  impositio:['str_holyhit'], asura_strike:['pc_bowling'], cloaking:['pc_sonicblow'],
  axe_tornado:['pc_new_axetornado_new_axetornado_bottom_new_axetornado_bottom'],
  call_homunculus:['str_bubble1'], chemical_protection:['str_bubble1'],
  union:['pc_solar_burst_solar_burst','pc_fullmoon_kick_fullmoon_kick'], estun:['str_dkhit'],kaahi:['str_devil']
};
for (const [id,keys] of Object.entries(secondaryArt)) rites[id].extraFx=keys;
export const promotedRites=rites;
