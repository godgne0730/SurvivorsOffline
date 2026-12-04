// The sprite bank and motion are independent in the desktop client. A single
// garment bank can supply every job, while each job keeps its own ACT anchors.
import { wardrobe } from "./desktop-wardrobe-index.js";
import { wardrobeLayers } from "./wardrobe-layer-data.js";

const acts=["idle","walk","sit","pickup","ready","attack","hurt","freeze","dead","freeze2","attack2","attack3","cast"];
const topRobes=new Set(wardrobeLayers.top);
const helmRobes=new Set(wardrobeLayers.helm);
const smallRobes=new Set(wardrobeLayers.small);

const itemsById = new Map(wardrobe.items.map(item => [item.id, item]));
export const desktopAppearanceItems = () => wardrobe.items;

export function desktopArtToken(slot, body, gender, id) {
  const item = itemsById.get(Number(id));
  if (!item || item.slot !== slot) return;
  const forms = wardrobe.forms[item.form];
  const token = slot === "garment" ? forms[body]?.[gender] ?? forms.all ?? forms[gender] : forms[gender];
  return token ? "wardrobe:" + token : undefined;
}

export function desktopPreviewPose(id, gender, body) {
  const item=itemsById.get(Number(id));
  if (!item) return;
  const token=desktopArtToken(item.slot,body,gender,id);
  return token && wardrobe.preview?.[token.slice("wardrobe:".length)];
}

export function desktopEquipmentPriority(id, slot, direction) {
  const priority = wardrobe.priority?.[itemsById.get(id)?.view];
  const dirs = ["South","SouthWest","West","NorthWest","North","NorthEast","East","SouthEast"];
  return priority?.Direction?.[dirs[direction]] ?? priority?.Default ?? ({head_mid:100,head_top:200,head_low:300,garment:400}[slot] ?? 200);
}

// Ordinary robes are placed at the character origin. Helm robes instead reuse
// an accessory ACT and follow the neck anchor, including the three head turns.
export function desktopRobeUsesHead(id) {
  const item=itemsById.get(id);
  if (item?.slot!=="garment") return false;
  // Snack Party also ships as a head accessory. Its gender ACTs are the same
  // files as the head-slot edition, with neck anchors rather than job offsets.
  const form=wardrobe.forms[item.form];
  return helmRobes.has(item.view) || !!(form?.m || form?.f);
}

export function desktopRobeMotion(part, action, direction) {
  const sequence=part.actions[action]?.dirs[direction];
  if (!sequence?.length) return 0;
  return sequence.every(([frame])=>frame===sequence[0][0]) ? 1 : sequence.length;
}

function behind(mask, action, direction, motion) {
  const index=acts.indexOf(action)*8+direction;
  return motion>=0 && motion<31 && !!(mask?.[index] & 2**motion);
}

// The body IMF determines head depth. Taiwan's _New_DrawOnTop selects robe
// depth from the current job, sex, ACT action and body motion (including attacks).
export function desktopFrameDepth(bodyKey, garmentID, action, direction, motion) {
  const masks=wardrobeLayers.bodies[bodyKey],view=itemsById.get(garmentID)?.view;
  const headBehind=behind(wardrobeLayers.masks[masks?.[0]],action,direction,motion);
  const robeMask=wardrobeLayers.masks[masks?.[smallRobes.has(view)?2:1]];
  const robeBehind=robeMask ? behind(robeMask,action,direction,motion) : [0,1,7].includes(direction);
  return {headBehind,robeBehind,robeAboveHead:topRobes.has(view)||desktopRobeUsesHead(garmentID)};
}

// Maintain one placement for the entire motion. Ordinary costumes keep their
// original pixel zoom; large or off-centre silhouettes can use the whole canvas.
const previewBounds=new WeakMap();
const handDirections=[0,1,-1,2,-2,3,-3,4];
const handPixels=new WeakMap();
function handFrameVisible(sheet, index) {
  if (index<0) return false;
  const rect=sheet.frames?.[index];
  if (sheet.frames && (!rect || rect.w<=0 || rect.h<=0)) return false;
  if (!sheet.canvas || !rect) return true;
  let frames=handPixels.get(sheet);
  if (!frames) { frames=new Map(); handPixels.set(sheet,frames); }
  if (!frames.has(index)) {
    const pixels=sheet.canvas.getContext("2d").getImageData(rect.x,rect.y,rect.w,rect.h).data;
    let visible=false;
    for (let i=3;i<pixels.length;i+=4) if (pixels[i]) { visible=true; break; }
    frames.set(index,visible);
  }
  return frames.get(index);
}
function findHandPose(actor, slot, direction) {
  const sheet=actor[slot];
  if (!sheet) return;
  // Festival clothes intentionally conceal the hand layer until the character attacks.
  const moves=actor.outfit ? ["attack","attack2","attack3","cast"] :
    ["ready","attack","attack2","attack3","cast","walk","hurt","pickup","idle"];
  for (const step of handDirections) {
    const facing=(direction+step+8)%8;
    for (const action of moves) {
      const sequence=sheet.actions[action]?.dirs[facing];
      if (!sequence?.length || !actor.body.actions[action]?.dirs[facing]?.length) continue;
      const frames=[];
      for (let i=0;i<sequence.length;i++) if (handFrameVisible(sheet,sequence[i][0])) frames.push(i);
      if (frames.length) return {direction:facing,action,frames:frames.length===sequence.length?null:frames};
    }
  }
}

function previewHand(state,actor,slot,direction) {
  const key=slot+"/"+direction;
  if (!state.hands.has(key)) state.hands.set(key,findHandPose(actor,slot,direction));
  return state.hands.get(key);
}

// An unanimated fitting room need not rasterize at FX playback speed. Cache
// the common ACT tick for each selection and direction, and use 40 Hz for particles.
export function desktopPreviewInterval(actor, slot, pose, direction) {
  if (!actor) return 120;
  if (actor.costumeEffects?.length) return 25;
  const state=previewState(actor);
  const key=[slot,pose?.action,direction].join("/");
  if (!state.intervals.has(key)) {
    const hand=slot==="weapon" || slot==="shield";
    const display=pose ?? (hand ? previewHand(state,actor,slot,direction) : undefined);
    const action=display?.action ?? (hand ? "ready" : slot==="outfit" ? "walk" : "idle");
    const facing=display?.direction ?? direction;
    const tracks=[actor.outfit??actor.body,...(actor.headgear??[]),actor.garment,actor.weapon,actor.shield];
    let delay=0;
    for (const part of tracks) {
      const motion=part?.actions[action], seq=motion?.dirs[facing];
      if (!seq || seq.length<2 || !motion.delay) continue;
      if (seq.every(([index])=>index===seq[0][0])) continue;
      let a=delay,b=motion.delay;
      while (b) [a,b]=[b,a%b];
      delay=a;
    }
    state.intervals.set(key,Math.max(25,delay||120));
  }
  return state.intervals.get(key);
}

function previewState(actor) {
  let state=previewBounds.get(actor);
  if (!state) {
    state={rest:{...actor,townRest:true},boxes:new Map(),hands:new Map(),intervals:new Map()};
    previewBounds.set(actor,state);
  }
  return state;
}

export function drawDesktopPreview(draw, measure, ctx, actor, slot, pose, direction, tick, elapsed, effectBounds) {
  const state=previewState(actor);
  const hand=slot==="weapon" || slot==="shield";
  const model=hand ? actor : state.rest;
  let display=pose;
  if (hand && !display) {
    display=previewHand(state,actor,slot,direction);
    direction=display?.direction ?? direction;
  }
  const action=display?.action ?? (hand ? "ready" : slot==="outfit" ? "walk" : "idle");
  const key=[action,direction,hand].join("/");
  let measured=state.boxes.get(key);
  if (!measured) {
    const physical=measure(model,[action],direction);
    const fx=!hand && effectBounds?.(model,direction);
    const full=fx && {x0:Math.min(physical.x0,fx.x0),y0:Math.min(physical.y0,fx.y0),
                      x1:Math.max(physical.x1,fx.x1),y1:Math.max(physical.y1,fx.y1)};
    measured={physical,full};
    state.boxes.set(key,measured);
  }
  const width=ctx.canvas.width,height=ctx.canvas.height,pad=4;
  const zoom=box=>Math.min(1.5,(width-2*pad)/Math.max(1,box.x1-box.x0),(height-2*pad)/Math.max(1,box.y1-box.y0));
  const {physical,full}=measured;
  // Fit animated wings too. Screen-wide scenery may extend outside the preview
  // instead of shrinking its wearer to a thumbnail.
  const box=full && zoom(full)>=Math.min(.8,zoom(physical)) ? full : physical;
  const scale=zoom(box);
  const fit=(initial,lo,hi)=>Math.min(Math.max(lo,initial),Math.max(lo,hi));
  const x=fit(width*.5,pad-box.x0*scale,width-pad-box.x1*scale);
  const y=fit(height*.76,pad-box.y0*scale,height-pad-box.y1*scale);
  const motion=Number.isFinite(elapsed) ? Math.floor(elapsed/model.body.action(action).delay) : tick;
  const frame=display?.frame ?? (display?.frames ? display.frames[motion%display.frames.length] : motion);
  draw(ctx,model,action,direction,frame,x,y,scale,elapsed);
}

const packets = new Map();
let recordIndex;
async function loadIndex() {
  const response=await fetch(new URL("../assets/wardrobe/records.json",import.meta.url));
  if (!response.ok) throw new Error("讀取外觀索引失敗");
  return response.json();
}
async function record(id) {
  recordIndex ??= loadIndex().catch(error=>{recordIndex=undefined;throw error});
  const [chunk, start, size] = (await recordIndex)[id];
  let pending = packets.get(chunk);
  if (!pending) {
    pending = fetch(new URL("../assets/wardrobe/" + chunk + ".bin", import.meta.url)).then(response => {
      if (!response.ok) throw new Error("讀取外觀圖集失敗 " + chunk);
      return response.arrayBuffer();
    });
    if (packets.size >= 4) packets.delete(packets.keys().next().value);
    packets.set(chunk, pending);
    pending.catch(() => { if (packets.get(chunk) === pending) packets.delete(chunk); });
  }
  const bytes = await pending;
  if (size <= 0 || start + size > bytes.byteLength) throw new Error("外觀圖集不完整");
  return new Uint8Array(bytes, start, size);
}

function canvas(width, height) {
  const node = document.createElement("canvas");
  node.width = width;
  node.height = height;
  return node;
}

async function bitmap(bytes) {
  const url = URL.createObjectURL(new Blob([bytes], {type:"image/png"}));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function composeDesktopPart(image, [indexedCount, rects], [poses, actions]) {
  const tinted = new Map();
  function layer(raw, ox, oy) {
    const [index, kind, x, y, sx, sy, angle, red, green, blue, alpha] = raw;
    const frame = rects[index + (kind ? indexedCount : 0)];
    if (!frame || !frame[2] || !frame[3]) return;
    const [px, py, w, h] = frame;
    // Desktop face accessories sometimes hide a direction with a 1px guide below the feet.
    if (w===1 && h===1 && y>=100 && Math.abs(sx)<=1 && Math.abs(sy)<=1) return;
    let source = image, ix = px, iy = py;
    if (red !== 255 || green !== 255 || blue !== 255) {
      const key = [index, kind, red, green, blue].join(",");
      source = tinted.get(key);
      if (!source) {
        source = canvas(w, h);
        const ctx = source.getContext("2d", {willReadFrequently:true});
        ctx.drawImage(image, px, py, w, h, 0, 0, w, h);
        const rgba = ctx.getImageData(0, 0, w, h);
        for (let i = 0; i < rgba.data.length; i += 4) {
          rgba.data[i] *= red/255;
          rgba.data[i+1] *= green/255;
          rgba.data[i+2] *= blue/255;
        }
        ctx.putImageData(rgba, 0, 0);
        tinted.set(key, source);
      }
      ix = iy = 0;
    }
    const radians = angle*Math.PI/180, cos = Math.cos(radians), sin = Math.sin(radians);
    const dx = sx<0 ? -Math.floor(w/2) : -Math.ceil(w/2), dy = -Math.ceil(h/2);
    const tx = x-ox, ty = y-oy;
    const corners = [[dx,dy],[dx+w,dy],[dx,dy+h],[dx+w,dy+h]].map(([cx,cy]) =>
      [tx+cos*sx*cx-sin*sy*cy,ty+sin*sx*cx+cos*sy*cy]);
    return {source,ix,iy,w,h,dx,dy,tx,ty,sx,sy,radians,alpha,corners};
  }
  const patterns = new Map();
  const frames = poses.map(pose => {
    const ox = pose[0][2], oy = pose[0][3];
    const key = JSON.stringify(pose.map(raw => [raw[0],raw[1],raw[2]-ox,raw[3]-oy,...raw.slice(4)]));
    let pattern = patterns.get(key);
    if (!pattern) {
      const layers = pose.map(raw => layer(raw,ox,oy)).filter(Boolean);
      const points = layers.flatMap(entry => entry.corners);
      const left = points.length ? Math.floor(Math.min(...points.map(p=>p[0])) + 1e-7) : 0;
      const top = points.length ? Math.floor(Math.min(...points.map(p=>p[1])) + 1e-7) : 0;
      const width = points.length ? Math.max(1, Math.ceil(Math.max(...points.map(p=>p[0])) - 1e-7)-left) : 1;
      const height = points.length ? Math.max(1, Math.ceil(Math.max(...points.map(p=>p[1])) - 1e-7)-top) : 1;
      pattern = {layers,left,top,width,height};
      patterns.set(key,pattern);
    }
    return {pattern,ox,oy};
  });
  // Large animated garments often repeat the same pixels at a different offset.
  // Pack distinct poses only; each animation frame retains its own origin.
  const cells = [...patterns.values()];
  cells.sort((a,b)=>b.height-a.height);
  const target = Math.min(4096,Math.max(...cells.map(p=>p.width),Math.ceil(Math.sqrt(cells.reduce((n,p)=>n+(p.width+1)*(p.height+1),0)))));
  let x=0, y=0, row=0, width=1;
  for (const cell of cells) {
    if (x && x+cell.width>target) {x=0; y+=row+1; row=0;}
    cell.x=x; cell.y=y;
    x+=cell.width+1;
    width=Math.max(width,x-1);
    row=Math.max(row,cell.height);
  }
  const atlas = canvas(width,Math.max(1,y+row));
  const ctx=atlas.getContext("2d");
  ctx.imageSmoothingEnabled=false;
  for (const cell of cells) {
    for (const part of cell.layers) {
      ctx.save();
      ctx.translate(cell.x-cell.left+part.tx,cell.y-cell.top+part.ty);
      ctx.rotate(part.radians);
      ctx.scale(part.sx,part.sy);
      ctx.globalAlpha=part.alpha/255;
      ctx.drawImage(part.source,part.ix,part.iy,part.w,part.h,part.dx,part.dy,part.w,part.h);
      ctx.restore();
    }
  }
  return {canvas:atlas,definition:{actions,frames:frames.map(({pattern:p,ox,oy})=>[p.x,p.y,p.width,p.height,p.layers.length ? -(p.left+ox) : 0,p.layers.length ? -(p.top+oy) : 0])}};
}

async function desktopRecords(token) {
  const key=token.slice("wardrobe:".length);
  if (key.startsWith("festival/") || key.startsWith("weapon-trails/")) {
    const response=await fetch(new URL("../assets/"+key+".bin",import.meta.url));
    if (!response.ok) throw new Error("讀取紙娃娃圖檔失敗");
    const bytes=new Uint8Array(await response.arrayBuffer());
    const length=new DataView(bytes.buffer).getUint32(0,true);
    if (!length || length+4>=bytes.length) throw new Error("紙娃娃圖檔不完整");
    return [bytes.subarray(4,4+length),bytes.subarray(4+length)];
  }
  const [spr,act]=key.split(".");
  return Promise.all([record(spr),record(act)]);
}

export async function loadDesktopPart(token) {
  const [images,motions]=await desktopRecords(token);
  const size=new DataView(images.buffer,images.byteOffset,4).getUint32(0,true);
  const sprite=JSON.parse(new TextDecoder().decode(images.subarray(4,4+size)));
  const stream=new Blob([motions]).stream().pipeThrough(new DecompressionStream("deflate"));
  const [image,actions]=await Promise.all([bitmap(images.subarray(4+size)),new Response(stream).json()]);
  return composeDesktopPart(image,sprite,actions);
}
