import { loadCostumeFilters, usesDesktopFactors, drawCostumeFactors } from "./costume-blend.js";
import { costumeBlendFactors, costumeBehind, costumeBounds } from "./costume-draw-data.js";
import { poseCostumeLayer, lightTexture } from "./costume-layer.js";
import { costumeEffects as strEffects } from "./costume-effect-index.js";
import { costumeSpriteEffects } from "./costume-sprite-index.js";

export const costumeEffects = {...strEffects, ...costumeSpriteEffects};
// The Taiwan server reissued these costumes. Existing characters can still carry the original IDs.
for (const [original, replacement] of [[31619, 410005], [31622, 400074], [31623, 400073]]) {
  costumeEffects[original] = {...costumeEffects[replacement], id: original};
}

const tracks = new Map();
const previewTimelines = new WeakMap();
const actorTimelines = new WeakMap();

async function loadTrack(id, loadTexture) {
  let track = tracks.get(id);
  if (track) return track;
  const base = new URL("../assets/wardrobe-effects/", import.meta.url);
  track = (async () => {
    if (typeof id === "string") {
      const url = new URL("../assets/" + id, import.meta.url);
      const response = await fetch(url);
      if (!response.ok) throw new Error("無法載入服飾動畫 " + id);
      const info = await response.json();
      const atlas = await loadTexture(new URL(info.atlas, url).href);
      return {...info, atlas};
    }
    const response = await fetch(new URL(id + ".bin", base));
    if (!response.ok) throw new Error("無法載入服飾特效 " + id);
    const data = await new Response(response.body.pipeThrough(new DecompressionStream("deflate"))).json();
    await loadCostumeFilters(costumeBlendFactors[id]);
    await Promise.all(data.layers.map(async (layer,index) => {
      const modes=costumeBlendFactors[id][index];
      let sourceIndex=0;
      for (const key of layer.keys) if (key.t===0) {
        key.blend=Array.isArray(modes)?modes[sourceIndex++]:modes;
      }
      const needsBlackKey=layer.keys.some(key=>key.t===0 && key.blend!==87 && key.blend!==34);
      layer.tex=await Promise.all(layer.tex.map(file=>loadTexture(new URL(file,base).href,needsBlackKey)));
    }));
    return {...data, ready:true, previewBounds:costumeBounds[id]};
  })();
  if (tracks.size >= 8) tracks.delete(tracks.keys().next().value);
  tracks.set(id, track);
  track.catch(() => { if (tracks.get(id) === track) tracks.delete(id); });
  return track;
}

export async function loadCostumeEffects(ids, loadTexture) {
  const pieces = [...new Set(ids.filter(id => costumeEffects[id]))];
  return Promise.all(pieces.map(async id => {
    const {effect, sprite, x, y} = costumeEffects[id];
    const data=await loadTrack(sprite ?? effect, loadTexture);
    if (sprite) {
      // Built-in SPR attachments use sprite pixels; their ACT has its own origin.
      return {data,x:0,y:[31056,31089].includes(Number(id))?-50:0,behind:Number(id)===20535};
    }
    // The hat table is in client units (5/cell); STR is in pixels (35/cell), y down.
    return {data,x:x*7,y:-y*7,behind:costumeBehind.has(effect)};
  }));
}

export function costumePreviewBounds(model,direction) {
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  function include(left,top,right,bottom) {
    x0=Math.min(x0,left);y0=Math.min(y0,top);x1=Math.max(x1,right);y1=Math.max(y1,bottom);
  }
  for (const {data,x,y} of model.costumeEffects??[]) {
    if (data.previewBounds) {
      const [left,top,right,bottom]=data.previewBounds;
      include(x+left,y+top,x+right,y+bottom);
    } else if (data.dirs) {
      for (const frame of new Set(data.dirs[direction&7])) {
        if (frame<0) continue;
        const [,,w,h,ox,oy]=data.frames[frame];
        include(x-ox,y-oy,x-ox+w,y-oy+h);
      }
    }
  }
  return x0<=x1 ? {x0,y0,x1,y1} : null;
}

export function useCostumeGeometry(clip,makeTexture) {
  const layerByKeys=new Map(clip.data.layers.map(layer=>[layer.keys,layer]));
  clip.pose=(sprite,keys,frame,textures)=>{
    const layer=layerByKeys.get(keys);
    if (!layer.lights && keys.some(key=>key.blend===87||key.blend===34)) layer.lights=textures.map(t=>lightTexture(t,makeTexture));
    sprite.costumeLights=layer.lights;
    poseCostumeLayer(sprite,keys,frame,textures,makeTexture);
  };
  return clip;
}

function timelines(model, makeEffect) {
  return (model.costumeEffects ?? []).map(({data, x, y, behind=false}) => {
    const clip = makeEffect(data, x, y);
    return {clip, behind, period:data.dirs ? null : 1000 * data.duration / data.fps};
  });
}

function sample(holder, direction) {
  if (holder.clip.sampleDirection) return holder.clip.sampleDirection(direction, performance.now());
  const time = performance.now() % holder.period;
  holder.clip.t = 0;
  holder.clip.update(time);
}

export function refreshCostumeEffects(actor, makeEffect) {
  let state = actorTimelines.get(actor);
  if (state?.model !== actor.sheets) {
    if (state) for (const {clip} of state.clips) {
      for (const sprite of clip.sprites??[]) sprite?.costumeWarp?.texture.destroy(true);
      actor.removeChild(clip.view);
      clip.view.destroy({children:true});
    }
    const clips = timelines(actor.sheets, makeEffect);
    for (const {clip} of clips) actor.addChild(clip.view);
    state = {model:actor.sheets, clips};
    actorTimelines.set(actor, state);
  }
  let back=0,front=actor.children.length-state.clips.filter(c=>!c.behind).length;
  for (const entry of state.clips) {
    if (actor.setChildIndex) {
      const index=entry.behind?back++:front++;
      if (actor.children[index]!==entry.clip.view) actor.setChildIndex(entry.clip.view,index);
    }
    sample(entry,actor.dir);
  }
}

const tints = new WeakMap();
function tinted(texture, tint, mutable) {
  const original=texture.source.resource;
  if (!original || tint===0xffffff) return original;
  let entry=mutable?null:tints.get(original);
  if (!entry) {
    const canvas=document.createElement("canvas");
    canvas.width=original.width;canvas.height=original.height;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(original,0,0);
    entry={source:ctx.getImageData(0,0,canvas.width,canvas.height),colors:new Map()};
    if (!mutable) tints.set(original,entry);
  }
  if (entry.colors.has(tint)) return entry.colors.get(tint);
  const canvas=document.createElement("canvas");
  canvas.width=original.width;canvas.height=original.height;
  const ctx=canvas.getContext("2d");
  const pixels=ctx.createImageData(canvas.width,canvas.height);
  const src=entry.source.data,dst=pixels.data,r=(tint>>16)&255,g=(tint>>8)&255,b=tint&255;
  for (let i=0;i<dst.length;i+=4) {
    dst[i]=src[i]*r/255;dst[i+1]=src[i+1]*g/255;dst[i+2]=src[i+2]*b/255;dst[i+3]=src[i+3];
  }
  ctx.putImageData(pixels,0,0);
  if (entry.colors.size>=8) entry.colors.delete(entry.colors.keys().next().value);
  entry.colors.set(tint,canvas);
  return canvas;
}

export function drawCostumeEffects(ctx, model, direction, x, y, scale, makeEffect, behind=false) {
  if (!model.costumeEffects?.length) return;
  let clips = previewTimelines.get(model);
  if (!clips) { clips = timelines(model, makeEffect); previewTimelines.set(model, clips); }
  for (const entry of clips) {
    if (entry.behind!==behind) continue;
    sample(entry, direction);
    const {clip} = entry;
    for (const sprite of clip.sprites) {
      if (!sprite?.visible) continue;
      const source = tinted(sprite.texture, sprite.tint, sprite.texture===sprite.costumeWarp?.texture);
      if (!source) continue;
      const frame = sprite.texture.frame;
      ctx.save();
      ctx.translate(x + (clip.view.x + sprite.x) * scale, y + (clip.view.y + sprite.y) * scale);
      ctx.rotate(sprite.rotation);
      ctx.scale(sprite.scale.x * scale, sprite.scale.y * scale);
      ctx.globalAlpha *= sprite.alpha;
      ctx.globalCompositeOperation = sprite.blendMode === "add" ? "lighter" : "source-over";
      if (usesDesktopFactors(sprite.costumeBlend)) drawCostumeFactors(ctx,source,frame,sprite.costumeBlend);
      else ctx.drawImage(source, frame.x, frame.y, frame.width, frame.height,
        -frame.width / 2, -frame.height / 2, frame.width, frame.height);
      ctx.restore();
    }
  }
}
