import * as ride from './last-ride.js';
import * as gem from './last-ride-jewels.js';

function node(type,text,cls){
 const el=document.createElement(type);
 if(text!==undefined)el.textContent=text;
 if(cls)el.className=cls;
 return el;
}
function button(caption,run){
 const el=node('button',caption,'ro-btn small');el.type='button';el.onclick=run;return el;
}
function select(options,onchange,label='請選擇'){
 const el=node('select');el.setAttribute('aria-label',label);
 for(const [value,label] of options){const option=node('option',label);option.value=value;el.append(option);}
 if(onchange)el.onchange=()=>onchange(el.value);return el;
}
function gemIcon(color){
 const el=node('img');el.src=new URL('../assets/icons/jewel_'+color+'.png',import.meta.url).href;
 el.alt='';el.width=27;el.height=27;el.style.imageRendering='pixelated';return el;
}
function openNpcBody(api,title,primary=true){
 api.dialog(title,'',[{label:'關閉',primary}]);
 const body=node('section',undefined,'ride-npc-service');
 document.getElementById('npc-text').append(body);
 body.closest('.ro-body').scrollTop=0;
 return body;
}
function status(text){
 const message=node('p',text);
 message.setAttribute('role','status');
 return message;
}
function serviceRow(...children){
 const el=node('div',undefined,'btn-row ride-service-row');
 el.append(...children);
 return el;
}
// The jeweler shares the NPC dialog's close/confirmation lifecycle with other town shops.
export function jeweler(api){
 const tabs=[['socket','鑲嵌'],['craft','製作'],['salvage','分解']];
 const slots={g:'所有部位',r:'武器、盾牌',y:'飾品',o:'頭飾',b:'鎧甲、披肩、鞋子'};
 let tab='socket',uid='',hole=0,index=-1,color='g',field='str',util='haste',message='';
 let body,footer,close,spacer,lists=[];

 function control(label,attr,key,active,run,cls='inv-chip'){
  const el=button(label,run);
  el.className=cls+(active===true?(cls==='inv-chip'?' active':' sel'):'');
  el.setAttribute(attr,String(key));
  if(active!==null)el.setAttribute('aria-pressed',String(active));
  return el;
 }
 function row(label,detail,icon,attr,key,active,run,rank){
  const el=control('',attr,key,active,run,'cand jewel-row');
  if(rank>0)el.className+=' q'+rank;
  if(icon){
   const frame=node('span',undefined,'ico');frame.append(icon);el.append(frame);
  }
  const text=node('span',undefined,'cand-info');
  text.append(node('b',label));if(detail)text.append(node('small',detail));el.append(text);
  return el;
 }
 function picture(url){
  if(!url)return null;
  const img=node('img');img.src=url;img.alt='';return img;
 }
 function list(label){
  const box=node('div',undefined,'cand-list');
  box.setAttribute('role','group');box.setAttribute('aria-label',label);lists.push(box);return box;
 }
 function panel(label){
  const el=node('section',undefined,'inv-box');
  el.append(node('div',label,'box-title'));return el;
 }
 function act(command,success){
  message=api.transact(command)||success;draw();
 }
 function open(scroll=0){
  body=openNpcBody(api,'珠寶商',false);body.className+=' jewel-shop';
  footer=document.getElementById('npc-options');close=footer.lastElementChild;spacer=node('span',undefined,'spacer');
  lists=[];draw();body.closest('.ro-body').scrollTop=scroll;
 }
 function draw(reset=false){
  const active=document.activeElement;
  const focus=active&&body.contains(active)?Array.from(active.attributes).find(attr=>attr.name.startsWith('data-')):null;
  const scrolls=reset?[]:lists.map(el=>el.scrollTop);
  const viewport=body.closest('.ro-body'),outerScroll=reset?0:viewport.scrollTop;
  lists=[];
  const data=api.account(),vault=data.ride??{},gems=vault.jewels??[];
  const header=node('div',undefined,'jewel-header');
  const pages=node('div',undefined,'inv-filters');
  pages.setAttribute('role','group');pages.setAttribute('aria-label','珠寶商服務');
  for(const [key,label] of tabs)pages.append(control(label,'data-jewel-tab',key,key===tab,()=>{
   if(tab===key)return;tab=key;message='';draw(true);
  }));
  header.append(pages,node('span','卡普拉點數 '+(data.kafra??0).toLocaleString('zh-TW')+'　寶石粉 '+(vault.dust??0).toLocaleString('zh-TW'),'kafra'));
  const layout=node('div',undefined,'jewel-layout');
  body.replaceChildren(header,status(message),layout);
  footer.replaceChildren(close,spacer);
  function choose(run){run();message='';draw();}
  function gemRow(g,i,active,run,mult=1){
   const [name,effect]=gem.describe(g,api.skillName,mult).split(' · ');
   return row(name,effect,gemIcon(g.color),'data-gem-index',i,active,run,g.rank);
  }
  if(tab==='socket'){
   const items=api.equippedItems();
   if(!items.some(item=>item.uid===uid)){uid=items[0]?.uid??'';hole=0;}
   const item=items.find(item=>item.uid===uid);
   const side=panel('穿戴中的裝備'),gear=list('選擇穿戴中的裝備');side.append(gear);layout.append(side);
   for(const entry of items){
    const sockets=ride.sockets(entry),used=(entry.gems??[]).slice(0,sockets).filter(Boolean).length;
    gear.append(row(api.gearName(entry),api.slotLabel(entry)+' · 階級 '+entry.tier+' · 寶石 '+used+'/'+sockets,picture(api.gearIcon(entry)),
     'data-gear-uid',entry.uid,uid===entry.uid,()=>choose(()=>{uid=entry.uid;hole=0;}),ride.qualityIndex(entry)));
   }
   if(!item){
    side.append(node('p','目前身上沒有可鑲嵌的裝備。可穿戴階級 3、4 裝備，或階級 5 的塔商神裝。','muted'));
   }else{
    const sockets=ride.sockets(item),mult=api.twoHand(item)?2:1;
    if(hole>=sockets)hole=0;
    const detail=panel(api.gearName(item)),holes=node('div',undefined,'inv-filters');
    for(let h=0;h<sockets;h++){
     holes.append(control('孔 '+(h+1)+' · '+(item.gems?.[h]?gem.colors[item.gems[h].color]:'空孔'),
      'data-jewel-hole',h,hole===h,()=>choose(()=>{hole=h;})));
    }
    detail.append(holes);layout.append(detail);
    if(mult===2)detail.append(node('p','雙手武器 · 寶石效果加倍','muted'));
    const current=item.gems?.[hole];
    if(current){
     const note=node('div',undefined,'jewel-readout');note.append(gemIcon(current.color),node('b',gem.describe(current,api.skillName,mult)));detail.append(note);
     const expectedGem={...current},targetHole=hole;
     footer.append(control('破壞並移除','data-jewel-action','unset',null,()=>{
      const scroll=viewport.scrollTop;
      api.dialog('珠寶商','<p>取下後，這顆寶石將永久消失。確定移除？</p>',[
       {label:'取消',run:()=>open(scroll)},
       {label:'破壞並移除',primary:true,run:()=>{message=api.transact({op:'unset',uid:item.uid,hole:targetHole,expectedGem})||'已移除寶石。';open(scroll);}}
      ]);
     },'ro-btn'));
    }else{
     const compatible=gems.map((g,i)=>({g,i})).filter(({g})=>gem.typeAllowed(g,api.slot(item)));
     if(!compatible.some(option=>option.i===index))index=compatible[0]?.i??-1;
     detail.append(node('div','可鑲嵌的寶石','box-title'));
     if(compatible.length){
      const bag=list('選擇可鑲嵌的寶石');detail.append(bag);
      for(const {g,i} of compatible)bag.append(gemRow(g,i,index===i,()=>choose(()=>{index=i;}),mult));
      const cmd={op:'set',uid:item.uid,hole,index,expectedGem:{...gems[index]},expectedBagSize:gems.length};
      footer.append(control('鑲嵌選取寶石','data-jewel-action','set',null,()=>act(cmd,'已鑲嵌寶石。'),'ro-btn primary'));
     }else detail.append(node('p',gems.length?'寶石袋中沒有適合這個部位的寶石。':'寶石袋目前是空的。通關推薦等級 81 起的遠征，每場至少可獲得 1 顆祖母綠。','muted'));
    }
   }
  }else if(tab==='craft'){
   const side=panel('寶石種類'),colors=list('選擇寶石種類');
   for(const [id,name] of Object.entries(gem.colors)){
    colors.append(row(name,slots[id],gemIcon(id),'data-jewel-color',id,id===color,()=>choose(()=>{color=id;})));
   }
   side.append(colors);layout.append(side);
   const skilled=!gem.choices[color],detail=panel(gem.colors[color]+' · '+(skilled?'選擇技能':'選擇效果'));
   const options=skilled?api.skills():gem.choices[color].map(key=>[key,gem.stats[key]]);
   if(!options.some(([key])=>key===field))field=options[0]?.[0];
   if(skilled){
    const fields=list('選擇技能');
    for(const [key,label] of options)fields.append(row(label,'',picture(api.skillIcon(key)),'data-jewel-field',key,key===field,()=>choose(()=>{field=key;})));
    detail.append(fields);
   }else{
    const fields=node('div',undefined,'inv-filters');
    for(const [key,label] of options)fields.append(control(label,'data-jewel-field',key,key===field,()=>choose(()=>{field=key;})));
    detail.append(fields);
   }
   if(color==='y'){
    const utilities=node('div',undefined,'inv-filters');
    detail.append(node('div','技能強化','box-title'),utilities);
    for(const key of ['haste','reach','pierce'])utilities.append(control(gem.stats[key],'data-jewel-util',key,key===util,()=>choose(()=>{util=key;})));
   }
   const spec={color,what:field,...(color==='y'?{util}:{})};
   const craft=control('製作 · 100 粉＋1,000 點','data-jewel-action','craft',null,()=>act({op:'craft',spec},'已製作寶石，放入寶石袋。'),'ro-btn primary');
   craft.disabled=!field||(vault.dust??0)<100||data.kafra<1000;
   footer.append(craft);layout.append(detail);
  }else{
   const side=panel('寶石袋'),bag=list('選擇要分解的寶石');side.append(bag);layout.append(side);
   if(!gems[index])index=gems.length?0:-1;
   for(const [i,g] of gems.entries())bag.append(gemRow(g,i,i===index,()=>choose(()=>{index=i;})));
   const chosen=gems[index];
   if(chosen){
    const detail=panel('分解寶石'),readout=node('div',undefined,'jewel-readout');
    readout.append(gemIcon(chosen.color),node('b',gem.describe(chosen,api.skillName)));detail.append(readout);
    const cmd={op:'break',index,expectedGem:{...chosen},expectedBagSize:gems.length};
    footer.append(control('分解 · '+gem.salvage(chosen)+' 粉','data-jewel-action','break',null,()=>act(cmd,'已分解寶石。'),'ro-btn primary'));layout.append(detail);
   }else side.append(node('p','寶石袋目前是空的。','muted'));
  }
  if(focus){
   const buttons=body.querySelectorAll('button['+focus.name+']');
   Array.from(buttons).find(el=>el.getAttribute(focus.name)===focus.value)?.focus({preventScroll:true});
  }
  viewport.scrollTop=outerScroll;
  for(let i=0;i<lists.length;i++)lists[i].scrollTop=scrolls[i]??0;
 }
 open();
}
export function presets(api){
 const body=openNpcBody(api,'卡普拉配裝服務');let message='';
 function draw(){
  const hero=api.hero();body.replaceChildren(node('p','每組可記錄素質、天賦、裝備、卡片、外觀、染色與寵物。'),status(message));
  for(let i=0;i<3;i++){
   const p=hero.ridePresets?.[i],name=node('input');name.value=p?.name??'配置 '+(i+1);name.maxLength=24;name.size=10;name.setAttribute('aria-label','第 '+(i+1)+' 組配置名稱');
   const load=button('套用',()=>{message=api.preset('load',i)||'已套用。';draw()});load.disabled=!p;
   body.append(serviceRow(name,button('儲存',()=>{message=api.preset('save',i,name.value)||'已儲存。';draw()}),load));
  }
  body.append(serviceRow(button('卸下全身卡片',()=>{message=api.strip();draw()})));
 }
 draw();
}
export function tierFilter(container,value,change){const s=select([[0,'所有階級'],...[1,2,3,4,5].map(n=>[n,'階級 '+n])],v=>change(Number(v)));s.value=String(value);s.setAttribute('aria-label','篩選裝備階級');container.append(s);}
export function finish(game,run){const hud=document.getElementById('hud');if(!hud||hud.querySelector('[data-ride-finish]'))return;const b=button('收取戰利品並結算',()=>{b.remove();run()});b.dataset.rideFinish='1';b.style.cssText='position:absolute;left:50%;bottom:22%;transform:translateX(-50%);pointer-events:auto;z-index:15';hud.append(b);const timer=setInterval(()=>{if(game.state==='over'||!b.isConnected){b.remove();clearInterval(timer)}},500);}
