import {templateFor} from './template.js';
import {carryDelay} from './transition.js';
import {inspectSegments} from './segment-inspector.js';
import {follow,release} from './orbit.js';
const NS='http://www.w3.org/2000/svg';
const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function animateIn(el,skin,delay){if(reduced()||!el.animate)return;let frames=[{opacity:0},{opacity:1}];
  if(!el.classList.contains('filled')){try{const len=el.getTotalLength();el.style.strokeDasharray=String(len);frames=[{opacity:0,strokeDashoffset:len},{opacity:1,strokeDashoffset:0}];}catch{}}
  const clear=()=>{el.style.strokeDasharray='';el.style.strokeDashoffset='';};el.animate(frames,{duration:skin==='nixie'?240:200,delay,easing:'ease-out',fill:'backwards'}).finished.then(clear,clear);
}
function animateOut(el,skin,delay){const clone=el.cloneNode(true);clone.removeAttribute('data-layer');el.after(clone);el.remove();if(reduced()||!clone.animate){clone.remove();return;}
  let frames=skin==='nixie'?[{opacity:1},{opacity:.55,offset:.45},{opacity:0,filter:'blur(4px)'}]:[{opacity:1},{opacity:0,strokeDashoffset:40}];
  const remove=()=>clone.remove();clone.animate(frames,{duration:skin==='nixie'?340:220,delay,easing:'ease-in',fill:'forwards'}).finished.then(remove,remove);
}
// Tutorial overlay: one thin label per lamp, kept above the glyph and out of the pointer's way.
// scale (screen pixels per box unit) keeps labels at least MIN_LABEL_PX tall however small the glyph is drawn;
// callers that already know the layout pass it, and the moving re-projection reuses the stored value.
// A label grows at most GROWTH times, so crowded solids in small cards stay readable rather than piled up.
const MIN_LABEL_PX=9,GROWTH=1.6;
// 0 when the drawing is not laid out yet (a closed dialog, a hidden view): the size is then measured later.
export const pixelScale=svg=>svg?.getBoundingClientRect?.().width>0?svg.getScreenCTM?.()?.a||0:0;
export function annotate(svg,marks,scale){
  let layer=svg.querySelector(':scope > g[data-layer="tutor"]');
  if(!marks){layer?.remove();return;}
  if(!layer){layer=document.createElementNS(NS,'g');layer.dataset.layer='tutor';layer.setAttribute('class','tutor');layer.setAttribute('aria-hidden','true');}
  if(scale)layer.dataset.scale=String(scale);
  const floor=Number(layer.dataset.scale)?MIN_LABEL_PX/Number(layer.dataset.scale):0;
  while(layer.children.length>marks.length)layer.lastChild.remove();
  marks.forEach((mark,i)=>{
    let el=layer.children[i];if(!el){el=document.createElementNS(NS,'text');layer.append(el);}
    el.setAttribute('x',mark.x);el.setAttribute('y',mark.y);el.setAttribute('font-size',Math.round(Math.min(Math.max(mark.size,floor),mark.size*GROWTH)*100)/100);
    if(el.dataset.mark!==mark.id){el.dataset.mark=mark.id;el.textContent=mark.text;}
  });
  if(svg.lastElementChild!==layer)svg.append(layer);
}
// Hover spots for systems whose lit parts overlap on screen (the whole sphere): one invisible disc at the
// centre of each lit part, above the inspector's own targets, so a part hidden behind another can still be explained.
function spots(svg,marks,lit){
  let layer=svg.querySelector(':scope > g[data-layer="spots"]');
  if(!marks){layer?.remove();return;}
  if(!layer){layer=document.createElementNS(NS,'g');layer.dataset.layer='spots';}
  const wanted=marks.filter(mark=>lit.has(mark.id)),byId=new Map([...layer.children].map(el=>[el.dataset.spot,el]));
  for(const mark of wanted){let el=byId.get(mark.id);if(!el){el=document.createElementNS(NS,'circle');el.dataset.spot=mark.id;el.dataset.part=mark.id;el.setAttribute('class','segment-hit filled spot');layer.append(el);}byId.delete(mark.id);el.setAttribute('cx',mark.x);el.setAttribute('cy',mark.y);el.setAttribute('r',mark.r);}
  for(const el of byId.values())el.remove();
  svg.append(layer);
}
// Spatial glyphs re-project in place as their view moves: same parts, new geometry, no transition.
const posed=new WeakMap();
function reproject(stage,turn){
  const now=posed.get(stage),svg=stage.querySelector('svg');if(!now||!svg)return;
  const paths=new Map(now.system.layout(now.value,turn).parts.map(part=>[part.id,part.d]));
  for(const el of svg.querySelectorAll('path[data-part]')){const d=paths.get(el.dataset.part);if(d)el.setAttribute('d',d);}
  if(now.tutorial)annotate(svg,now.system.labels(now.value,turn),svg.querySelector(':scope > g[data-layer="tutor"]')?.dataset.scale?0:pixelScale(svg));
  const layer=svg.querySelector(':scope > g[data-layer="spots"]');
  if(layer&&now.system.targets){const at=new Map(now.system.targets(now.value,turn).map(t=>[t.id,t]));for(const el of layer.children){const t=at.get(el.dataset.spot);if(t){el.setAttribute('cx',t.x);el.setAttribute('cy',t.y);}}}
  const ghosts=svg.querySelectorAll('[data-ghost]');if(!ghosts.length)return;
  const template=new Map(templateFor(now.system,turn).parts.map(part=>[part.id,part.d]));
  for(const el of ghosts){const d=template.get(el.dataset.ghost);if(d)el.setAttribute('d',d);}
}
export function render(stage,system,value,{skin='nixie',explain=false,inspect=false,orbit=false,tutorial=false}={}) {
  stage.dataset.skin=skin;
  stage.dataset.system=system.id;
  stage.classList.toggle('explaining',explain);
  if(!system.canRender(value)) {posed.delete(stage);release(stage);inspectSegments(stage,system,value,[],false);stage.replaceChildren();const p=document.createElement('p');p.className='reason';p.textContent=value<system.min?'No negative values':`Range: ${system.min}–${system.max.toLocaleString()}`;stage.append(p);return null;}
  let turn;if(system.spatial&&orbit){posed.set(stage,{system,value,tutorial:tutorial&&!!system.labels});turn=follow(stage,view=>reproject(stage,view),system.dimensions>3);}else{posed.delete(stage);release(stage);}
  const next=system.layout(value,turn);const previous=Number(stage.dataset.value);stage.dataset.value=String(value);let svg=stage.querySelector('svg');
  if(!svg){stage.replaceChildren();svg=document.createElementNS(NS,'svg');svg.setAttribute('role','img');stage.append(svg);}
  svg.setAttribute('aria-label',`${value} in ${system.name}`);
  svg.setAttribute('viewBox',`-6 -6 ${next.box.w+12} ${next.box.h+12}`);
  let ghost=svg.querySelector(':scope > g[data-layer="ghost"]');if(!ghost){ghost=document.createElementNS(NS,'g');ghost.dataset.layer='ghost';svg.prepend(ghost);}
  ghost.replaceChildren();const template=templateFor(system,turn);if(template&&template.box.w===next.box.w&&template.box.h===next.box.h){for(const part of template.parts){const el=document.createElementNS(NS,'path');el.dataset.ghost=part.id;el.setAttribute('d',part.d);el.setAttribute('class',`part ghost group-${part.group}${part.fill?' filled':''}`);el.setAttribute('vector-effect','non-scaling-stroke');ghost.append(el);}}
  const old=new Map([...svg.querySelectorAll(':scope > [data-layer="active"]')].map(el=>[el.dataset.part,el]));
  for(const part of next.parts){let el=old.get(part.id);const added=!el;
    if(!el){el=document.createElementNS(NS,'path');el.dataset.part=part.id;el.dataset.layer='active';svg.append(el);}
    old.delete(part.id);const changed=!added&&!turn&&el.getAttribute('d')!==part.d;el.setAttribute('d',part.d);el.setAttribute('class',`part active-part group-${part.group}${part.fill?' filled':''}`);el.setAttribute('vector-effect','non-scaling-stroke');
    const delay=carryDelay(part.id,previous,value);if(added)animateIn(el,skin,delay);else if(changed&&!reduced()&&el.animate)el.animate([{opacity:.55},{opacity:1}],{duration:180,delay});
  }
  for(const el of old.values())animateOut(el,skin,carryDelay(el.dataset.part,previous,value));
  inspectSegments(stage,system,value,next.parts,inspect);
  spots(svg,inspect&&system.targets?system.targets(value,turn):null,new Set(next.parts.map(p=>p.id)));
  annotate(svg,tutorial&&system.labels?system.labels(value,turn):null,tutorial&&system.labels?pixelScale(svg):0);
  return next;
}
