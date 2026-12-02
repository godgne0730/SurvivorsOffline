// The wreck's deck and the maze use the dark map lighting outdoors.
export function shelteredStage(stage) {
  return ['cave','sewer','sea','hall'].includes(stage?.mood) || stage?.map==='sunken' || stage?.map==='tur_dun04';
}

// The local renderer has just set this frame's tint, fire lights and vignette.
export function applyLocalWeather(world, localTone, daylight, weather, flash) {
  const uniforms=world.atmos, tint=uniforms.envTint.value;
  const [red,green,blue]=daylight.tint;
  const shade=1-.18*weather.dark, lightning=flash*.08;
  // Unlit interiors have no local pass to reset their material between frames.
  if(!localTone){
    tint.set(1,1,1);
    uniforms.fogColor.value.set(...daylight.fog);
    uniforms.playerLight.value=Math.max(0,1-red)*.6;
  }
  tint.set(tint.x*(.58+.42*red)*shade+lightning,
    tint.y*(.58+.42*green)*shade+lightning, tint.z*(.58+.42*blue)*shade+lightning);
  const baseFog=localTone?.tone.fog ? uniforms.fogAmount.value : 0;
  uniforms.fogAmount.value=Math.min(.98,baseFog+Math.max(0,weather.fog-.3)*.22);
}

export function saveWeather(atmosphere) {
  return {time:atmosphere.time, weather:atmosphere.weather, weatherLeft:atmosphere.weatherLeft, cur:{...atmosphere.cur}};
}

export function restoreWeather(atmosphere,saved,elapsed,presets) {
  const positive=n=>Number.isFinite(n)&&n>=0;
  atmosphere.time=positive(saved?.time)?saved.time:positive(elapsed)?elapsed:0;
  if(!saved||!Object.hasOwn(presets,saved.weather)||!positive(saved.weatherLeft))return;
  atmosphere.weather=saved.weather;
  atmosphere.weatherLeft=Math.min(saved.weatherLeft,160);
  const preset=presets[saved.weather];
  for(const key of ['fog','rain','dark','wind','lightning']){
    const value=saved.cur?.[key];
    atmosphere.cur[key]=positive(value)&&value<=1.3?value:preset[key];
  }
}
