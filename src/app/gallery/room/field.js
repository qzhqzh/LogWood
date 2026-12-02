/* Each screen is printed once into a phosphor sprite. The transitions move
 pieces of those prints, so the final resting frame has identical edges. */
const words = ['PROMPT', 'CHAT', 'LOOP', 'HARNESS', '???'];
const paths = {
  '?': 'M0 9V5L5 0H15L20 5V12L12.5 19.5V21H7.5V17.5L15 10V6.8L13 4.8H7L5 6.8V9Z M7.5 23H12.5V28H7.5Z',
  P: 'M0 0H15L20 5V13L15 18H5V28H0Z M5 4.6V13.4H13L15 11.4V6.6L13 4.6Z',
  R: 'M0 0H15L20 5V13L15.6 17.4L21 28H15L10 18H5V28H0Z M5 4.6V13.4H13L15 11.4V6.6L13 4.6Z',
  O: 'M5 0H15L20 5V23L15 28H5L0 23V5Z M7.1 4.6L5 6.7V21.3L7.1 23.4H12.9L15 21.3V6.7L12.9 4.6Z',
  M: 'M0 0H5L10 11L15 0H20V28H15V10.4L11.5 18H8.5L5 10.4V28H0Z',
  T: 'M0 0H20V4.8H12.5V28H7.5V4.8H0Z',
  C: 'M5 0H15L20 5V8.5H15V6.7L12.9 4.6H7.1L5 6.7V21.3L7.1 23.4H12.9L15 21.3V19.5H20V23L15 28H5L0 23V5Z',
  H: 'M0 0H5V11.5H15V0H20V28H15V16.2H5V28H0Z',
  A: 'M5 0H15L20 5V28H15V17.4H5V28H0V5Z M7 4.6L5 6.6V12.9H15V6.6L13 4.6Z',
  L: 'M0 0H5V23.2H20V28H0Z',
  N: 'M0 0H5L15 18.1V0H20V28H15L5 9.9V28H0Z',
  E: 'M0 0H20V4.7H5V11.5H17.5V16.1H5V23.3H20V28H0Z',
  S: 'M5 0H20V4.7H7L5 6.7V10.2L6.5 11.7H15.7L20 16V23L15 28H0V23.3H13L15 21.3V18.4L13 16.4H4.3L0 12.1V5Z'
};
const shapes = Object.fromEntries(Object.entries(paths).map(([k, d]) => [k, new Path2D(d)]));
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => { n = clamp(n); return n * n * (3 - 2 * n); };
const mix = (a,b,n) => a+(b-a)*n;
const noise = n => { const r = Math.sin(n * 127.13 + 91.711) * 43758.545; return r-Math.floor(r); };

const inks = {
  PROMPT: ['#d0ffc1','#baf3a7','#a8e595'],
  CHAT: ['#ffe7c7','#f9cda8','#e8b998'],
  LOOP: ['#f6eed6','#e5d8b3','#cabf9c'],
  HARNESS: ['#e2efe9','#c3d9d6','#adbfc0'],
  '???': ['#d4eee7','#b9d8da','#95b8c2']
};

function sprite(word, width, height, density) {
  const unitWidth = word.length * 20 + (word.length-1) * 2.7;
  // Give the opening word more room on a narrow screen and the frame more room on a wide one.
  let widthRatio = .756;
  if (word === 'PROMPT') widthRatio = mix(.82, .705, smooth((width - 520) / 600));
  if (word === 'CHAT') widthRatio = mix(.66, .756, smooth((width - 410) / 250));
  const scale = Math.min(width * widthRatio / unitWidth, height * .34 / 28, 7.4);
  const w = Math.ceil(scale * unitWidth);
  const h = Math.ceil(scale * 28);
  const tileSize = Math.max(4, Math.round(h / 17));
  const paper = document.createElement('canvas');
  paper.width = Math.ceil(w * density);
  paper.height = Math.ceil(h * density);
  const ink = paper.getContext('2d', {willReadFrequently:true});
  ink.setTransform(density * scale,0,0,density * scale,0,0);
  const shade=ink.createLinearGradient(0,0,0,28);
  const [top,mid,bottom]=inks[word];
  shade.addColorStop(0, top);
  shade.addColorStop(.49, mid);
  shade.addColorStop(1, bottom);
  ink.fillStyle=shade;
  for(const char of word) {
    ink.fill(shapes[char], 'evenodd');
    ink.translate(22.7,0);
  }
  ink.setTransform(density,0,0,density,0,0);
  ink.globalCompositeOperation='source-atop';
  ink.fillStyle='rgba(25,55,35,.14)';
  for(let y=2; y<h; y+=3) ink.fillRect(0,y,w,.55);
  ink.globalCompositeOperation='source-over';
  const pixels=ink.getImageData(0,0,paper.width,paper.height).data;
  const cells=[];
  for(let x=0; x<w; x+=tileSize) {
    for(let y=0; y<h; y+=tileSize) {
      const sx=Math.round(x*density), sy=Math.round(y*density);
      const ex=Math.min(paper.width,Math.round((x+tileSize)*density));
      const ey=Math.min(paper.height,Math.round((y+tileSize)*density));
      let occupied=false;
      for(let yy=sy;yy<ey&&!occupied;yy+=2) {
        for(let xx=sx;xx<ex;xx+=2) {
          if(pixels[(yy*paper.width+xx)*4+3]>70) {occupied=true;break;}
        }
      }
      if(occupied) cells.push({sx,sy,sw:ex-sx,sh:ey-sy,x:sx/density,y:sy/density,w:(ex-sx)/density,h:(ey-sy)/density});
    }
  }
  const channels = [];
  if (word === 'PROMPT') {
    for (const tone of ['#52efff', '#ffbd36']) {
      const layer = document.createElement('canvas');
      layer.width = paper.width; layer.height = paper.height;
      const paint = layer.getContext('2d');
      paint.drawImage(paper,0,0);
      paint.globalCompositeOperation = 'source-in';
      paint.fillStyle = tone; paint.fillRect(0,0,layer.width,layer.height);
      channels.push(layer);
    }
  }
  return {paper,w,h,cells,channels,x:Math.round((width-w)/2),y:Math.round(height*.485-h/2)};
}

// Etch the original silhouettes into a single plate. At rest the background shows
// between the cuts; the full phosphor print is reserved for the travelling light.
function engrave(print,density){
  const sheet=document.createElement('canvas');
  sheet.width=print.paper.width;sheet.height=print.paper.height;
  const g=sheet.getContext('2d');
  const scale=(print.w-.5)/(6*20+5*2.7);
  g.scale(density*scale,density*scale);
  for(const [i,ch] of [...'PROMPT'].entries()){
    g.save();
    const glyph=shapes[ch];
    g.clip(glyph,'evenodd');
    g.fillStyle='#263b2d';g.fillRect(0,0,22,28);
    g.lineWidth=.85/scale;g.strokeStyle='#70896e';
    const pitch=Math.max(.66,3.5/scale);
    for(let k=-25;k<52;k+=pitch){
      g.beginPath();g.moveTo(k,0);g.lineTo(k-12,28);g.stroke();
    }
    g.lineWidth=2.35/scale;g.strokeStyle='#8da98a';g.stroke(glyph);
    g.restore();
    g.translate(22.7,0);
  }
  return sheet;
}

function route(from,to) {
  const count=Math.max(from.cells.length,to.cells.length);
  return Array.from({length:count},(_,i)=>{
    const a=from.cells[Math.floor(i*from.cells.length/count)];
    const b=to.cells[Math.floor(i*to.cells.length/count)];
    const seed=noise(i+2), column=noise(1+Math.floor(a.x/a.w));
    const lag=.19*(1-a.y/from.h)+.17*column+.11*seed;
    return {a,b,n:seed,r:noise(i+437),lag};
  });
}

// Partition the phosphor print into plates and small splinters. A single atlas
// stores their alpha masks; rotation later uses each shard's actual ink mass.
function fracture(print, density) {
  const {w,h} = print;
  const columns=Math.ceil(w/(h*.25)), rows=4;
  const sites=[];
  for(let j=0;j<rows;j++) for(let i=0;i<columns;i++){
    const key=i+columns*j;
    const x=(i+.14+.7*noise(key+83))*w/columns;
    const y=(j+.12+.75*noise(key+191))*h/rows;
    sites.push({x,y});
    if(noise(key+10)>.68)sites.push({x:x+h*(noise(key+71)-.5)*.13,y:y+h*.078});
  }
  const shards=[];
  let ax=1, ay=1, shelf=0;
  const atlasWidth=Math.ceil((w+10)*density);
  for(const site of sites){
    let polygon=[[0,0],[w,0],[w,h],[0,h]];
    for(const other of sites){
      if(other===site)continue;
      const dx=other.x-site.x,dy=other.y-site.y;
      const limit=(other.x*other.x+other.y*other.y-site.x*site.x-site.y*site.y)/2;
      const next=[];
      for(let i=0;i<polygon.length;i++){
        const p=polygon[i],q=polygon[(i+1)%polygon.length];
        const vp=p[0]*dx+p[1]*dy-limit, vq=q[0]*dx+q[1]*dy-limit;
        if(vp<=0)next.push(p);
        if((vp<0)!==(vq<0)){
          const t=vp/(vp-vq);
          next.push([mix(p[0],q[0],t),mix(p[1],q[1],t)]);
        }
      }
      polygon=next;
      if(!polygon.length)break;
    }
    if(polygon.length<3)continue;
    const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
    const x=Math.floor(Math.min(...xs)*density),y=Math.floor(Math.min(...ys)*density);
    const sw=Math.ceil(Math.max(...xs)*density)-x,sh=Math.ceil(Math.max(...ys)*density)-y;
    if(!sw||!sh)continue;
    if(ax+sw+1>=atlasWidth){ax=1;ay+=shelf+2;shelf=0;}
    shards.push({polygon,sx:ax,sy:ay,sw,sh,x:x/density,y:y/density,w:sw/density,h:sh/density});
    ax+=sw+2;shelf=Math.max(shelf,sh);
  }
  const atlas=document.createElement('canvas');
  atlas.width=atlasWidth;atlas.height=ay+shelf+1;
  const ink=atlas.getContext('2d',{willReadFrequently:true});
  for(const s of shards){
    ink.save();ink.setTransform(density,0,0,density,s.sx-s.x*density,s.sy-s.y*density);
    ink.beginPath();
    s.polygon.forEach(([x,y],i)=>i?ink.lineTo(x,y):ink.moveTo(x,y));
    ink.closePath();ink.clip();ink.drawImage(print.paper,0,0,print.w,print.h);
    ink.restore();delete s.polygon;
  }
  const bytes=ink.getImageData(0,0,atlas.width,atlas.height).data;
  const visible=[];
  for(const [index,s] of shards.entries()){
    let sum=0,xsum=0,ysum=0;
    for(let y=0;y<s.sh;y+=2)for(let x=0;x<s.sw;x+=2){
      const alpha=bytes[((y+s.sy)*atlas.width+x+s.sx)*4+3]/255;
      sum+=alpha;xsum+=(x+1)*alpha;ysum+=(y+1)*alpha;
    }
    if(sum<.6)continue;
    s.px=xsum/(sum*density);s.py=ysum/(sum*density);
    s.mass=clamp((Math.sqrt(sum*4)/density/h-.024)/.23);
    s.seed=noise(index+12);s.spin=noise(index+75)*2-1;
    visible.push(s);
  }
  return {atlas,shards:visible};
}

export function createField(canvas) {
  const ctx=canvas.getContext('2d');
  let width=0,height=0,dpr=0,prints=[],routes=[],fractures=[];
  let firstFrameTime, etched, lampMask;
  function adjust(){
    const w=canvas.clientWidth, h=canvas.clientHeight, d=Math.min(2,window.devicePixelRatio||1);
    if(w===width&&h===height&&d===dpr) return;
    width=w;height=h;dpr=d;
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    if(!w||!h)return;
    prints=words.map(word=>sprite(word,w,h,d));
    etched=engrave(prints[0],d);
    lampMask=document.createElement('canvas');
    lampMask.width=etched.width;lampMask.height=etched.height;
    fractures=prints.slice(0,2).map(p=>fracture(p,d));
    routes=prints.slice(0,-1).map((p,i)=>route(p,prints[i+1]));
  }
  function line(points,color,weight=1) {
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=weight;
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();
  }
  function decorations(k,alpha,t,quiet){
    if(alpha<=.012)return;
    ctx.save();ctx.globalAlpha=alpha;ctx.lineJoin='miter';
    const p=prints[k], pad=Math.max(9,Math.min(24,width*.018));
    const l=p.x-pad, r=p.x+p.w+pad, u=p.y-pad, v=p.y+p.h+pad;
    const dim='rgba(170,208,153,.26)',mid='rgba(190,232,164,.48)';
    if(k===0){
      // Only a pair of calibration notches remain on the blank terminal.
      line([[l,u+5],[l,u],[l+11,u]],dim);
      line([[r-11,v],[r,v],[r,v-5]],dim);
    }else if(k===1){
      // First one endpoint keys a short message, then the other replies. A
      // second, slightly longer exchange follows before the channel goes idle.
      const clock=quiet?3.55:(t%5.6);
      const unit=Math.max(3.2,Math.min(7.5,p.h*.047));
      const left= l+Math.max(5,pad*.35),right=r-Math.max(5,pad*.35);
      line([[left+1,u],[l,u],[l,u+11]],dim);
      line([[right-1,v],[r,v],[r,v-11]],dim);
      function cursor(start,y,dir,first,second){
        const calls=[[first,3],[second,5]];
        let active=-1,marks=0,bright=.26;
        for(const [at,count] of calls){
          if(clock<at)break;
          const elapsed=clock-at;
          marks=Math.min(count,Math.floor(elapsed/.105)+1);
          active=elapsed<count*.105+.21?elapsed:-1;
          bright=elapsed<count*.105+.25?.87:.34;
        }
        for(let n=0;n<marks;n++){
          const x=start+dir*(n*unit*1.32);
          const length=(n%3===1?.46:.9)*unit;
          const ht=n%3===2?2.3:1.15;
          ctx.fillStyle='rgba(192,249,167,'+bright+')';
          ctx.fillRect(dir>0?x:x-length,y-ht/2,length,ht);
        }
        const tip=start+dir*marks*unit*1.32;
        const hot=active>=0;
        ctx.fillStyle=hot?'#dbffc4':'rgba(199,239,178,.45)';
        if(dir>0)ctx.fillRect(tip,y-unit*.51,hot?2.4:1.1,unit);
        else ctx.fillRect(tip-unit*.7,y+unit*.32,unit,hot?2.1:1);
        if(hot){
          const pip=clamp(1-active/.22);
          ctx.fillStyle='rgba(199,252,175,'+(.68*pip)+')';
          ctx.fillRect(start-dir*7,y-1.15,2.3,2.3);
        }
      }
      cursor(left+3,u,1,.15,2.57);
      cursor(right-3,v,-1,.99,3.54);
    }else if(k===2){
      // A return line leaves the last letter and comes back under the first.
      const midY=p.y+p.h*.52;
      const ret=[[r-5,midY],[r+4,midY],[r+11,midY+7],[r+11,v-2],[r+4,v+5],[l-4,v+5],[l-11,v-2],[l-11,midY+7],[l-4,midY],[l+5,midY]];
      line(ret,dim);
      line([[l+1,midY-3],[l+5,midY],[l+1,midY+3]],mid);
      const sections=ret.slice(1).map((point,i)=>Math.hypot(point[0]-ret[i][0],point[1]-ret[i][1]));
      const distance=sections.reduce((a,n)=>a+n,0);
      let phase=(quiet?.52:(t*.19)%1)*distance;
      for(let i=0;i<sections.length;i++){
        if(phase<=sections[i]){
          const f=phase/sections[i];
          ctx.fillStyle='#d2ffc1';
          ctx.fillRect(mix(ret[i][0],ret[i+1][0],f)-1.8,mix(ret[i][1],ret[i+1][1],f)-1.8,3.6,3.6);break;
        }
        phase-=sections[i];
      }
    }else if(k===3){
      // Registration marks make the word read like a tested, fitted assembly.
      const div=p.w/7;
      line([[l,u],[r,u]],dim);line([[l,v],[r,v]],dim);
      for(let i=0;i<=7;i++){
        const x=p.x+i*div;
        line([[x,u-3],[x,u+3]],dim);line([[x,v-3],[x,v+3]],dim);
      }
      for(const x of [l,r]){
        line([[x-3,u],[x+3,u]],mid);line([[x,u-3],[x,u+5]],mid);
        line([[x-3,v],[x+3,v]],mid);line([[x,v-4],[x,v+3]],mid);
      }
      if(alpha>.93){
        const clock=quiet?5:t%6.1;
        const y=v+Math.max(4,pad*.31);
        for(let i=0;i<7;i++){
          const x=p.x+div*(i+.5);
          const touch=quiet?0:Math.max(0,1-Math.abs(clock-.5-i*.24)/.125);
          line([[x-div*.29,y+3],[x-6,y+3],[x-3,y],[x,y]],dim);
          line([[x+1,y-2],[x+5,y-2],[x+5,y+2],[x+1,y+2]],dim);
          ctx.fillStyle='rgba(202,253,178,'+(.39+.58*touch)+')';
          ctx.fillRect(x,y-1,2+2*touch,2);
        }
      }
    }
    ctx.restore();
  }
  // The original title pulses for 960ms in four stepped bands. Its two
  // clipped colour channels move independently of the sweep across the print.
  const faults=[
    [.07,.17,.06,.32,.46,.73,-.24,.92],
    [.30,.42,.34,.61,.69,.95,-.04,1],
    [.58,.70,.34,.61,.69,.95,-.04,1],
    [.83,.93,.72,.96,.08,.27,-.16,.82]
  ];
  function promptFault(phase,amount) {
    const hit=faults.find(row=>phase>=row[0]&&phase<row[1]);
    if(!hit||amount<=.005)return;
    const p=prints[0], snap=(phase-hit[0])/(hit[1]-hit[0])>=.48;
    const shift=p.h*amount*(snap?.061:.097);
    const cy=snap?clamp(hit[2]+.26):hit[2];
    const ay=snap?clamp(hit[4]-.16):hit[4];
    const bands=[[p.channels[0],cy,hit[3]-hit[2],snap?shift:-shift,-1.1],
                 [p.channels[1],ay,hit[5]-hit[4],snap?-shift*.8:shift*.91,.9]];
    // Misregister a narrow strip of the print before the first blocks slip.
    const ty=Math.round(p.h*(snap?.64:.37)),th=Math.max(2,Math.round(p.h*.036));
    const offset=(snap?-1:1)*Math.max(2,p.h*.043)*amount;
    ctx.clearRect(p.x-1,p.y+ty,p.w+2,th);
    ctx.drawImage(p.paper,0,ty*dpr,p.paper.width,th*dpr,p.x+offset,p.y+ty,p.w,th);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    for(const [channel,yf,hf,dx,dy] of bands){
      const y=Math.round(p.h*yf),h=Math.max(1,Math.min(p.h-y,Math.round(p.h*hf)));
      ctx.globalAlpha=(snap?.60:.83)*amount;
      ctx.drawImage(channel,0,y*dpr,channel.width,h*dpr,p.x+dx,p.y+y+dy*amount,p.w,h);
    }
    const length=p.w*hit[7]*(snap?.68:1);
    const x=p.x+(p.w-length)/2;
    const y=p.y+p.h*(.5+(snap?.15:hit[6]));
    ctx.globalAlpha=.57*amount;ctx.fillStyle='#52efff';ctx.fillRect(x,y,length,1);
    ctx.globalAlpha=.45*amount;ctx.fillStyle='#ffbd36';ctx.fillRect(x+p.h*.022,y+Math.max(1,p.h*.027),length*.91,1);
    ctx.restore();
  }
  function rest(k,time,quiet,scrollFault) {
    const p=prints[k];
    ctx.drawImage(p.paper,p.x,p.y,p.w,p.h);
    if(k!==0||quiet)return;
    if(scrollFault!==undefined){ promptFault(scrollFault,1); return; }
    // Keep a substantial silent interval between the short faulty bursts.
    if (time < .55) return;
    const timer=(time-.55)%7.2;
    if(timer<.96)promptFault(timer/.96,1);
  }

  function litPlate(travel,clock,quiet){
    const p=prints[0];
    const u=clamp(travel);
    const settle=smooth((u-.38)/.62);
    const drift=quiet?0:Math.sin(clock*1.24)*.007*(1-smooth(u/.16));
    const axis=p.w*(.19+1.04*smooth(u)+drift);
    ctx.drawImage(etched,p.x,p.y,p.w,p.h);
    const g=lampMask.getContext('2d');
    g.setTransform(dpr,0,0,dpr,0,0);
    g.globalCompositeOperation='source-over';
    g.clearRect(0,0,p.w,p.h);
    g.drawImage(p.paper,0,0,p.w,p.h);
    // The light leans across the ink like a low beam grazing a printing plate.
    const grad=g.createLinearGradient(axis-p.w*.24,0,axis+p.w*.17,p.h*.34);
    const alpha=(v)=>'rgba(255,255,255,'+(v+(1-v)*settle)+')';
    grad.addColorStop(0,alpha(0));grad.addColorStop(.16,alpha(.09));
    grad.addColorStop(.47,alpha(.68));grad.addColorStop(.60,alpha(1));
    grad.addColorStop(.67,alpha(.90));grad.addColorStop(.84,alpha(.14));grad.addColorStop(1,alpha(0));
    g.globalCompositeOperation='destination-in';g.fillStyle=grad;g.fillRect(0,0,p.w,p.h);
    ctx.drawImage(lampMask,p.x,p.y,p.w,p.h);
  }

  function firstImpression(t,clock) {
    const p=prints[0], lean=.32, halfTilt=p.h*lean/2;
    const advance=smooth((t-.14)/.77);
    const edge=mix(-halfTilt-2,p.w+halfTilt+2,advance);
    decorations(0,smooth((t-.10)/.68),clock,false);

    // Reveal the resting plate itself. The diagonal only takes light where
    // the letter has ink, so the cut disappears across counters and spaces.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p.x-1,p.y-1);
    ctx.lineTo(p.x+edge-halfTilt,p.y-1);
    ctx.lineTo(p.x+edge+halfTilt,p.y+p.h+1);
    ctx.lineTo(p.x-1,p.y+p.h+1);
    ctx.clip();
    litPlate(0,clock,false);
    ctx.translate(p.x-halfTilt,p.y);
    ctx.transform(1,0,lean,1,0,0);
    const wake=Math.max(14,p.h*.38);
    const glint=ctx.createLinearGradient(edge-wake,0,edge,0);
    glint.addColorStop(0,'rgba(179,226,163,0)');
    glint.addColorStop(.64,'rgba(182,222,166,.36)');
    glint.addColorStop(.92,'rgba(251,222,164,.88)');
    glint.addColorStop(1,'#f5ebc8');
    ctx.globalCompositeOperation='source-atop';
    ctx.globalAlpha=1-smooth((t-.84)/.13);
    ctx.fillStyle=glint;
    ctx.fillRect(edge-wake,0,wake,p.h);
    ctx.restore();

    // A glancing nick arrives at the first upright before the broad cut.
    const touch=smooth((t-.025)/.14), lift=1-smooth((t-.18)/.12);
    if (touch*lift>0) {
      const dx=p.h*.25*(1-touch);
      const x=p.x+p.h*.052-dx, y=p.y+p.h*.38+dx*.23;
      const length=Math.max(5,p.h*.12)*touch;
      ctx.save();ctx.globalAlpha=touch*lift;
      line([[x-length,y+length*.23],[x,y]],'#e3c795',1.1);
      ctx.fillStyle='#f2edd3';ctx.fillRect(x-1,y-1,2,1.7);
      ctx.restore();
    }
  }

  function paintShard(atlas,s,x,y,angle,sx=1,sy=1){
    ctx.save();
    ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy);
    ctx.drawImage(atlas,s.sx,s.sy,s.sw,s.sh,-s.px,-s.py,s.w,s.h);
    ctx.restore();
  }

  function fall(pct) {
    const a=prints[0],b=prints[1];
    const source=fractures[0],target=fractures[1];
    const edge=Math.min(28,height*.066), floor=height-edge;
    const tension=smooth(pct/.135);
    for(const s of source.shards){
      const ox=a.x+s.x+s.px, oy=a.y+s.y+s.py;
      const side=(s.x+s.px)/a.w-.47;
      const row=(s.y+s.py)/a.h;
      const hinge=(s.spin*.095+(row-.45)*.052)*tension;
      const delay=.115+.105*(1-row)+.074*s.seed+.037*Math.abs(side);
      // The crack first goes through the thick printed strokes. Each piece
      // hangs off its hinge; a small splinter turns much faster than a plate.
      const gap=Math.min(8,a.h*.046)*(s.seed*.6+.65)*tension;
      const startX=ox+gap*(side*2.6+s.spin*.36);
      const startY=oy+gap*((row-.38)*1.9+s.seed*.26);
      const duration=.232+.095*(1-s.mass)+.04*s.seed;
      const t=Math.max(0,(pct-delay)/duration);
      if(!t){paintShard(source.atlas,s,startX,startY,hinge);continue;}
      const impactY=floor-s.h*.24-s.mass*edge*.35;
      const distance=Math.max(a.h*.25,impactY-startY);
      const drift=a.h*((s.spin*.18+side*.18)*(1.08-s.mass*.46));
      const spin=(.30+1.8*(1-s.mass))*s.spin;
      let x,y,angle,opacity=1;
      if(t<1){
        const drag=t*t*(1+.30*(1-s.mass)*(1-t));
        x=startX+drift*t+gap*s.spin*t*t;
        y=startY+distance*drag;
        angle=hinge+spin*(t*.8+t*t*.85);
        if(t>.35){
          const tail=Math.min(a.h*.20,2*distance*t*.025);
          ctx.globalAlpha=(.06+.12*t)*s.mass;
          paintShard(source.atlas,s,x-drift*.015,y-tail,angle-spin*.035);
          ctx.globalAlpha=1;
          if(s.seed>.78){
            line([[x-drift*.018,y-tail*1.2],[x,y]],'rgba(191,245,168,.23)');
          }
        }
      }else{
        const rebound=(pct-delay-duration)/(.070+.035*(1-s.mass));
        if(rebound>1.82)continue;
        const bounce=Math.min(rebound,1);
        const recoil=a.h*(.085+.17*(1-s.mass));
        x=startX+drift+gap*s.spin+drift*.40*rebound;
        y=impactY-recoil*4*bounce*(1-bounce)+height*.28*Math.max(0,rebound-1)**2;
        angle=hinge+spin*(1.65+rebound*.95);
        opacity=1-smooth((rebound-.77)/1.05);
        if(s.mass>.58 && rebound<.49){
          const ripple=rebound/.49,span=(3+ripple*9)*Math.max(.75,a.h/110);
          const hitX=startX+drift+gap*s.spin;
          line([[hitX-span,floor],[hitX+span,floor]],'rgba(191,245,168,'+(.45*(1-ripple))+')');
        }
      }
      ctx.globalAlpha=opacity;paintShard(source.atlas,s,x,y,angle);ctx.globalAlpha=1;
    }

    // The incoming fragments hit their own baseline, compress and rebound.
    for(const s of target.shards){
      const x0=b.x+s.x+s.px,y0=b.y+s.y+s.py;
      const phase=.365+.10*s.seed+.103*(s.x/b.w);
      const duration=.177+.068*(1-s.mass);
      const t=(pct-phase)/duration;
      if(t<=0)continue;
      let x=x0,y=y0,angle=0,stretch=0;
      if(t<1){
        const gap=y0+s.h+edge;
        x+=b.h*s.spin*.28*(1-t);
        y-=gap*(1-t*t);
        angle=s.spin*(.18+1.32*(1-s.mass))*(1-t);
        if(y+s.h<0)continue;
        if(t>.39){
          ctx.globalAlpha=.105;
          paintShard(target.atlas,s,x,y-Math.min(b.h*.16,gap*.045*t),angle+s.spin*.04);
          ctx.globalAlpha=1;
        }
      }else{
        const rebound=(pct-phase-duration)/(.080+.027*(1-s.mass));
        if(rebound<1){
          const impulse=4*rebound*(1-rebound);
          y-=b.h*(.036+.080*(1-s.mass))*impulse;
          angle=s.spin*.11*impulse;
          stretch=.11*(1-rebound)*Math.exp(-rebound*11);
        }
      }
      paintShard(target.atlas,s,x,y,angle,1+stretch*.4,1-stretch);
    }
    // Hold two seamless prints precisely at the ends of the transition.
    if(pct<.045){ctx.globalAlpha=1-smooth(pct/.045);ctx.drawImage(a.paper,a.x,a.y,a.w,a.h);ctx.globalAlpha=1;}
    if(pct>.885){ctx.globalAlpha=smooth((pct-.885)/.10);ctx.drawImage(b.paper,b.x,b.y,b.w,b.h);ctx.globalAlpha=1;}
  }
  function stamp(print,chip,cx,cy,scale) {
    const w=chip.w*scale,h=chip.h*scale;
    ctx.drawImage(print.paper,chip.sx,chip.sy,chip.sw,chip.sh,cx-w/2,cy-h/2,w,h);
  }

  function conversationLoop(pct) {
    const a=prints[1],b=prints[2],cells=routes[1];
    const cx=width/2,cy=height*.485;
    const rx=Math.min(width*.365,a.w*.61),ry=Math.min(height*.24,rx*.51);
    const ring=smooth(pct/.24)*(1-smooth((pct-.68)/.3));

    // The two halves of the conversation each get half of a revolving belt.
    // Both currents travel clockwise, then feed the same destination word.
    if(ring>0){
      ctx.strokeStyle='rgba(173,222,151,'+(.28*ring)+')';
      ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
      for(let side=0;side<2;side++){
        const angle=side*Math.PI+Math.PI*2*pct*.82+1.02;
        const x=cx+Math.cos(angle)*rx,y=cy+Math.sin(angle)*ry;
        const heading=Math.atan2(Math.cos(angle)*ry,-Math.sin(angle)*rx);
        ctx.save();ctx.translate(x,y);ctx.rotate(heading);
        line([[-6,-3],[0,0],[-6,3]],'rgba(207,255,182,'+(ring*.84)+')');
        ctx.restore();
      }
    }
    for(const c of cells){
      const A=c.a,B=c.b;
      const left=A.x/a.w<.5;
      const local=left?A.x/a.w*2:(A.x/a.w-.5)*2;
      const arrayOffset=(local-.5)*2.04+(c.r-.5)*.13;
      const rad=(left?Math.PI:0)+Math.PI*2*pct*.82+arrayOffset;
      const strip=(A.y/a.h-.5)*.17;
      const ox=cx+Math.cos(rad)*rx*(1+strip);
      const oy=cy+Math.sin(rad)*ry*(1+strip);
      const depart=smooth((pct-.09*c.n)/.32);
      const arrive=smooth((pct-.59-.09*c.r)/.32);
      const ax=a.x+A.x+A.w/2,ay=a.y+A.y+A.h/2;
      const bx=b.x+B.x+B.w/2,by=b.y+B.y+B.h/2;
      const x=mix(mix(ax,ox,depart),bx,arrive);
      const y=mix(mix(ay,oy,depart),by,arrive);
      const mass=depart*(1-arrive);
      const shrink=1-mass*(.62+.16*c.n);
      if(mass>.89 && c.n>.78){
        ctx.fillStyle='rgba(212,252,187,.79)';
        const w=Math.max(1.5,A.w*shrink),h=Math.max(1,A.h*shrink*.54);
        ctx.fillRect(x-w/2,y-h/2,w,h);
      }else stamp(pct<.52?a:b,pct<.52?A:B,x,y,shrink);
    }
  }

  function registerHarness(pct) {
    const a=prints[2],b=prints[3],cells=routes[2],cy=height*.485;
    const pad=Math.max(9,Math.min(24,width*.018)),pitch=b.w/7;
    const left=b.x-pad,right=b.x+b.w+pad;
    const top=b.y-pad,bottom=b.y+b.h+pad;
    const guide=smooth(pct/.18)*(1-smooth((pct-.82)/.18));
    const pull=smooth(pct/.46);

    // Draw the old return wire straight. Its middle becomes a common bus
    // from which the seven columns receive and vertically align their type.
    const bend=(1-pull)*Math.min(10,pad);
    const extent=mix(a.w/2+pad,right-width/2,pull);
    const wireY=mix(a.y+a.h+pad+5,cy,pull);
    const endY=mix(a.y+a.h*.52,cy,pull);
    line([[width/2+extent-4,endY],[width/2+extent+bend,endY+bend],
          [width/2+extent+bend,wireY-bend],[width/2+extent,wireY],
          [width/2-extent,wireY],[width/2-extent-bend,wireY-bend],
          [width/2-extent-bend,endY+bend],[width/2-extent+4,endY]],
         'rgba(173,221,153,'+(.52*guide)+')');
    const spread=smooth((pct-.24)/.42);
    for(let col=0;col<7;col++){
      const x=b.x+pitch*(col+.5);
      const slot=smooth((pct-.22-col*.025)/.18)*guide;
      if(!slot)continue;
      const tickY=mix(cy,top,spread),tickB=mix(cy,bottom,spread);
      line([[x,tickY],[x,tickB]],'rgba(170,215,151,'+(.14*slot)+')');
      line([[x-3,tickY],[x+3,tickY]],'rgba(191,238,166,'+(.54*slot)+')');
      line([[x-3,tickB],[x+3,tickB]],'rgba(191,238,166,'+(.54*slot)+')');
      const lockTime=.73+col*.038;
      const engaged=smooth((pct-lockTime+.05)/.05);
      const flash=clamp(1-Math.abs(pct-lockTime)/.052);
      const jackY=tickB+Math.max(4,pad*.31);
      const lever=(1-engaged)*Math.min(7,pitch*.15);
      // A patch lead bends into its socket; the catch moves through three
      // separate detents. The illuminated contact is the final connection.
      line([[x-pitch*.32,jackY+4],[x-7,jackY+4],[x-4,jackY],[x-1-lever,jackY]],
        'rgba(189,233,165,'+(slot*(.32+.45*engaged))+')');
      line([[x+3,jackY-3],[x+6,jackY-3],[x+6,jackY+3],[x+3,jackY+3]],
        'rgba(196,239,172,'+(slot*(.4+.5*flash))+')');
      if(engaged>.01){
        ctx.fillStyle='rgba(204,255,184,'+slot*(.3*engaged+.7*flash)+')';
        ctx.fillRect(x,jackY-1.3,4,2.6);
      }
    }
    function ratchet(position){
      const steps=[0,.42,.72,.90,1];
      const step=Math.min(3,Math.floor(clamp(position)*4));
      const local=clamp(position)*4-step;
      return mix(steps[step],steps[step+1],smooth(local/.72));
    }
    for(const c of cells){
      const A=c.a,B=c.b;
      const col=Math.min(6,Math.floor((B.x+B.w/2)/pitch));
      const lag=col*.038;
      const dock=smooth((pct-.018-.07*c.n)/.31);
      const slide=smooth((pct-.20-.08*c.r-lag*.31)/.32);
      const snap=ratchet((pct-.515-lag-.024*c.n)/.238);
      const lock=ratchet((pct-.615-lag-.024*c.n)/.126);
      const ax=a.x+A.x+A.w/2,ay=a.y+A.y+A.h/2;
      const bx=b.x+B.x+B.w/2,by=b.y+B.y+B.h/2;
      const anchor=b.x+(col+.5)*pitch;
      const trackY=cy+(A.y/a.h-.5)*Math.min(a.h*.14,14);
      const packedX=anchor+(bx-anchor)*.23;
      const x=mix(mix(ax,packedX,slide),bx,lock);
      const y=mix(mix(ay,trackY,dock),by,snap);
      const mass=dock*(1-snap),shrink=1-mass*(.57+.14*c.n);
      stamp(pct<.49?a:b,pct<.49?A:B,x,y,shrink);
    }
  }
  function unlockUnknown(pct) {
    const a=prints[3],b=prints[4];
    const aw=a.w/(7*22.7-2.7),bw=b.w/(3*22.7-2.7);
    // Three mechanical shutters each take custody of two or three letters.
    // They close to a hairline, pause, then open to a fixed question mark.
    const cuts=[0,2*22.7*aw,4*22.7*aw,a.w];
    for(let i=0;i<3;i++){
      const bx0=i*22.7*bw,bx1=i===2?b.w:(i+1)*22.7*bw;
      const ax0=cuts[i],ax1=cuts[i+1],oldW=ax1-ax0,newW=bx1-bx0;
      const t=clamp((pct-.045-i*.164)/.56);
      const close=smooth(t/.37),open=smooth((t-.49)/.47);
      const travel=smooth((t-.12)/.56);
      const x=mix(a.x+ax0+oldW/2,b.x+bx0+newW/2,travel);
      const y=mix(a.y+a.h/2,b.y+b.h/2,travel);
      const w=mix(oldW,newW,travel);
      function leaf(print,lo,hi,topScale,bottomScale){
        const h=print.h/2;
        const sourceW=(hi-lo)*dpr, left=x-w/2;
        if(topScale>.002){
          ctx.drawImage(print.paper,lo*dpr,0,sourceW,print.paper.height/2,left,y-h*topScale,w,h*topScale);
        }
        if(bottomScale>.002){
          ctx.drawImage(print.paper,lo*dpr,print.paper.height/2,sourceW,print.paper.height/2,left,y,w,h*bottomScale);
        }
      }
      if(close<1){
        const top=Math.cos(close*Math.PI/2);
        const bottom=Math.cos(smooth((t-.042)/.33)*Math.PI/2);
        leaf(a,ax0,ax1,top,bottom);
      }
      // Rack focus onto a fresh mark, briefly overshoot, then lose the target.
      // The brackets and the ghost print disappear before the final held frame.
      const search=smooth((t-.34)/.18)*(1-smooth((t-.77)/.20));
      if(search>.001){
        const correction=Math.sin((t-.36)*14)*Math.min(9,newW*.09)*search;
        const apertureX=newW*.48+correction;
        const apertureY=b.h*(.12+.40*open)-correction*.6;
        const length=Math.max(3,Math.min(9,newW*.095));
        for(const signX of [-1,1])for(const signY of [-1,1]){
          const sx=x+signX*apertureX,sy=y+signY*apertureY;
          line([[sx-signX*length,sy],[sx,sy],[sx,sy-signY*length]],
            'rgba(196,239,172,'+(.55*search)+')');
        }
        if(open>.16){
          ctx.save();ctx.globalAlpha=search*.15;
          for(const dir of [-1,1]){
            ctx.save();ctx.translate(dir*correction*.38,0);
            leaf(b,bx0,bx1,Math.sin(open*Math.PI/2),Math.sin(smooth((t-.575)/.40)*Math.PI/2));
            ctx.restore();
          }
          ctx.restore();
        }
      }
      if(open>0){
        const top=Math.sin(open*Math.PI/2);
        const bottom=Math.sin(smooth((t-.575)/.40)*Math.PI/2);
        leaf(b,bx0,bx1,top,bottom);
      }
      const latch=smooth(t/.23)*(1-smooth((t-.65)/.32));
      if(latch>.001){
        const inset=Math.min(7,w*.05);
        line([[x-w/2+inset,y],[x+w/2-inset,y]],'rgba(196,245,177,'+(.63*latch)+')');
        ctx.fillStyle='rgba(197,251,175,'+(.8*latch)+')';
        ctx.fillRect(x-w/2+inset-1,y-2,2.5,4);
        ctx.fillRect(x+w/2-inset-1,y-2,2.5,4);
      }
    }
  }
  return {render(progress,time,reduceMotion=false,firstCut=1){
    adjust();if(!width||!height)return;
    if(firstFrameTime===undefined) firstFrameTime=time;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const n=Math.min(4,Math.max(0,progress)),k=Math.floor(n),local=n-k;
    const clock=time-firstFrameTime;
    if(n===0 && !reduceMotion && firstCut<1){
      firstImpression(clamp(firstCut),clock);
      return;
    }
    if(k===0 && (reduceMotion ? n<.5 : local<=.27)){
      decorations(0,1,time,reduceMotion);
      litPlate(reduceMotion?0:local/.27,clock,reduceMotion);
      return;
    }
    const q=k===0 ? clamp((local-.27)/.65) : clamp((local-.09)/.83);
    if(reduceMotion || k===4 || q<=0 || q>=1){
      const stage=reduceMotion?Math.round(n):q>=1?k+1:k;
      decorations(stage,1,time,reduceMotion);
      rest(stage,time-firstFrameTime,reduceMotion,k===0 && local>.003 ? local/.19 : undefined);
    }else{
      // Idle indicators use a wall clock. While scrubbing, even their
      // packets and cursor responses are attached to the scroll position.
      const scrubTime=1.2+n*5.6;
      decorations(k,1-smooth(q/.56),scrubTime,false);
      decorations(k+1,smooth((q-.42)/.58),scrubTime,false);
      if(k===0){
        fall(q);
        if(q<.105)promptFault(q/.105,1-smooth((q-.045)/.06));
      }
      else if(k===1)conversationLoop(q);
      else if(k===2)registerHarness(q);
      else unlockUnknown(q);
    }
  }};
}
