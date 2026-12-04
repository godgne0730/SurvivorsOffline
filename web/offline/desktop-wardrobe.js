// The sprite bank and motion are independent in the desktop client. A single
// garment bank can supply every job, while each job keeps its own ACT anchors.
import { wardrobe } from "./desktop-wardrobe-index.js";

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
    const dx = -Math.ceil(w/2), dy = -Math.ceil(h/2);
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
  return {canvas:atlas,definition:{actions,frames:frames.map(({pattern:p,ox,oy})=>[p.x,p.y,p.width,p.height,-(p.left+ox),-(p.top+oy)])}};
}

async function desktopRecords(token) {
  const key=token.slice("wardrobe:".length);
  if (key.startsWith("festival/")) {
    const response=await fetch(new URL("../assets/"+key+".bin",import.meta.url));
    if (!response.ok) throw new Error("讀取節慶服裝失敗");
    const bytes=new Uint8Array(await response.arrayBuffer());
    const length=new DataView(bytes.buffer).getUint32(0,true);
    if (!length || length+4>=bytes.length) throw new Error("節慶服裝檔案不完整");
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
