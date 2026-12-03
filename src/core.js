/* ===== FISICA E PISTA (pura, senza grafica) ===== */
var Core=(function(){
const K={G:32,RUN:7.5,JUMP:11.5,CLING:.6,WJX:8.5,WJY:13,BOUNCE:20,R:.45,REACH:11.5,SPD:5,LAPS:3,VMAX:14};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function build(T){
  const segs=[],RINGS=I=>Array.isArray(I)?[I]:[I.o,...(I.h||[])],polys=[[[0,0],[T.w,0],[T.w,T.h],[0,T.h]],...T.islands.flatMap(RINGS)];
  for(const P of polys)for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];
    segs.push({ax:a[0],ay:a[1],bx:b[0],by:b[1],x0:Math.min(a[0],b[0])-1,x1:Math.max(a[0],b[0])+1,y0:Math.min(a[1],b[1])-1,y1:Math.max(a[1],b[1])+1})}
  for(const o of (T.ow||[]))segs.push({ax:o[0],ay:o[1],bx:o[0],by:o[2],ow:o[3],x0:o[0]-1,x1:o[0]+1,y0:o[1]-1,y1:o[2]+1});   // portale a senso unico: muro solo per chi sta dal lato o[3]
  const cl=T.line,cum=[0];for(let i=0;i<cl.length;i++){const a=cl[i],b=cl[(i+1)%cl.length];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const isl=T.islands.map(I=>Array.isArray(I)?{P:I,H:[]}:{P:I.o,H:I.h||[]}).map(({P,H})=>({P,H,x0:Math.min(...P.map(v=>v[0])),x1:Math.max(...P.map(v=>v[0])),y0:Math.min(...P.map(v=>v[1])),y1:Math.max(...P.map(v=>v[1]))}));
  return {T,segs,cl,cum,L:cum[cl.length],isl,G:K.G*(T.g||1)};
}
function closest(s,px,py){const dx=s.bx-s.ax,dy=s.by-s.ay;const t=clamp(((px-s.ax)*dx+(py-s.ay)*dy)/(dx*dx+dy*dy),0,1);return [s.ax+dx*t,s.ay+dy*t]}
function inside(P,x,y){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
function unstick(tr,p){
  const T=tr.T;p.x=clamp(p.x,K.R,T.w-K.R);p.y=clamp(p.y,K.R,T.h-K.R);
  for(const I of tr.isl){if(p.x<I.x0||p.x>I.x1||p.y<I.y0||p.y>I.y1||!inside(I.P,p.x,p.y)||I.H.some(h=>inside(h,p.x,p.y)))continue;
    let best=1e9,bx=0,by=0;const P=I.P;
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],q=closest({ax:a[0],ay:a[1],bx:b[0],by:b[1]},p.x,p.y),d=Math.hypot(q[0]-p.x,q[1]-p.y);
      if(d<best&&q[0]>0&&q[0]<T.w&&q[1]>0&&q[1]<T.h){best=d;bx=q[0];by=q[1]}}
    const dx=bx-p.x,dy=by-p.y,d=Math.hypot(dx,dy)||1;p.x=bx+dx/d*(K.R+.02);p.y=by+dy/d*(K.R+.02);
    const vn=p.vx*dx/d+p.vy*dy/d;if(vn<0){p.vx-=vn*dx/d;p.vy-=vn*dy/d}
    if(p.mode==='wall'||p.mode==='rope')p.mode='air';return true}
  return false}
function collide(tr,p){
  unstick(tr,p);
  const c={floor:false,wall:0,ceil:false,fn:null};const R=K.R;
  for(let it=0;it<2;it++)for(const s of tr.segs){
    if(p.x<s.x0||p.x>s.x1||p.y<s.y0||p.y>s.y1)continue;
    if(s.ow&&(p.x-s.ax)*s.ow<0)continue;
    const q=closest(s,p.x,p.y),dx=p.x-q[0],dy=p.y-q[1],d=Math.hypot(dx,dy);
    if(d>=R+.04||d<1e-7)continue;const nx=dx/d,ny=dy/d;
    if(d<R){p.x+=nx*(R-d);p.y+=ny*(R-d);const vn=p.vx*nx+p.vy*ny;if(vn<0){p.vx-=vn*nx;p.vy-=vn*ny}}
    if(ny>.55){c.floor=true;const k=nx*(p.dir||1);if(!c.fn||k<c.fk){c.fn=[nx,ny];c.fk=k}}else if(ny<-.55)c.ceil=true;else if(Math.abs(nx)>.6)c.wall=nx>0?-1:1;
  }
  return c;
}
function ray(tr,ox,oy,dx,dy,max){
  let best=max,hit=null;
  for(const s of tr.segs){if(s.ow)continue;const ex=s.bx-s.ax,ey=s.by-s.ay,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)continue;
    const t=((s.ax-ox)*ey-(s.ay-oy)*ex)/den,u=((s.ax-ox)*dy-(s.ay-oy)*dx)/den;
    if(t>.05&&t<best&&u>=0&&u<=1){best=t;let nx=-ey,ny=ex;const l=Math.hypot(nx,ny);nx/=l;ny/=l;if(nx*dx+ny*dy>0){nx=-nx;ny=-ny}hit={x:ox+dx*t,y:oy+dy*t,d:t,nx,ny}}}
  return hit;
}
function findAnchor(tr,p){
  for(const a of [58,48,68,40,76,32,84]){const r=a*Math.PI/180,dx=Math.cos(r)*p.dir,dy=Math.sin(r);
    const h=ray(tr,p.x,p.y,dx,dy,K.REACH);if(h&&h.ny<-.3&&h.d>1.6)return h}
  return null;
}
function newRacer(tr){const s=tr.T.start;
  return {x:s[0],y:s[1],vx:0,vy:0,dir:1,mode:'ground',fn:[0,1],ws:0,ax:0,ay:0,ropeL:0,coy:0,jbuf:0,bumpT:0,bumpDir:1,aCool:0,boostT:0,dead:0,freeze:0,
    safe:{x:s[0],y:s[1],dir:1},fin:false,time:0,deaths:0,lap:0,seg:0,s:0,prog:0}}
function trackDirS(tr,p){const a=pointAt(tr,p.s||0),b=pointAt(tr,(p.s||0)+3),dx=b[0]-a[0];return Math.abs(dx)>.6?(dx>0?1:-1):0}   // 0 = tratto verticale
function trackDir(tr,p){const a=pointAt(tr,p.s||0),b=pointAt(tr,(p.s||0)+3),dx=b[0]-a[0];return Math.abs(dx)>.6?(dx>0?1:-1):p.dir}
function startWall(p,side,emit,tr){p.mode='wall';p.ws=side;p.dir=side;p.vx=0;p.wslide=p.vy<1.5;p.vy=p.wslide?Math.min(p.vy,0):p.vy*.5;p.wallT=0;emit('stick',p);if(p.jbuf>0)wallJump(p,emit,tr)}
function wallJump(p,emit,tr){if(tr&&!p.fin&&trackDirS(tr,p)===p.ws){p.dir=p.ws;p.vx=-p.ws*.6;p.vy=K.WJY;p.mode='air';p.aCool=.22;p.jbuf=0;p.bumpT=0;emit('walljump',p);return}   // il percorso va oltre il muro: si sale, non si torna indietro
  p.dir=-p.ws;p.vx=p.dir*K.WJX;p.vy=K.WJY;p.mode='air';p.aCool=.22;p.jbuf=0;p.bumpT=0;emit('walljump',p)}
function step(tr,p,inp,h,emit){
  const hold=inp.hold&&!p.fin;
  if(p.mode==='rope'){
    if(!hold){p.mode='air';if(Math.abs(p.vx)>1.5&&Math.sign(p.vx)!==p.dir){p.dir=-p.dir;emit('turn',p)}p.vy+=2.5;p.vx+=p.dir*1.5;p.aCool=.15;emit('release',p);return}
    p.vy-=tr.G*h;
    const dx=p.x-p.ax,dy=p.y-p.ay,L=Math.hypot(dx,dy)||1;let tx=-dy/L,ty=dx/L;if(tx*p.dir<0){tx=-tx;ty=-ty}
    if(dy<0){p.vx+=tx*7*h;p.vy+=ty*7*h}
    p.ropeL=Math.max(3,p.ropeL-2*h);
    const sp=Math.hypot(p.vx,p.vy);if(sp>K.VMAX){p.vx*=K.VMAX/sp;p.vy*=K.VMAX/sp}
    p.x+=p.vx*h;p.y+=p.vy*h;
    const ex=p.x-p.ax,ey=p.y-p.ay,E=Math.hypot(ex,ey)||1;
    if(E>p.ropeL){const ux=ex/E,uy=ey/E;p.x=p.ax+ux*p.ropeL;p.y=p.ay+uy*p.ropeL;const vr=p.vx*ux+p.vy*uy;if(vr>0){p.vx-=vr*ux;p.vy-=vr*uy}}
    const c=collide(tr,p);
    if(c.wall){startWall(p,c.wall,emit,tr);return}
    if(c.floor){p.mode='ground';p.fn=c.fn;emit('land',p,3)}
    return;
  }
  if(p.mode==='wall'){
    p.wallT+=h;if(p.vy<0)p.wslide=true;p.vy=Math.max(p.vy-tr.G*(p.wslide?.7:1)*h,-10);p.vx=p.ws*3;p.x+=p.vx*h;p.y+=p.vy*h;
    const c=collide(tr,p);
    if(c.floor&&p.vy<=0){p.mode='ground';p.fn=c.fn;p.dir=trackDir(tr,p);p.bumpDir=p.ws;p.bumpT=.28;emit('bump',p);return}
    if(c.ceil&&p.vy>0)p.vy=0;
    if(c.wall!==p.ws){p.mode='air';if(p.vy>0){p.vy=Math.max(p.vy,5);p.vx=p.ws*K.RUN;p.dir=p.ws;emit('mantle',p)}else{const td=trackDirS(tr,p);p.dir=td||-p.ws;p.vx=td===p.ws?0:p.dir*2}return}
    if(!p.wslide&&p.wallT>K.CLING){p.mode='air';const td=trackDirS(tr,p);if(td===p.ws){p.dir=td;p.vx=-p.ws*.3}else{p.dir=-p.ws;p.vx=p.dir*2.5}emit('slip',p)}
    return;
  }
  const target=p.dir*(K.RUN+(p.boostT>0?K.SPD:0))*(p.fin?.3:1)*(p.slowT>0?.55:1)*(p.stunT>0?.08:1);
  if(p.mode==='ground'){
    const fn=p.fn,tx=fn[1],ty=-fn[0],sp=p.vx*tx+p.vy*ty;
    const over=Math.sign(sp)===p.dir&&Math.abs(sp)>Math.abs(target);
    const ns=sp+(target-sp)*Math.min(1,(over?(p.low?7:2.2):12)*h);
    p.vx=tx*ns-fn[0]*1.5;p.vy=ty*ns-fn[1]*1.5;
    p.x+=p.vx*h;p.y+=p.vy*h;
    let c=collide(tr,p);
    if(c.wall===p.dir){const fresh=p.bumpT<=0;p.bumpDir=p.dir;p.bumpT=.28;const td=trackDir(tr,p);if(td!==p.dir)p.dir=td;else p.vx=0;if(fresh)emit('bump',p)}
    if(c.floor)p.fn=c.fn;
    else{const oy=p.y;p.y-=.3;const c2=collide(tr,p);if(c2.floor)p.fn=c2.fn;else{p.y=oy;p.mode='air';p.coy=.1}}
  }else{
    const over=Math.sign(p.vx)===p.dir&&Math.abs(p.vx)>Math.abs(target);
    p.vx+=(target-p.vx)*Math.min(1,(over?(p.low?7:.9):3)*h);
    p.vy=Math.max(-26,p.vy-tr.G*h);
    const pvy=p.vy;p.x+=p.vx*h;p.y+=p.vy*h;
    const c=collide(tr,p);
    if(c.wall&&(c.wall===p.dir||Math.sign(p.vx)===c.wall)&&!c.floor){startWall(p,c.wall,emit,tr);return}
    if(c.wall&&c.wall===p.dir){const fresh=p.bumpT<=0;p.bumpDir=p.dir;p.bumpT=.28;const td=trackDir(tr,p);if(td!==p.dir){p.dir=td;p.vx=p.dir*2}else p.vx=0;if(fresh)emit('bump',p)}
    if(c.floor&&p.vy<=.01){p.mode='ground';p.fn=c.fn;const td=trackDirS(tr,p);if(td&&!p.fin)p.dir=td;emit('land',p,-pvy)}
  }
  if(p.mode==='ground')for(const pd of tr.T.pads){if(p.x>pd.x0&&p.x<pd.x1&&Math.abs(p.y-K.R-pd.y)<.3){
    if(pd.t==='b'){p.vy=K.BOUNCE;p.mode='air';emit('bounce',p,pd)}else if(p.boostT<.9){p.boostT=1.4;emit('speed',p,pd)}}}
}
function progress(tr,p){
  const cl=tr.cl,n=cl.length;let best=1e9,bi=p.seg,bt=0;
  for(let k=-2;k<=3;k++){const i=((p.seg+k)%n+n)%n,a=cl[i],b=cl[(i+1)%n];
    const s={ax:a[0],ay:a[1],bx:b[0],by:b[1]},q=closest(s,p.x,p.y),d=Math.hypot(p.x-q[0],p.y-q[1]);
    if(d<best){best=d;bi=i;bt=Math.hypot(q[0]-a[0],q[1]-a[1])}}
  p.off=best>5.5&&!p.fin;if(p.off)return;   // troppo lontano dal tracciato (es. caduto sulla corsia sotto): il giro non avanza
  const ns=tr.cum[bi]+bt,L=tr.L;
  if(p.s>L*.7&&ns<L*.3){p.lap++;p.newLap=true}else if(p.s<L*.3&&ns>L*.7)p.lap--;
  p.seg=bi;p.s=ns;p.prog=p.lap*L+ns;
}
function pointAt(tr,s){const cl=tr.cl,n=cl.length,L=tr.L;s=((s%L)+L)%L;
  for(let i=0;i<n;i++)if(s<=tr.cum[i+1]){const a=cl[i],b=cl[(i+1)%n],t=(s-tr.cum[i])/(tr.cum[i+1]-tr.cum[i]||1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,b[0]>=a[0]?1:-1]}
  return [cl[0][0],cl[0][1],1]}
function hazard(tr,p){const R=K.R-.08;for(const z of tr.T.spikes)if(p.x+R>z[0]&&p.x-R<z[1]&&p.y+R>z[2]&&p.y-R<z[3])return true;return false}
function update(tr,p,inp,dt,emit){
  if(p.dead>0){p.dead-=dt;if(p.dead<=0){Object.assign(p,{x:p.safe.x,y:p.safe.y,dir:p.safe.dir,vx:0,vy:0,mode:'air',freeze:.4,boostT:0});emit('respawn',p)}return}
  if(p.freeze>0){p.freeze-=dt;return}
  p.bumpT-=dt;p.coy-=dt;p.jbuf-=dt;p.aCool-=dt;p.boostT-=dt;p.slowT=(p.slowT||0)-dt;p.noRopeT=(p.noRopeT||0)-dt;
  if(p.stunT>0){p.stunT-=dt;inp={press:false,hold:false}}
  p.holdT=inp.hold?(p.holdT||0)+dt:0;const airPress=inp.press&&p.mode==='air'&&p.coy<=0;
  if(inp.press&&!p.fin)p.jbuf=.12;
  if(p.jbuf>0&&p.mode==='wall')wallJump(p,emit,tr);
  if(p.jbuf>0&&p.bumpT>0&&p.mode==='ground'&&trackDir(tr,p)!==p.bumpDir){
    const r=ray(tr,p.x,p.y,p.bumpDir,0,K.R+1.2);
    if(r&&Math.abs(r.nx)>.6){p.ws=p.bumpDir;wallJump(p,emit)}}
  if(p.jbuf>0&&(p.mode==='ground'||(p.mode==='air'&&p.coy>0))){
    const fn=p.mode==='ground'?p.fn:[0,1];p.vy=K.JUMP;p.vx+=fn[0]*2;p.mode='air';p.coy=0;p.jbuf=0;p.aCool=.06;emit('jump',p)}
  if(inp.hold&&!p.fin&&p.mode==='air'&&p.aCool<=0&&!(p.noRopeT>0)&&(p.holdT>=.2||airPress||p.ropeArm)){p.ropeArm=true;const a=findAnchor(tr,p);if(a){p.mode='rope';p.ax=a.x;p.ay=a.y;p.ropeL=a.d;emit('grab',p)}else p.aCool=.05}
  if(!inp.hold||p.mode!=='air')p.ropeArm=false;
  p.low=!!ray(tr,p.x,p.y,0,1,1.3);
  const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;
  for(let i=0;i<n;i++)step(tr,p,inp,h,emit);
  if(!p.fin&&hazard(tr,p)){p.dead=.8;p.deaths++;p.mode='air';emit('die',p);return}
  if(p.mode==='ground'&&!p.off&&!tr.T.spikes.some(z=>p.x>z[0]-3&&p.x<z[1]+3&&Math.abs(p.y-z[3])<2.5)&&!tr.T.pads.some(pd=>pd.t==='b'&&p.x>pd.x0-1&&p.x<pd.x1+1))p.safe={x:p.x,y:p.y+.05,dir:p.dir};
  if(p.fin||p.stunT>0||(inp.hold&&p.mode==='rope')||!p.win)p.win={t:0,x0:p.x,x1:p.x,y0:p.y,y1:p.y};
  else{const w=p.win;w.t+=dt;w.x0=Math.min(w.x0,p.x);w.x1=Math.max(w.x1,p.x);w.y0=Math.min(w.y0,p.y);w.y1=Math.max(w.y1,p.y);
    if(w.t>2){if(w.x1-w.x0<1.3&&w.y1-w.y0<1.3){p.win=null;const q=pointAt(tr,p.s+2.5);p.safe={x:q[0],y:q[1],dir:q[2]};p.dead=.35;emit('die',p);return}p.win=null}}
  progress(tr,p);
  if(p.off){p.offT=(p.offT||0)+dt;if(p.offT>1.6){p.offT=0;const q=pointAt(tr,p.s+1.5);p.safe={x:q[0],y:q[1]+.3,dir:q[2]};p.dead=.35;emit('die',p);return}}else p.offT=0;
  if(p.newLap){p.newLap=false;if(p.lap>=K.LAPS&&!p.fin){p.fin=true;emit('finish',p)}else if(!p.fin)emit('lap',p)}
}
return {K,build,update,progress,collide,newRacer,ray};
})();
var TRACKS=[{
  id:'lab',name:'Laboratorio Gelatina',w:84,h:27,start:[12,2.46],
  zones:{low:[[66,79.5,0,4.3],[61.5,76,15,18.2]],shaft:[79.5,84,3,15]},
  islands:[
    [[-1,-1],[-1,2],[22,2],[26,3.6],[31,3.6],[35,2],[40,2],[40,-1]],
    [[47,-1],[47,2],[85,2],[85,-1]],
    [[7,10],[77,10],[77,15],[25,15],[25,12.4],[18,12.4],[18,15],[7,15]],
    [[66,4],[79.5,4],[79.5,15],[77,15],[77,10],[66,10]],
    [[61.5,18.2],[76,18.2],[76,28],[61.5,28]],
    [[13,22],[30,22],[30,28],[13,28]],
    [[34,19],[56,19],[56,20],[34,20]],
    [[63,15],[66,16.6],[69,16.6],[72,15]]
  ],
  spikes:[[40,47,0,.75],[18,25,12.4,13.15],[41,43,15,15.7],[49,51,15,15.7]],
  pads:[{t:'b',x0:58.4,x1:60.2,y:15},{t:'s',x0:50,x1:52.6,y:2,d:1},{t:'s',x0:44,x1:46.6,y:20,d:-1}],
  line:[[10,3],[22,3],[26,4.6],[31,4.6],[35,3],[43.5,5],[52,3],[64,3],[81.8,3],[81.8,14],[81.8,17],[76,16.5],[67.5,17.3],[61,16],[57,16.5],[34,16.5],[30,16.5],[21.5,18],[13,16.5],[7,16.5],[3.5,15],[3.5,3]]

},{
  id:'fab',name:'Fabbrica di Caramelle',w:86,h:28,start:[12,2.46],
  zones:{low:[[68,81.5,0,4.4],[46,56,15,18.4],[7,43,10.5,13.5]],shaft:[81.5,86,3,15]},
  islands:[
    [[-1,-1],[-1,2],[58,2],[58,-1]],
    [[65,-1],[65,2],[87,2],[87,-1]],
    [[24,5],[54,5],[54,5.8],[24,5.8]],
    [[7,9],[43,9],[43,10.5],[7,10.5]],
    [[7,13.5],[40,13.5],[40,15],[7,15]],
    [[43,9],[81.5,9],[81.5,15],[43,15]],
    [[68,4.5],[81.5,4.5],[81.5,9],[68,9]],
    [[16,22],[30,22],[30,29],[16,29]],
    [[58,15],[61,16.5],[65,16.5],[68,15]],
    [[46,18.4],[56,18.4],[56,29],[46,29]]
  ],
  spikes:[[33,34.3,2,2.75],[43,44.3,2,2.75],[58,65,0,.75],[19,26,15,15.75],[25,26.3,10.5,11.25],[36,37.2,15,15.75]],
  pads:[{t:'b',x0:18.4,x1:20,y:2},{t:'s',x0:34,x1:36.6,y:5.8,d:1},{t:'s',x0:30,x1:32.6,y:10.5,d:-1},{t:'s',x0:14,x1:16.6,y:10.5,d:-1}],
  line:[[10,3],[22,3.5],[54,3.5],[61.5,4.5],[68,3],[83.75,3],[83.75,14],[83.75,17],[78,16.5],[68,16.5],[63,17.3],[56,16.5],[46,16.5],[40,16.5],[30,17],[22.5,18],[14,16.5],[7,16.5],[3.5,15],[3.5,3]]
}];
// schemi a tema generati da tools/gen_tracks.py (nel gioco arrivano da SR_GEN, inserito da build.py)
var SR_GEN=typeof SR_GEN!=='undefined'?SR_GEN:(typeof require!=='undefined'?require('./tracks_gen.json'):{tracks:[],ui:[]});
TRACKS.push(...SR_GEN.tracks);
if(typeof module!=='undefined')module.exports={Core,TRACKS};
