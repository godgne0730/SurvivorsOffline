import { costumeEffects as strEffects } from "./costume-effect-index.js";
import { costumeSpriteEffects } from "./costume-sprite-index.js";

export const costumeEffects = {...strEffects, ...costumeSpriteEffects};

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
    await Promise.all(data.layers.map(async layer => {
      const colorKey = layer.keys.some(key => key.t === 0 && !key.add && key.c[3] > 0);
      layer.tex = await Promise.all(layer.tex.map(file => loadTexture(new URL(file, base).href, colorKey)));
    }));
    return {...data, ready:true};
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
    return {data:await loadTrack(sprite ?? effect, loadTexture), x, y};
  }));
}

function timelines(model, makeEffect) {
  return (model.costumeEffects ?? []).map(({data, x, y}) => {
    const clip = makeEffect(data, x, y);
    return {clip, period:data.dirs ? null : 1000 * (data.duration + 1) / data.fps};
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
      actor.removeChild(clip.view);
      clip.view.destroy({children:true});
    }
    const clips = timelines(actor.sheets, makeEffect);
    for (const {clip} of clips) actor.addChild(clip.view);
    state = {model:actor.sheets, clips};
    actorTimelines.set(actor, state);
  }
  for (const entry of state.clips) sample(entry, actor.dir);
}

const tints = new WeakMap();
function tinted(texture, tint) {
  const original = texture.source.resource;
  if (!original || tint === 0xffffff) return original;
  let colors = tints.get(original);
  if (!colors) { colors = new Map(); tints.set(original, colors); }
  if (colors.has(tint)) return colors.get(tint);
  const node = document.createElement("canvas");
  node.width = original.width; node.height = original.height;
  const ctx = node.getContext("2d");
  ctx.drawImage(original, 0, 0);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "#" + tint.toString(16).padStart(6, "0");
  ctx.fillRect(0, 0, node.width, node.height);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(original, 0, 0);
  if (colors.size >= 8) colors.delete(colors.keys().next().value);
  colors.set(tint, node);
  return node;
}

export function drawCostumeEffects(ctx, model, direction, x, y, scale, makeEffect) {
  if (!model.costumeEffects?.length) return;
  let clips = previewTimelines.get(model);
  if (!clips) { clips = timelines(model, makeEffect); previewTimelines.set(model, clips); }
  for (const entry of clips) {
    sample(entry, direction);
    const {clip} = entry;
    for (const sprite of clip.sprites) {
      if (!sprite?.visible) continue;
      const source = tinted(sprite.texture, sprite.tint);
      if (!source) continue;
      const frame = sprite.texture.frame;
      ctx.save();
      ctx.translate(x + (clip.view.x + sprite.x) * scale, y + (clip.view.y + sprite.y) * scale);
      ctx.rotate(sprite.rotation);
      ctx.scale(sprite.scale.x * scale, sprite.scale.y * scale);
      ctx.globalAlpha *= sprite.alpha;
      ctx.globalCompositeOperation = sprite.blendMode === "add" ? "lighter" : "source-over";
      ctx.drawImage(source, frame.x, frame.y, frame.width, frame.height,
        -frame.width / 2, -frame.height / 2, frame.width, frame.height);
      ctx.restore();
    }
  }
}
