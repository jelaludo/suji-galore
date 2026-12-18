import {systems} from '../js/systems/index.js';
import {parseNumber} from '../js/core/numbers.js';
import {diffParts,carryDelay} from '../js/core/transition.js';
import {templateFor} from '../js/core/template.js';
import {choiceOptions,structuralDistance} from '../js/core/quiz-options.js';
import {explainSegment} from '../js/core/segment-explanation.js';
import {viewer,hypercube} from '../js/core/projection.js';
export function runTests(){
  let checks=0;const assert=(condition,message)=>{checks++;if(!condition)throw new Error(message);};
  for(const [text,want] of [['0',0],['0xFF',255],['-0b11',-3],['+42',42],['',null],['1e3',null],['2.2',null],['9999999999999999',null]])assert(parseNumber(text)===want,`Parse ${text}`);
  for(const s of systems){const seen=new Set();const values=s.max<=10000?Array.from({length:s.max+1},(_,i)=>i):Array.from({length:5000},(_,i)=>(i*7919)%1000000);values.push(s.max,0);if(s.min<0)values.push(-1,s.min,-100);
    for(const n of new Set(values)){const a=s.layout(n),ids=a.parts.map(p=>p.id);assert(s.canRender(n),`${s.id} range ${n}`);assert(JSON.stringify(a)===JSON.stringify(s.layout(n)),`${s.id} deterministic ${n}`);assert(ids.length===new Set(ids).size,`${s.id} duplicate parts ${n}`);assert(s.decode(ids)===n,`${s.id} decode ${n}`);const key=ids.sort().join('|');assert(!seen.has(key),`${s.id} collision ${n}`);seen.add(key);assert(a.parts.every(p=>!p.d.includes('NaN')),`${s.id} geometry ${n}`);}
    assert(!s.canRender(s.max+1)&&!s.canRender(s.min-1)&&!s.canRender(.5),`${s.id} boundaries`);
    if(s.composeSeeds){const ids=new Set(templateFor(s).parts.map(p=>p.id));for(let n=0;n<=s.composeMax;n++)assert(s.layout(n).parts.every(p=>ids.has(p.id)),`${s.id} compose template covers ${n}`);}
  }
  const c=systems[0];assert(c.layout(9999).parts.length===13,'Cistercian 9999 has 12 strokes and stem');
  assert(c.layout(1993).parts.map(p=>p.id).sort().join(',')==='h:a,h:b,h:e,k:a,stem,t:a,t:b,t:e,u:c','Cistercian 1993');
  const k=systems.find(s=>s.id==='kado');assert(k.layout(3).parts.filter(p=>p.fill).length===2,'Kado 3 has two corners');
  assert(c.composeSeeds&&c.composeMax===9999,'Cistercian supports the complete single-glyph Build study');
  const quarter=systems.find(s=>s.id==='ko');assert(quarter.name==='Quarter-Circle B16'&&quarter.composeMax===15,'Quarter-Circle B16 supports Build study');assert(quarter.layout(15).parts.length===4&&quarter.decode(quarter.layout(15).parts.map(p=>p.id))===15,'Quarter-Circle B16 complete ring is 15');assert(Number.isNaN(quarter.decode(['zero','0:bit0'])),'Quarter-Circle B16 rejects zero mixed with active arcs');
  const binary=systems.find(s=>s.id==='binary');assert(binary.layout(15).parts.filter(p=>p.fill).length===4&&binary.layout(16).parts.filter(p=>p.fill).length===1,'Binary carry changes active mass');
  const kaktovik=systems.find(s=>s.id==='kaktovik');assert(kaktovik.layout(19).parts.map(p=>p.id).sort().join(',')==='0:f1,0:f2,0:f3,0:o1,0:o2,0:o3,0:o4','Kaktovik 19 has 3 five strokes and 4 one strokes');assert(kaktovik.layout(20).parts.map(p=>p.id).sort().join(',')==='0:zero,1:o1','Kaktovik 20 is [1][0]');
  const coords=part=>[...part.d.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>Number(m[0])),partFor=(n,id)=>kaktovik.layout(n).parts.find(p=>p.id===id);
  const ten=coords(partFor(10,'0:f1'));assert(ten[0]<ten[2]&&coords(partFor(10,'0:f2'))[0]>coords(partFor(10,'0:f2'))[2],'Kaktovik 10 points right');
  for(const [small,big] of [[5,10],[10,15]]){const a=kaktovik.layout(small).parts,b=kaktovik.layout(big).parts;assert(a.every(p=>partFor(big,p.id)?.d===p.d)&&b.length===a.length+1,`Kaktovik ${big} preserves ${small} and adds one five-stroke above`);}
  for(const n of [6,11,16]){const fp=coords(partFor(n,'0:f1')),op=coords(partFor(n,'0:o1'));assert(fp.slice(0,2).join(',')===op.slice(0,2).join(','),`Kaktovik ${n} joins its five and one components`);}
  assert(coords(partFor(1,'0:o1'))[1]===coords(partFor(16,'0:o1'))[1],'Kaktovik unit strokes stay in the lower region');
  const choices=choiceOptions(kaktovik,17,4,()=>.5);assert(choices.length===4&&new Set(choices).size===4&&choices.includes(17),'Choice quiz returns one target and three unique distractors');assert(choices.filter(n=>n!==17).every(n=>structuralDistance(kaktovik,17,n)===1),'Kaktovik distractors are nearest structural neighbours');
  const maya=systems.find(s=>s.id==='maya');assert(maya.layout(19).parts.filter(p=>p.id.includes(':bar')).length===3&&maya.layout(19).parts.filter(p=>p.id.includes(':dot')).length===4,'Maya 19 has 3 bars and 4 dots');
  const sei=systems.find(s=>s.id==='tally-sei');assert(sei.layout(7).parts.length===7&&sei.decode(sei.layout(7).parts.map(p=>p.id))===7,'Sei tally preserves stroke count');
  const transition=diffParts(c.layout(1999),c.layout(2000));assert(transition.added.join(',')==='k:b'&&transition.removed.length===10&&transition.kept.join(',')==='stem','Cistercian 1999 to 2000 diff');assert(carryDelay('h:a',1999,2000)===80&&carryDelay('u:a',1999,2000)===0,'Carry delay is least significant first');
  // Vertex solids: the cube is one byte, the tesseract two, and both share one reading pose.
  const cube=systems.find(s=>s.id==='cube-b16'),tesseract=systems.find(s=>s.id==='hypercube-b16'),idsOf=(s,n)=>s.layout(n).parts.map(p=>p.id).sort().join(',');
  assert(hypercube(3).vertices.length===8&&hypercube(3).edges.length===12&&hypercube(4).vertices.length===16&&hypercube(4).edges.length===32,'Cube and tesseract vertex and edge counts');
  assert(hypercube(4).vertices[11].join()==='1,1,-1,1','A vertex index is its own address, one bit per axis');
  const view=viewer({}, {distance:7,distance4:3.4});
  assert(view([0,0,-1])[2]>1&&view([0,0,1])[2]<1,'Nearer points are drawn larger');
  assert(view([1,1,0,-1]).join()==='1,1,1'&&Math.abs(view([1,1,0,1])[0]-2.4/4.4)<1e-12,'The outer cell keeps its size and the inner cell shrinks toward the centre');
  assert(idsOf(cube,42)==='0:bit1,0:bit3,0:frame,1:bit1','Cube 42 is 10 on the front face and 2 on the back');
  assert(cube.layout(255).parts.length===9&&cube.layout(255).box.w===160,'Cube 255 lights all eight vertices of one cube');
  assert(idsOf(cube,256)==='0:frame,2:bit0,2:frame'&&cube.layout(256).box.w===320,'Cube 256 carries into a second cube');
  assert(idsOf(tesseract,42)===idsOf(cube,42)&&idsOf(tesseract,256)==='0:frame,2:bit0','Hypercube keeps the low byte on the outer cube and carries inward');
  assert(tesseract.layout(65535).parts.length===17&&idsOf(tesseract,65536)==='0:frame,4:bit0,4:frame'&&tesseract.layout(65536).box.w===320,'Hypercube holds sixteen bits before a second tesseract');
  const lamp=(s,n,id,turn)=>s.layout(n,turn).parts.find(p=>p.id===id).d,disc=d=>{const m=d.match(/^M(-?[\d.]+),(-?[\d.]+)a([\d.]+),/);return{x:Number(m[1])+Number(m[3]),y:Number(m[2]),r:Number(m[3])};};
  for(const id of ['0:bit0','0:bit3','1:bit1','1:bit2'])assert(lamp(cube,255,id)===lamp(tesseract,255,id),`Outer cube of the hypercube matches the cube at ${id}`);
  assert(disc(lamp(cube,255,'0:bit0')).r>disc(lamp(cube,255,'1:bit0')).r,'Front lamps are drawn larger than back lamps');
  assert(disc(lamp(tesseract,65535,'1:bit0')).r>disc(lamp(tesseract,65535,'2:bit0')).r&&disc(lamp(tesseract,65535,'2:bit0')).r>disc(lamp(tesseract,65535,'3:bit0')).r,'Inner lamps shrink with depth');
  for(const s of [cube,tesseract]){
    const full=s.layout(s.composeMax),lamps=full.parts.slice(1).map(p=>disc(p.d));
    for(let i=0;i<lamps.length;i++)for(let j=i+1;j<lamps.length;j++)assert(Math.hypot(lamps[i].x-lamps[j].x,lamps[i].y-lamps[j].y)>lamps[i].r+lamps[j].r+1,`${s.id} lamps ${i} and ${j} stay apart in the reading pose`);
    assert(lamps.every(l=>l.x-l.r>=0&&l.x+l.r<=full.box.w&&l.y-l.r>=0&&l.y+l.r<=full.box.h),`${s.id} reading pose fits its box`);
    assert(JSON.stringify(s.layout(42,{yaw:0,pitch:0,xw:0,yw:0}))===JSON.stringify(s.layout(42)),`${s.id} zero turn is the reading pose`);
    const turned=s.layout(s.composeMax,{yaw:1.1,pitch:-.4,xw:.7,yw:-.3});
    assert(turned.parts.map(p=>p.id).join()===full.parts.map(p=>p.id).join()&&turned.parts.every((p,i)=>p.d!==full.parts[i].d)&&turned.box.w===full.box.w,`${s.id} turning changes geometry, never identity`);
    for(const yaw of [0,Math.PI/2,Math.PI,-2.2])for(const pitch of [0,Math.PI/2,-1])for(const xw of [0,Math.PI/4,Math.PI/2,3])assert(s.layout(s.composeMax,{yaw,pitch,xw,yw:xw/2}).parts.every(p=>!/NaN|Infinity/.test(p.d)),`${s.id} stays finite when turned`);
    const near=choiceOptions(s,42,4,()=>.5);assert(near.includes(42)&&near.filter(n=>n!==42).every(n=>structuralDistance(s,42,n)===1),`${s.id} choice distractors differ by one vertex`);
  }
  assert(cube.layout(42,{xw:1,yw:1}).parts[0].d===cube.layout(42).parts[0].d&&tesseract.layout(42,{xw:1}).parts[0].d!==tesseract.layout(42).parts[0].d,'Only the tesseract turns through the fourth axis');
  assert(explainSegment(cube,300,'2:frame').amount===null&&explainSegment(cube,300,'2:frame').equation==='1 × 256 = 256','Cube frame reports the byte it holds');
  assert(explainSegment(tesseract,65535,'3:bit3').amount===32768&&explainSegment(tesseract,65535,'3:bit3').title==='Inner back face · lower right · 8'&&explainSegment(tesseract,65535,'3:bit3').detail.includes('2¹⁵'),'Tesseract vertex names its face, corner, and bit');
  // Edge solids: the same frames with the edges as lamps, one base-16 digit per set of four parallel edges.
  const cubeEdge=systems.find(s=>s.id==='cube-edge-b16'),tesseractEdge=systems.find(s=>s.id==='hypercube-edge-b16'),tips=d=>{const p=[...d.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map(m=>[Number(m[1]),Number(m[2])]);return{a:p[0],b:p[3],all:p};};
  assert(idsOf(cubeEdge,42)===idsOf(cube,42),'Cube-Edge 42 is 10 on the horizontal edges and 2 on the vertical edges');
  assert(cubeEdge.layout(4095).parts.length===13&&cubeEdge.layout(4095).box.w===160&&new Set(cubeEdge.layout(4095).parts.map(p=>p.d)).size===13,'Cube-Edge 4095 lights all twelve edges of one cube');
  assert(idsOf(cubeEdge,4096)==='0:frame,3:bit0,3:frame'&&cubeEdge.layout(4096).box.w===320,'Cube-Edge 4096 carries into a second cube');
  assert(cubeEdge.layout(0).parts[0].d===cube.layout(0).parts[0].d&&tesseractEdge.layout(0).parts[0].d===tesseract.layout(0).parts[0].d,'Edge and vertex solids share one frame');
  assert(idsOf(tesseractEdge,4095)===idsOf(cubeEdge,4095)&&idsOf(tesseractEdge,4096)==='0:frame,3:bit0','Hypercube-Edge keeps the low twelve bits on the outer cube and carries inward');
  assert(tesseractEdge.layout(2**32-1).parts.length===33&&new Set(tesseractEdge.layout(2**32-1).parts.map(p=>p.d)).size===33&&tesseractEdge.layout(2**32-1).box.w===160,'Hypercube-Edge lights thirty-two distinct edges in one tesseract');
  for(const id of ['0:bit0','0:bit3','1:bit1','2:bit2'])assert(lamp(cubeEdge,4095,id)===lamp(tesseractEdge,4095,id),`Outer cube of the edge hypercube matches the edge cube at ${id}`);
  {const bar=id=>tips(lamp(cubeEdge,4095,id)),span=(b,axis)=>Math.abs(b.b[axis]-b.a[axis]),mid=(b,axis)=>(b.a[axis]+b.b[axis])/2;
    for(let b=0;b<4;b++){assert(span(bar(`0:bit${b}`),0)>3*span(bar(`0:bit${b}`),1),`Ones edge ${b} runs across`);assert(span(bar(`1:bit${b}`),1)>3*span(bar(`1:bit${b}`),0),`Sixteens edge ${b} runs down`);}
    assert(mid(bar('0:bit0'),1)<mid(bar('0:bit1'),1)&&mid(bar('0:bit2'),1)<mid(bar('0:bit3'),1),'Horizontal edges read top before bottom');
    assert(mid(bar('1:bit0'),0)<mid(bar('1:bit1'),0)&&mid(bar('1:bit2'),0)<mid(bar('1:bit3'),0),'Vertical edges read left before right');
    assert(span(bar('0:bit0'),0)>span(bar('0:bit2'),0)&&span(bar('1:bit0'),1)>span(bar('1:bit2'),1),'Front edges are drawn longer than back edges');
    assert(mid(bar('2:bit0'),0)<mid(bar('2:bit1'),0)&&mid(bar('2:bit0'),1)<mid(bar('2:bit2'),1),'Depth edges read by corner');}
  for(const s of [cubeEdge,tesseractEdge]){
    const top=16**s.places.length-1,full=s.layout(top);
    assert(full.parts.slice(1).every(p=>tips(p.d).all.length===6&&tips(p.d).all.every(([x,y])=>x>=0&&x<=full.box.w&&y>=0&&y<=full.box.h)),`${s.id} reading pose fits its box`);
    assert(s.decode(full.parts.map(p=>p.id))===top,`${s.id} decodes every edge`);
    assert(JSON.stringify(s.layout(42,{yaw:0,pitch:0,xw:0,yw:0}))===JSON.stringify(s.layout(42)),`${s.id} zero turn is the reading pose`);
    const turned=s.layout(top,{yaw:1.1,pitch:-.4,xw:.7,yw:-.3});
    assert(turned.parts.map(p=>p.id).join()===full.parts.map(p=>p.id).join()&&turned.parts.every((p,i)=>p.d!==full.parts[i].d)&&turned.box.w===full.box.w,`${s.id} turning changes geometry, never identity`);
    for(const yaw of [0,Math.PI/2,Math.PI,-2.2])for(const pitch of [0,Math.PI/2,-1])for(const xw of [0,Math.PI/4,Math.PI/2,3])assert(s.layout(top,{yaw,pitch,xw,yw:xw/2}).parts.every(p=>p.d&&!/NaN|Infinity|undefined/.test(p.d)),`${s.id} stays finite when turned`);
    const near=choiceOptions(s,42,4,()=>.5);assert(near.includes(42)&&near.filter(n=>n!==42).every(n=>structuralDistance(s,42,n)===1),`${s.id} choice distractors differ by one edge`);
  }
  assert(tesseractEdge.composeSeeds[0]===2**20-1&&tesseractEdge.composeSeeds[0]>tesseractEdge.max&&tesseractEdge.max<2**20,'The edge tesseract template is every edge the playground range can light');
  assert(cubeEdge.layout(42,{xw:1,yw:1}).parts[1].d===cubeEdge.layout(42).parts[1].d&&tesseractEdge.layout(42,{xw:1}).parts[1].d!==tesseractEdge.layout(42).parts[1].d,'Only the edge tesseract turns through the fourth axis');
  assert(explainSegment(cubeEdge,4095,'1:bit3').title==='Vertical edges · right back · 8'&&explainSegment(cubeEdge,4095,'1:bit3').amount===128&&explainSegment(cubeEdge,4095,'1:bit3').detail.includes('2⁷'),'Cube edge names its direction, position, and bit');
  assert(explainSegment(tesseractEdge,2**32-1,'6:bit0').title==='Front connecting edges · upper left · 1'&&explainSegment(tesseractEdge,2**32-1,'6:bit0').amount===16**6,'Connecting edges are the highest places of the edge tesseract');
  assert(explainSegment(cubeEdge,5000,'3:frame').equation==='1 × 4,096 = 4,096','Edge cube frame reports the twelve bits it holds');
  // Tutorial labels: one weight per lamp, lit or not, following the pose.
  assert(cube.labels(0).map(l=>l.text).join()==='1,2,4,8,16,32,64,128'&&cube.labels(0).map(l=>l.id).join()==='0:bit0,0:bit1,0:bit2,0:bit3,1:bit0,1:bit1,1:bit2,1:bit3','Cube tutorial labels are the eight vertex weights');
  assert(cube.labels(256).length===16&&cube.labels(256)[15].text==='32768'&&cube.labels(256)[8].x<cube.labels(256)[0].x,'A second cube is labelled with its own weights, to the left');
  assert(tesseract.labels(0).length===16&&tesseract.labels(0)[15].text==='32768'&&cubeEdge.labels(0).map(l=>l.text).join()==='1,2,4,8,16,32,64,128,256,512,1024,2048','Tesseract and edge cube labels count up by bit');
  assert(tesseractEdge.labels(0).length===32&&tesseractEdge.labels(0)[16].text==='2¹⁶'&&tesseractEdge.labels(0)[31].text==='2³¹','Weights above 32,768 are written as powers of two');
  // Every system has tutorial labels; the flat ones come from the shared tutorial module.
  assert(systems.every(s=>typeof s.labels==='function'),'Every system has tutorial labels');
  for(const s of systems)for(const n of [0,1,42,1942,s.max].filter(n=>n<=s.max)){
    const ls=s.labels(n),box=s.layout(n).box;
    assert(ls.length>0||(s.id.startsWith('tally')&&n===0),`${s.id} has labels at ${n}`);
    assert(new Set(ls.map(l=>l.id)).size===ls.length&&ls.every(l=>l.text&&l.size>0&&Number.isFinite(l.x)&&Number.isFinite(l.y)&&l.x>-12&&l.y>-12&&l.x<box.w+12&&l.y<box.h+12),`${s.id} labels at ${n} are unique and beside the glyph`);
  }
  {const texts=(id,n)=>systems.find(s=>s.id===id).labels(n).map(l=>l.text).join();
    assert(texts('kado',0)==='1,2,4,8'&&texts('kado',255).split(',').length===8&&texts('kado',255).includes('128'),'Kado labels every corner with its bit weight, lit or not');
    for(const id of ['ko','square-b16','rhombus-b16'])assert(texts(id,0)==='1,2,4,8'&&texts(id,999999).split(',').length===20&&texts(id,999999).includes('2¹⁹'),`${id} labels every bit of every ring`);
    assert(texts('binary',42)==='1,2,4,8,16,32','Binary labels each position with its weight');
    assert(texts('cistercian',0)==='×1,×10,×100,×1000','Cistercian labels its four quadrants with their places');
    assert(texts('seg7',1942)==='×1,×10,×100,×1000'&&texts('seg7',999999).endsWith('×10⁴,×10⁵')&&texts('seg7',-42)==='×1,×10','Seven-segment labels each digit with its place');
    assert(texts('maya',400)==='×1,×20,×400'&&texts('kaktovik',8000)==='×1,×20,×400,×8000','Maya and Kaktovik label each level or digit with its place');
    assert(texts('tally-gate',12)==='5,10,12'&&texts('tally-sei',10)==='5,10','Tallies label the running count of each group');
    const kado=systems.find(s=>s.id==='kado'),corner=kado.labels(0)[0],tri=kado.layout(15).parts.find(p=>p.id==='0:bit0');
    assert(corner.x<50&&corner.y<50&&corner.x>5&&corner.y>5&&tri,'Kado labels sit inside their corners');
    const maya=systems.find(s=>s.id==='maya').labels(400);assert(maya[0].y>maya[1].y&&maya[1].y>maya[2].y,'Maya places are labelled bottom to top');}
  // Exploded sphere: eight segments, one byte, upper hemisphere = ones.
  const ball=systems.find(s=>s.id==='sphere-b16'),corners=d=>[...d.matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)].map(m=>[Number(m[1]),Number(m[2])]),centre=d=>{const p=corners(d);return[p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length];};
  assert(idsOf(ball,42)==='0:bit1,0:bit3,0:frame,1:bit1','Sphere 42 is 10 in the upper hemisphere and 2 in the lower');
  assert(ball.layout(255).parts.length===9&&ball.layout(255).box.w===160&&new Set(ball.layout(255).parts.map(p=>p.d)).size===9,'Sphere 255 lights eight distinct segments');
  assert(idsOf(ball,256)==='0:frame,2:bit0,2:frame'&&ball.layout(256).box.w===320&&ball.layout(999999).box.w===480,'Sphere 256 carries into a second sphere');
  {const seg=id=>centre(lamp(ball,255,id));
    assert(seg('0:bit0')[1]<seg('1:bit0')[1]&&seg('0:bit3')[1]<seg('1:bit3')[1],'The upper hemisphere holds the ones');
    assert(seg('0:bit1')[0]>seg('0:bit0')[0]&&seg('0:bit3')[0]>seg('0:bit2')[0],'Right quarters are worth double the left ones');
    assert(seg('0:bit2')[1]>seg('0:bit0')[1]&&seg('0:bit3')[1]>seg('0:bit1')[1],'Front quarters sit lower on screen, as in a plan view');}
  {const full=ball.layout(255),lit=full.parts.slice(1);
    assert(lit.every(p=>{const c=corners(p.d);return c.length>=8&&c.every(([x,y])=>x>=0&&x<=160&&y>=0&&y<=160);}),'Every segment outline fits its box');
    assert(lit.every(p=>{const c=corners(p.d);return c.every((q,i)=>{const a=c[(i+1)%c.length],b=c[(i+2)%c.length];return (a[0]-q[0])*(b[1]-a[1])-(a[1]-q[1])*(b[0]-a[0])>=-.1;});}),'Segment outlines are convex, up to coordinate rounding');
    const turned=ball.layout(255,{yaw:.9,pitch:-.5});
    assert(turned.parts.map(p=>p.id).join()===full.parts.map(p=>p.id).join()&&turned.parts.every((p,i)=>p.d!==full.parts[i].d),'Turning the sphere changes geometry, never identity or order');
    assert(JSON.stringify(ball.layout(42,{yaw:0,pitch:0,xw:0,yw:0}))===JSON.stringify(ball.layout(42))&&ball.layout(42,{xw:1,yw:1}).parts[0].d===ball.layout(42).parts[0].d,'Zero turn is the reading pose and the sphere has no fourth axis');
    for(const yaw of [0,Math.PI/2,Math.PI,-2.2])for(const pitch of [0,Math.PI/2,-1])assert(ball.layout(255,{yaw,pitch}).parts.every(p=>!/NaN|Infinity|undefined/.test(p.d)),'Sphere stays finite when turned');
    const back=full.parts.findIndex(p=>p.id==='0:bit0'),front=full.parts.findIndex(p=>p.id==='1:bit3');assert(back>0&&front>back,'Far segments are drawn before near ones');}
  assert(ball.labels(0).map(l=>l.text).join()==='1,2,4,8,16,32,64,128'&&ball.labels(256).length===16&&ball.labels(256)[15].text==='32768','Sphere tutorial labels are the eight segment weights');
  assert(ball.labels(255).every(l=>{const d=lamp(ball,255,l.id),c=corners(d),xs=c.map(q=>q[0]),ys=c.map(q=>q[1]);return l.x>Math.min(...xs)&&l.x<Math.max(...xs)&&l.y>Math.min(...ys)&&l.y<Math.max(...ys);}),'Sphere labels sit on their segments');
  assert(explainSegment(ball,255,'1:bit3').title==='Lower hemisphere · front right · 8'&&explainSegment(ball,255,'1:bit3').amount===128&&explainSegment(ball,255,'1:bit3').detail.includes('2⁷')&&explainSegment(ball,300,'2:frame').equation==='1 × 256 = 256','Sphere segments and frames explain themselves');
  {const near=choiceOptions(ball,42,4,()=>.5);assert(near.includes(42)&&near.filter(n=>n!==42).every(n=>structuralDistance(ball,42,n)===1),'Sphere choice distractors differ by one segment');}
  // Whole sphere: the same segments and ids, no cuts drawn, far-side segments shown as stripes.
  {const globe=systems.find(s=>s.id==='whole-sphere-b16'),full=globe.layout(255),stripeCount=d=>(d.match(/Z/g)||[]).length;
    for(const n of [0,42,255,256,999999])assert(idsOf(globe,n)===idsOf(ball,n),`Whole sphere ${n} lights the same segments as the exploded sphere`);
    assert(globe.decode(full.parts.map(p=>p.id))===255&&new Set(full.parts.map(p=>p.d)).size===9,'Whole sphere 255 has eight distinct lit segments');
    assert(corners(full.parts[0].d).length===144&&(full.parts[0].d.match(/M/g)||[]).length===2&&globe.layout(42,{yaw:1.3,pitch:.7}).parts[0].d===full.parts[0].d,'The whole sphere frame is only its outline ring, the same from every side');
    const all=corners(full.parts.slice(1).map(p=>p.d).join(''));assert(all.every(([x,y])=>x>=0&&x<=160&&y>=0&&y<=160),'Whole sphere fits its box');
    const nearest=full.parts.at(-1).id,farthest=full.parts[1].id;assert(nearest==='0:bit3'||nearest==='0:bit2',`The nearest segment is an upper front quarter (${nearest})`);
    const far=lamp(globe,255,farthest),near=lamp(globe,255,nearest),thin=d=>[...d.matchAll(/M[^Z]*Z/g)].filter(m=>{const c=corners(m[0]),ys=c.map(q=>q[1]);return c.length===4&&Math.max(...ys)-Math.min(...ys)<.6;}).length;
    assert(thin(far)>5&&thin(far)===stripeCount(far),'The far segment shows only as stripes');
    assert(thin(near)===0,'The near segment glows solid');
    const targets=globe.targets(255);assert(targets.length===8&&new Set(targets.map(t=>t.id)).size===8,'Whole sphere has one tap target per segment');
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)assert(Math.hypot(targets[i].x-targets[j].x,targets[i].y-targets[j].y)>targets[i].r+targets[j].r,`Tap targets ${i} and ${j} do not overlap`);
    assert(!ball.targets&&systems.filter(s=>s.targets).map(s=>s.id).join()==='whole-sphere-b16','Only the whole sphere needs tap targets');
    const turned=globe.layout(255,{yaw:2.2,pitch:-.4});assert(turned.parts.map(p=>p.id).join()===full.parts.map(p=>p.id).join()&&turned.parts.slice(1).every((p,i)=>p.d!==full.parts[i+1].d)&&thin(lamp(globe,255,farthest,{yaw:Math.PI,pitch:-.96}))===0&&thin(lamp(globe,255,nearest,{yaw:Math.PI,pitch:-.96}))>5,'Turning the whole sphere around swaps solid and striped segments');
    for(const yaw of [0,Math.PI/2,Math.PI,-2.2])for(const pitch of [0,Math.PI/2,-1])assert(globe.layout(255,{yaw,pitch}).parts.every(p=>!/NaN|Infinity|undefined/.test(p.d)),'Whole sphere stays finite when turned');
    assert(explainSegment(globe,255,'1:bit3').title==='Lower hemisphere · front right · 8'&&explainSegment(globe,42,'0:frame').detail.startsWith('The outline adds no value'),'Whole sphere explains its segments and outline');
    const near2=choiceOptions(globe,42,4,()=>.5);assert(near2.includes(42)&&near2.filter(n=>n!==42).every(n=>structuralDistance(globe,42,n)===1),'Whole sphere choice distractors differ by one segment');}
  for(const s of [cube,tesseract,cubeEdge,tesseractEdge]){
    const top=16**s.places.length-1,rest=s.labels(top),lit=new Map(s.layout(top).parts.map(p=>[p.id,p.d]));
    assert(rest.every(l=>lit.has(l.id))&&new Set(rest.map(l=>l.id)).size===rest.length,`${s.id} labels name each lamp once`);
    assert(rest.every(l=>Number.isFinite(l.x)&&Number.isFinite(l.y)&&l.size>=4.4&&l.x>-20&&l.x<180&&l.y>-20&&l.y<180),`${s.id} labels stay beside the solid`);
    if(s.lit==='vertex')assert(rest.every(l=>{const d=disc(lit.get(l.id));return Math.hypot(l.x-d.x,l.y-d.y)>d.r+l.size*.4;}),`${s.id} labels sit clear of their own lamps`);
    const turned=s.labels(top,{yaw:.6,pitch:-.3,xw:.4,yw:.2});
    assert(turned.map(l=>l.text).join()===rest.map(l=>l.text).join()&&turned.some((l,i)=>l.x!==rest[i].x||l.y!==rest[i].y)&&JSON.stringify(s.labels(top,{yaw:0,pitch:0}))===JSON.stringify(rest),`${s.id} labels follow the pose`);
    for(const yaw of [0,Math.PI/2,-2.2])for(const pitch of [0,Math.PI/2])for(const xw of [0,Math.PI/2])assert(s.labels(top,{yaw,pitch,xw,yw:xw/2}).every(l=>Number.isFinite(l.x)&&Number.isFinite(l.y)&&Number.isFinite(l.size)),`${s.id} labels stay finite when turned`);
  }
  for(const s of systems){
    for(const n of [0,Math.min(42,s.max),s.max,...(s.min<0?[-42]:[])]){
      for(const part of s.layout(n).parts){
        const info=explainSegment(s,n,part.id);
        assert(info.title&&info.detail&&info.context&&!JSON.stringify(info).match(/NaN|undefined/),`${s.id} explanation for ${n}, ${part.id}`);
        assert(info.amount===null||Number.isFinite(info.amount),`${s.id} finite contribution for ${part.id}`);
      }
    }
  }
  for(const id of ['kado','ko','square-b16','rhombus-b16','cube-b16','hypercube-b16','cube-edge-b16','hypercube-edge-b16','sphere-b16','whole-sphere-b16']){
    const s=systems.find(s=>s.id===id),info=explainSegment(s,42,'1:bit1');
    assert(info.amount===32&&info.equation==='2 × 16 = 32'&&info.context==='10 + 32 = 42',`${id} segment includes positional weight`);
  }
  assert(explainSegment(maya,42,'1:dot1').amount===20,'Maya high-place dot contributes twenty');
  assert(explainSegment(kaktovik,142,'1:f1').amount===100,'Kaktovik high-place five stroke contributes one hundred');
  assert(explainSegment(c,42,'t:d').amount===40&&explainSegment(c,42,'t:d').detail.includes('no fixed additive value'),'Cistercian stroke describes whole quadrant');
  const seg7=systems.find(s=>s.id==='seg7');
  assert(explainSegment(seg7,-42,'1:b').amount===-40&&explainSegment(seg7,-42,'1:b').context==='-2 − 40 = -42','Seven-segment signed digit contribution');
  assert(explainSegment(c,42,'stem').amount===null&&explainSegment(k,42,'1:frame').amount===null,'Structural parts have no additive contribution');
  assert(explainSegment(quarter,0,'zero').equation==='0 × 1 = 0','Standalone zero has a valid explanation');
  return `${checks.toLocaleString()} checks passed across ${systems.length} systems.`;
}
if(typeof document==='undefined')console.log(runTests());
