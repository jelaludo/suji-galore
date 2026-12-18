// Tutorial labels for the flat systems: what each part, digit, or group is worth, placed in the
// glyph's own coordinates. The 3D systems compute their own labels from their projected geometry.
const SIZE=7,PLAIN=32768,SMALL=4;
const sup=n=>String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
// A bit weight, written as a power of two once it gets long.
const bitText=exponent=>2**exponent<=PLAIN?String(2**exponent):`2${sup(exponent)}`;
// A place multiplier such as ×20, written as a power above four digits.
const placeText=(base,exponent)=>base**exponent<=9999?`×${base**exponent}`:`×${base}${sup(exponent)}`;
const round=v=>Math.round(v*100)/100;
const CISTERCIAN={u:0,t:1,h:2,k:3};

// Vertices of a path written with M, L, H, V, A, and Z (absolute or relative), plus its arcs and line segments.
export function outline(d){
  const points=[],arcs=[],lines=[];let x=0,y=0,startX=0,startY=0;
  const lineTo=(nx,ny)=>{lines.push([[x,y],[nx,ny]]);x=nx;y=ny;points.push([x,y]);};
  for(const [,command,args] of d.matchAll(/([MLHVAZmlhvaz])([^MLHVAZmlhvaz]*)/g)){
    const n=(args.match(/-?\d*\.?\d+(?:e-?\d+)?/g)||[]).map(Number),relative=command!==command.toUpperCase(),kind=command.toUpperCase();
    if(kind==='M'||kind==='L')for(let i=0;i+1<n.length;i+=2){const nx=relative?x+n[i]:n[i],ny=relative?y+n[i+1]:n[i+1];if(kind==='M'&&!i){x=nx;y=ny;startX=x;startY=y;points.push([x,y]);}else lineTo(nx,ny);}
    else if(kind==='H')for(const v of n)lineTo(relative?x+v:v,y);
    else if(kind==='V')for(const v of n)lineTo(x,relative?y+v:v);
    else if(kind==='A')for(let i=0;i+6<n.length;i+=7){const from=[x,y];x=relative?x+n[i+5]:n[i+5];y=relative?y+n[i+6]:n[i+6];arcs.push({from,to:[x,y],r:n[i],large:n[i+3],sweep:n[i+4]});points.push([x,y]);}
    else if(kind==='Z'){if(x!==startX||y!==startY)lines.push([[x,y],[startX,startY]]);x=startX;y=startY;}
  }
  return {points,arcs,lines};
}
// Centre of a circular arc from its endpoints (SVG implementation notes, no rotation).
function arcCentre({from:[x0,y0],to:[x1,y1],r,large,sweep}){
  const hx=(x0-x1)/2,hy=(y0-y1)/2,h2=hx*hx+hy*hy,k=(large!==sweep?1:-1)*Math.sqrt(Math.max(0,(r*r-h2)/h2));
  return [k*hy+(x0+x1)/2,-k*hx+(y0+y1)/2];
}
// Points spread along a part's drawn outline: its straight edges and its arcs.
function trace(d,steps=12){
  const {arcs,lines}=outline(d),out=[];
  for(const [[ax,ay],[bx,by]] of lines)for(let i=0;i<=steps;i++)out.push([ax+(bx-ax)*i/steps,ay+(by-ay)*i/steps]);
  for(const arc of arcs){
    const [cx,cy]=arcCentre(arc),a0=Math.atan2(arc.from[1]-cy,arc.from[0]-cx);let delta=Math.atan2(arc.to[1]-cy,arc.to[0]-cx)-a0;
    if(arc.sweep&&delta<0)delta+=2*Math.PI;if(!arc.sweep&&delta>0)delta-=2*Math.PI;
    for(let i=0;i<=steps*3;i++){const a=a0+delta*i/(steps*3);out.push([cx+arc.r*Math.cos(a),cy+arc.r*Math.sin(a)]);}
  }
  return out;
}
// On concentric rings every place would put its label on the same diagonal. Each ring instead takes a
// slightly different angle within its quadrant, and the label sits on the part at that angle.
const QUADRANT=[-3*Math.PI/4,-Math.PI/4,3*Math.PI/4,Math.PI/4],STAGGER=[0,-.42,.42];
function onRing(d,bit,place,[cx,cy]){
  const target=QUADRANT[bit]+STAGGER[place%3],gap=a=>Math.abs(Math.atan2(Math.sin(a-target),Math.cos(a-target)));
  const points=trace(d),angles=points.map(([x,y])=>gap(Math.atan2(y-cy,x-cx))),best=Math.min(...angles);
  const near=points.filter((p,i)=>angles[i]<=best+.06);
  return [near.reduce((a,p)=>a+p[0],0)/near.length,near.reduce((a,p)=>a+p[1],0)/near.length];
}
const bounds=points=>{const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};};
// The visual centre of a part: a circle's centre, an open arc's midpoint, or the mean of a polygon's corners.
export function centre(d){
  const {points,arcs}=outline(d);
  if(arcs.length===1&&points.length===2){
    const {from:[x0,y0],to:[x1,y1],r,large}=arcs[0],[cx,cy]=arcCentre(arcs[0]);
    const mx=(x0+x1)/2-cx,my=(y0+y1)/2-cy,length=Math.hypot(mx,my)||1,side=large?-1:1;
    return [cx+side*r*mx/length,cy+side*r*my/length];
  }
  if(arcs.length){const b=bounds(points);return [(b.left+b.right)/2,(b.top+b.bottom)/2];}
  const unique=points.filter((p,i)=>points.findIndex(q=>Math.abs(q[0]-p[0])<1e-6&&Math.abs(q[1]-p[1])<1e-6)===i);
  return [unique.reduce((a,p)=>a+p[0],0)/unique.length,unique.reduce((a,p)=>a+p[1],0)/unique.length];
}
const label=(id,text,[x,y],size=SIZE)=>({id,text,size,x:round(x),y:round(y)});
const width=(text,size=SIZE)=>[...text].length*.6*size;
const digitCount=(n,base)=>Math.max(1,Math.floor(Math.abs(n)).toString(base).length);
// The same number of digits, every one drawn in full, so empty positions get a place too.
const full=(n,base,digit)=>Math.sign(n||1)*Array.from({length:digitCount(n,base)},(_,i)=>digit*base**i).reduce((a,b)=>a+b,0);
function places(parts,placeOf){
  const groups=new Map();
  for(const part of parts){const place=placeOf(part.id);if(place===null)continue;const p=outline(part.d).points;if(!groups.has(place))groups.set(place,[]);groups.get(place).push(...p);}
  return [...groups].map(([place,points])=>({place,...bounds(points)}));
}
const numeric=id=>{const m=id.match(/^(\d+):/);return m?Number(m[1]):null;};

export function tutorialLabels(system,n){
  const id=system.id;
  // Bit systems: every bit position, lit or not, shows its weight.
  if(system.base===16){
    const glyph=system.layout(16**digitCount(n,16)-1),rings=id!=='kado',middle=[glyph.box.w/2,glyph.box.h/2];
    return glyph.parts.flatMap(part=>{const m=part.id.match(/^(\d+):bit(\d)$/);if(!m)return [];const place=Number(m[1]),bit=Number(m[2]);
      return [label(part.id,bitText(4*place+bit),rings?onRing(part.d,bit,place,middle):centre(part.d))];});
  }
  if(system.base===2){
    return system.layout(n).parts.filter(part=>part.id.endsWith(':slot')).map(part=>{const place=numeric(part.id),c=centre(part.d);return label(part.id,bitText(place),[c[0],c[1]+(place%2?13:7)],6);});
  }
  // Tallies: the running count under each group of five.
  if(id.startsWith('tally')){
    const marks=system.layout(n).parts.filter(part=>part.id.startsWith('mark:')),groups=[];
    for(const part of marks){const g=Math.floor(Number(part.id.slice(5))/5);(groups[g]||=[]).push(...outline(part.d).points);}
    return groups.map((points,g)=>{const b=bounds(points);return label(`group:${g}`,String(Math.min(n,5*(g+1))),[(b.left+b.right)/2,b.bottom+6.5],6);});
  }
  // Place-value systems: each digit, level, or quadrant shows its multiplier.
  if(id==='cistercian'){
    const parts=[1,2,3,4,5,6,7,8,9].flatMap(d=>system.layout(d*1111).parts);
    return places(parts,part=>part in CISTERCIAN?CISTERCIAN[part]:CISTERCIAN[part.split(':')[0]]??null).map(({place,left,right,top,bottom})=>label(`place:${place}`,placeText(10,place),[(left+right)/2,(top+bottom)/2]));
  }
  const digit={seg7:8,kaktovik:19,maya:19}[id];
  if(digit===undefined)return [];
  const levels=places(system.layout(full(n,system.base,digit)).parts,numeric);
  return levels.map(({place,left,right,top,bottom})=>{
    const text=placeText(system.base,place);
    const at=id==='maya'?[left-3-width(text,6)/2,(top+bottom)/2]:[(left+right)/2,bottom+(id==='seg7'?7:6.5)];
    return label(`place:${place}`,text,at,id==='maya'?6:SIZE);
  });
}
