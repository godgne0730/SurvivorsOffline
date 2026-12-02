import {sockets} from './last-ride.js';
export const colors={g:'祖母綠',r:'紅寶石',y:'黃水晶',o:'黃玉',b:'海藍寶石'};
export const stats={str:'STR',agi:'AGI',vit:'VIT',int:'INT',dex:'DEX',luk:'LUK',crit:'暴擊率',cd:'冷卻縮減',area:'範圍',critDmg:'暴擊傷害',hp:'生命',regen:'生命恢復',dr:'傷害減免',dmg:'傷害',haste:'冷卻縮減',reach:'距離',pierce:'貫穿'};
export const choices={g:['str','agi','vit','int','dex','luk'],o:['crit','cd','area','critDmg'],b:['hp','regen','dr']};
export const rankNames=['普通','優良','稀有','史詩','傳說'];
const main=[1,2,3,4,5];
const amounts={str:main,agi:main,vit:main,int:main,dex:main,luk:main,crit:[.01,.015,.02,.025,.03],cd:[.02,.025,.03,.04,.06],area:[.03,.04,.05,.06,.09],critDmg:[.05,.06,.075,.1,.15],hp:[15,19,23,30,45],regen:[.5,.6,.75,1,1.5],dr:[.005,.0075,.01,.0125,.015],dmg:[.04,.05,.06,.08,.12],haste:[.04,.05,.06,.08,.12],reach:[.05,.06,.08,.1,.15],pierce:[.01,.02,.03,.04,.05]};
export function rank(rng){let n=rng()*100;for(const [i,chance] of [35,30,20,11.5,3.5].entries()){if(n<chance)return i;n-=chance;}return 4;}
export function green(rng=Math.random){return {color:'g',what:choices.g[Math.floor(rng()*6)],rank:rank(rng)};}
export function salvage(g){return [20,40,70,100,160][g.rank];}
export function typeAllowed(gem,slot){return gem.color==='g'||({r:['weapon','shield'],y:['acc'],o:['head_top','head_mid','head_low'],b:['armor','garment','shoes']}[gem.color]??[]).includes(slot);}
export function value(gem){return amounts[gem.color==='r'?'dmg':gem.color==='y'?gem.util:gem.what]?.[gem.rank]??0;}
export function describe(g,skillName,mult=1){
 const key=g.util??(g.color==='r'?'dmg':g.what),n=value(g)*mult,number=choices.g.includes(key)||['hp','regen'].includes(key)?n:Math.round(n*1000)/10+'%';
 return rankNames[g.rank]+' '+colors[g.color]+' · '+((g.color==='r'||g.color==='y')?skillName(g.what)+' ':'')+stats[key]+' +'+number;
}
export function apply(item,def,twoHand,mods,effects,empty,basic){
 for(const gem of (item.gems??[]).slice(0,sockets(item))){
   if(!gem||!typeAllowed(gem,def.slot))continue;
   const n=value(gem)*(twoHand?2:1);
   if(gem.color==='r'||gem.color==='y'){
     const mod=mods[gem.what==='basic'?basic:gem.what]??=empty();
     const key=gem.color==='r'?'dmg':gem.util;const prop=key==='haste'?'cd':key;mod[prop]=(mod[prop]??0)+n;
   }else effects.push(hero=>{
     const key={crit:'critChance',cd:'haste',area:'areaMult',critDmg:'critMult',hp:'maxHp',regen:'regen',dr:'damageReduction'}[gem.what]??gem.what;
     hero[key]=(hero[key]??0)+n;
   });
 }
}
export function transaction(account,command,rng=Math.random){
 const vault=account.ride??={dust:0,jewels:[]};vault.jewels??=[];vault.dust??=0;
 const {op,index,uid,hole,slot,spec}=command;
 if(op==='craft'){
   if(!spec||!(spec.color in colors)||(!choices[spec.color]?.includes(spec.what)&&!['r','y'].includes(spec.color)))return '寶石配方無效。';
   if(vault.dust<100||account.kafra<1000)return '製作需要 100 寶石粉與 1,000 卡普拉點數。';
   account.kafra-=1000;vault.dust-=100;vault.jewels.push({...spec,rank:rank(rng)});return '';
 }
 const gem=vault.jewels[index],expected=command.expectedGem;
 function matches(current){
   return !!expected&&!!current&&current.color===expected.color&&current.what===expected.what&&
     current.rank===expected.rank&&current.util===expected.util;
 }
 if(op==='break'||op==='set'){
   if(!Number.isInteger(index)||command.expectedBagSize!==vault.jewels.length||!matches(gem))
     return '寶石袋已變更，請重新選擇寶石。';
 }
 if(op==='break'){vault.dust+=salvage(gem);vault.jewels.splice(index,1);return '';}
 const item=account.inventory.find(i=>i.uid===uid);
 if(!item||!Number.isInteger(hole)||hole<0||hole>=sockets(item))return '沒有這個寶石孔。';
 const current=item.gems?.[hole];
 if(op==='set'){
   if(current||!typeAllowed(gem,slot))return '寶石與目前欄位不相容。';
   (item.gems??=[])[hole]=gem;vault.jewels.splice(index,1);return '';
 }
 if(op==='unset'){
   if(!matches(current))return '寶石孔已變更，請重新選擇寶石。';
   item.gems[hole]=null;return '';
 }
 return '找不到這項珠寶服務。';
}
