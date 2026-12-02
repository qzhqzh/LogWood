// These tiny one-bit sign plates retain their silhouettes when a device lacks a script.
// 22 × 24 cells, row-major. Raster specimens from DejaVu Sans, WenQuanYi and IPA Gothic.
const alphabets = [
  { script: 'Latin', characters: 'WINDOWTRACEFX', bits: 'AAAAAAAAAAAAAAAGA4AcDgBwOAHMwAN7AA3sADewAN7AA3sADzwAPOAAc4ABzgAHOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAH+AADAAAMAAAwAADAAAMAAAwAADAAAMAAAwAADAAB/gAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADhwAPHAA8cAD5wAPnAA+cADtwAO3AA78ADnwAOfAA48ADjwAOHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAP8AA44ADhgAOHAA4cADhwAOHAA4cADhwAOGAA44AD/AAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAH+AAY4ADhgAOHAA4cADhwAOHAA4cADhwAOGAAY4AB/gAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGA4AcDgBwOAHMwAN7AA3sADewAN7AA3sADzwAPOAAc4ABzgAHOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/4Af/AADAAAMAAAwAADAAAMAAAwAADAAAMAAAwAADAAAMAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAP+AA44ADhgAOGAA44AD/AAP4AA5wADjgAOGAA4cADgwAODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAB4AAHgAA+AADMAAMwAAzAAHOAAf4AB/gAOHAAwcADAwAcDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfgAD/AAcAABwAAGAAA4AADgAAOAAA4AABgAAHAAAcIAA/wAB+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAH/AAYAABgAAGAAAf4AB/gAGAAAYAABgAAGAAAYAAB/wAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAH/AAcAABwAAHAAAf4AB/gAHAAAcAABwAAHAAAcAABwAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgwAGHAAc4AAzAAB8AAHgAAOAAB4AAHwAAzAAHOAAYYADhwAcDgAAAAAAAAAAAAAAAAAAAAAA' },
  { script: 'Han', characters: '光川山海井木泉止风回月目中云', bits: 'AAAAAAAAAAAADAAAMAAQwgDDHAGMYAczAA7cABNgD//8P//wBjAAGMAAYwABjDAMMMAwwwOD+DwP4GAAAAAAAAAAAAAAAAAAAAAAgDAHEMAMYwAxjADGMAMYwAxjADGMAMYwAxjADGMAMYwBhjAGGMAYYwDgDAcAMDgAwEAAAAAAAAAAAAAAAAAAAAAADAAAMAAAwAADAAQMEBgwYGDBgYMGBgwYGDBgYMGBgwYGDBgYMGBgwYH//gf/+AAAYAABAAAAAAAAAAAAAAAAAAAAAAAYYABx/wDP/gEwADH/wMf/AbXMATMwBf/wP//AzYgCM2AIzYBj/4GAGAwA4DAPgAAYAAAAAAAAAAAAAAAAAAAAYYABhgAGGAAYYABhiD//4AYYABhgAGGAAYYA///D//8AYYADhgAMGABwYAOBgDwGAEAQAAAAAAAAAAAAAAAAAAAADAAAMAAAwAADAAf/+B//4AHgAAeAAD8AAfwABtgAM3ABzOAOMcDww8ODAgAMAAAwAACAAAAAAAAAAAAAAAAAAAAAAAAAYAA//gD/+AMAYA//gDAGAMAYA//gADBAfucB//gAb4ADPgAY3AHDPA4MPADgAAMAAAAAAAAAAAAAAAAAAAAABgAAGAAAYAABgACGAAYYABhgAGH8AYfwBhgAGGAAYYABhgAGGAAYYAP//g///AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/wA//ADAMANGwA+fADZsAM+wAzzADHMAMewAzbgDc2wPjbA8B8DgDwYAHDgAMEAAAAAAAAAAAAAAAAAAAAAAAAAf/+B//4GABgYAGBn8YGf5gZhmBmGYGYZgZhmBn+YGf5gYAGBgAYH//gf/+BgAYEABAAAAAAAAAAAAAAAAAAAAAAAD/wAP/gAwGADAYAMBgA/+ADAYAMBgAwGAD/4AP/gAwGADAYAYBgBgGAcDwDgPAEAQAAAAAAAAAAAAAAAAAAAAAAAH/wA//gDAGAMAYAwBgD/+AP/4AwBgDAGAP/4A//gDAGAMAYAwBgD/+AP/4AwBgCAAAAAAAAAAAAAAAAAAAAAAGAAAYAABgAAGAA//8D//wMGDAwYMDBgwP//A//8DBgwAGAAAYAABgAAGAAAYAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//gD/+AAAAAAAAAAAAf/+D//4AOAAAwAAGOAAwYADBwAYDgDD+Af/8A4AwAAAAAAAAAAA' },
  { script: 'Katakana', characters: 'アリカトミコヌヨスツハヲ', bits: 'AAAAAAAAAAAAAAAAAAAAAAD//AP/+AAAwADGAAc4AB3AAG4AAZAABgAAGAAA4AAHAAA4AAHAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAwYADBgAMGAAwYADBgAMGAAwYADBgAMGAAAYAADgAAMAABgAAeAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAGAAAYAABgAD/+AP/4ABhgAGGAA4YADBgAMGABgYAOBgDx+AOHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAMAAAwAADAAAMAAA4AAD4AAP4AAzwADDgAMGAAwAADAAAMAAAwAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAB/AAA/AAAcABgAAHwAAPwAAHgAAEABwAAH4AAH4AAD8AADwAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/4A//gAAGAAAYAABgAAGAAAYAABgAAGAH/4A//gB/+AAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/8AH/4AADAAAMAABwAHGAAOwAAfAAA8AAH4AA9wAHDgB4GAHAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/4Af/gAAGAAAYAABgB/+AD/4AABgAAGAAAYAf/gB/+AAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAH/wAf+AAAYAADgAAMAABgAAOAAB8AAO4ABxwAeDgDwHAMAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMCAM4cAxhgDnGAGMYAYDgAAMAABwAAGAAA4AAHAAA4AAPAABwAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEMAAYYADhwAMDABwOAGAYA4BwDADgcAOBgAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/8AH/4AABgAAGAAAYAf/gB/8AAAwAAGAAA4AAHAAA4AAeAADgAAAAAAAAAAAAAAAA' },
  { script: 'Arabic', characters: 'سبدلمهرطعفنج', bits: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAGOYAY5mBzmYHP5gf/mB+84GABg4AHHAAf8AAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQHADgYAOBgAwHAfAP/4Af8AAAAAAAAABgAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAOAAAcAAAwAADAAAMAABwAA/AAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAADAAAMAAAwAADAAAMAAAwAADAAAMAAAwAADAAgMAHAwAYDABwcADngAP8AAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAH4AAZgABnAAPcAB/gAO8AAwAADAAAMAAAwAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAD4AAdwABjgAGGAAY4AB/AAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAOAAAYAADgAAMAAAwAAHAAB4AB/AAHgAAAAAAAAAAAAAAAAAAAABgAAGAAAYAABgAAGAAAYAABgAAGPwAZ/ABuOAHw4AeHAf/8B//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAPgAB4AAGAAAZ4AB/gAD4AAcAADgAAOAAAwAADAAAHAAAf+AAfwAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAIAAAAAAHAAA+AAHcAAZwYB/DgD4OAHgYAcB//gB/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAgAADAAAOAHA4AcDgBgOAGA4AcDAA48AD/gAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/gAP+AAHwAA4AAHAAAYAABiAAOMAA4AABgAAHAgAP+AAf4AAAA' },
  { script: 'Greek', characters: 'ΩΔΞΠΦΛΨΣΓΘΥΒ', bits: 'AAAAAAAAAAAAAAAA/AAP/AA4cAHA4AYBgDgHAOAcA4BwBgGAHA4AcDgA4cAPz8A/PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAB4AAHgAA/AADMAAMwABzgAGGAA4cADhwAMDABwOAH/4Af/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAH/AAAAAAAAAAAAAP4AA/gAAAAAAAAAAAAAAAAAAAB/wAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/wAf/ABwMAHAwAcDABwMAHAwAcDABwMAHAwAcDABwMAHAwAcDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAB4AAf4ADtwAczgBjGAOMcA4xwBjGAHM4AO3AAf4AAeAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAB4AAHgAA/AADMAAMwABzgAGGAA4cADhwAMDABwOAGAYAYBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOMcA4xwDjHAOMcA4xwBjGAGMYAczgA7cAD/wAH+AADAAAMAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAH/AAcAAA4AABwAADgAAHAAA4AADAAAcAADgAAcAAB/wAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/4AH/AAcAABwAAHAAAcAABwAAHAAAcAABwAAHAAAcAABwAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AAH+AA4cAHA4AYBgBv2AP/8A4BwDgGAGAYAcDgA4cAB/gAD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHA4AODAAYcABzgADsAAHwAAeAAAwAADAAAMAAAwAADAAAMAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/AAP+AA4cADhwAOHAA/4AD/gAOPAA4MADgwAODAA4cAD/wAP+AAAAAAAAAAAAAAAAAAAAAAA' },
  { script: 'Cyrillic', characters: 'ДЖЯШФЭБЦЮИЧГ', bits: 'AAAAAAAAAAAAAAAB/wAH/AAcMABwwAHDAAcMABwwAHDAAYMABgwAODAA4MAP/8A//wDADAMAMAwAwAAAAAAAAAAAAAAAAAAAAAAAAAA4MHDgwYHDDgOMcAczgA7cAD/wAb/gDnnAMMMBww4ODBwwMDHAwOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAH/AA4MADgwAODAA4MAB/wAD/AAGMAA4wADDAAcMADgwAMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4MHDgwcODBw4MHDgwcODBw4MHDgwcODBw4MHDgwcODBw///D//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAH8AA/8AHt4A4xwDDHAMMMAwwwDDHAOMcAf/gA/8AAMAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAf8ABg4AABwAADAAAMAB/4AH/gAAOAAAwAAHABg4AH/gAP4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/wAP+AA4AADgAAOAAA/gAD/gAOPAA4MADgwAODAA4cAD/wAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAwAcDABwMAHAwAcDABwMAHAwAcDABwMAHAwAcDABwMAH/8Af/wAADAAAMAAAwAAAAAAAAAAAAAAAAAAAAAAAAAA4H4Dh/wOODg44HDnAcOcAw/wDD/AMOcAw5wHDjgcOHDg4f8DgfgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADB4AMHgAw+ADD4AMfgAxuADO4AMzgA3OADY4APjgA8OADg4AODgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBwAMHAAwcADBwAMHAA4cAB/wAH/AAAcAABwAAHAAAcAABwAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/wAH/AAYAABgAAGAAAYAABgAAGAAAYAABgAAGAAAYAABgAAGAAAAAAAAAAAAAAAAAAAAAAAA' },
];
const clamp = v => Math.max(0, Math.min(1, v));
function smooth(start, end, value) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}
function seeded(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const TAU = 2 * Math.PI;

function typeStrips(random) {
  const cellW = 22, cellH = 24, rows = 21;
  const strips = [];
  for (const alphabet of alphabets) {
    const bits = atob(alphabet.bits);
    const atlas = document.createElement('canvas');
    atlas.width = cellW * alphabet.characters.length; atlas.height = cellH;
    const art = atlas.getContext('2d');
    const plate = art.createImageData(atlas.width, atlas.height);
    for(let n=0; n<alphabet.characters.length; n++) {
      for(let i=0; i<cellW*cellH; i++){
        const offset=n*cellW*cellH+i;
        if(!(bits.charCodeAt(offset>>3) & (128>>(offset&7)))) continue;
        const k=((i/cellW|0)*atlas.width+n*cellW+i%cellW)*4;
        plate.data[k]=165; plate.data[k+1]=245; plate.data[k+2]=193; plate.data[k+3]=255;
      }
    }
    art.putImageData(plate,0,0);
    for(let variant=0;variant<5;variant++){
      const tab=document.createElement('canvas');tab.width=cellW;tab.height=rows*cellH;
      const ink=tab.getContext('2d');
      const head=3+Math.floor(random()*(rows-6));
      for(let r=0;r<rows;r++){
        if(random()<.21 && r!==head) continue;
        const index=Math.floor(random()*alphabet.characters.length);
        const tail=Math.exp(-Math.abs(head-r)*.28);
        ink.globalAlpha=.16+.74*tail+.10*random();
        ink.drawImage(atlas,index*cellW,0,cellW,cellH,0,r*cellH,cellW,cellH);
        if(r===head){
          ink.globalCompositeOperation='source-atop'; ink.globalAlpha=.8;ink.fillStyle='#e2ffec';
          ink.fillRect(0,r*cellH,cellW,cellH);ink.globalCompositeOperation='source-over';
        }
      }
      strips.push(tab);
    }
  }
  return strips;
}

const axisX = z => 1.12*Math.sin(.07*z+.2) + .74*Math.sin(z*.117-.6);
const axisY = z => .60*Math.sin(.093*z-.8) + .22*Math.sin(.146*z);
function makeField(random) {
  const layers=[];
  for(let n=0;n<37;n++){
    const z=1.1+n*2.24;
    const columns=[];
    for(const side of [-1,1]){
      // The streams form loose islands. The opposite side of an island falls into space.
      const bank=.5+.5*Math.sin(z*.19+side*1.62);
      const count=Math.round(2+bank*6);
      const nearAxis=2.86+1.45*(1-bank);
      for(let c=0;c<count;c++){
        const r=random();
        columns.push({
          x:side*(nearAxis+random()*3.7),y:-4.5+random()*7.5,z:z+random()*1.82,
          h:2.3+r*4.7, w:.16+random()*.20, light:.50+bank*.45,
          strip:5*((n+c+Number(side>0))%6)+Math.floor(random()*5),
          speed:.048+random()*.14, phase:random()*TAU,
          hot:random()>.65
        });
      }
    }
    if(n%3!==1){
      const high=n%5!==0;
      columns.push({x:(random()-.5)*6.4,y:high?-5.85:2.85,z:z+.3,
        h:1.3+random()*2.1,w:.16+random()*.1,light:.72,strip:Math.floor(random()*30),
        speed:.055+random()*.12,phase:random()*TAU,hot:true});
    }
    layers.push({z,columns,specks:Array.from({length:3},()=>({x:(random()-.5)*7.4,y:(random()-.5)*6.6,d:random(),phase:random()*TAU}))});
  }
  return layers;
}

function regularPoint(radius, angle) { return [radius*Math.cos(angle),radius*Math.sin(angle)]; }
function traceEdge(ctx,leading,next,bulge) {
  ctx.quadraticCurveTo((leading[0]+next[0])*.5*bulge,(leading[1]+next[1])*.5*bulge,next[0],next[1]);
}
function bladeIris(ctx,cx,cy,outer,inner,angle,p) {
  const count=7, step=TAU/count;
  const aperture=Math.min(.986,inner/outer);
  const rim=outer*1.025;
  const tint=smooth(.08,.48,p);
  const points=[],pivots=[],seams=[];
  ctx.save();ctx.translate(cx,cy);
  // A small perspective tilt settles into the picture plane as the camera arrives.
  ctx.transform(1,-.042*(1-p),.025*(1-p),.92+.08*p,0,0);
  const curvature=1.045+.045*(1-aperture);
  const phase=.5*aperture;
  for(let i=0;i<count;i++){
    const a=angle+i*step;
    points.push(regularPoint(inner,a));
    pivots.push(regularPoint(outer,a-.59+.30*aperture));
    seams.push(regularPoint(inner+(outer-inner)*.49,a-.83+.40*aperture));
  }
  if(tint>.015){
    const halo=ctx.createRadialGradient(0,0,outer*.72,0,0,outer*1.53);
    halo.addColorStop(0,'rgba(81,145,109,.02)');halo.addColorStop(.62,'rgba(94,142,106,'+(.09*tint)+')');halo.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=halo;ctx.fillRect(-outer*1.54,-outer*1.54,outer*3.08,outer*3.08);
  }
  // A beveled, open throat and seven curved louvers meet exactly on the moving edge.
  ctx.fillStyle='#081910';ctx.beginPath();ctx.arc(0,0,rim,0,TAU);ctx.fill();
  const wear=ctx.createLinearGradient(-outer,-outer,outer,outer);
  wear.addColorStop(0,'#4f8064');wear.addColorStop(.21,'#11291e');wear.addColorStop(.47,'#45674d');wear.addColorStop(.72,'#263f2f');wear.addColorStop(1,'#59856a');
  ctx.strokeStyle=wear;ctx.lineWidth=Math.max(.65,outer*.012);ctx.beginPath();ctx.arc(0,0,rim,0,TAU);ctx.stroke();
  for(let i=0;i<count;i++){
    const j=(i+1)%count, v=points[i],b=points[j],a=pivots[i],d=pivots[j];
    const startAngle=angle+i*step-.59+.30*aperture;
    const light=(Math.cos(i*step-angle*.5+.5)+1)*.5;
    ctx.beginPath();
    ctx.moveTo(v[0],v[1]);traceEdge(ctx,v,b,curvature);
    ctx.quadraticCurveTo(seams[j][0],seams[j][1],d[0],d[1]);
    ctx.arc(0,0,outer,startAngle+step,startAngle,true);
    ctx.quadraticCurveTo(seams[i][0],seams[i][1],v[0],v[1]);ctx.closePath();
    const metal=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
    metal.addColorStop(0,'rgb('+[10+14*light,29+16*light,23+15*light].map(Math.round)+')');
    metal.addColorStop(.68,'rgb('+[20+29*light,42+29*light,32+22*light].map(Math.round)+')');
    metal.addColorStop(1,'rgb('+[36+59*light*tint,54+47*light*tint,39+25*light*tint].map(Math.round)+')');
    ctx.fillStyle=metal;ctx.fill();
    ctx.beginPath();ctx.moveTo(v[0],v[1]);ctx.quadraticCurveTo(seams[i][0],seams[i][1],a[0],a[1]);
    ctx.strokeStyle='rgba(1,7,4,.78)';ctx.lineWidth=Math.max(1,Math.min(3,outer*.013));ctx.stroke();
    ctx.strokeStyle='rgba(149,190,144,'+(.15+.23*light)+')';ctx.lineWidth=.65;ctx.stroke();
  }
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
  for(let i=0;i<count;i++)traceEdge(ctx,points[i],points[(i+1)%count],curvature);
  ctx.closePath();
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill();
  ctx.globalCompositeOperation='source-over';
  ctx.strokeStyle='rgba(236,218,167,'+(.36+.38*tint)+')';ctx.lineWidth=Math.max(.8,Math.min(2.4,outer*.012));ctx.stroke();
  // Short engraved facets catch light one after the other as the iris turns.
  ctx.strokeStyle='rgba(174,203,167,.44)';ctx.lineWidth=.8;
  for(let k=0;k<count;k++){
    const a=angle+k*step+phase;
    ctx.beginPath();ctx.arc(0,0,outer*1.015,a,a+.028);ctx.stroke();
  }
  ctx.restore();
}

export function createFlight(canvas) {
  const ctx=canvas.getContext('2d');
  const strips=typeStrips(seeded(487));
  const layers=makeField(seeded(22874));
  let w=0,h=0,dpr=0,focal=0,hx=0,hy=0,roll=0,eyeZ=0,eyeX=0,eyeY=0,background;
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const density=Math.min(1.65,window.devicePixelRatio||1);
    if(width===w&&height===h&&density===dpr)return;
    w=width;h=height;dpr=density;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    if(!w||!h)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    background=ctx.createRadialGradient(w*.52,h*.46,0,w*.5,h*.48,Math.max(w,h)*.73);
    background.addColorStop(0,'#193126');background.addColorStop(.24,'#0c2119');
    background.addColorStop(.61,'#040e0b');background.addColorStop(1,'#010605');
  }
  function project(x,y,z){
    const distance=z-eyeZ;if(distance<=.55)return null;
    const scale=focal/distance;
    const u=(axisX(z)+x-eyeX)*scale,v=(axisY(z)+y-eyeY)*scale;
    return [hx+u-v*roll,hy+v+u*roll,scale];
  }
  function paintLens(p){
    const target=project(0,0,80);
    if(!target)return;
    const [cx,cy,s]=target;
    // The first small opening turns with the mechanism, then the lens releases and the eye crosses it.
    const run=smooth(.075,.50,p), release=smooth(.39,.90,p);
    const outer=5.7*s+Math.hypot(w,h)*(.047*run+.92*smooth(.60,.95,p));
    const inner=(.002+.32*run+.65*release)*outer;
    const inertia=smooth(.035,.43,p)*.48+smooth(.34,.85,p)*.80+.08*Math.sin(smooth(.62,.99,p)*Math.PI);
    bladeIris(ctx,cx,cy,outer,inner,-1.46+inertia+roll,p);
  }
  function paintColumn(c,t,p) {
    const d=c.z-eyeZ;
    if(d<.75)return;
    const wind=.11*Math.sin(c.phase+t*.24)+.11*Math.sin(p*3.5+c.phase);
    const pt=project(c.x,c.y+wind,c.z);
    if(!pt)return;
    const s=pt[2],dw=c.w*s,dh=c.h*s,x=pt[0]-dw/2,y=pt[1];
    if(x>w+Math.abs(roll)*dh||x+dw+Math.abs(roll)*dh<0||y>h||y+dh<0||dh<5)return;
    const strip=strips[c.strip], sh=strip.height;
    const shift=((c.phase/TAU+t*c.speed*.25+p*(.19+c.speed))%1+1)%1;
    const first=sh*(1-shift), rest=sh-first;
    const glint=.57+.43*Math.pow(.5+.5*Math.sin(t*.72+c.phase+p*3),2);
    const depthLight=.20+.82*Math.exp(-.033*d);
    const light=clamp(c.light*depthLight*(c.hot?glint+.23:glint));
    ctx.save();ctx.translate(x,y);ctx.rotate(roll);
    if(d<15&&c.hot){
      // A faint afterimage hangs behind a few of the fastest near glyphs.
      ctx.globalAlpha=.13*light;
      ctx.drawImage(strip,0,-Math.min(13,dh*.035),dw*1.12,dh);
    }
    ctx.globalAlpha=light;
    if(first>.2)ctx.drawImage(strip,0,0,strip.width,first,0,dh*shift,dw,dh*(1-shift));
    if(rest>.2)ctx.drawImage(strip,0,first,strip.width,rest,0,0,dw,dh*shift);
    ctx.restore();
  }
  function paintDust(layer,t){
    for(const s of layer.specks){
      const pt=project(s.x,s.y+.09*Math.sin(t*.35+s.phase),layer.z+s.d);
      if(!pt||pt[0]<0||pt[1]<0||pt[0]>w||pt[1]>h)continue;
      const r=Math.max(.38,Math.min(1.85,pt[2]*.012));
      ctx.globalAlpha=.09+.35*s.d;ctx.fillStyle='#c2ead0';ctx.fillRect(pt[0],pt[1],r,r);
    }
    ctx.globalAlpha=1;
  }
  return {render(value,time=0,reduced=false){
    resize();if(!w||!h)return;
    const p=clamp(value);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);
    if(p>=.985)return;
    if(reduced){
      ctx.fillStyle='rgba(6,14,10,'+(1-smooth(.03,.93,p))+')';ctx.fillRect(0,0,w,h);return;
    }
    // Deliberate accelerations separated by a coast. Scroll remains reversible.
    const coast=.28*p+.15*smooth(.03,.33,p)+.34*smooth(.24,.72,p)+.23*smooth(.59,.93,p);
    eyeZ=75.2*coast;
    const breathe=Math.sin(p*Math.PI);
    eyeX=axisX(eyeZ)+.56*Math.sin(p*TAU*1.16)*breathe;
    eyeY=axisY(eyeZ)-.35*Math.sin(p*TAU*.8)*breathe;
    hx=w*(.50+.045*Math.sin(p*TAU-.8)*breathe);
    hy=h*(.47+.045*Math.sin(p*TAU*.74)*breathe);
    focal=Math.min(w*1.12,h*1.12)*(1-.10*breathe);
    roll=.072*Math.sin(p*TAU*1.13-.22)*breathe;
    ctx.fillStyle=background;ctx.fillRect(0,0,w,h);paintLens(p);
    for(let n=layers.length-1;n>=0;n--){
      const layer=layers[n],d=layer.z-eyeZ;
      if(d< -1.8||d>76||layer.z>80)continue;
      for(const c of layer.columns)paintColumn(c,time,p);
      paintDust(layer,time);
    }
    const clear=smooth(.84,.985,p);
    if(clear){
      ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,'+clear+')';ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation='source-over';
    }
  }};
}
