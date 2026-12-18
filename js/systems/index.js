import { digits, MAX } from '../core/numbers.js';
import { viewer, hypercube } from '../core/projection.js';
import { tutorialLabels } from '../core/tutorial.js';
const line = (id, x1, y1, x2, y2, group = 0) => ({ id, d: `M${x1},${y1}L${x2},${y2}`, group });
const path = (id, d, group = 0, fill = false) => ({ id, d, group, fill });
const layout = (parts, w, h, groups) => ({ parts, box: { w, h }, groups });
const strokes = ['', 'a', 'b', 'c', 'd', 'ad', 'e', 'ae', 'be', 'abe'];
const geometry = { a: [0,0,1,0], b: [0,1,1,1], c: [0,0,1,1], d: [0,1,1,0], e: [1,0,1,1] };
const segments = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const segGeometry = { a:[0,0,1,0],b:[1,0,1,1],c:[1,1,1,2],d:[0,2,1,2],e:[0,1,0,2],f:[0,0,0,1],g:[0,1,1,1] };
function system(spec) {
  return { min:0, max:MAX, ...spec, canRender(n) { return Number.isInteger(n) && n >= this.min && n <= this.max; } };
}
// Wire-frame solids whose vertices or edges are lamps. A vertex index is its own
// address, one bit per axis: right = +1, down = +2, back = +4, inward = +8.
// Vertex lamps: the low two bits pick a corner and the higher bits pick a face, so
// every face reads as one base-16 digit with the quadrant weights shared by Kado.
// Edge lamps: the four parallel edges of one cube form a digit, ordered by where
// they sit on the two other axes: the nearer pair is 1 and 2, the farther pair 4 and 8.
const CORNERS=['upper left','upper right','lower left','lower right'];
const ALONG=[['horizontal',['top front','bottom front','top back','bottom back']],['vertical',['left front','right front','left back','right back']],['depth',CORNERS]];
function solid({dimensions,lit,...spec}) {
  const CELL=160,MARGIN=6,LAMP=6.4,ROD=.8,BAR=2.3,INSET=.08,SOCKET=1.8,TAPER=.7,TYPE=6.4,SMALLEST=4.4,PLAIN=32768;
  const REST={yaw:.49,pitch:.24},CAMERA={distance:7,distance4:3.4};
  const {vertices,edges}=hypercube(dimensions),round=v=>Math.round(v*100)/100,deep=dimensions>3;
  // Each lamp belongs to one base-16 place within the solid and to one of its four bits.
  const slots=lit==='vertex'?vertices.map((_,v)=>v):edges.map(([low,high])=>{
    const axis=Math.log2(low^high),rest=low&((1<<axis)-1)|(low>>(axis+1))<<axis,cell=rest>>2;
    return 4*(deep?(axis<3?cell*3+axis:6+cell):axis)+(rest&3);
  });
  const names=lit==='vertex'?(deep?['outer front','outer back','inner front','inner back']:['front','back']).map(name=>[name,CORNERS])
    :deep?[...ALONG.map(([n,p])=>['outer '+n,p]),...ALONG.map(([n,p])=>['inner '+n,p]),['front connecting',CORNERS],['back connecting',CORNERS]]:ALONG;
  const places=names.map(n=>n[0]),positions=names.map(n=>n[1]);
  const disc=(x,y,r)=>`M${round(x-r)},${round(y)}a${r},${r} 0 1,0 ${round(2*r)},0a${r},${r} 0 1,0 ${round(-2*r)},0`;
  // Fit the resting silhouette to the cell once. Every other pose reuses that scale,
  // so the solid turns about a fixed centre instead of resizing as it moves.
  const resting=vertices.map(viewer(REST,CAMERA)),nearest=Math.max(...resting.map(p=>p[2]));
  const bounds=axis=>{const all=resting.map(p=>p[axis]);return[Math.min(...all),Math.max(...all)];};
  const [left,right]=bounds(0),[top,bottom]=bounds(1),zoom=(CELL-2*(MARGIN+LAMP))/Math.max(right-left,bottom-top);
  const originX=CELL/2-zoom*(left+right)/2,originY=CELL/2-zoom*(top+bottom)/2,cache=new Map();
  const weightText=bit=>2**bit<=PLAIN?String(2**bit):`2${String(bit).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
  const typeSize=w=>Math.max(SMALLEST,TYPE*w),labelGap=(reach,nx,ny,chars,size)=>reach+1.2+Math.abs(nx)*chars*.3*size+Math.abs(ny)*size*.5;
  // Tutorial labels are planned once, in the reading pose: each takes the direction (vertex) or the
  // side and position (edge) with the most room, and keeps it in every pose so labels never jump.
  const plan=(()=>{
    const points=resting.map(([x,y,scale])=>[originX+x*zoom,originY+y*zoom,(scale/nearest)**TAPER]),rods=edges.map(([a,b])=>[points[a],points[b]]);
    const toRod=(px,py,[a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l)):0;return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t);};
    const placed=[],chosen=[],order=slots.map((slot,index)=>[slot,index]).sort((p,q)=>p[0]-q[0]);
    // Three rounds: after the first, each label is placed again knowing where all the others went.
    for(let round=0;round<3;round++)for(const [slot,index] of order){
      const chars=weightText(slot).length,options=[];
      if(lit==='vertex'){const [x,y,w]=points[index];for(let k=0;k<8;k++){const nx=Math.round(Math.cos(k*Math.PI/4)*1e3)/1e3,ny=Math.round(Math.sin(k*Math.PI/4)*1e3)/1e3;options.push([[nx,ny],x,y,w,LAMP*w,nx,ny]);}}
      else{const [a,b]=rods[index],length=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/length,ny=(b[0]-a[0])/length;
        for(const along of [.5,.34,.66,.2,.8])for(const side of [1,-1]){const w=a[2]+(b[2]-a[2])*along;options.push([[along,side],a[0]+(b[0]-a[0])*along,a[1]+(b[1]-a[1])*along,w,BAR*w,side*nx,side*ny]);}}
      let best=null;
      for(const [choice,x,y,w,reach,nx,ny] of options){
        const size=typeSize(w),gap=labelGap(reach,nx,ny,chars,size),cx=x+nx*gap,cy=y+ny*gap,hw=chars*.3*size,hh=size*.5;
        let room=Infinity;
        for(const px of [cx-hw,cx,cx+hw]){
          for(const rod of rods)room=Math.min(room,toRod(px,cy,rod)-(lit==='edge'?BAR*.8:ROD));
          if(lit==='vertex')for(const [vx,vy,vw] of points)room=Math.min(room,Math.hypot(px-vx,cy-vy)-LAMP*vw);
        }
        for(const other of placed)if(other&&other.slot!==slot)room=Math.min(room,Math.max(Math.abs(cx-other.cx)-hw-other.hw,Math.abs(cy-other.cy)-hh-other.hh)-.6);
        // A label that leaves its cell would collide with the neighbouring solid's labels.
        if(cx-hw<1||cx+hw>CELL-1||cy-hh<-4||cy+hh>CELL+4)room-=100;
        if(!best||room>best.room)best={room,choice,cx,cy,hw,hh,slot};
      }
      placed[slot]=best;chosen[slot]=best.choice;
    }
    return chosen;
  })();
  // turn holds angle offsets from the resting view; none means the reading pose.
  function shape(turn,offset){
    if(!turn&&cache.has(offset))return cache.get(offset);
    const pose=turn?{yaw:REST.yaw+(turn.yaw||0),pitch:REST.pitch+(turn.pitch||0),xw:turn.xw||0,yw:turn.yw||0}:REST;
    // Size follows depth, softened so the far lamps of the inner cube stay legible.
    const points=vertices.map(viewer(pose,CAMERA)).map(([x,y,scale])=>[offset+originX+x*zoom,originY+y*zoom,(scale/nearest)**TAPER]);
    let frame='';const lamps=[],marks=[];
    edges.forEach(([a,b],i)=>{
      // Each rod is a thin quad, wider at its nearer end. End-on rods vanish.
      const [ax,ay,aw]=points[a],[bx,by,bw]=points[b],length=Math.hypot(bx-ax,by-ay);
      if(length<.01){if(lit==='edge'){lamps[slots[i]]=`M${round(ax)},${round(ay)}Z`;marks[slots[i]]=[ax,ay,(aw+bw)/2,BAR*(aw+bw)/2,0,-1];}return;}
      const ux=(bx-ax)/length,uy=(by-ay)/length,nx=-uy,ny=ux,ha=ROD*aw,hb=ROD*bw;
      frame+=`M${round(ax+nx*ha)},${round(ay+ny*ha)}L${round(bx+nx*hb)},${round(by+ny*hb)}L${round(bx-nx*hb)},${round(by-ny*hb)}L${round(ax-nx*ha)},${round(ay-ny*ha)}Z`;
      if(lit!=='edge')return;
      // A lit edge is a beveled bar, inset from both vertices like the flat segment variants.
      const at=t=>[ax+(bx-ax)*t,ay+(by-ay)*t,BAR*(aw+(bw-aw)*t)],[sx,sy,sh]=at(INSET),[ex,ey,eh]=at(1-INSET);
      const bar=[[sx,sy],[sx+ux*sh+nx*sh,sy+uy*sh+ny*sh],[ex-ux*eh+nx*eh,ey-uy*eh+ny*eh],[ex,ey],[ex-ux*eh-nx*eh,ey-uy*eh-ny*eh],[sx+ux*sh-nx*sh,sy+uy*sh-ny*sh]];
      lamps[slots[i]]=bar.map(([x,y],j)=>`${j?'L':'M'}${round(x)},${round(y)}`).join('')+'Z';
      // A mark is where a lamp's weight label hangs: an anchor, the lamp's reach, and the planned direction.
      const [along,side]=plan[slots[i]],[mx,my,mh]=at(along);marks[slots[i]]=[mx,my,mh/BAR,mh,side*nx,side*ny];
    });
    for(const [x,y,w] of points)frame+=disc(x,y,round(SOCKET*w));
    if(lit==='vertex')points.forEach(([x,y,w],v)=>{lamps[slots[v]]=disc(x,y,round(LAMP*w));marks[slots[v]]=[x,y,w,LAMP*w,...plan[slots[v]]];});
    const result={frame,lamps,marks};
    if(!turn)cache.set(offset,result);
    return result;
  }
  return system({base:16,origin:'Invented',source:null,spatial:true,dimensions,lit,places,positions,...spec,
    layout(n,turn){
      const hex=digits(n,16),cells=Math.ceil(hex.length/places.length),parts=[],groups=[];
      for(let cell=0;cell<cells;cell++){
        const {frame,lamps}=shape(turn,(cells-1-cell)*CELL);
        parts.push(path(`${cell*places.length}:frame`,frame,'frame',true));
        for(let slot=0;slot<places.length;slot++){
          const place=cell*places.length+slot,digit=hex[place]??0;
          for(let b=0;b<4;b++)if(digit&(1<<b))parts.push(path(`${place}:bit${b}`,lamps[slot*4+b],place%4,true));
          groups.push(`${digit} × ${16**place} · ${places[slot]}`);
        }
      }
      return layout(parts,cells*CELL,CELL,groups);
    },
    // Tutorial labels: the weight of every lamp, lit or not, hung just outside it in the same pose.
    labels(n,turn){
      const cells=Math.ceil(digits(n,16).length/places.length),out=[];
      for(let cell=0;cell<cells;cell++){
        const {marks}=shape(turn,(cells-1-cell)*CELL);
        marks.forEach(([x,y,w,reach,nx,ny],i)=>{
          const bit=4*cell*places.length+i,text=weightText(bit),size=round(typeSize(w)),gap=labelGap(reach,nx,ny,text.length,size);
          out.push({id:`${bit>>2}:bit${bit&3}`,text,size,x:round(x+nx*gap),y:round(y+ny*gap)});
        });
      }
      return out;
    },
    decode(ids){return ids.reduce((n,id)=>{const m=id.match(/^(\d+):bit(\d)$/);return n+(m?16**Number(m[1])*2**Number(m[2]):0);},0);}
  });
}
// An exploded sphere: an upper and a lower hemisphere with space between them, each cut into
// four quarters. Every segment is a lamp. A segment index is its own address: right = +1,
// front = +2, lower = +4, so each hemisphere is one base-16 digit read like Kado from above
// (back left 1, back right 2, front left 4, front right 8).
const QUARTERS=['back left','back right','front left','front right'];
// whole: the same eight segments joined into one plain sphere. No cuts are drawn; a lit segment shows
// as solid glow where it faces the viewer and as stripes where it is seen through the far side.
function sphere({whole=false,...spec}) {
  const CELL=160,MARGIN=whole?9:7,ROD=.5,TAPER=.7,STEPS=whole?7:8,ARC=6,TYPE=7.5,SMALLEST=4.4,PLAIN=32768,STRIPE=2.4,LINE=.55;
  // SPLIT and GAP pull each hemisphere and quarter out from the centre. The pose and the gaps were chosen
  // by search so that every segment keeps at least half of its outline uncovered by nearer ones.
  const REST=whole?{yaw:.44,pitch:.48}:{yaw:.4,pitch:.38},CAMERA={distance:7},SPLIT=whole?0:.5,GAP=whole?0:.38;
  const round=v=>Math.round(v*100)/100,quarter=Math.PI/2;
  const segments=[...Array(8)].map((_,s)=>{
    const sx=s&1?1:-1,sz=s&2?-1:1,sy=s&4?1:-1,o=[sx*GAP,sy*SPLIT,sz*GAP];
    // theta runs down from the pole, phi around from the left-right axis to the front-back axis.
    const at=(theta,phi,r=1)=>[o[0]+sx*r*Math.sin(theta)*Math.cos(phi),o[1]+sy*r*Math.cos(theta),o[2]+sz*r*Math.sin(theta)*Math.sin(phi)];
    const grid=[];for(let i=0;i<=STEPS;i++)for(let j=0;j<=STEPS;j++)grid.push(at(i/STEPS*quarter,j/STEPS*quarter));
    const surface=[o,...grid],cells=[];
    // The outer patch as triangles, each with its outward direction for telling front from back.
    for(let i=0;i<STEPS;i++)for(let j=0;j<STEPS;j++){const a=i*(STEPS+1)+j,b=a+1,c=a+STEPS+1,d=c+1;cells.push([a,b,d],[a,d,c]);}
    const triangles=cells.map(([a,b,c])=>({corners:[a,b,c],normal:[0,1,2].map(k=>grid[a][k]+grid[b][k]+grid[c][k]-3*o[k])})).filter(t=>t.normal.some(v=>Math.abs(v)>1e-9));
    const arc=f=>[...Array(ARC+1)].map((_,k)=>f(k/ARC*quarter));
    const wires=[arc(t=>at(quarter,t)),arc(t=>at(t,0)),arc(t=>at(t,quarter)),[o,at(0,0)],[o,at(quarter,0)],[o,at(quarter,quarter)]];
    return {surface,grid,triangles,wires,label:at(Math.acos(1/Math.sqrt(3)),quarter/2,whole?1:.6)};
  });
  const rest=viewer(REST,CAMERA),all=segments.flatMap(seg=>seg.surface.map(rest)),nearest=Math.max(...all.map(p=>p[2]));
  const bounds=axis=>{const v=all.map(p=>p[axis]);return[Math.min(...v),Math.max(...v)];};
  const [left,right]=bounds(0),[top,bottom]=bounds(1),zoom=(CELL-2*MARGIN)/Math.max(right-left,bottom-top);
  const originX=CELL/2-zoom*(left+right)/2,originY=CELL/2-zoom*(top+bottom)/2,cache=new Map();
  // Far segments come first so that nearer ones sit on top for pointing and tapping; the order never changes with the pose.
  const order=segments.map((seg,s)=>[s,rest(seg.label)[2]]).sort((a,b)=>a[1]-b[1]).map(([s])=>s);
  // A convex piece projects to a convex outline, so each lit segment is the hull of its projected surface.
  const hull=points=>{
    const p=points.map(([x,y])=>[x,y]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lower=[],upper=[];
    for(const q of p){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),q)<=0)lower.pop();lower.push(q);}
    for(const q of p.reverse()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),q)<=0)upper.pop();upper.push(q);}
    return [...lower.slice(0,-1),...upper.slice(0,-1)].map(([x,y],i)=>`${i?'L':'M'}${round(x)},${round(y)}`).join('')+'Z';
  };
  const area=p=>p.reduce((sum,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return sum+x*v-u*y;},0)/2;
  const polygon=p=>(area(p)<0?[...p].reverse():p).map(([x,y],i)=>`${i?'L':'M'}${round(x)},${round(y)}`).join('')+'Z';
  // Far-side triangles become horizontal stripes: each stripe spans the union of the triangles it crosses.
  function stripes(tris){
    if(!tris.length)return '';
    const ys=tris.flat().map(p=>p[1]);let out='';
    for(let y=Math.ceil(Math.min(...ys)/STRIPE)*STRIPE;y<=Math.max(...ys);y+=STRIPE){
      const spans=[];
      for(const t of tris){const xs=[];for(let k=0;k<3;k++){const [ax,ay]=t[k],[bx,by]=t[(k+1)%3];if((ay<=y)!==(by<=y))xs.push(ax+(bx-ax)*(y-ay)/(by-ay));}if(xs.length===2)spans.push([Math.min(...xs),Math.max(...xs)]);}
      spans.sort((a,b)=>a[0]-b[0]);
      const merged=[];for(const span of spans){const last=merged.at(-1);if(last&&span[0]<=last[1]+.3)last[1]=Math.max(last[1],span[1]);else merged.push([...span]);}
      for(const [x0,x1] of merged)if(x1-x0>.4)out+=polygon([[x0,y-LINE/2],[x1,y-LINE/2],[x1,y+LINE/2],[x0,y+LINE/2]]);
    }
    return out;
  }
  function shape(turn,offset){
    if(!turn&&cache.has(offset))return cache.get(offset);
    const pose=turn?{yaw:REST.yaw+(turn.yaw||0),pitch:REST.pitch+(turn.pitch||0)}:REST,view=turn?viewer(pose,CAMERA):rest;
    const project=point=>{const [x,y,scale]=view(point);return [offset+originX+x*zoom,originY+y*zoom,(scale/nearest)**TAPER];};
    // Depth of a direction in view space, as in viewer(): negative values point toward the camera.
    const cy=Math.cos(pose.yaw),sy=Math.sin(pose.yaw),cp=Math.cos(pose.pitch),sp=Math.sin(pose.pitch);
    const depth=([x,y,z])=>{const length=Math.hypot(x,y,z);return (y*sp+(z*cy-x*sy)*cp)/length;};
    let frame='';const lamps=[],marks=[];
    if(whole){
      // The only drawn structure is the outline: a thin ring around the projected sphere.
      // The silhouette of a sphere seen from distance d is the circle of points at view depth -1/d. Each is
      // turned back into model space (undoing pitch, then yaw) and projected like everything else.
      const ring=[],depthLimb=-1/CAMERA.distance,radius=Math.sqrt(1-depthLimb*depthLimb);
      for(let k=0;k<72;k++){const X=radius*Math.cos(k*Math.PI/36),Y=radius*Math.sin(k*Math.PI/36),Z=depthLimb,y=Y*cp+Z*sp,z2=-Y*sp+Z*cp;ring.push(project([X*cy-z2*sy,y,X*sy+z2*cy]));}
      const outline=polygon(ring.map(([x,y])=>[x,y]));
      const cx=ring.reduce((a,p)=>a+p[0],0)/ring.length,cyy=ring.reduce((a,p)=>a+p[1],0)/ring.length,inner=ring.map(([x,y])=>{const d=Math.hypot(x-cx,y-cyy)||1;return [x-(x-cx)/d*ROD*2,y-(y-cyy)/d*ROD*2];});
      frame=outline+(area(inner)<0?inner:[...inner].reverse()).map(([x,y],i)=>`${i?'L':'M'}${round(x)},${round(y)}`).join('')+'Z';
    }
    segments.forEach((seg,s)=>{
      if(whole){
        // A point faces the camera when its outward direction is closer to the camera than its own distance allows.
        const points=seg.grid.map(project),front=[],back=[];
        for(const t of seg.triangles){const p=t.corners.map(k=>points[k]);if(Math.abs(area(p))<1e-4)continue;(depth(t.normal)<-1/CAMERA.distance?front:back).push(p);}
        lamps[s]=front.map(polygon).join('')+stripes(back);
      }else lamps[s]=hull(seg.surface.map(project));
      // The wire outline of every segment: three quarter arcs and three radii, tapered with depth.
      if(!whole)for(const wire of seg.wires){const p=wire.map(project);for(let k=1;k<p.length;k++){
        const [ax,ay,aw]=p[k-1],[bx,by,bw]=p[k],length=Math.hypot(bx-ax,by-ay);if(length<.01)continue;
        const nx=-(by-ay)/length,ny=(bx-ax)/length,ha=ROD*aw,hb=ROD*bw;
        frame+=`M${round(ax+nx*ha)},${round(ay+ny*ha)}L${round(bx+nx*hb)},${round(by+ny*hb)}L${round(bx-nx*hb)},${round(by-ny*hb)}L${round(ax-nx*ha)},${round(ay-ny*ha)}Z`;
      }}
      marks[s]=project(seg.label);
    });
    const result={frame,lamps,marks};
    if(!turn)cache.set(offset,result);
    return result;
  }
  const places=['upper hemisphere','lower hemisphere'];
  return system({base:16,origin:'Invented',source:null,spatial:true,dimensions:3,lit:'segment',whole,places,positions:[QUARTERS,QUARTERS],...spec,
    layout(n,turn){
      const hex=digits(n,16),cells=Math.ceil(hex.length/2),parts=[],groups=[];
      for(let cell=0;cell<cells;cell++){
        const {frame,lamps}=shape(turn,(cells-1-cell)*CELL);
        parts.push(path(`${cell*2}:frame`,frame,'frame',true));
        for(const s of order){const place=cell*2+(s>>2);if((hex[place]??0)&(1<<(s&3)))parts.push(path(`${place}:bit${s&3}`,lamps[s],place%4,true));}
        for(let slot=0;slot<2;slot++)groups.push(`${hex[cell*2+slot]??0} × ${16**(cell*2+slot)} · ${places[slot]}`);
      }
      return layout(parts,cells*CELL,CELL,groups);
    },
    // Tap targets for Build on the whole sphere, where every point of the disc belongs to a near and a far segment.
    ...(whole?{targets(n,turn){return this.labels(n,turn).map(({id,x,y,size})=>({id,x,y,r:round(Math.max(8,size*1.7))}));}}:{}),
    // Tutorial labels: the weight of every segment, written on the segment itself.
    labels(n,turn){
      const cells=Math.ceil(digits(n,16).length/2),out=[];
      for(let cell=0;cell<cells;cell++){
        const {marks}=shape(turn,(cells-1-cell)*CELL);
        marks.forEach(([x,y,w],s)=>{
          const bit=8*cell+s,text=2**bit<=PLAIN?String(2**bit):`2${String(bit).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
          out.push({id:`${cell*2+(s>>2)}:bit${s&3}`,text,size:round(Math.max(SMALLEST,TYPE*w)),x:round(x),y:round(y)});
        });
      }
      return out;
    },
    decode(ids){return ids.reduce((n,id)=>{const m=id.match(/^(\d+):bit(\d)$/);return n+(m?16**Number(m[1])*2**Number(m[2]):0);},0);}
  });
}
export const systems = [
  system({id:'cistercian',name:'Cistercian',ja:'シトー会数字',base:10,max:9999,origin:'Historical',structure:'Quadrant',
    quizMax:9999,composeMax:9999,composeSeeds:[0,1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400,500,600,700,800,900,1000,2000,3000,4000,5000,6000,7000,8000,9000],
    description:'Four decimal places share one stem. Read units at the upper right, tens at the upper left, hundreds at the lower right, and thousands at the lower left. A bare stem represents zero in this playground.',
    source:'https://github.com/kai-denrei/CistercianWeave/blob/main/src/cistercian/digitMap.js',
    layout(n){ const parts=[line('stem',50,10,50,130)]; const groups=[];
      ['u','t','h','k'].forEach((p,i)=>{const digit=Math.floor(n/10**i)%10;groups.push(`${digit} × ${10**i}`);for(const s of strokes[digit]){const g=geometry[s]; const x=v=>50+(i%2?-1:1)*v*40;const y=v=>i>=2?130-v*40:10+v*40;parts.push(line(`${p}:${s}`,x(g[0]),y(g[1]),x(g[2]),y(g[3]),i));}});
      return layout(parts,100,140,groups); },
    decode(ids){return ['u','t','h','k'].reduce((n,p,i)=>n+10**i*strokes.indexOf(ids.filter(id=>id.startsWith(p+':')).map(id=>id.split(':')[1]).sort().join('')),0);}
  }),
  // VERIFY: geometry is an original straight-stroke interpretation checked against
  // the supplied 0–19 reference sheet and Unicode's non-prescriptive U+1D2C0 chart.
  system({id:'kaktovik',name:'Kaktovik',ja:'イヌピアック数字',base:20,origin:'Unicode',structure:'Cumulative positional',
    quizMax:399,composeMax:19,composeSeeds:Array.from({length:20},(_,i)=>i),
    description:'A base-20 system organized around groups of five. Up to three upper strokes count fives; the lower zigzag counts ones. Inside a digit, counting from 0 to 19 reveals arithmetic through added strokes. Multiple digits read from left to right.',
    source:'https://www.unicode.org/charts/PDF/U1D2C0.pdf',
    layout(n){const ds=digits(n,20),parts=[],groups=[];ds.forEach((d,i)=>{const x=(ds.length-1-i)*112+6;const f=Math.floor(d/5),o=d%5;
      if(d===0)parts.push(path(`${i}:zero`,`M${x+50},31C${x+31},40 ${x+31},68 ${x+48},76C${x+66},83 ${x+77},60 ${x+63},48M${x+48},48L${x+72},30`,0));
      const five=[[24,61,88,44],[88,44,24,27],[24,27,88,10]];for(let j=0;j<f;j++){const g=five[j];parts.push(line(`${i}:f${j+1}`,x+g[0],g[1],x+g[2],g[3],0));}
      const one=[[24,61,42,126],[42,126,62,70],[62,70,78,126],[78,126,94,70]];for(let j=0;j<o;j++){const g=one[j];parts.push(line(`${i}:o${j+1}`,x+g[0],g[1],x+g[2],g[3],1));}
      groups.push(`${d} × ${20**i} · ${f} fives + ${o}`);});return layout(parts,ds.length*112,132,groups);},
    decode(ids){let n=0;const positions=new Set(ids.map(id=>Number(id.split(':')[0])));if(!positions.size)return NaN;for(const i of positions){const own=ids.filter(id=>id.startsWith(`${i}:`));const d=own.some(id=>id.endsWith(':zero'))?0:own.filter(id=>/:f\d$/.test(id)).length*5+own.filter(id=>/:o\d$/.test(id)).length;n+=d*20**i;}return n;}
  }),
  // VERIFY: the shell is an original minimal symbol; proportions should receive human review.
  system({id:'maya',name:'Maya',ja:'マヤ数字',base:20,origin:'Historical',structure:'Vertical stack',
    quizMax:399,
    description:'Dots mean one, bars mean five, and a shell marks zero. Base-20 places stack vertically with the largest place on top. This playground uses the regular arithmetic form; the calendar variation is reserved for a later experiment.',
    source:'https://www.unicode.org/charts/PDF/U1D2E0.pdf',
    layout(n){const ds=digits(n,20),parts=[],groups=[];ds.forEach((d,i)=>{const y=(ds.length-1-i)*78+4,bars=Math.floor(d/5),dots=d%5;
      if(d===0){parts.push(path(`${i}:shell`,`M22,${y+46}C28,${y+25} 72,${y+25} 78,${y+46}C70,${y+61} 30,${y+61} 22,${y+46}ZM32,${y+44}Q50,${y+32} 68,${y+44}Q50,${y+53} 32,${y+44}`,0));}
      for(let j=0;j<bars;j++)parts.push(line(`${i}:bar${j+1}`,20,y+64-j*11,80,y+64-j*11,0));
      const start=50-(dots-1)*9;for(let j=0;j<dots;j++)parts.push(path(`${i}:dot${j+1}`,`M${start+j*18-4},${y+18}a4,4 0 1,0 8,0a4,4 0 1,0 -8,0`,1,true));
      groups.push(`${d} × ${20**i} · ${bars} bars + ${dots} dots`);});return layout(parts,100,ds.length*78,groups);},
    decode(ids){let n=0;const positions=new Set(ids.map(id=>Number(id.split(':')[0])));for(const i of positions){const own=ids.filter(id=>id.startsWith(`${i}:`));n+=(own.some(id=>id.endsWith(':shell'))?0:own.filter(id=>/:bar\d$/.test(id)).length*5+own.filter(id=>/:dot\d$/.test(id)).length)*20**i;}return n;}
  }),
  system({id:'seg7',name:'Seven-segment',ja:'七セグメント',base:10,min:-MAX,origin:'Modern',structure:'Segments',
    quizMax:999,
    description:'The familiar control: seven reusable segments form each decimal digit. Its shape changes are learned rather than proportional to quantity. Compare the almost-empty 1 with the fully lit 8.',source:'https://en.wikipedia.org/wiki/Seven-segment_display',
    layout(n){const ds=digits(Math.abs(n),10),parts=[],groups=[];ds.forEach((d,i)=>{const x=(ds.length-1-i)*75+12;groups.push(`${d} × ${10**i}`);for(const s of segments[d]){const g=segGeometry[s];parts.push(line(`${i}:${s}`,x+g[0]*45,12+g[1]*52,x+g[2]*45,12+g[3]*52,i%4));}});if(n<0){for(const p of parts)p.d=p.d.replace(/([ML])([\d.]+),/g,(_,c,x)=>c+(Number(x)+60)+',');parts.push(line('negative',5,64,40,64));}return layout(parts,ds.length*75+(n<0?60:0),128,groups);},
    decode(ids){const count=Math.max(...ids.filter(x=>x!=='negative').map(x=>Number(x.split(':')[0])))+1;let n=0;for(let i=0;i<count;i++)n+=10**i*segments.indexOf(ids.filter(x=>x.startsWith(i+':')).map(x=>x.split(':')[1]).sort().join(''));return ids.includes('negative')?-n:n;}
  }),
  system({id:'kado',name:'Kado',ja:'角 · corner bits',base:16,origin:'Invented',structure:'Corners',
    quizMax:15,composeMax:15,composeSeeds:Array.from({length:16},(_,i)=>i),
    description:'Each square holds four bits: upper left = 1, upper right = 2, lower left = 4, lower right = 8. Add the lit corners. Multiple squares read like hexadecimal digits, most significant on the left. Zero is an empty frame.',source:null,
    layout(n){const ds=digits(n,16),parts=[],groups=[];ds.forEach((d,i)=>{const x=(ds.length-1-i)*110+5;parts.push(path(`${i}:frame`,`M${x},5h90v90h-90Z`,i%4));const shapes=[`M${x},5h45l-45,45Z`,`M${x+90},5v45l-45,-45Z`,`M${x},95v-45l45,45Z`,`M${x+90},95h-45l45,-45Z`];for(let b=0;b<4;b++)if(d&(1<<b))parts.push(path(`${i}:bit${b}`,shapes[b],b,true));groups.push(`${d} × ${16**i}`);});return layout(parts,ds.length*110,100,groups);},
    decode(ids){return ids.reduce((n,id)=>{const m=id.match(/^(\d+):bit(\d)$/);return n+(m?16**Number(m[1])*2**Number(m[2]):0);},0);}
  }),
  system({id:'ko',name:'Quarter-Circle B16',ja:'弧 · quadrant bits',base:16,origin:'Invented',structure:'Concentric arcs',
    quizMax:15,composeMax:15,composeSeeds:Array.from({length:16},(_,i)=>i),
    description:'Four quarter-circle arcs form one base-16 digit: upper left = 1, upper right = 2, lower left = 4, and lower right = 8. Add the active arcs; 3 is the upper semicircle, 12 the lower semicircle, and 15 a complete ring. Multiple digits nest concentrically with the units place outermost. Zero alone is a centre dot.',source:null,
    layout(n){if(n===0)return layout([path('zero','M79,80a1,1 0 1,0 2,0a1,1 0 1,0 -2,0',0,true)],160,160,['0']);const ds=digits(n,16),parts=[],groups=[];ds.forEach((d,i)=>{const r=70-i*12;const arc=[`M${80-r},80A${r},${r} 0 0,1 80,${80-r}`,`M80,${80-r}A${r},${r} 0 0,1 ${80+r},80`,`M80,${80+r}A${r},${r} 0 0,1 ${80-r},80`,`M${80+r},80A${r},${r} 0 0,1 80,${80+r}`];for(let b=0;b<4;b++)if(d&(1<<b))parts.push(path(`${i}:bit${b}`,arc[b],b));if(!d)parts.push(line(`${i}:zero`,80,80-r-2,80,80-r+2,i%4));groups.push(`${d} × ${16**i}${i===0?' · outer':''}`);});return layout(parts,160,160,groups);},
    decode(ids){const hasBits=ids.some(id=>/:bit\d$/.test(id));if(ids.includes('zero'))return hasBits?NaN:0;return systems.find(s=>s.id==='kado').decode(ids);}
  }),
  system({id:'square-b16',name:'Square-Segment B16',ja:'方 · quadrant bits',base:16,origin:'Invented',structure:'Concentric squares',
    quizMax:15,composeMax:15,composeSeeds:Array.from({length:16},(_,i)=>i),
    description:'A square variation of Quarter-Circle B16. Each quadrant lights two beveled bars at right angles: upper left = 1, upper right = 2, lower left = 4, lower right = 8. Add the lit quadrants. Each base-16 place forms a smaller nested square, with units outermost. Open corners separate the bars. A centre diamond is zero; a short top marker keeps an empty place visible.',source:null,
    layout(n){
      if(n===0)return layout([path('zero','M80,77L83,80L80,83L77,80Z',0,true)],160,160,['0']);
      const parts=[],groups=[];
      digits(n,16).forEach((d,i)=>{
        const r=70-i*12,thickness=4.5-i*.45,cornerGap=r*.19,midGap=2;
        // Two chamfered bars per quadrant; reflection keeps every side exactly square.
        const bar=(a,b,y)=>[[a,y],[a+thickness/2,y-thickness/2],[b-thickness/2,y-thickness/2],[b,y],[b-thickness/2,y+thickness/2],[a+thickness/2,y+thickness/2]];
        const horizontal=bar(midGap,r-cornerGap,r);
        const vertical=horizontal.map(([x,y])=>[y,x]);
        for(let b=0;b<4;b++)if(d&(1<<b)){
          const sx=b%2?1:-1,sy=b<2?-1:1;
          const polygon=points=>points.map(([x,y],j)=>`${j?'L':'M'}${80+sx*x},${80+sy*y}`).join('')+'Z';
          parts.push(path(`${i}:bit${b}`,polygon(horizontal)+polygon(vertical),b,true));
        }
        if(!d)parts.push(path(`${i}:zero`,`M78.5,${80-r-2}h3v4h-3Z`,i%4,true));
        groups.push(`${d} × ${16**i}${i===0?' · outer':''}`);
      });
      return layout(parts,160,160,groups);
    },
    decode(ids){return systems.find(s=>s.id==='ko').decode(ids);}
  }),
  system({id:'rhombus-b16',name:'Rhombus-Segment B16',ja:'菱 · quadrant bits',base:16,origin:'Invented',structure:'Concentric rhombi',
    quizMax:15,composeMax:15,composeSeeds:Array.from({length:16},(_,i)=>i),
    description:'One beveled diagonal segment per quadrant forms a diamond-shaped square: upper left = 1, upper right = 2, lower left = 4, lower right = 8. Add the lit sides; 15 outlines a complete rhombus with open tips. Base-16 places nest inward, with units on the largest outer rhombus. A centre diamond represents zero and a short top marker indicates an empty place.',source:null,
    layout(n){
      if(n===0)return layout([path('zero','M80,77L83,80L80,83L77,80Z',0,true)],160,160,['0']);
      const parts=[],groups=[];
      digits(n,16).forEach((d,i)=>{
        const r=70-i*12,halfWidth=(4.5-i*.45)/2,gap=r*.10;
        const length=(r-2*gap)*Math.SQRT2;
        // Local chamfered bar runs between adjacent diamond tips, inset at both ends.
        const points=[[0,0],[halfWidth,-halfWidth],[length-halfWidth,-halfWidth],[length,0],[length-halfWidth,halfWidth],[halfWidth,halfWidth]];
        for(let b=0;b<4;b++)if(d&(1<<b)){
          const sx=b%2?1:-1,sy=b<2?-1:1;
          const polygon=points.map(([along,across],j)=>{
            const x=gap+(along+across)/Math.SQRT2;
            const y=r-gap+(-along+across)/Math.SQRT2;
            return `${j?'L':'M'}${80+sx*x},${80+sy*y}`;
          }).join('')+'Z';
          parts.push(path(`${i}:bit${b}`,polygon,b,true));
        }
        if(!d)parts.push(path(`${i}:zero`,`M78.5,${80-r-2}h3v4h-3Z`,i%4,true));
        groups.push(`${d} × ${16**i}${i===0?' · outer':''}`);
      });
      return layout(parts,160,160,groups);
    },
    decode(ids){return systems.find(s=>s.id==='ko').decode(ids);}
  }),
  solid({id:'cube-b16',name:'Cube-Vertex B16',ja:'立方 · vertex bits',structure:'Cube vertices',dimensions:3,lit:'vertex',
    quizMax:255,composeMax:255,composeSeeds:[255],
    description:'A transparent cube holds one byte. Each of its eight vertices is one bit, and each face is one base-16 digit: the larger front face counts ones and the smaller back face counts sixteens, both with upper left = 1, upper right = 2, lower left = 4, lower right = 8. Add the lit vertices. Larger numbers add cubes to the left, each worth 256 times the one beside it. Zero is an unlit cube. Drag to turn the cube; it settles back into its reading pose.'}),
  solid({id:'hypercube-b16',name:'Hypercube-Vertex B16',ja:'超立方 · vertex bits',structure:'Nested cubes',dimensions:4,lit:'vertex',
    quizMax:65535,composeMax:65535,composeSeeds:[65535],
    description:'A cube within a cube, drawn as a tesseract: sixteen vertices, sixteen bits, four base-16 digits. Every face reads upper left = 1, upper right = 2, lower left = 4, lower right = 8. The outer cube counts ones on its front face and sixteens on its back; the inner cube counts 256s and 4,096s the same way. Each step right doubles the weight of a vertex; a step down multiplies it by 4, a step back by 16, and a step inward by 256. Larger numbers add a tesseract to the left. Drag to turn it; hold Shift while dragging to turn it through the fourth dimension.'}),
  solid({id:'cube-edge-b16',name:'Cube-Edge B16',ja:'立方 · edge bits',structure:'Cube edges',dimensions:3,lit:'edge',
    quizMax:4095,composeMax:4095,composeSeeds:[4095],
    description:'The same transparent cube, read by its twelve edges instead of its corners. Each edge is one bit and lit edges are added. The four parallel edges in each direction form one base-16 digit: horizontal edges count ones, vertical edges count sixteens, and the edges running into depth count 256s. Within a digit the front pair counts 1 and 2 and the back pair 4 and 8, top before bottom or left before right; the depth edges read upper left, upper right, lower left, lower right. One cube holds 0 to 4,095. Larger numbers add cubes to the left. Drag to turn the cube; it settles back into its reading pose.'}),
  solid({id:'hypercube-edge-b16',name:'Hypercube-Edge B16',ja:'超立方 · edge bits',structure:'Nested cube edges',dimensions:4,lit:'edge',
    quizMax:65535,composeMax:65535,composeSeeds:[1048575],
    description:'A cube within a cube read by its thirty-two edges: thirty-two bits, eight base-16 digits. The outer cube reads exactly like Cube-Edge B16: horizontal edges count ones, vertical edges sixteens, depth edges 256s. The inner cube continues the same way with 4,096s, 65,536s, and 1,048,576s. The eight edges that join the two cubes are the highest places, front four before back four. Lit edges are added. This playground stops at 999,999, which reaches the first twenty edges; the inner depth edges and the joining edges stay dark here. Drag to turn it; hold Shift while dragging to turn it through the fourth dimension.'}),
  sphere({id:'whole-sphere-b16',name:'Whole-Sphere B16',ja:'球 · whole',structure:'Sphere',whole:true,
    quizMax:255,composeMax:255,composeSeeds:[255],
    description:'The eight segments of Sphere-Segment B16 joined back into one transparent sphere. No cuts are drawn: a segment appears only when it lights up. Where a lit segment faces you it glows solid; where it lies on the far side of the sphere it shows through as stripes. The upper hemisphere counts ones and the lower hemisphere sixteens; seen from above, back left = 1, back right = 2, front left = 4, front right = 8. One sphere holds 0 to 255; larger numbers add spheres to the left. Drag to turn it; it settles back into its reading pose. In Build, tap the ring at the centre of a segment.'}),
  sphere({id:'sphere-b16',name:'Sphere-Segment B16',ja:'球 · segment bits',structure:'Exploded sphere',
    quizMax:255,composeMax:255,composeSeeds:[255],
    description:'A transparent sphere pulled apart into an upper and a lower hemisphere, each cut into four quarters: eight segments, eight bits, two base-16 digits. Lit segments are added. The upper hemisphere counts ones and the lower hemisphere counts sixteens. Seen from above, each hemisphere reads like the other B16 variants: back left = 1, back right = 2, front left = 4, front right = 8. One sphere holds 0 to 255; larger numbers add spheres to the left, each worth 256 times the one beside it. Drag to turn it; it settles back into its reading pose.'}),
  system({id:'tally-gate',name:'Tally',ja:'五本の束 · groups of five',base:1,max:200,origin:'Historical',structure:'Cumulative',
    quizMax:50,
    description:'Four upright strokes, then a diagonal fifth. Every added mark contributes one. Groups wrap after fifty, making growth visible while giving up compactness. Zero is shown as an empty field.',source:'https://en.wikipedia.org/wiki/Tally_marks',
    layout(n){const parts=[];for(let i=0;i<n;i++){const group=Math.floor(i/5),bit=i%5,x=(group%10)*36+5,y=Math.floor(group/10)*46+8;parts.push(bit===4?line(`mark:${i}`,x-2,y+29,x+26,y+1,group%4):line(`mark:${i}`,x+bit*7,y,x+bit*7,y+30,group%4));}return layout(parts,Math.max(36,Math.min(10,Math.ceil(n/5))*36),Math.max(46,Math.ceil(n/50)*46),[`${Math.floor(n/5)} groups of 5 + ${n%5}`]);},decode(ids){return ids.length;}
  }),
  system({id:'tally-sei',name:'Sei tally',ja:'正の字',base:1,max:200,origin:'Historical',structure:'Stroke order',
    quizMax:20,composeMax:9,composeSeeds:Array.from({length:10},(_, i)=>i),
    description:'The five strokes of 正 form one group of five in canonical writing order: top horizontal, centre vertical, middle horizontal, left vertical, then bottom horizontal. A partial character preserves the history of the count.',source:'https://en.wikipedia.org/wiki/Tally_marks',
    layout(n){const parts=[];for(let i=0;i<n;i++){const cell=Math.floor(i/5),s=i%5,x=(cell%10)*48+5,y=Math.floor(cell/10)*55+4;const strokesSei=[[6,5,38,5],[23,3,23,43],[23,24,39,24],[7,17,7,43],[5,43,41,43]];const g=strokesSei[s];parts.push(line(`mark:${i}`,x+g[0],y+g[1],x+g[2],y+g[3],s%4));}return layout(parts,Math.max(48,Math.min(10,Math.ceil(n/5))*48),Math.max(55,Math.ceil(n/50)*55),[`${Math.floor(n/5)} complete 正 + ${n%5} strokes`]);},decode(ids){return ids.length;}
  }),
  system({id:'binary',name:'Binary',ja:'二進数 · powers of two',base:2,origin:'Modern',structure:'Bit row',
    quizMax:63,
    description:'Lit positions are powers of two, starting at 1 on the right. A small baseline tick keeps every zero position visible. Watch 15 become 16: four lit bits disappear as the next power switches on.',source:'https://en.wikipedia.org/wiki/Binary_number',
    layout(n){const ds=digits(n,2),parts=[],groups=[];ds.forEach((d,i)=>{const x=(ds.length-1-i)*25+12;parts.push(line(`${i}:slot`,x-3,36,x+3,36,i%4));if(d)parts.push(path(`${i}:bit0`,`M${x-6},20a6,6 0 1,0 12,0a6,6 0 1,0 -12,0`,i%4,true));groups.push(`${d} × ${2**i}`);});return layout(parts,ds.length*25,48,groups);},decode(ids){return ids.reduce((n,id)=>n+(id.endsWith(':bit0')?2**Number(id.split(':')[0]):0),0);}
  })
];
// Every flat system gets tutorial labels too: the 3D systems define their own.
for (const s of systems) if (!s.labels) s.labels = n => tutorialLabels(s, n);
