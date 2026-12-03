// Each awakening runs after its own successful cast (after the orbit for Call Spirits).
// Distances are in world units. Positions captured with point() stay on the ground if the target moves.
const rites={};
// Some cues belong to the return strike, trap detonation or actual guard contact.
const phaseSound=(sound,...variants)=>({sound,phaseSounds:[sound,...variants]});
function rite(id,name,fx,cue,text,cast,options={}) {
  const rules=[{text:rank=>name+'：'+text+'（此技能冷卻加速 +'+(5*rank)+'%）',mod:(mod,rank)=>{mod.cd+=.05*rank;}}];
  rites[id]={name,fx,text,cast,rules,extraFx:[],...(typeof cue==='string'?{sound:cue}:cue),...options};
}
const support={support:true};
const mark=(value,time)=>({mark:value,markTime:time});
const weaken=(value,time)=>({weaken:value,weakenTime:time});
const shield=(c,e,d,pct)=>{c.fx(c.player);c.hit(e,18,{knock:100},c.player);return d*(1-pct);};
const ward=(c,n,t)=>{c.arm(n,t);};
const ahead=(c,a,b,dist)=>c.step(a,c.towards(a,b),dist);

// Knight
rite('brandish_spear','雙翼騎陣','pc_brandish2','spear_boomerang','兩翼騎槍由側後交錯刺向前方，將陣線上的敵人擊退。',c=>{
  const p=c.point(c.target),a=c.towards(c.source,p);
  for(const side of [-1,1]){
    const wing=c.step(c.source,a+side*Math.PI/2,84),end=c.step(p,c.towards(wing,p),100);
    c.later(.18,()=>c.line(wing,end,28,24,{knock:110}));
  }
});
rite('charge_attack','鐵騎踏痕','pc_shield_charge','ef_shieldpress','騎乘衝鋒過後依實際移動距離留下最多三枚蹄印。三秒內踩到印記的追兵引發暈眩蹄震。',c=>{
  c.later(.21,()=>{
    const end=c.point(c.player);
    const length=c.distance(c.source,end),angle=c.towards(c.source,end);
    const prints=Math.min(3,Math.max(1,Math.ceil(length/60)));
    for(let i=1;i<=prints;i++){
      const p=c.step(c.source,angle,length*i/prints);
      c.trap(p,50,3,(_,pos)=>c.pulse(pos,70,17,{stun:.6}),'pc_pierce');
    }
  });
});
rite('pierce','破甲穿心','pc_pierce',phaseSound('ef_bash'),'槍尖釘住破甲位置。半秒內拉開約兩格，便從玩家目前的位置再度貫穿整條槍線；留在近身則回旋槍柄震退身旁敵人。',c=>{
  const p=c.point(c.target);
  c.sigil(p,.55);c.hit(c.target,12,mark(.18,4));
  c.later(.55,()=>{
    c.voice();if(c.distance(c.player,p)>=120)c.line(c.player,c.step(p,c.towards(c.player,p),100),25,43);
    else c.pulse(c.player,125,32,{knock:100},'pc_brandish2');
  });
});
rite('spear_boomerang','往復穿陣','pc_spearboomerang',phaseSound('nj_throw'),'幻槍貫穿前方，延遲後從盡頭飛回你當前的位置。',c=>{const p=ahead(c,c.source,c.target,380);c.line(c.source,p,24,23);c.later(.7,()=>{c.voice();c.line(p,c.player,36,31,{knock:70});});});
rite('auto_counter','反擊架勢','pc_new_counter_slash_new_counter_slash_new_counter_slash',phaseSound('ef_shieldpress'),'反擊後架起一次招架。再次受擊時減傷四成，震退攻擊者。',c=>ward(c,1,5),{onHurt:(c,e,d)=>{c.voice();return shield(c,e,d,.4);}});
rite('bowling_bash','連鎖撞擊','pc_bowling','bowling_bash','撞擊最多在四隻不同魔物間傳遞。若第一隻沒有下一個碰撞目標，彈回玩家方向並震退歸途上的敵人。',c=>c.chain(c.target,4,145,24,{knock:120},(_,last,n)=>{
  if(n===1)c.line(c.step(last,c.towards(c.source,last),32),c.player,35,23,{knock:85});
}));

// Crusader
rite('spear_quicken','迅槍殘影','pc_twohand','adrenaline','接下來三次直接命中會在目標後方追加一條穿刺。',c=>ward(c,3,10),{finishingHit:true,onHit:(c,e)=>c.line(c.player,ahead(c,c.player,e,360),18,24)});
rite('shield_charge','聖盾壁壘','pc_shield_charge',phaseSound('autocounter'),'衝鋒結束時架盾，盾震以實際停下的位置向外擴散。下一次受擊減傷六成並以盾擊震退攻擊者。',c=>{
  c.later(.16,()=>{c.pulse(c.player,110,21,{stun:.7});c.arm(1,5);});
},{onHurt:(c,e,d)=>{c.voice();return shield(c,e,d,.6);}});
rite('holy_cross','十字烙印','pc_holy_cross','ef_blessing','兩道聖痕在目標處交叉。敵人留在交點會遭兩次破防斬；一秒後自己踏入交點可獲得三秒聖盾減傷。',c=>{
  const p=c.aim;c.cross(p,120,22,23,mark(.15,4));c.sigil(p,1,'str_guardstance');
  c.later(1,()=>{if(c.distance(c.player,p)<=72*c.area){c.fx(c.player,'str_angelus');c.buff('reduction',.16,3);}});
});
rite('grand_cross','殉道聖壇','pc_cross','magnus','在施放處留下聖壇，連續三次審判。留在壇內每次恢復 2% 生命。',c=>{const altar=c.source;c.sigil(altar,1.65);c.repeat(3,.8,()=>{c.pulse(altar,130,19);if(Math.hypot(c.player.x-altar.x,c.player.y-altar.y)<=130*c.area)c.heal(.02);});});
rite('shield_boomerang','跳盾守護','str_guardstance',phaseSound('ef_endure'),'盾光在三個不同敵人之間跳躍。最後從實際命中處返回；接盾時可獲得三秒減傷。',c=>c.chain(c.target,3,185,25,{stun:.5},(_,last)=>{
  c.travel(last,c.player);c.later(.22,()=>{c.voice();c.fx(c.player);c.buff('reduction',.18,3);});
}));
rite('auto_guard','守衛裁決','str_counter','autocounter','建立兩層反震。受擊消耗一層，使該次傷害減少三成並暈眩身旁敵人。',c=>ward(c,2,10),{onHurt:(c,e,d)=>{c.pulse(c.player,115,18,{stun:.8});return d*.7;}});

// Wizard
rite('meteor_storm','隕星坑','pc_meteor3',phaseSound('hammerfall'),'命中點留下隕坑，兩圈震波向內牽引一般魔物。末次隕石只砸落坑心，暈眩仍在中心的敵人。',c=>{
  const p=c.aim;c.sigil(p,1.35,'pc_meteor1');
  c.repeat(2,.55,()=>{c.pull(p,150,95);c.pulse(p,145,16);});
  c.later(1.25,()=>{c.voice();c.pulse(p,75,38,{stun:1},'pc_meteor4');});
});
rite('fire_pillar','引火導線','pc_firepillar',phaseSound('ef_magnumbreak'),'從施法處通向敵方的路徑依序升起四根火柱，最後一柱將敵人定身。',c=>{const p=c.aim;c.trail(c.source,p,4,.16,52,21);c.later(.6,()=>{c.voice();c.pulse(p,82,17,{stun:.8},'pc_firepillarbomb');});});
rite('frost_nova','碎冰新星','str_freeze',phaseSound('ef_frostdiver2'),'先凍結近敵，再引爆仍留在原地的冰晶。被凍結的目標承受雙倍碎冰傷害。',c=>{const p=c.source;c.pulse(p,155,13,{freeze:1.4});c.later(.65,()=>{c.voice();c.fx(p,'pc_stormgust');for(const e of c.near(p,155))c.hit(e,e.freezeUntil>c.game.time?50:25);});});
rite('storm_gust','冰眼遷移','pc_stormgust','ef_frostdiver2','暴風雪的風眼跳向附近尚未造訪的敵人並緩速。沒有新目標時風眼停下，凝成一次冰牢；移動三次也會凝結。',c=>{
  const seen=new Set();let p=c.aim;
  function blow(i){
    const e=c.nearest(p,190,seen);
    if(e){seen.add(e);p=c.point(e);}
    if(!e||i===2){c.pulse(p,115,32,{freeze:1.3},'str_freeze');return;}
    c.pulse(p,100,19,{slow:1.4});c.later(.65,()=>blow(i+1));
  }
  blow(0);
});
rite('jupitel_thunder','磁弧接力','pc_lightning',phaseSound('ef_thunderstorm'),'雷球在最多五隻不同魔物間傳遞，每隻只受一次電擊。若第一隻沒有傳導對象，電弧沿路回充施法者，使其他技能冷卻縮短一秒。',c=>c.chain(c.target,5,160,27,{stun:.45},(_,p,n)=>{
  c.voice();if(n===1){c.travel(p,c.player,'str_lightning');c.recover(1);}
}));
rite('lord_of_vermilion','四極雷獄','str_pc_lord','magician_thunderstorm','在鎖定點四側布下雷極，雷擊先橫向、再縱向貫穿中心。留在十字中央最後再承受一次裁決。',c=>{const p=c.aim;for(let i=0;i<4;i++)c.sigil(c.step(p,i*Math.PI/2,125),.8,'str_lightning');c.later(.45,()=>c.line(c.step(p,0,-150),c.step(p,0,150),36,33));c.later(.8,()=>c.line(c.step(p,Math.PI/2,-150),c.step(p,Math.PI/2,150),36,33));c.later(1.15,()=>c.pulse(p,62,36,{stun:.9}));});

// Sage
rite('volcano','熔岩裂脈','pc_firewall1',phaseSound('ef_fireball'),'岩漿從腳下蔓延，終點留下可引燃的火口。三秒內第一隻踏入的敵人引爆火口，並讓站在附近的施法者獲得四秒增傷。',c=>{
  const p=c.aim;c.trail(c.source,p,3,.27,72,16);
  c.later(.7,()=>c.trap(p,87,3,(_,pos)=>{
    c.voice();c.pulse(pos,108,31,{burn:.20},'pc_firepillarbomb');
    if(c.distance(c.player,pos)<=108*c.area){c.fx(c.player,'str_firehit');c.buff('damage',.12,4);}
  }));
});
rite('deluge','回潮','str_waterhit',phaseSound('waves'),'退潮先將近敵推離並恢復 3% 生命，一秒後回潮把施放點附近的一般魔物拉回水心。趕回水心可再回復 3% 生命。',c=>{
  const p=c.source;
  c.pulse(c.player,155,16,{knock:120,slow:1.3});c.heal(.03);c.sigil(p,1.2);
  c.later(1.2,()=>{c.voice();c.pull(p,190,100);c.pulse(p,155,16,{slow:1.3});if(c.distance(c.player,p)<=90*c.area)c.heal(.03);});
},support);
rite('earth_spike','斷層矛','pc_earthhit','hammerfall','岩矛從目標向後延伸一條斷層。在施放後一秒踏上斷層起點，可使地刺從盡頭倒刺回來。',c=>{
  const p=c.aim,end=c.step(p,c.towards(c.source,p),195);
  c.sigil(p,1);c.trail(p,end,3,.21,66,19,{stun:.55});
  c.later(1,()=>{if(c.distance(c.player,p)<=75*c.area)c.line(end,p,32,29,{stun:.65},'str_stonecurse');});
});
rite('heavens_drive','地殼收束','pc_earthhit','ef_stonecurse','兩側斷層先將一般魔物擠向中央。延遲的大地震只在中央崩落，留下四秒衰弱。',c=>{
  const p=c.aim,a=c.towards(c.source,p)+Math.PI/2;
  for(const d of [-85,85])c.pulse(c.step(p,a,d),85,17);
  c.pull(p,185,135);c.sigil(p,.8,'str_stonecurse');
  c.later(.8,()=>c.pulse(p,90,38,weaken(.25,4)));
});
rite('hindsight','元素覆寫','str_concentration',phaseSound('ef_fireball','ef_icearrow2','ef_lightbolt'),'下三次直接命中依序附加火焰、冰結與雷電追擊。',c=>ward(c,3,12),{onHit:(c,e)=>{const i=c.game.buffValue('promotedDeityCharge');const fx=['str_lightning','str_freeze','str_firehit'][Math.min(2,i)];c.voice(['ef_lightbolt','ef_icearrow2','ef_fireball'][Math.min(2,i)]);c.fx(e,fx);c.hit(e,30,i===1?{freeze:1}:i===0?{stun:.7}:{burn:.25});}});
rite('abracadabra','雙重咒式','str_devil',phaseSound('ef_napalmbeat','heal'),'原咒語後再依生命施展附咒。低於半血時恢復 9% 生命，其餘時在三個敵人間引發重力連鎖。',c=>{if(c.game.hp<c.game.stats.maxHp*.5){c.voice('heal');c.fx(c.player,'str_angelus');c.heal(.09);}else{c.voice();c.chain(c.target,3,190,28,{stun:.9});}});

// Hunter
rite('blitz_beat','獵鷹折返','str_tracking',phaseSound('monster_feather_s'),'獵鷹留下攻擊標記，再從目標折返你身旁，沿途敵人皆受創。',c=>{const p=c.point(c.target);c.fx(p);c.hit(c.target,18,mark(.15,4));c.later(.48,()=>{c.voice();c.line(p,c.player,50,33);});});
function trackPrey(c,seconds){
  const prey=c.strongest(c.player,600);
  c.weapon.promotedPrey=prey;
  if(prey)c.sigil(prey,seconds,'str_tracking',()=>c.available(prey)&&c.weapon.promotedPrey===prey&&c.game.buffValue('promotedDeityCharge')>0);
  return prey;
}
rite('detecting','狩獵號令','str_tracking',phaseSound('hunter_blitzbeat'),'獵鷹鎖定範圍內最強敵人，八秒內首次直接打中被追蹤者才會從兩翼追擊。若獵物先倒下，號令可轉向場上最強敵人。',c=>{
  c.arm(1,8);const e=trackPrey(c,8);
  if(e)c.hit(e,10,mark(.23,5));
},{restore:trackPrey,finishingHit:true,accept:(c,e)=>{
  if(c.weapon.promotedPrey===e)return true;
  if(c.available(c.weapon.promotedPrey))return false;
  return trackPrey(c,8)===e;
},onHit:(c,e)=>{
  c.voice();c.weapon.promotedPrey=null;
  const p=c.point(e),a=c.towards(c.player,p);
  for(const side of [-1,1])c.line(c.step(c.player,a+side*Math.PI/2,75),p,24,24);
}});
rite('claymore_trap','連鎖雷區','pc_claymore',phaseSound('ef_magnumbreak'),'在目標與兩翼各佈一枚可見地雷。四秒內每枚各自感應踩踏才引爆並向外擊退，可引不同批敵人踩雷。',c=>{
  const p=c.aim,a=c.towards(c.source,p)+Math.PI/2;
  for(const d of [-95,0,95])c.trap(c.step(p,a,d),55,4,(_,pos)=>{c.voice();c.pulse(pos,88,24,{knock:115});},'str_tracking');
});
rite('sandman','夢境陷阱','pc_sandman',phaseSound('ef_napalmbeat'),'夢沙形成兩段陷阱。四秒內首隻踩入者啟動沙漏，緩速附近敵人；一秒後仍留在沙圈內才會受夢魘打擊與衰弱。',c=>{
  c.trap(c.aim,92,4,(_,p)=>{
    c.pulse(p,120,12,{slow:1.5});c.sigil(p,1);
    c.later(1,()=>{c.voice();c.pulse(p,120,30,weaken(.3,3),'str_devil');});
  });
});
rite('beast_strafing','狩王雙矢','str_tracking','attack_bow1','在最強獵物身上留下獵印。首矢先壓制，半秒後若與獵物相隔約兩格以上，終矢沿瞄準線貫穿；近身則放出擊退箭爭取距離。',c=>{
  const e=c.strongest(c.player,620)||c.target;
  c.sigil(e,.55);c.hit(e,18,{slow:1});
  c.later(.55,()=>{if(!c.available(e))return;
    if(c.distance(c.player,e)>=120)c.line(c.player,c.step(e,c.towards(c.player,e),110),20,e.def.boss||e.elite?48:35);
    else{c.travel(c.player,e);c.hit(e,28,{knock:150},c.player);}
  });
});
rite('phantasmic_arrow','三叉幻矢','str_windhit2','ef_firearrow','幻矢分成三道，沿扇面貫穿目標，近距離敵人可同時被多道命中。',c=>{const a=c.towards(c.source,c.target);for(const da of [-.25,0,.25])c.line(c.source,c.step(c.source,a+da,410),17,23,{knock:72});});

// Bard and Dancer share the performer skill tree.
rite('arrow_vulcan','安可終奏','str_dkb1','arrowstorm','安可的前兩拍向獵物補箭。若獵物倒下便改換一隻目標；第三拍沿玩家當時與獵物的連線射出可貫穿整排的終奏。',c=>{
  let prey=c.target;
  c.repeat(3,.28,i=>{if(!c.available(prey))prey=c.nearest(c.player,540);if(!prey)return;
    if(i===2)c.line(c.player,c.step(prey,c.towards(c.player,prey),120),24,32,{},'str_windhit2');
    else{c.travel(c.player,prey);c.hit(prey,18);}
  });
});
rite('dissonance','逆相聲波','str_loud','mc_loud','逆相音波從外拍向施放點聚攏，一般魔物會被兩拍音浪向內牽引，最後一拍只在中心爆出暈眩重音。',c=>{
  const p=c.source;c.repeat(2,.38,i=>{c.pull(p,200-i*42,80);c.pulse(p,200-i*42,16);});
  c.later(.8,()=>c.pulse(p,82,31,{stun:1},'pc_stun'));
});
rite('lullaby','夢醒和絃','pc_sandman','bell_ding','催眠曲在起唱處留下夢境。終止和絃時，還在圈內的魔物衰弱；演奏者也留在圈內則回收一次其他技能冷卻。',c=>{
  const p=c.source;c.sigil(p,1.5);c.later(1.5,()=>{
    c.pulse(p,185,32,weaken(.3,4));if(c.distance(c.player,p)<=110*c.area){c.fx(c.player,'pc_magnificat');c.recover(1);}
  });
});
rite('lokis_veil','沉默巡演','str_devil','bell_toll','沉默帷幕隨演奏者移動。首次進入帷幕的敵人致盲；移出再進可再次觸發，一直留在帷幕內不會反覆觸發。',c=>{
  let inside=new Set();c.sigil(c.player,2.6);
  c.repeat(6,.5,()=>{
    const now=new Set(c.near(c.player,112));
    for(const e of now)if(!inside.has(e)){c.fx(e,'str_dust');c.hit(e,21,{blind:1.5});}
    inside=now;
  });
});
rite('drum_battlefield','進軍三拍','str_loud','mc_loud','前兩拍的鼓聲隨身推開敵人。第三拍朝起唱處到當前位置的行進方向打出貫穿鼓波；原地演奏則改為縮短其他技能一秒冷卻。',c=>{
  c.repeat(2,.5,i=>c.pulse(c.player,85+i*40,15,{knock:50}));
  c.later(1.05,()=>{
    if(c.distance(c.source,c.player)>=48)c.line(c.source,c.step(c.player,c.towards(c.source,c.player),160),55,31,{knock:100});
    else{c.fx(c.player,'pc_magnificat');c.recover(1);}
  });
});
rite('siegfried','英雄頌','str_angelus',phaseSound('bell_ding'),'接下來兩次受擊化為守護和絃，各減傷 35% 並恢復 2% 生命。',c=>ward(c,2,12),{onHurt:(c,e,d)=>{c.voice();c.fx(c.player);c.heal(.02);return d*.65;}});

// Priest
rite('sanctuary','朝聖之路','pc_sanctuary',phaseSound('ef_blessing'),'在腳下與施放時的敵人之間展開三座聖泉。站在泉旁時每座可恢復 3% 生命。',c=>{const end=c.aim||c.source;c.repeat(3,.55,i=>{const p={x:c.source.x+(end.x-c.source.x)*i/2,y:c.source.y+(end.y-c.source.y)*i/2};if(i===2)c.voice();c.pulse(p,88,21);if(Math.hypot(c.player.x-p.x,c.player.y-p.y)<=88*c.area)c.heal(.03);});},support);
rite('safety_wall','聖壁反照','str_energycoat',phaseSound('ef_signum'),'障壁之外再留下兩次反照。真正受擊時減傷 40%，並在攻擊者腳下展開聖光。',c=>ward(c,2,15),{onHurt:(c,e,d)=>{c.voice();c.pulse(e,90,24);return d*.6;}});
rite('benedictio','洗禮聖印','pc_benedictio','ef_blessing','洗禮聖印傳遞給最多三隻敵人並標記弱點。最後一枚聖印落回地面，三秒內踏入可回復 4% 生命。',c=>c.chain(c.target,3,210,16,mark(.22,5),(_,p)=>{
  let open=true;c.sigil(p,3,'pc_sanctuary',()=>open);
  c.repeat(7,.5,()=>{if(open&&c.distance(c.player,p)<=70*c.area){open=false;c.fx(c.player,'str_angelus');c.heal(.04);}});
}));
rite('magnus_exorcismus','雙重驅魔陣','pc_magnus',phaseSound('turn_undead'),'十字陣先在目標處展開，再於你腳下重現。兩陣交會處可以連續命中。',c=>{c.cross(c.aim,135,28,24);c.later(1,()=>{c.voice();c.cross(c.player,130,28,22);});});
rite('impositio','聖槌加護','pc_impositio',phaseSound('hammerfall'),'三次直接命中各消耗一枚聖印。前兩印落槌定身，最後一印在目標背後打出一道貫穿的聖槌衝擊。',c=>ward(c,3,12),{onHit:(c,e)=>{
  c.voice();if(c.game.buffValue('promotedDeityCharge')){c.fx(e,'str_holyhit');c.hit(e,23,{stun:.65});}
  else c.line(c.player,c.step(e,c.towards(c.player,e),140),32,35,{knock:80},'str_holyhit');
}});
rite('magnificat','聖歌回響','pc_magnificat','bell_toll','四拍聖歌各使其他技能冷卻縮短半秒。留在起唱處附近每拍恢復 1% 生命。',c=>{const p=c.source;c.sigil(p,2.5);c.repeat(4,.8,()=>{c.fx(p);c.recover(.5);if(Math.hypot(c.player.x-p.x,c.player.y-p.y)<140)c.heal(.01);});},support);

// Monk
rite('call_spirits','離體氣彈','str_dkhit','ef_soulstrike','繞身氣彈散去時，最多三顆氣彈分別追擊不同魔物。只有一個目標時，氣彈折返自身；回彈時仍在起點附近便回復 3% 生命。',c=>{
  const foes=c.near(c.player,400).sort((a,b)=>c.distance(c.player,a)-c.distance(c.player,b)).slice(0,3);
  c.repeat(foes.length,.18,i=>{const e=foes[i];if(!c.available(e))return;
    c.travel(c.player,e);c.hit(e,29);
    if(foes.length===1){const p=c.point(e);c.later(.3,()=>{c.travel(p,c.source);if(c.distance(c.player,c.source)<=70){c.fx(c.player,'str_angelus');c.heal(.03);}});}
  });
});
rite('finger_offensive','氣脈透勁','str_dkb1','hit_fist2','內勁標住最強敵人，隔壁的魔物會被吐出的氣彈打中。若目標孤立，氣彈回到施放者並縮短其他技能一秒冷卻。',c=>{
  const e=c.strongest(c.player,480)||c.target;c.sigil(e,.7);c.hit(e,24,weaken(.2,3));
  c.later(.7,()=>{
    if(!c.available(e))return;
    const next=c.nearest(e,180,new Set([e]));
    if(next)c.line(e,c.step(next,c.towards(e,next),65),24,34);
    else{c.travel(e,c.player);c.fx(c.player,'str_concentration');c.recover(1);}
  });
});
rite('chain_combo','截拳連式','str_counter',phaseSound('ef_bash'),'掌勁牽引出下一招，下一次直接命中引爆一記重拳並使其他技能冷卻縮短一秒。',c=>ward(c,1,6),{finishingHit:true,onHit:(c,e)=>{c.voice();c.pulse(e,82,37,{knock:80});c.recover(1);}});
rite('combo_finish','寸勁崩山','str_dkhit','hit_fist4','拳勁穿過目標向後傳遞，三處拳印依序爆發。若親自追到最後一印附近，額外縮短其他技能一秒冷卻。',c=>{
  const p=c.aim,end=c.step(p,c.towards(c.source,p),150);
  c.sigil(end,.95,'str_counter');c.trail(p,end,3,.22,66,22,{knock:75});
  c.later(.95,()=>{if(c.distance(c.player,end)<=80*c.area){c.fx(c.player,'str_concentration');c.recover(1);}});
});
rite('fury','羅剎勢','str_guardstance',phaseSound('ef_soulstrike'),'接下來四次直接命中會汲取氣血。每擊恢復 1% 生命，最後一擊震開身旁敵人。',c=>ward(c,4,12),{finishingHit:true,onHit:(c,e)=>{c.voice();c.fx(e);c.heal(.01);if(!c.game.buffValue('promotedDeityCharge'))c.pulse(c.player,160,34,{knock:150});}});
rite('asura_strike','終焉一擊','str_setsudan','hit_fist4','修羅殘影鎖定最強獵物。半秒內獵物跌破四成生命便落下處決拳；若仍然健在則打出衰弱重拳。獵物提前倒下時，氣勁回身縮短其他技能一秒冷卻。',c=>{
  const e=c.strongest(c.player,500)||c.target,p=c.point(e);c.sigil(e,.5);
  c.later(.5,()=>{if(!c.available(e)){c.travel(p,c.player);c.recover(1);return;}
    c.fx(e,'pc_bowling');const execute=e.hp<e.maxHp*.4;
    c.hit(e,execute?93:49,execute?{stun:1}:weaken(.22,4));
  });
});

// Assassin
rite('sonic_blow','殘影八刃','pc_sonicblow',phaseSound('ef_dancingknife'),'殘影在原目標連刺四次，再從目標背面斬回玩家當時的位置。繞至側面可改變回斬路徑。',c=>{const p=c.point(c.target);c.barrage(c.target,4,.09,12);c.later(.46,()=>{c.voice();c.line(c.step(p,c.towards(c.source,p),80),c.player,27,31);});});
rite('grimtooth','地牙夾擊','str_invenom','ef_poisonattack','兩側毒牙沿斜線會合在目標身上。站在交點時會受到兩路毒傷。',c=>{const p=c.point(c.target),a=c.towards(c.source,p);for(const side of [-1,1])c.line(c.step(c.source,a+side*Math.PI/2,110),p,25,26,{poison:6});});
rite('enchant_poison','猛毒催化','str_venomsplasher','ef_venomsplasher','武器帶有三枚毒牙。打中未中毒目標會植毒；打中已中毒的獵物則把毒液噴向後方，污染同一直線的魔物。',c=>ward(c,3,12),{onHit:(c,e)=>{
  if(e.poisonUntil>c.game.time)c.line(c.player,c.step(e,c.towards(c.player,e),120),24,29,{poison:5});
  else{c.fx(e,'str_invenom');c.hit(e,22,{poison:7});}
}});
rite('venom_dust','擴散毒霧','pc_venomdust','ef_poisonattack','毒霧在原地擴張，首次接觸只會染毒。已染毒的敵人留在霧裡直到最後一拍，才會被毒爆並致盲。',c=>{
  const p=c.aim,coated=new Set();c.sigil(p,2.4);
  c.repeat(4,.75,i=>{c.fx(p);for(const e of c.near(p,55+i*34)){
    if(!coated.has(e)){coated.add(e);c.hit(e,15,{poison:5});}
    else if(i===3){c.fx(e,'str_venomsplasher');c.hit(e,33,{blind:1.5});}
  }});
});
rite('cloaking','破隱刺殺','str_devil',phaseSound('sonicblow'),'破隱第一擊留下一道影分身，由敵人身後向玩家方向割開退路並標記線上目標。玩家原地或繞側，均能改變斬線。',c=>ward(c,1,9),{finishingHit:true,onHit:(c,e)=>{
  c.voice();const p=c.point(e),behind=c.step(p,c.towards(c.player,p),75);
  c.fx(behind,'pc_sonicblow');c.line(behind,c.player,32,43,mark(.2,4),'pc_sonicblow');
}});
rite('venom_knife','跳刃淬毒','str_invenom','attack_dagger','毒刀在最多四隻敵人間跳躍。若首個目標孤立，毒刀返回玩家位置並毒傷回程線上的敵人。',c=>c.chain(c.target,4,148,19,{poison:7},(_,p,n)=>{
  if(n===1)c.line(c.step(p,c.towards(c.player,p),30),c.player,22,21,{poison:5});
}));

// Rogue
rite('back_stab','影縫','str_dkhit',phaseSound('ef_dancingknife'),'將受害者釘在原地，稍後刺穿該處。仍停在影縫上的敵人承受終結一刺。',c=>{const p=c.aim;c.sigil(p,.7);c.hit(c.target,18,{stun:.9});c.later(.7,()=>{c.voice();c.pulse(p,56,52);});});
rite('raid','煙幕游擊','str_dust','ef_hiding','在施放地留下兩次致盲煙幕，自己則在三秒內獲得移速。',c=>{const p=c.source;c.sigil(p,1.15);c.buff('speed',.25,3);c.repeat(2,1.1,()=>c.pulse(p,155,22,{blind:1.6}));});
rite('divest_weapon','奪刃反制','pc_strip_weapon',phaseSound('nj_throw'),'以最強敵人的攻擊削弱換取自身短暫增傷，再擲回奪取的刀刃。',c=>{const e=c.strongest(c.player,520)||c.target;c.fx(e);c.hit(e,14,weaken(.4,5));c.buff('damage',.18,4);c.later(.6,()=>{if(c.available(e)){c.voice();c.line(c.player,e,20,32);}});});
rite('intimidate','綁架伏擊','str_provoke','swordman_provoke','綁架後在目標身上佈下繩結。半秒後從施放者的位置收繩，讓沿線的一般魔物向目標聚攏，再伏擊落點。',c=>{
  const p=c.aim;c.sigil(p,.7);c.hit(c.target,14,{stun:1.1});
  c.later(.5,()=>{c.line(c.player,p,35,18);c.pull(p,120,120);});
  c.later(.85,()=>c.pulse(p,67,29,{stun:.5},'str_dkhit'));
});
rite('steal_coin','金幣誘餌','pc_steal_coin',phaseSound('ef_coin2'),'接下來兩次直接命中把金幣誘餌丟在受害者腳下。一般魔物會朝誘餌靠攏，玩家可拾取每次掉落的兩枚戰鬥金幣。',c=>{c.fx(c.target);c.arm(2,8);},{finishingHit:true,onHit:(c,e)=>{
  const p=c.point(e);c.voice();c.fx(p);c.game.dropPickup('zeny',p.x,p.y,2);c.pull(p,150,85);
}});
rite('graffiti','塗鴉封街','str_dust','ef_steal','將目標處塗成十字封鎖線，兩秒後再啟動一次，標記踩線的敵人。',c=>{const p=c.aim;c.sigil(p,2);c.repeat(2,2,()=>c.cross(p,128,26,22,mark(.2,3)));});

// Blacksmith
rite('axe_tornado','雙環旋斧','pc_new_axetornado_new_axetornado_new_axetornado','hammerfall','內環在施放點留下，外環隨你移動。兩環交會時敵人可承受兩次打擊。',c=>{const p=c.source;c.repeat(3,.47,()=>{c.pulse(p,72,17);c.pulse(c.player,145,16,{knock:46},'pc_new_axetornado_new_axetornado_bottom_new_axetornado_bottom');});});
rite('axe_boomerang','迴斧研磨','pc_new_axeboomerang_new_axeboomerang_hit_new_axeboomerang_hit','spear_boomerang','在回力斧折返處研磨三次，接著回到你當前位置並貫穿沿途敵人。',c=>{const p=c.point(c.target);c.repeat(3,.2,()=>c.pulse(p,73,16));c.later(.75,()=>c.line(p,c.player,30,33));});
rite('weapon_perfection','武器刻印','pc_weaponperfection',phaseSound('hammerfall'),'三次直接命中為打鐵節拍。前兩次在獵物身上鍛下破甲印，第三次從施放者向目標揮出鍛壓衝擊線。以菁英或首領為鍛壓目標時整條線威力提高。',c=>ward(c,3,12),{onHit:(c,e)=>{
  if(c.game.buffValue('promotedDeityCharge')){c.fx(e);c.hit(e,18,mark(.12,3));return;}
  c.voice();c.line(c.player,c.step(e,c.towards(c.player,e),100),36,e.def.boss||e.elite?48:33,{knock:85},'pc_bowling');
}});
rite('rush_quake','震源遷移','pc_new_rush_quake_new_rush_quake_hit_new_rush_quake_hit',phaseSound('bowling_bash'),'將餘震逐段推向目標，留下可見震央。三秒內有敵人踏回震央，才會引爆最後一次地震並暈眩。',c=>{
  const p=c.aim;c.trail(c.source,p,3,.32,80,18);
  c.later(.85,()=>c.trap(p,85,3,(_,pos)=>{c.voice();c.pulse(pos,112,30,{stun:1.2});},'str_stonecurse'));
});
rite('greed','磁力熔爐','pc_cartrevolution','ef_coin2','三次磁力脈衝吸引戰場上的經驗寶石與戰利品，同時使近敵減速。',c=>c.repeat(3,.65,()=>{c.game.vacuum();c.pulse(c.player,110,15,{slow:1});}));
rite('ore_discovery','礦脈崩落','pc_earthhit','hammerfall','地震打開一處露天礦脈。三秒內親自踏進礦脈可取出兩枚戰鬥金幣並震開身旁魔物；逾時礦脈崩落。',c=>{
  const p=c.aim;c.pulse(p,88,22);let open=true;c.sigil(p,3,'pc_steal_coin',()=>open);
  c.repeat(7,.5,i=>{if(!open)return;
    if(c.distance(c.player,p)<=70*c.area){open=false;c.game.dropPickup('zeny',p.x,p.y,2);c.pulse(c.player,110,20,{knock:90});}
    else if(i===6){open=false;c.pulse(p,75,24,{slow:1});}
  });
});

// Alchemist
rite('acid_terror','腐蝕傳導','str_bubble2','ef_poisonattack','強酸在三隻敵人間傳導，侵蝕護甲並削弱攻擊。孤立目標則在腳下留下殘酸，三秒內踩在酸液上的敵人會再引爆一次。',c=>c.chain(c.target,3,136,20,{...weaken(.2,4),...mark(.18,4)},(_,p,n)=>{
  if(n===1)c.trap(p,70,3,(_,pos)=>c.pulse(pos,80,24,weaken(.2,3)),'str_bubble1');
}));
rite('demonstration','烈焰封鎖','pc_firewall2',phaseSound('fire_pillar'),'在目標兩側點燃酒精，兩道火線輪流掃過中央。',c=>{const p=c.aim,a=c.towards(c.source,p)+Math.PI/2,left=c.step(p,a,-120),right=c.step(p,a,120);c.trail(left,right,3,.22,70,18,{burn:.25});c.later(.95,()=>{c.voice();c.trail(right,left,3,.22,70,18,{burn:.25});});});
rite('call_homunculus','生命體協攻','str_tracking',phaseSound('water_spray'),'四次直接命中可指揮生命體。單獨面對目標時噴吐生命泡並回復主人生命；附近另有魔物時，泡泡改跳向第二隻並緩速。',c=>ward(c,4,15),{finishingHit:true,onHit:(c,e)=>{
  c.voice();const next=c.nearest(e,140,new Set([e]));
  if(next){c.travel(e,next,'str_bubble1');c.hit(next,24,{slow:1.2});}
  else{c.travel(e,c.player,'str_bubble1');c.hit(e,19);c.heal(.01);}
}});
rite('summon_flora','根網','str_stonecurse','monster_plant','魔花從腳下伸根。第一波踏進根網的敵人減速；第二波仍在網裡才會被拉回根心並遭纏縛。',c=>{
  const p=c.source;c.sigil(p,1.75);
  const rooted=new Set();
  c.repeat(3,.8,i=>{c.fx(p);if(i===2)c.pull(p,155,80);for(const e of c.near(p,90+i*35)){
    if(!rooted.has(e)){rooted.add(e);c.hit(e,13,{slow:1.5});}
    else if(i===2){c.travel(e,p);c.hit(e,26,{stun:1.2});}
  }});
});
rite('potion_pitcher','緩釋藥劑','str_bubble3',phaseSound('water_spray'),'藥瓶落地變成四拍藥泉。留在泉邊每拍恢復 2% 生命；離開的拍數留在泉中，結束前回到泉邊可一起領取。',c=>{
  const p=c.source;let bank=0;c.sigil(p,3.1);
  c.repeat(4,1,()=>{bank++;c.fx(p);if(c.distance(c.player,p)<=90*c.area){
    c.voice();c.fx(c.player,'str_bubble4');c.heal(.02*bank);bank=0;
  }});
},support);
rite('chemical_protection','中和藥膜','str_energycoat','ef_detoxication','藥膜能中和接下來兩次來襲攻擊的一半傷害，並使攻擊者虛弱。',c=>ward(c,2,12),{onHurt:(c,e,d)=>{c.fx(e,'str_bubble1');c.hit(e,14,weaken(.22,3));return d*.5;}});

// Star Gladiator
rite('warmth_sun','日輪行道','pc_solar_burst_solar_burst',phaseSound('fire_pillar'),'移動時日輪在前一個位置留下火種，踩入的魔物觸發一次火環；若留在原地，日輪直接環繞護身。共三拍。',c=>{
  let prev=c.source;c.repeat(3,.85,()=>{
    if(c.distance(prev,c.player)>=45)c.trap(prev,68,2.5,(_,p)=>{c.voice();c.pulse(p,98,25,{burn:.20});});
    else{c.voice();c.pulse(c.player,95,21,{burn:.20});}
    prev=c.point(c.player);
  });
});
rite('solar_burst','雙日交輝','pc_solar_burst_solar_burst','ef_fireball','以目標與施放地為兩個日核。兩處先後爆發，再以日光連線灼擊。',c=>{const p=c.point(c.target);c.pulse(p,85,25);c.later(.48,()=>{c.pulse(c.source,85,25);c.line(c.source,p,27,22);});});
rite('full_moon_kick','月相迴轉','pc_fullmoon_kick_fullmoon_kick',phaseSound('ef_dancingknife'),'月輪先向外推開近敵，再在更遠的環帶造成額外傷害。立於內圈可避開第二擊。',c=>{const p=c.source;c.pulse(p,100,24,{knock:160});c.later(.55,()=>{c.voice();for(let i=0;i<4;i++)c.fx(c.step(p,i*Math.PI/2,142*c.area));for(const e of c.near(p,205))if(Math.hypot(e.x-p.x,e.y-p.y)>75*c.area)c.hit(e,43);});});
rite('new_moon_kick','月影落點','pc_newmoon_kick_newmoon_kick',phaseSound('ef_hiding','ef_bash'),'月影留在獵物原先的位置。半秒後若已離開月影，它會落下重踏斷後；站在影中則把它收回，取得三秒迴避並縮短其他技能一秒。',c=>{
  const p=c.aim;c.sigil(p,.7);
  c.later(.7,()=>{if(c.distance(c.player,p)<=70*c.area){c.voice();c.fx(c.player,'str_guardstance');c.buff('flee',.25,3);c.recover(1);}
    else{c.voice('ef_bash');c.pulse(p,110,43,{stun:.8});}
  });
});
rite('falling_star','流星導引','pc_falling_star_falling_star',phaseSound('ef_fireball'),'三顆流星追蹤最強敵人。每一顆先在當下位置留下可見落點，稍後命中該地；獵物倒下時改鎖下一個最強的敵人。',c=>{
  let e=c.strongest(c.player,620)||c.target;
  c.repeat(3,.65,()=>{if(!c.available(e))e=c.strongest(c.player,620);if(!e)return;
    const p=c.point(e);c.sigil(p,.4,'str_tracking');c.later(.4,()=>{c.voice();c.pulse(p,76,24);});
  });
});
rite('union','日月星三相','str_angelus','ef_rageburst','依序引燃日輪、恢復 5% 生命並在三個敵人之間傳遞星火。',c=>{c.pulse(c.player,125,28,{burn:.30},'pc_solar_burst_solar_burst');c.later(.75,()=>{c.fx(c.player,'pc_fullmoon_kick_fullmoon_kick');c.heal(.05);});c.later(1.5,()=>c.chain(c.game.nearestEnemy(520),3,150,26));});

// Soul Linker
rite('esma','靈魂織網','str_dkb1',phaseSound('ef_napalmbeat'),'靈箭在四個不同敵人間織網，沿途標記弱點。若附近沒有第二個目標，靈線接回玩家並穿透兩者之間的敵人。',c=>c.chain(c.target,4,170,21,mark(.16,4),(_,p,n)=>{
  c.voice();if(n===1)c.line(c.step(p,c.towards(c.player,p),25),c.player,25,24,mark(.16,4));
}));
rite('estin','迴靈風道','str_windhit2','ef_steal','靈風先推開目標，再從前方逆向掃回，命中回程的敵人會減速。',c=>{const p=ahead(c,c.source,c.target,330);c.line(c.source,p,38,23,{knock:145});c.later(.65,()=>c.line(p,c.player,58,28,{slow:2}));});
rite('estun','靈縛','pc_stun',phaseSound('ef_stonecurse'),'在最強敵人身上留下可見靈鎖。仍被暈眩的目標會承受較重碎鎖一擊；能抵抗暈眩的首領則將靈鎖傳回玩家並取得三秒減傷。',c=>{
  const e=c.strongest(c.player,620)||c.target;c.sigil(e,.55);c.hit(e,18,{stun:1.2});
  c.later(.55,()=>{if(!c.available(e))return;
    c.voice();c.fx(e,'str_dkhit');const bound=e.stunUntil>c.game.time;c.hit(e,bound?48:25);
    if(!bound&&e.def.boss){c.travel(e,c.player,'str_guardstance');c.buff('reduction',.15,3);}
  });
});
rite('kaizel','返魂燈','str_angelus',phaseSound('ef_endure','heal'),'留下守命燈。下次受擊且生命低於一半時恢復 12% 生命。其餘情況則使該擊減傷四成。',c=>ward(c,1,28),{onHurt:(c,e,d)=>{c.fx(c.player);if(c.game.hp<c.game.stats.maxHp*.5){c.voice('heal');c.heal(.12);return d;}c.voice();return d*.6;}});
rite('kaahi','魂息反哺','str_bubble4',phaseSound('ef_soulstrike'),'接下來三次受擊各恢復 2% 最大生命，並讓攻擊者承受一次靈魂反噬。',c=>ward(c,3,12),{onHurt:(c,e,d)=>{c.voice();c.fx(c.player);c.heal(.02);c.fx(e,'str_devil');c.hit(e,23);return d;}});
rite('kaupe','靈衛還擊','str_guardstance','ef_angelus','迴避護符之外再召來一次靈衛。真正受擊時將傷害減半並擊退周圍所有敵人。',c=>ward(c,1,20),{onHurt:(c,e,d)=>{c.pulse(c.player,145,27,{knock:160});return d*.5;}});

// Secondary phases use additional original STRs. Only the selected awakening is preloaded.
const secondaryArt={
  jupitel_thunder:['str_lightning'], earth_spike:['str_stonecurse'],
  arrow_vulcan:['str_windhit2'], drum_battlefield:['pc_magnificat'], combo_finish:['str_counter','str_concentration'],
  enchant_poison:['str_invenom'], new_moon_kick:['str_guardstance'],
  charge_attack:['pc_pierce'], pierce:['pc_brandish2'], holy_cross:['str_guardstance','str_angelus'],
  meteor_storm:['pc_meteor1','pc_meteor4'], storm_gust:['str_freeze'], volcano:['pc_firepillarbomb','str_firehit'],
  heavens_drive:['str_stonecurse'], claymore_trap:['str_tracking'], sandman:['str_devil'],
  dissonance:['pc_stun'], lullaby:['pc_magnificat'], lokis_veil:['str_dust'],
  benedictio:['pc_sanctuary','str_angelus'], call_spirits:['str_angelus'], finger_offensive:['str_concentration'],
  venom_dust:['str_venomsplasher'], intimidate:['str_dkhit'], weapon_perfection:['pc_bowling'],
  rush_quake:['str_stonecurse'], ore_discovery:['pc_steal_coin'], acid_terror:['str_bubble1'],
  potion_pitcher:['str_bubble4'], falling_star:['str_tracking'],
  fire_pillar:['pc_firepillarbomb'], frost_nova:['pc_stormgust'], lord_of_vermilion:['str_lightning'],
  hindsight:['str_lightning','str_freeze','str_firehit'], abracadabra:['str_angelus'],
  impositio:['str_holyhit'], asura_strike:['pc_bowling'], cloaking:['pc_sonicblow'],
  axe_tornado:['pc_new_axetornado_new_axetornado_bottom_new_axetornado_bottom'],
  call_homunculus:['str_bubble1'], chemical_protection:['str_bubble1'],
  union:['pc_solar_burst_solar_burst','pc_fullmoon_kick_fullmoon_kick'], estun:['str_dkhit','str_guardstance'],kaahi:['str_devil']
};
for (const [id,keys] of Object.entries(secondaryArt)) rites[id].extraFx=keys;
export const promotedRites=rites;
