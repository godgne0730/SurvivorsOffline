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
function openNpcBody(api,title){
 api.dialog(title,'',[{label:'關閉',primary:true}]);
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
export function jeweler(api){
 let body,itemId='',selected=0,color='g',message='';
 function open(scroll=0){body=openNpcBody(api,'珠寶商');draw();body.closest('.ro-body').scrollTop=scroll;}
 function draw(){
  const data=api.account(),vault=data.ride??{},gems=vault.jewels??[],items=data.inventory.filter(i=>ride.sockets(i));
  if(!items.some(i=>i.uid===itemId))itemId=items[0]?.uid??'';
  const item=items.find(i=>i.uid===itemId);selected=Math.min(selected,Math.max(0,gems.length-1));
  function act(command){message=api.transact(command)||'已完成。';draw();}
  body.replaceChildren(node('p','卡普拉點數 '+data.kafra+'　寶石粉 '+(vault.dust??0),'kafra'),status(message));
  const colors=select(Object.entries(gem.colors),v=>{color=v;draw()},'寶石種類');colors.value=color;
  const fields=gem.choices[color]?.map(k=>[k,gem.stats[k]])??api.skills();
  const field=select(fields,undefined,'寶石效果'),utility=select(['haste','reach','pierce'].map(k=>[k,gem.stats[k]]),undefined,'技能強化');
  body.append(node('div','製作寶石','box-title'),serviceRow(gemIcon(color),colors,field,...color==='y'?[utility]:[],button('製作 · 100 粉＋1,000 點',()=>act({op:'craft',spec:{color,what:field.value,...color==='y'?{util:utility.value}:{}}}))));
  body.append(node('div','寶石袋','box-title'));
  if(gems.length){
   const list=select(gems.map((g,i)=>[i,gem.describe(g,api.skillName)]),v=>{selected=Number(v);draw()},'選擇寶石');list.value=String(selected);
   body.append(serviceRow(gemIcon(gems[selected].color),list,button('分解 · '+gem.salvage(gems[selected])+' 粉',()=>act({op:'break',index:selected}))));
  }else body.append(node('p','目前沒有寶石。吉芬支線和王座的首領可取得祖母綠。','muted'));
  body.append(node('div','裝備鑲嵌','box-title'));if(!item){body.append(node('p','需要階級 3、4 裝備，或階級 5 的塔商神裝。','muted'));return;}
  const equipment=select(items.map(i=>[i.uid,api.gearName(i)]),v=>{itemId=v;draw()},'選擇裝備');equipment.value=itemId;body.append(serviceRow(equipment));
  for(let i=0;i<ride.sockets(item);i++){
   const g=item.gems?.[i],label=node('span','孔 '+(i+1)+'　'+(g?gem.describe(g,api.skillName,api.twoHand(item)?2:1):'空孔'));
   const action=button(g?'破壞並移除':'鑲嵌選取寶石',()=>{
    if(!g)return act({op:'set',uid:item.uid,hole:i,index:selected});
    const scroll=body.closest('.ro-body').scrollTop;
    api.dialog('珠寶商','<p>取下後，這顆寶石將永久消失。確定移除？</p>',[
     {label:'取消',run:()=>open(scroll)},
     {label:'破壞並移除',primary:true,run:()=>{message=api.transact({op:'unset',uid:item.uid,hole:i})||'已移除寶石。';open(scroll)}}
    ]);
   });
   action.disabled=!g&&(!gems[selected]||!gem.typeAllowed(gems[selected],api.slot(item)));body.append(serviceRow(label,action));
  }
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
