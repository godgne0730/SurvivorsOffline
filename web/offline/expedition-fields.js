// Classic regional populations are in provenance/expedition-sources-53.json.
// Combat stats match the expedition level band. Desktop attributes use monster-attributes.js.
export const fieldMonsters = [
  {id:'lude',name:'南瓜魂',level:86,hp:4450,speed:70,damage:54,exp:65,radius:13,undead:true},
  {id:'quve',name:'萬聖魔',level:86,hp:5100,speed:77,damage:57,exp:68,radius:15,undead:true},
  {id:'hylozoist',name:'兔斯拉',level:87,hp:7100,speed:91,damage:66,exp:72,radius:14},
  {id:'disguise',name:'假面鬼',level:87,hp:9400,speed:81,damage:75,exp:79,radius:17},
  {id:'gibbet',name:'鬼娃樹',level:88,hp:13750,speed:64,damage:91,exp:90,radius:20},
  {id:'dullahan',name:'無顱武士',level:89,hp:19600,speed:98,damage:108,exp:105,radius:23,undead:true},
  {id:'loli_ruri',name:'銀月魔女',level:88,hp:440000,speed:99,damage:118,exp:1550,radius:26,boss:'mini'},
  {id:'bloody_murderer',name:'嗜血怪人',level:89,hp:630000,speed:107,damage:139,exp:2200,radius:27,boss:'mini'},
  {id:'lord_of_death',name:'死靈騎士',level:90,hp:5650000,speed:109,damage:155,exp:6850,radius:40,boss:'mvp'},
  {id:'dragon_egg',name:'龍蛋',level:86,hp:6500,speed:0,damage:0,exp:67,radius:15},
  {id:'novus',name:'諾博斯',level:86,hp:4650,speed:93,damage:53,exp:65,radius:14},
  {id:'novus_',name:'黃諾博斯',level:86,hp:4900,speed:98,damage:56,exp:68,radius:14},
  {id:'ferus_',name:'綠貝勒斯',level:87,hp:8750,speed:87,damage:74,exp:80,radius:21},
  {id:'ferus',name:'紅貝勒斯',level:88,hp:11000,speed:89,damage:83,exp:86,radius:22},
  {id:'acidus_',name:'灰俄希托斯',level:89,hp:15700,speed:94,damage:95,exp:97,radius:23},
  {id:'acidus',name:'俄希托斯',level:89,hp:19700,speed:92,damage:108,exp:107,radius:24},
  {id:'hydro',name:'三頭龍',level:89,hp:590000,speed:100,damage:132,exp:1950,radius:31,boss:'mini'},
  {id:'detale',name:'迪塔勒泰晤勒斯',level:90,hp:5800000,speed:104,damage:158,exp:7000,radius:41,boss:'mvp'}
];

const regionalRun = {runLength:540,jobCap:50,jobExp:1,gemExp:.94,bossLull:12,
  ramp:{hp:.046,damage:.145,gems:.55,full:450,early:{hp:.22,until:65}}};
function wave(from,to,perSecond,maxAlive,pool){return {from,to,perSecond,maxAlive,pool};}

export const fields86 = {
  niflheim:{
    ...regionalRun,map:'niflheim',bgm:'niflheim',start:[199,131],
    waves:[
      wave(0,60,1.2,32,['lude','quve','lude']),
      wave(60,150,2,52,['lude','quve','hylozoist']),
      wave(150,240,2.7,68,['quve','hylozoist','disguise']),
      wave(240,330,3.55,82,['hylozoist','disguise','gibbet']),
      wave(330,435,4.6,95,['disguise','gibbet','dullahan']),
      wave(435,540,5.7,110,['hylozoist','gibbet','dullahan','dullahan'])
    ],
    bosses:[{t:180,id:'loli_ruri'},{t:360,id:'bloody_murderer'},{t:540,id:'lord_of_death'}]
  },
  abyss_lake:{
    ...regionalRun,map:'abyss_03',bgm:'abyss_lake',mood:'cave',start:[141,114],
    waves:[
      wave(0,60,1.2,34,['novus','novus_','dragon_egg']),
      wave(60,150,2,52,['novus','novus_','mimic','ferus_']),
      wave(150,240,2.8,69,['novus_','mimic','ferus_','ferus']),
      wave(240,330,3.6,83,['dragon_egg','ferus_','ferus','acidus_']),
      wave(330,435,4.65,96,['ferus_','ferus','acidus_','acidus']),
      wave(435,540,5.75,110,['ferus','acidus_','acidus','acidus'])
    ],
    mobStats:{mimic:{id:'mimic',name:'邪惡箱',level:87,hp:7950,speed:116,damage:72,exp:74,radius:17}},
    bosses:[{t:180,id:'hydro'},{t:360,id:'hydro'},{t:540,id:'detale'}]
  }
};
