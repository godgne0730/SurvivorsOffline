// Expanded jobs retain the original role, equipment and promotion rules. Male and female
// ninja use their respective PC bodies on either of the two survivor specializations.
export const expandedJobs = [
  {id:'ninja_blade',base:'ninja',name:'日影忍者（體術）',nameF:'月影忍者（體術）',desc:'以分身、十字斬與飛刀封鎖敵人的退路。',hp:245,speed:166,armor:0,start:'shuriken',castAction:'attack',tier:'extended',scaling:'ranged',rank:2},
  {id:'ninja_spell',base:'ninja',name:'日影忍者（忍術）',nameF:'月影忍者（忍術）',desc:'結合四屬性符咒，以結界及術式掌控戰場。',hp:208,speed:161,armor:0,start:'flaming_petals',castAction:'cast',tier:'extended',scaling:'magic',rank:2},
  {id:'rebel_marksman',base:'gunslinger',name:'叛亂者（精準射擊）',desc:'以標記、快槍和貫穿彈破解敵陣。',hp:240,speed:157,armor:0,start:'triple_action',castAction:'attack',tier:'extended',scaling:'ranged',rank:2},
  {id:'rebel_artillery',base:'gunslinger',name:'叛亂者（重火力）',desc:'架設地雷、蹂躪火線，再用重砲殲滅聚集的敵人。',hp:275,speed:148,armor:1,start:'spread_attack',castAction:'attack',tier:'extended',scaling:'ranged',rank:2}
];

const mark={mark:.15,markTime:4}, slow={slow:2}, weaken={weaken:.18,weakenTime:4};
const shove={knock:110}, stun={stun:.45}, pierce={mark:.20,markTime:4};
const ahead=(c,p,d)=>c.step(p,c.towards(c.source,c.aim),d);
function aimed(c,damage,status={},key){
  c.fx(c.target,key);c.hit(c.target,damage,status);
}
function shot(c,damage,status={},tracer){
  const p=c.point(c.target);c.travel(c.source,p,tracer,170);
  c.later(.17,()=>{if(c.available(c.target))aimed(c,damage,status);});
}
function rail(c,width,damage,status={},distance=120,key){
  c.line(c.source,ahead(c,c.aim,distance),width,damage,status,key);
}
function impact(c,wait,radius,dmg,status={},warning){
  const p=c.point(c.aim);c.sigil(p,wait,warning);
  c.later(wait,()=>c.pulse(p,radius,dmg,status));
}
// The same desktop image and camera-facing flight as the first-job throwing skills.
function blade(c,id,from,to,ms=200){
  if(c.game.fxRoom&&!c.game.fxRoom())return;
  const draw=()=>globalThis.ROClassicProcedural?.play(c.game,id,{...c.point(to),durationMs:ms},from);
  if(globalThis.ROClassicSkills)globalThis.ROClassicSkills.scope(c.game,null,draw);else draw();
}
function orbit(c,n,radius,damage,status={}){
  const angle=c.towards(c.source,c.aim);
  c.repeat(n,.09,i=>{const from=c.step(c.aim,angle+Math.PI*2*i/n,radius);c.line(from,c.aim,19,damage,status);});
}
function corridor(c,n,damage,status={}){
  const side=c.towards(c.source,c.aim)+Math.PI/2;
  for(let i=0;i<n;i++){const offset=(i-(n-1)/2)*32;c.line(c.step(c.source,side,offset),c.step(ahead(c,c.aim,75),side,offset),21,damage,status);}
}
const attackTypes={
  hand:['melee','physical','neutral'],blade:['melee','physical','neutral'],knife:['ranged','physical','neutral'],gun:['ranged','physical','neutral'],
  ice:['ranged','magic','water'],fire:['ranged','magic','fire'],wind:['ranged','magic','wind'],earth:['ranged','magic','earth'],spirit:['ranged','magic','ghost']
};
const moves={};
export const extendedAwakenings={};
function skill(id,name,icon,type,shape,cd,range,fx,sound,text,cast,awaken){
  const [divineName,divineFx,divineSound,divineText,divineCast]=awaken;
  moves[id]={id,name,icon,type:shape,cd,range,fx,sound,text,cast,tags:[...attackTypes[type],shape==='single'?'single':'area'],gesture:type==='hand'?'unarmed':type==='knife'?'throw':(type==='gun'||type==='blade')?'equipped':'chant'};
  extendedAwakenings[id]={name:divineName,fx:divineFx,sound:divineSound,extraFx:[],text:divineText,cast:divineCast,
    rules:[{text:rank=>divineName+'：'+divineText+'（冷卻加速 +'+5*rank+'%）',mod:(m,rank)=>{m.cd+=.05*rank;}}]};
}

// First-job moves supplement the existing weapon pools and talent trees.
skill('flying_kick','飛腳踢','tk_jumpkick','hand','single',7,300,'pc_bowling','skill_flying_kick','對準敵人飛踢，將它往後擊退。',c=>{c.player.pcUnionMs=Math.max(c.player.pcUnionMs??0,260);rail(c,20,36,shove,12);},
 ['穿雲連踢','str_counter','hit_fist4','踢中後從敵人背後折返，將沿線的敵人再次踢向落點。',c=>{const end=ahead(c,c.aim,74);c.later(.35,()=>c.line(end,c.source,26,25,stun));}]);
skill('high_jump','跳高','tk_highjump','hand','aoe',12,116,'pc_earthhit','skill_high_jump','彈起避開攻擊，落地時震退身邊的敵人。',c=>{c.player.pcUnionMs=Math.max(c.player.pcUnionMs??0,400);c.buff('reduction',.45,.6);c.later(.4,()=>c.pulse(c.player,116,34,shove));},
 ['踏地裂環','str_stonecurse','hammerfall','落地後碎石沿前方逐段隆起，擊暈路徑上的敵人。',c=>c.later(.55,()=>c.trail(c.source,ahead(c,c.aim,65),4,.15,56,18,stun))]);
skill('break_fall','落法','tk_dodge','hand','aoe',11,105,'str_windhit2','wx_wind1','翻身卸力，短時間降低所受傷害並踢開身旁的敵人。',c=>{c.buff('reduction',.25,2);c.pulse(c.player,105,26,shove);},
 ['四方反身踢','pc_windhit3','hit_fist4','翻身時向四方揚起踢風，稍後在落點踢開魔物。',c=>{const p=c.point(c.player);c.cross(p,130,22,16);c.later(.45,()=>c.pulse(p,112,22,shove));}]);
skill('freezing_spear','冰閃槍','nj_hyousensou','ice','single',7,450,'str_freeze','skill_freezing_spear','射出連續冰槍，降低敵人的移動速度。',c=>c.barrage(c.target,3,.14,11,slow),
 ['冰稜結陣','pc_stormgust','ef_frostdiver2','在冰槍命中處留下冰陣，冰陣收縮時凍結附近敵人。',c=>impact(c,.65,115,34,stun)]);
skill('wind_blade','風刃','nj_huujin','wind','single',7,450,'pc_windhit1','skill_wind_blade','風刃貫穿目標並削弱其後方的敵人。',c=>rail(c,20,30,weaken),
 ['回天風輪','str_windhit3','ef_lightbolt','風沿著第二條軌道折返，拉攏目標後在交點爆發。',c=>{const p=c.point(c.aim);c.later(.25,()=>{c.pull(p,140,65);c.line(ahead(c,p,115),c.source,26,20);});c.later(.52,()=>c.pulse(p,75,18));}]);
skill('mist_slash','霧裡砍劈','nj_kasumikiri','blade','single',8,225,'skill_mist_slash','skill_mist_slash','從霧中斬擊敵人，短時間降低自己受到的傷害。',c=>{c.player.pcNewMoonMs=Math.max(c.player.pcNewMoonMs??0,400);aimed(c,43,{},(c.player.sprite?.dir&2)?'skill_mist_slash_left':'skill_mist_slash');c.buff('reduction',.22,1.5);},
 ['霧影追刃','str_dkhit','ef_hiding','在最初的斬點留下殘影，殘影由左右兩側再斬擊一次。',c=>orbit(c,2,85,21,pierce)]);
skill('bulls_eye','公牛之眼','gs_bullseye','gun','single',8,540,'skill_bulls_eye','shot_rifle','標記並射擊一名敵人，使其承受更多傷害。',c=>shot(c,46,mark,'pc_pierce'),
 ['決勝彈痕','fx_crit','ac_concentration','標記變為準星；短暫瞄準後，穿甲彈貫穿整條射線。',c=>{c.fx(c.aim);c.later(.55,()=>rail(c,28,38,pierce,165));}]);
skill('piercing_shot','霹靂彈','gs_piercingshot','gun','single',8,520,'pc_pierce','gs_tripleaction','發射穿甲彈，削弱直線上的敵人。',c=>rail(c,22,37,pierce),
 ['碎甲彈芯','pc_earthhit','ef_venomsplasher','貫穿敵人後彈芯爆裂，震退後方敵人並留下破甲。',c=>{const p=ahead(c,c.aim,42);c.later(.28,()=>c.pulse(p,107,31,{...pierce,...shove}));}]);

// Ninja physical arts.
skill('cross_cut','幽冥十字斬','ko_jyumonjikiri','blade','single',7,240,'skill_cross_cut','attack_dagger','以兩次交錯斬擊切開敵陣。',c=>{c.cross(c.aim,75,20,20,{},null);c.fx(c.aim);},
 ['十字影縛','pc_sonicblow','sonicblow','交錯斬擊鎖住敵人後，一道影刃從交點追向下一個目標。',c=>c.chain(c.target,3,160,23,stun)]);
skill('soul_sever','靈魂阻隔','ko_setsudan','blade','single',9,230,'str_setsudan','hit_sword','擊碎目標防禦，對近身的敵人造成傷害。',c=>{aimed(c,50,pierce);},
 ['斷魂回刃','str_dkb1','ef_soulstrike','斬斷的魂絲退回施術者；回程穿過的敵人會受到削弱。',c=>{const p=c.point(c.aim);c.later(.32,()=>c.line(p,c.player,30,36,weaken));}]);
skill('swirling_huuma','風魔飛鏢之飛舞','ko_huumaranka','knife','zone',9,460,'str_setsudan','spear_boomerang','風魔飛鏢在落點旋轉三次，持續切割範圍內的敵人。',c=>{const p=c.point(c.aim);blade(c,615,c.source,p);c.repeat(3,.24,i=>{if(i)blade(c,615,p,p,240);c.pulse(p,85,15);});},
 ['回天輪刃','pc_new_axetornado_new_axetornado_bottom_new_axetornado_bottom','ef_dancingknife','飛鏢向外分成三刃，再合攏在原落點擊退敵人。',c=>{orbit(c,3,105,17);c.later(.52,()=>c.pulse(c.aim,75,19,shove));}]);
skill('kunai_splash','八方飛刀','ko_happokunai','knife','aoe',9,165,'str_setsudan','ef_dancingknife','向四周投擲八枚飛刀，切開近身敵群。',c=>{for(let i=0;i<8;i++){const p=c.step(c.source,i*Math.PI/4,165);blade(c,614,c.source,p);c.line(c.source,p,18,20,{},null);}c.fx(c.target);},
 ['八方封門','str_stonecurse','ef_trapon','在目標腳下結成刀陣；敵人碰觸後，飛刀從四邊向內收攏。',c=>c.trap(c.aim,100,3,(e,p)=>{c.cross(p,118,23,24,stun);})]);
skill('exploding_kunai','炸彈飛刀','ko_bakuretsu','knife','aoe',10,460,'pc_firepillarbomb','ef_magnumbreak','在目標的位置埋下炸彈飛刀，延遲爆炸。',c=>{const p=c.point(c.aim);blade(c,614,c.source,p);c.later(.48,()=>c.pulse(p,115,46,shove));},
 ['連鎖引線','str_firewall1','fire_pillar','第一枚炸彈點燃後方引線，沿射擊方向再引發三次爆炸。',c=>c.later(.6,()=>c.trail(c.aim,ahead(c,c.aim,128),3,.2,70,23))]);
skill('shadow_clone','幻術－殘影','ko_zanzou','knife','single',12,425,'str_dkb1','cloaking','原地留下殘影，暫時減傷並由殘影投出飛刀。',c=>{c.player.pcNewMoonMs=Math.max(c.player.pcNewMoonMs??0,600);c.fx(c.player);c.buff('reduction',.25,2);c.later(.28,()=>{blade(c,614,c.source,c.target,170);shot(c,38,{},null);});},
 ['雙身夾擊','str_dkhit','sonicblow','殘影移到目標兩側，交替攻擊並降低目標防禦。',c=>orbit(c,4,85,14,pierce)]);

// Ninja elemental talismans and their releases.
skill('flame_charm','火符－炎天','ko_kahu_enten','fire','zone',9,440,'str_firewall1','ef_firewall','在落點燃起火符並造成三次火屬性傷害。',c=>{const p=c.point(c.aim);c.repeat(3,.35,()=>c.pulse(p,84,17));},
 ['焚天走火','pc_firepillar','fire_pillar','火符完成後分裂，從落點向左右兩翼引爆。',c=>{const a=c.towards(c.source,c.aim);for(const d of [-1,1])c.later(.6,()=>c.trail(c.aim,c.step(c.aim,a+d*Math.PI/2,110),3,.14,52,16));}]);
skill('ice_charm','冰符－吹雪','ko_hyouhu_hubuki','ice','zone',9,440,'pc_stormgust','ef_frostdiver','冰符召來暴雪，使落點周圍的敵人緩速。',c=>impact(c,.28,120,40,slow),
 ['霜牢','str_freeze','ef_frostdiver2','冰符凝結成牢籠，拉回逃離中心的敵人後破冰。',c=>{const p=c.point(c.aim);c.sigil(p,.7);c.later(.6,()=>{c.pull(p,165,95);c.pulse(p,130,30,stun);});}]);
skill('earth_charm','地符－剛塊','ko_dohu_koukai','earth','aoe',9,430,'pc_earthhit','hammerfall','岩塊從地面隆起，削弱範圍內敵人的防禦。',c=>c.pulse(c.aim,105,39,pierce),
 ['石脈隆起','str_stonecurse','ef_stonecurse','岩脈從腳下延伸到目標身後，分段阻滯並擊退敵人。',c=>c.trail(c.source,ahead(c,c.aim,70),5,.16,57,15,shove)]);
skill('wind_charm','風符－青嵐','ko_kazehu_seiran','wind','single',8,460,'pc_windhit2','wx_wind1','風符刮向下一名敵人，最多連鎖三次。',c=>c.chain(c.target,3,150,25),
 ['疾風回廊','str_lightning','ef_thunderstorm','青嵐變為兩列風道，推開敵人後在交界處落雷。',c=>{corridor(c,2,19,shove);c.later(.45,()=>c.pulse(c.aim,80,20));}]);
skill('element_release','法術－釋放','ko_kaihou','spirit','aoe',11,480,'str_dkb1','ef_napalmbeat','釋放符咒，對瞄準的位置造成集中打擊。',c=>impact(c,.28,115,49),
 ['四符輪轉','pc_firepillarbomb','ef_thunderstorm','依序觸發火、冰、風、地四符，在中心交錯爆發。',c=>{const art=['pc_firepillarbomb','str_freeze','str_lightning','pc_earthhit'];c.repeat(4,.22,i=>c.pulse(c.aim,84,16,i===1?slow:{},art[i]));}]);
skill('element_field','法術－施展','ko_zenkai','spirit','zone',14,430,'str_energycoat','ef_soulstrike','展開忍術結界，降低陣內敵人的傷害。',c=>{const p=c.point(c.aim);c.sigil(p,2);c.repeat(4,.45,()=>c.pulse(p,112,12,weaken));},
 ['封魔反轉','str_cross','ef_angelus','結界收束時驅逐陣內敵人；施術者留在陣內會回復生命。',c=>{const p=c.point(c.aim);c.later(1.55,()=>{c.pulse(p,132,34,shove);if(c.distance(c.player,p)<132*c.area)c.heal(.08);});}]);

// Rebel gunplay. All five of the parent's gun types remain usable in survivor combat.
skill('quick_draw','瞬速子彈','rl_qd_shot','gun','single',6,550,'fx_crit','shot_pistol','向瞄準的敵人連射三發快槍。',c=>c.barrage(c.target,3,.1,12),
 ['殘響彈匣','str_tracking','gs_tripleaction','在原目標身後另設一個射點，同時掃過前後兩條彈道。',c=>{const p=ahead(c,c.aim,95);c.later(.28,()=>c.line(p,c.source,26,29,mark));}]);
skill('fire_dance_rebel','殺戮暗舞','rl_firedance','gun','aoe',8,150,'skill_fire_dance_rebel','gs_rapidshower','旋身射擊，清掃周圍的敵人。',c=>c.pulse(c.player,150,40,shove),
 ['弧線槍鬥','pc_pierce','gs_tripleaction','旋身後向瞄準方向近距連射三輪，每輪往外延展。',c=>c.trail(c.source,ahead(c,c.aim,95),3,.18,65,22)]);
skill('mass_spiral','絕對貫穿','rl_mass_spiral','gun','single',9,570,'pc_pierce','shot_rifle','螺旋彈穿透一列敵人，造成破甲。',c=>rail(c,22,45,pierce,160),
 ['旋膛回震','pc_earthhit','hammerfall','彈丸卡入裝甲後震裂，擊暈目標及附近敵人。',c=>impact(c,.52,98,34,stun)]);
skill('anti_materiel','毀滅重擊','rl_am_blast','gun','single',11,580,'str_tracking','skill_anti_materiel','狙擊敵人的弱點，暫時降低它造成的傷害。',c=>shot(c,55,weaken,'pc_pierce'),
 ['弱點傳導','str_lightning','ef_lightbolt','命中後弱點訊號依序傳到附近敵人，使它們更易受傷。',c=>c.chain(c.target,4,155,17,mark)]);
skill('crimson_marker','血色烙印','rl_c_marker','gun','single',9,550,'skill_crimson_marker','skill_crimson_marker','在敵人身上留下烙印並射出一發標定彈。',c=>{c.fx(c.target,'skill_crimson_marker_shield');aimed(c,31,mark);},
 ['交叉火網','pc_pierce','shot_pistol','烙印召來兩側的交叉射線，能夾擊單一首領。',c=>{const a=c.towards(c.source,c.aim);for(const d of [-1,1])c.later(.3,()=>c.line(c.step(c.aim,a+d*2.4,180),c.aim,24,22));}]);
skill('hammer_of_god','天神憤怒','rl_hammer_of_god','gun','aoe',14,585,'pc_meteor4','skill_hammer_of_god','在標定地點降下重型砲彈，擊暈範圍內的魔物。',c=>impact(c,.75,140,65,stun,'str_tracking'),
 ['軌道覆射','pc_firepillarbomb','ef_magnumbreak','主砲落下後，第二陣地依序轟擊目標前後兩側。',c=>{const a=c.towards(c.source,c.aim);for(const [i,d] of [-1,1].entries())c.later(.86+.22*i,()=>c.pulse(c.step(c.aim,a,48*d),93,25,shove));}]);
skill('round_trip','圓桌舞蹈','rl_r_trip','gun','aoe',9,158,'str_counter_bottom','gs_tripleaction','以格林機槍環掃兩輪，將近身敵人向外推。',c=>c.repeat(2,.18,()=>c.pulse(c.player,158,24,shove)),
 ['收束火環','str_concentration','shot_gatling','槍口向內收束，外環的射線從三方交會在瞄準點。',c=>orbit(c,3,145,22)]);
skill('fire_rain','火焰暴雨','rl_fire_rain','gun','zone',10,500,'skill_fire_rain','skill_fire_rain','沿射擊方向連續掃出四段火線。',c=>c.trail(c.source,ahead(c,c.aim,100),4,.14,76,19),
 ['封鎖射界','pc_firepillar','fire_pillar','火線終點裂成橫向的燃燒陣，一段時間內阻滯敵人。',c=>{const p=c.point(c.aim),a=c.towards(c.source,p)+Math.PI/2;c.repeat(3,.45,()=>c.line(c.step(p,a,-112),c.step(p,a,112),31,20,slow));}]);
skill('slug_shot','根源破壞','rl_slugshot','gun','single',9,440,'skill_slug_shot','skill_slug_shot','射出沉重的單頭彈，朝前方擊退敵人。',c=>{rail(c,30,48,shove,85,null);c.fx(c.target);},
 ['巨彈破片','fx_crit','gs_tripleaction','巨彈在第一個落點碎裂，三束破片呈扇形射向後排。',c=>{const a=c.towards(c.source,c.aim);for(const d of [-.45,0,.45])c.later(.25,()=>c.line(c.aim,c.step(c.aim,a+d,160),25,18,pierce));}]);
skill('shattering_storm','粉碎風暴','rl_s_storm','gun','aoe',11,410,'skill_shattering_storm','skill_shattering_storm','散彈在目標處爆開，破壞周圍敵人的護甲。',c=>c.pulse(c.aim,126,42,pierce),
 ['震盪砲口','str_counter','bowling_bash','自砲口向外發出遞進的震波，將前排推入散彈區。',c=>c.trail(c.source,c.aim,4,.12,79,17,shove)]);
skill('howling_mine','破壞怒吼','rl_h_mine','gun','zone',12,495,'skill_howling_mine','skill_howling_mine','架設延時地雷，接觸地雷的敵人會被爆炸震退。',c=>c.trap(c.aim,90,3,(_,p)=>c.pulse(p,120,55,shove,'str_firehit3')),
 ['連環地雷','pc_firepillarbomb','ef_venomsplasher','爆心分出兩枚子雷，一前一後獨立偵測踩入的魔物。',c=>{const a=c.towards(c.source,c.aim);for(const d of [-1,1])c.trap(c.step(c.aim,a,d*58),85,4,(_,p)=>c.pulse(p,85,25,stun));}]);
skill('dragon_tail','魔獸擺尾','rl_d_tail','gun','aoe',13,575,'skill_dragon_tail','skill_dragon_tail','導引彈追向瞄準點，爆炸時波及敵群。',c=>{const p=c.point(c.aim);c.fx(p);c.later(.35,()=>c.pulse(p,130,57,{},null));},
 ['龍尾再臨','str_firehit3','ef_magnumbreak','導引彈繼續追擊原目標；若附近有其他敵人，尾彈轉向下一個目標。',c=>c.later(.48,()=>c.chain(c.target,3,165,24,shove))]);

moves.hammer_of_god.extraFx=['str_tracking'];
moves.anti_materiel.extraFx=['pc_pierce'];
moves.mist_slash.extraFx=['skill_mist_slash_left'];
moves.bulls_eye.extraFx=['pc_pierce'];
moves.crimson_marker.extraFx=['skill_crimson_marker_shield'];
moves.howling_mine.extraFx=['str_firehit3'];
extendedAwakenings.element_release.extraFx=['str_freeze','str_lightning','pc_earthhit'];

// These attacks originate at the player; their acquisition distance grows with their actual footprint.
for (const id of ['high_jump','break_fall','kunai_splash','fire_dance_rebel','round_trip']) moves[id].aroundCaster=true;

export const extendedMoves=moves;
export const firstAdditions={
  taekwon:['flying_kick','high_jump','break_fall'],ninja:['freezing_spear','wind_blade','mist_slash'],gunslinger:['bulls_eye','piercing_shot']
};
const schools={
  ninja_blade:[['斬術','cross_cut','soul_sever'],['飛刀','swirling_huuma','kunai_splash'],['影體','exploding_kunai','shadow_clone']],
  ninja_spell:[['炎冰','flame_charm','ice_charm'],['地風','earth_charm','wind_charm'],['結界','element_release','element_field']],
  rebel_marksman:[['快槍','quick_draw','fire_dance_rebel'],['來福狙擊','mass_spiral','anti_materiel'],['標定砲擊','crimson_marker','hammer_of_god']],
  rebel_artillery:[['格林掃射','round_trip','fire_rain'],['霰彈爆破','slug_shot','shattering_storm'],['榴彈陣地','howling_mine','dragon_tail']]
};
// The seventh passive in each school changes the way its two learned techniques fight.
// Its rank is part of the normal loadout, so changing branch removes the technique immediately.
const signatures = {
  '斬術':['影縫','第二次施放時，影刃沿原路穿回施術者。','str_setsudan','attack_dagger',(c,n)=>c.line(c.aim,c.player,20,7*n,stun,'str_setsudan')],
  '飛刀':['散華','第二次施放時向兩翼甩出兩枚飛刀。','pc_spearboomerang','nj_throw',(c,n)=>{const angle=c.towards(c.source,c.aim);for(const a of [-.5,.5])c.line(c.aim,c.step(c.aim,angle+a,120),20,6*n,{},'pc_spearboomerang');}],
  '影體':['空影護身','第二次施放時，殘影掩護施術者，短暫降低所受傷害。','str_dkb1','ef_hiding',(c,n)=>{c.fx(c.player,'str_dkb1');c.buff('reduction',.03*n,2);}],
  '炎冰':['溫差爆裂','第二次施放時，冷熱交替在原落點引發延遲爆炸。','pc_firepillarbomb','fire_pillar',(c,n)=>{const p=c.point(c.aim);c.later(.48,()=>c.pulse(p,96,7*n,slow,'pc_firepillarbomb'));}],
  '地風':['風捲碎石','第二次施放時，風捲聚攏怪物，再降下碎石。','pc_earthhit','wx_wind1',(c,n)=>{const p=c.point(c.aim);c.pull(p,130,20*n);c.later(.28,()=>c.pulse(p,85,5*n,{},'pc_earthhit'));}],
  '結界':['護法靈陣','第二次施放時，在角色腳下展開短暫護法結界並回復生命。','str_angelus','ef_angelus',(c,n)=>{c.sigil(c.player,.7,'str_angelus');c.heal(.012*n);}],
  '快槍':['速拔追射','第二次施放時，稍後以速拔彈追擊仍存活的原目標。','fx_crit','gs_tripleaction',(c,n)=>c.later(.23,()=>{if(c.available(c.target))aimed(c,7*n,{},'fx_crit');})],
  '來福狙擊':['側翼狙擊','第二次施放時，由側翼射出一發帶有標記的狙擊彈。','str_tracking','shot_rifle',(c,n)=>{const edge=c.step(c.aim,c.towards(c.source,c.aim)+Math.PI/2,140);c.line(edge,c.aim,20,7*n,mark,'str_tracking');}],
  '標定砲擊':['校準射擊','第二次施放時，在標定點落下一發震撼榴彈。','pc_meteor3','meteor',(c,n)=>{const p=c.point(c.aim);c.sigil(p,.45,'str_tracking');c.later(.45,()=>c.pulse(p,105,6*n,stun,'pc_meteor3'));}],
  '格林掃射':['彈幕封鎖','第二次施放時，在前方架起橫向交叉火線。','pc_pierce','gs_rapidshower',(c,n)=>{const a=c.towards(c.source,c.aim)+Math.PI/2;c.line(c.step(c.aim,a,-100),c.step(c.aim,a,100),23,7*n,slow,'pc_pierce');}],
  '霰彈爆破':['灼熱彈殼','第二次施放時，尚熱的彈殼在角色周圍爆開並震退敵人。','pc_firehit2','ef_magnumbreak',(c,n)=>c.pulse(c.player,130,7*n,shove,'pc_firehit2')],
  '榴彈陣地':['警戒雷','第二次施放時，在瞄準處埋設一枚偵測附近敵人的地雷。','pc_claymore','ef_trapon',(c,n)=>c.trap(c.aim,90,3,(_,p)=>c.pulse(p,110,8*n,shove,'pc_claymore'),'pc_claymore')]
};
function schoolSignature(title,icon,a,b) {
  const [name,description,fx,sound,cast]=signatures[title],key='expanded.'+a;
  for(const id of [a,b])moves[id].signature={key,fx,sound,cast};
  return {name,icon,maxRank:5,stat:(s,n)=>{s.ext[key]=n;},desc:n=>description+' 強度 '+Math.max(1,n)+'/5。'};
}

const schoolStats=[
  ['耐力','maxHp',10,'最大生命 +',false],['疾行','speedMult',.015,'移動速度 +',true],
  ['護甲','armor',1,'護甲 +',false],['防禦','damageReduction',.012,'受到的傷害減少 ',true],
  ['洞察','critChance',.012,'暴擊率 +',true],['靈巧','pickupRadius',4,'拾取距離 +',false]
];
function passive(title,icon,entry) {
  const [name,key,step,display,percent]=entry;
  return {name:title+'・'+name,icon,maxRank:5,stat:(s,n)=>{s[key]+=step*n;},
    desc:n=>display+(percent?Math.round(step*Math.max(1,n)*1000)/10+'%':step*Math.max(1,n))+'。'};
}
function branches(move,tree) {
  const {name,id,icon}=move;
  return [
    {name:name+'・威力',desc:'提高單次命中傷害並縮短再次施放的間隔。',
      steps:[tree.sd('精準打擊',id,.07,3),tree.sc('熟練動作',id,.045,3),tree.sd('弱點貫通',id,.09,3)],
      final:tree.capMod('全力一擊',id,{dmg:.38,cd:.06})},
    {name:name+'・連發',desc:move.type==='single'?'縮短冷卻並延長攻擊距離。':'縮短冷卻並擴大打擊範圍。',
      steps:[tree.sc('快速準備',id,.05,3),tree.sa(move.type==='single'?'射程延伸':'範圍擴張',id,.065,3),tree.sd('連發訓練',id,.075,3)],
      final:tree.ic(tree.capMod('連續攻勢',id,{cd:.13,dmg:.14}),icon)}
  ];
}
export function installExtendedSkills(api) {
  const {register,make,cast,tree,buildSchool,learn,firstTopics,addNode}=api;
  for(const move of Object.values(moves)){
    const {id,name,icon,type,cd,tags,text}=move;
    register(id,name,icon,{type,cd,tags},level=>text+' 基礎威力 '+Math.round((1+.15*(level-1))*100)+'%。',key=>make(key,cd,(g,_level,w)=>cast(g,w,move),type));
  }
  for(const [job,ids] of Object.entries(firstAdditions)){
    ids.forEach((id,b)=>{
      firstTopics[job].push(id);
      // The first-job trees leave the fourth column of row zero free.
      addNode({id:job+'.'+b+'.expanded',job,branch:b,row:0,col:3,...tree.sd(moves[id].name+'修練',id,.08,3)});
    });
  }
  for(const [job,branchesForJob] of Object.entries(schools)){
    tree.trees(job,branchesForJob.map(([title,a,b])=>buildSchool(job,{
      name:title,icon:moves[a].icon,desc:moves[a].name+'、'+moves[b].name+'的專精。',
      skills:[a,b],paths:[...branches(moves[a],tree),...branches(moves[b],tree)],
      passives:[...schoolStats.map(entry=>passive(title,moves[a].icon,entry)),schoolSignature(title,moves[a].icon,a,b)]
    },learn)));
  }
}
