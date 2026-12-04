// These three less common D3D pairs cannot be represented by a Canvas blend name.
export const usesDesktopFactors = mode => mode===35 || mode===38 || mode===57;

export function blendCostumePixels(source,destination,opacity,mode) {
  for (let i=0;i<source.length;i+=4) {
    const alpha=source[i+3]/255*opacity;
    if (!alpha || !(source[i]||source[i+1]||source[i+2])) continue;
    const destAlpha=destination[i+3]/255;
    const coverage=alpha+destAlpha*(1-alpha);
    for (let c=0;c<3;c++) {
      const src=source[i+c]/255, dst=destination[i+c]/255*destAlpha;
      let result;
      if (mode===57) result=src*src+dst*dst;     // SRC_COLOR, DEST_COLOR
      else if (mode===35) result=src+dst*src;   // ONE, SRC_COLOR
      else result=src+dst*(1-alpha);            // ONE, INV_SRC_ALPHA
      destination[i+c]=Math.round(Math.min(1,result/coverage)*255);
    }
    destination[i+3]=Math.round(coverage*255);
  }
}

let previewBuffer;
export function drawCostumeFactors(ctx,source,frame,mode) {
  const w=frame.width,h=frame.height, m=ctx.getTransform();
  const corners=[[-w/2,-h/2],[w/2,-h/2],[-w/2,h/2],[w/2,h/2]].map(([x,y])=>m.transformPoint({x,y}));
  const left=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x))));
  const top=Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y))));
  const width=Math.min(ctx.canvas.width,Math.ceil(Math.max(...corners.map(p=>p.x))))-left;
  const height=Math.min(ctx.canvas.height,Math.ceil(Math.max(...corners.map(p=>p.y))))-top;
  if (width<=0 || height<=0) return;
  previewBuffer??=document.createElement('canvas');
  if (previewBuffer.width<width) previewBuffer.width=width;
  if (previewBuffer.height<height) previewBuffer.height=height;
  const brush=previewBuffer.getContext('2d',{willReadFrequently:true});
  brush.resetTransform();brush.clearRect(0,0,width,height);
  brush.setTransform(m.a,m.b,m.c,m.d,m.e-left,m.f-top);
  brush.drawImage(source,frame.x,frame.y,w,h,-w/2,-h/2,w,h);
  const src=brush.getImageData(0,0,width,height),dest=ctx.getImageData(left,top,width,height);
  blendCostumePixels(src.data,dest.data,ctx.globalAlpha,mode);
  ctx.putImageData(dest,left,top);
}

const vertex=`
in vec2 aPosition;
out vec2 vUv;
uniform vec4 uInputSize,uOutputFrame,uOutputTexture;
void main(){
  vec2 p=aPosition*uOutputFrame.zw+uOutputFrame.xy;
  gl_Position=vec4(p.x*2./uOutputTexture.x-1.,p.y*2.*uOutputTexture.z/uOutputTexture.y-uOutputTexture.z,0.,1.);
  vUv=aPosition*uOutputFrame.zw*uInputSize.zw;
}`;
const fragment=`
in vec2 vUv;
out vec4 finalColor;
uniform sampler2D uTexture;
void main(){
  vec4 p=texture(uTexture,vUv);
  if(p.a==0.||all(equal(p.rgb,vec3(0.)))) discard;
  finalColor=vec4(p.rgb/p.a,p.a);
}`;
const wgsl=`
struct GlobalFilterUniforms {
  uInputSize:vec4<f32>, uInputPixel:vec4<f32>, uInputClamp:vec4<f32>,
  uOutputFrame:vec4<f32>, uGlobalFrame:vec4<f32>, uOutputTexture:vec4<f32>
};
@group(0) @binding(0) var<uniform> g:GlobalFilterUniforms;
@group(0) @binding(1) var uTexture:texture_2d<f32>;
@group(0) @binding(2) var uSampler:sampler;
struct Varyings { @builtin(position) position:vec4<f32>, @location(0) uv:vec2<f32> };
@vertex fn mainVertex(@location(0) aPosition:vec2<f32>)->Varyings {
  let p=aPosition*g.uOutputFrame.zw+g.uOutputFrame.xy;
  return Varyings(vec4<f32>(p.x*2./g.uOutputTexture.x-1.,p.y*2.*g.uOutputTexture.z/g.uOutputTexture.y-g.uOutputTexture.z,0.,1.),aPosition*g.uOutputFrame.zw*g.uInputSize.zw);
}
@fragment fn mainFragment(@location(0) uv:vec2<f32>)->@location(0) vec4<f32> {
  let p=textureSample(uTexture,uSampler,uv);
  if(p.a==0. || all(p.rgb==vec3<f32>(0.))){discard;}
  return vec4<f32>(p.rgb/p.a,p.a);
}`;

const filters=new Map();
export async function loadCostumeFilters(modes) {
  const needed=[...new Set(modes.flat().filter(usesDesktopFactors))];
  if (!needed.length) return;
  const {F:Filter}=await import('../build/Filter-BfyprVlO.js');
  for (const mode of needed) {
    if (filters.has(mode)) continue;
    // Pixi submits premultiplied sprites. The desktop shader instead tests the raw
    // source colour, discards its transparent background, then applies its two factors.
    const filter=Filter.from({gl:{vertex,fragment},gpu:{vertex:{source:wgsl,entryPoint:'mainVertex'},fragment:{source:wgsl,entryPoint:'mainFragment'}}});
    const name='costume-str-'+mode;
    filter.blendMode=name;
    filter._state._blendModeId=mode;
    filter.apply=function(manager,input,output,clear) {
      const {renderer}=manager,state=renderer.state,gl=renderer.gl;
      if (gl) {
        state.blendModesMap[name]??=[mode===57?gl.SRC_COLOR:gl.ONE,
          mode===35?gl.SRC_COLOR:mode===38?gl.ONE_MINUS_SRC_ALPHA:gl.DST_COLOR,gl.ONE,gl.ONE_MINUS_SRC_ALPHA];
        return manager.applyFilter(this,input,output,clear);
      }
      // The WebGPU backend resolves built-in modes by name; only this filter's
      // draw needs the two custom hardware factors in its pipeline descriptor.
      const previous=state.getColorTargets;
      state.getColorTargets=function(filterState,...args) {
        const targets=previous.call(this,filterState,...args);
        if (filterState.blendMode===name) for (const target of targets) target.blend={
          color:{srcFactor:mode===57?'src':'one',dstFactor:mode===35?'src':mode===38?'one-minus-src-alpha':'dst',operation:'add'},
          alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha',operation:'add'}
        };
        return targets;
      };
      try { return manager.applyFilter(this,input,output,clear); }
      finally { state.getColorTargets=previous; }
    };
    filters.set(mode,filter);
  }
}

export function setCostumeFilter(sprite,mode) {
  const next=filters.get(mode);
  if (sprite.costumeFilter===next) return;
  sprite.costumeFilter=next;
  sprite.filters=next?[next]:null;
}
