import {setCostumeFilter} from "./costume-blend.js";

// The STR pass samples straight colour. Pixi and Canvas expect premultiplied light
// when an additive layer is first drawn onto a transparent character preview.
const variants = new WeakMap();
export function prepareLightPixels(bytes) {
  for (let i=0; i<bytes.length; i+=4) {
    const peak=Math.max(bytes[i],bytes[i+1],bytes[i+2]);
    if (!peak) { bytes[i+3]=0; continue; }
    for (let c=0; c<3; c++) bytes[i+c]=Math.round(255*bytes[i+c]/peak);
    bytes[i+3]=Math.round(bytes[i+3]*peak/255);
  }
}
export function lightTexture(texture, makeTexture) {
  if (variants.has(texture)) return variants.get(texture);
  const image=texture.source.resource, canvas=document.createElement('canvas');
  canvas.width=image.width; canvas.height=image.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  prepareLightPixels(pixels.data);
  ctx.putImageData(pixels,0,0);
  const result=makeTexture(canvas);
  result.source.scaleMode=texture.source.scaleMode;
  variants.set(texture,result);
  return result;
}

function warpedTexture(sprite,texture,points,makeTexture) {
  const left=Math.floor(Math.min(...points.slice(0,4))), top=Math.floor(Math.min(...points.slice(4)));
  const width=Math.max(1,Math.ceil(Math.max(...points.slice(0,4)))-left);
  const height=Math.max(1,Math.ceil(Math.max(...points.slice(4)))-top);
  let sheet=sprite.costumeWarp;
  if (!sheet || width>sheet.canvas.width || height>sheet.canvas.height) {
    if (sheet) sheet.texture.destroy(true);
    const canvas=document.createElement('canvas');
    canvas.width=Math.ceil(width/16)*16; canvas.height=Math.ceil(height/16)*16;
    const ctx=canvas.getContext('2d');
    sheet=sprite.costumeWarp={canvas,ctx,texture:makeTexture(canvas)};
  }
  const {ctx,canvas}=sheet, source=texture.source.resource, frame=texture.frame;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const x=points.slice(0,4).map(v=>v-left), y=points.slice(4).map(v=>v-top);
  // The desktop triangle strip splits TL/TR/BL and TR/BR/BL.
  // Both triangles contribute their edge coverage to the shared diagonal.
  for (const [a,b,c] of [[0,1,3],[2,3,1]]) {
    ctx.save(); ctx.globalCompositeOperation='lighter';
    ctx.beginPath();ctx.moveTo(x[a],y[a]);ctx.lineTo(x[b],y[b]);ctx.lineTo(x[c],y[c]);ctx.clip();
    const fromRight=a===2;
    const u=(x[b]-x[a])*(fromRight?-1:1)/frame.width, v=(y[b]-y[a])*(fromRight?-1:1)/frame.width;
    const s=(x[c]-x[a])*(fromRight?-1:1)/frame.height, t=(y[c]-y[a])*(fromRight?-1:1)/frame.height;
    const ox=x[a]-(fromRight?u*frame.width+s*frame.height:0), oy=y[a]-(fromRight?v*frame.width+t*frame.height:0);
    ctx.setTransform(u,v,s,t,ox,oy);
    ctx.drawImage(source,frame.x,frame.y,frame.width,frame.height,0,0,frame.width,frame.height);
    ctx.restore();
  }
  sheet.texture.source.update();
  return [sheet.texture,left+canvas.width/2,top+canvas.height/2];
}

function textureIndex(base, delta, dt, count) {
  let frame=base.af;
  if (delta) {
    if (delta.ani===1) frame+=delta.af*dt;
    else if (delta.ani===2) frame=Math.min(frame+delta.d*dt,count-1);
    else if (delta.ani===3) frame=(frame+delta.d*dt)%count;
    else if (delta.ani===4) frame=((frame-delta.d*dt)%count+count)%count;
  }
  return Math.max(0,Math.min(count-1,Math.floor(frame)));
}

export function poseCostumeLayer(sprite, keys, frame, textures, makeTexture) {
  let base, delta;
  for (const key of keys) {
    if (key.f>frame) break;
    if (key.t===0) { base=key; delta=null; }
    else if (base && key.f===base.f) delta=key;
  }
  sprite.visible=false;
  if (!base || (!delta && frame>keys[keys.length-1].f)) return;
  const dt=delta?frame-base.f:0;
  const value=(field,i)=>base[field][i]+(delta?delta[field][i]*dt:0);
  const color=i=>Math.max(0,Math.min(255,Math.round(value('c',i))));
  const opacity=color(3)/255;
  const tint=(color(0)<<16)|(color(1)<<8)|color(2);
  if (!opacity || !tint) return;
  const index=textureIndex(base,delta,dt,textures.length), mode=base.blend;
  const additive=mode===87||mode===34;
  let texture=additive?sprite.costumeLights[index]:textures[index];
  const points=base.xy.map((_,i)=>value('xy',i));
  let cx=(points[0]+points[1])/2, cy=(points[4]+points[7])/2;
  const width=points[1]-points[0],height=points[7]-points[4];
  const isRect=points[0]===points[3]&&points[1]===points[2]&&points[4]===points[5]&&points[6]===points[7];
  if (isRect) {
    if (!width || !height) return;
    sprite.scale.set(width/texture.width,height/texture.height);
  } else {
    [texture,cx,cy]=warpedTexture(sprite,texture,points,makeTexture);
    sprite.scale.set(1,1);
  }
  const angle=(base.a+(delta?delta.a*dt:0))*Math.PI/180;
  // The ACT/STR origin stays fixed when an off-centre quad rotates.
  const cos=Math.cos(angle),sin=Math.sin(angle);
  sprite.position.set(value('pos',0)-320+cx*cos-cy*sin,value('pos',1)-320+cx*sin+cy*cos);
  sprite.visible=true;sprite.rotation=angle;sprite.texture=texture;sprite.tint=tint;
  sprite.alpha=mode===33||mode===34?1:opacity;
  sprite.costumeBlend=mode;
  setCostumeFilter(sprite,mode);
  sprite.blendMode=additive?'add':'normal';
}
