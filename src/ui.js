{
/* ===== GRAFICA 2D, AUDIO E INTERFACCIA ===== */
const $=s=>document.querySelector(s);
const K=Core.K;let TRI=0,TR=Core.build(TRACKS[0]),T=TR.T;

const BOTN=['Budino','Mochi','Gommina','Blobby','Zuppetta','Gelly','Slurpy','Bubù','Tremolina','Ciccio'];
const DIFF=[{n:'Facili',t:[57,72],err:8},{n:'Normali',t:[47,60],err:15},{n:'Tosti',t:[40,50],err:30}];
const STYLES={A:'Acrobata',M:'Misto',C:'Corridore'};
let save={color:1,diff:1,best:null,ip:'l',np:8,lang:null};
try{const s=JSON.parse(localStorage.getItem('slimerush')||'null');if(s)save=Object.assign(save,s)}catch(e){}
const persist=()=>{try{localStorage.setItem('slimerush',JSON.stringify(save))}catch(e){}};
const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
const rnd=(a,b)=>a+Math.random()*(b-a);

/* --- canvas --- */
const cv=$('#cv');let ctx=cv.getContext('2d');let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR)}
addEventListener('resize',resize);resize();

/* --- colori del laboratorio --- */
const C={rock:'#2a1f4a',rockDot:'#372a60',edge:'#8bffd9',glow:'rgba(90,255,205,.30)',bgTop:'#a6e6ff',bgBot:'#e9fff4',far:'rgba(110,190,230,.38)',mid:'rgba(90,170,215,.32)',panel:'rgba(255,255,255,.22)'};
function islPath(I){const p=new Path2D();for(const R of (Array.isArray(I)?[I]:[I.o,...(I.h||[])])){R.forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));p.closePath()}return p}
let islandPaths=T.islands.map(islPath);
let allRock=new Path2D();islandPaths.forEach(p=>allRock.addPath(p));
let bounds=new Path2D();bounds.rect(0,0,T.w,T.h);
let frame=new Path2D();frame.rect(-80,-80,T.w+160,T.h+160);frame.rect(0,0,T.w,T.h);
function mkRockPat(){return (()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=C.rock;x.fillRect(0,0,64,64);
  x.fillStyle=C.rockDot;[[12,14,7],[44,38,9],[22,50,5],[54,8,4]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
  const p=ctx.createPattern(c,'repeat');p.setTransform(new DOMMatrix().scale(2.2/64));return p})()}
let rockPat=mkRockPat();
function mkPanels(){return (()=>{const p=new Path2D();for(let x=0;x<T.w;x+=6)for(let y=0;y<T.h;y+=6){p.roundRect?p.roundRect(x+.25,y+.25,5.5,5.5,.5):p.rect(x+.25,y+.25,5.5,5.5)}return p})()}
let panels=mkPanels();
// skyline parallasse (fabbrica di caramelle)
function mkSky(seed,n,hMin,hMax){let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;const out=[];let x=-30;
  while(x<T.w+60){const w=3+r()*5,h=hMin+r()*(hMax-hMin);out.push({x,w,h,ch:r()<.45,lol:r()<.25,r:r()});x+=w+r()*2}return out}
let SKY1=mkSky(7,0,6,15),SKY2=mkSky(99,0,3,9);
function drawSky(list,col,par,base){
  ctx.save();ctx.translate(cam.x*par,cam.y*par*.6+base);ctx.fillStyle=col;ctx.beginPath();
  for(const b of list){ctx.rect(b.x,-10,b.w,b.h+10);if(b.ch){ctx.rect(b.x+b.w*.2,b.h,b.w*.22,2.2+b.r*2);}
    if(b.lol){ctx.moveTo(b.x+b.w/2+1.4,b.h+3.4);ctx.arc(b.x+b.w/2,b.h+3.4,1.4,0,7);ctx.rect(b.x+b.w/2-.12,b.h,.24,2.2)}
    else{ctx.moveTo(b.x,b.h);ctx.arc(b.x+b.w/2,b.h,b.w/2,0,Math.PI)}}
  ctx.fill();ctx.restore()}

/* --- decorazioni --- */
const TDATA=[
 {ts:1,theme:{rock:'#2a1f4a',rockDot:'#372a60',edge:'#8bffd9',glow:'rgba(90,255,205,.30)',bgTop:'#a6e6ff',bgBot:'#e9fff4',far:'rgba(110,190,230,.38)',mid:'rgba(90,170,215,.32)',panel:'rgba(255,255,255,.22)'},
  decor:[{t:'sign',x:37.6,y:7,w:4.6,h:2.1,l:['DONDOLA','QUI!'],ic:'rope'},{t:'sign',x:27.8,y:18.6,w:4.6,h:2.1,l:['DONDOLA','QUI!'],ic:'rope'},
   {t:'sign',x:61,y:6.9,w:4.8,h:2.1,l:['PASSAGGIO','BASSO']},{t:'sign',x:81.75,y:11,w:3.6,h:2.2,l:['TOCCA E','RIMBALZA'],ic:'wall'},{t:'sign',x:58.6,y:17.6,w:3,h:1.5,l:['SALTA!']},
   {t:'arrow',x:81.75,y:7,d:1},{t:'arrow',x:81.75,y:15.5,d:1},{t:'arrow',x:3.5,y:9,d:-1},{t:'arrow',x:3.5,y:21,d:-1},
   {t:'clock',x:56,y:7.4},{t:'clock',x:47,y:24.4},{t:'tank',x:16,y:2},{t:'tank',x:9.5,y:15},{t:'poster',x:38.5,y:24.6}],
  boxes:[[17,3.3],[55,3.3],[71,2.9],[45,16.2],[45,21.1],[12,16.3],[34,3.3]],
  beams:[[8,.9],[24,1.4],[43,1.1],[58,1.6],[75,1.2]],vents:[[29,3.6],[48,15],[36,20]],pipes:[[0,8.7,66],[0,25.9,61.5]]},
 {ts:1.17,theme:{rock:'#3a2218',rockDot:'#4b2d21',edge:'#ffb3d9',glow:'rgba(255,140,200,.34)',bgTop:'#ffcfa8',bgBot:'#fff4e8',far:'rgba(230,150,120,.34)',mid:'rgba(210,120,100,.28)',panel:'rgba(255,255,255,.26)'},
  decor:[{t:'sign',x:14.6,y:6.6,w:4.6,h:2.1,l:['SOPRA O','SOTTO?']},{t:'sign',x:55.8,y:7.1,w:4.4,h:2,l:['DONDOLA','QUI!'],ic:'rope'},
   {t:'sign',x:65.8,y:6.8,w:4,h:2,l:['PASSAGGIO','BASSO']},{t:'sign',x:83.75,y:11,w:3.6,h:2.2,l:['TOCCA E','RIMBALZA'],ic:'wall'},
   {t:'sign',x:41.4,y:17.6,w:4.4,h:1.7,l:['SALTA O','SCENDI?']},{t:'sign',x:32.2,y:19.2,w:4.4,h:2,l:['DONDOLA','QUI!'],ic:'rope'},
   {t:'arrow',x:83.75,y:7,d:1},{t:'arrow',x:83.75,y:15.5,d:1},{t:'arrow',x:3.5,y:9,d:-1},{t:'arrow',x:3.5,y:21,d:-1},
   {t:'clock',x:72,y:22.5},{t:'clock',x:40,y:7.4},{t:'tank',x:8.5,y:2},{t:'tank',x:10,y:15},{t:'poster',x:63,y:23.6}],
  boxes:[[15.5,3.3],[38,7.3],[38,3.3],[75,2.9],[62,17.6],[28,12],[34,16.3]],
  beams:[[6,1],[22,1.2],[40,1.5],[60,1.1],[74,1.3]],vents:[[48,2],[71,15],[21,10.5]],pipes:[[0,8.4,68],[0,26,46]]}
];
SR_GEN.ui.forEach(g=>TDATA.push({ts:1,theme:Object.assign({},TDATA[0].theme,g.theme),decor:g.decor,boxes:g.boxes,beams:[],vents:[],pipes:[]}));
(function(){const dur=i=>{const P=BOT_PATHS[i];if(!P)return 0;let s=0,n=0;for(const k in P)for(const p of P[k]){s+=p.length;n++}return n?s/n:0};const d0=dur(0);TDATA.forEach((D,i)=>{if(i>=2)D.ts=d0&&dur(i)?dur(i)/d0:1.1})})();
let DECOR=TDATA[0].decor;
/* --- sfondi a tema (schemi generati) --- */
let BGT=null;
function mkBgTheme(kind){let s=0;for(const ch of kind)s=(s*31+ch.charCodeAt(0))%2147483647;s=s||7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const far=[],mid=[];let x=-30;while(x<T.w+70){far.push({x,w:6+r()*10,h:4+r()*8,r:r()});x+=5+r()*9}
  x=-20;while(x<T.w+50){mid.push({x,w:2+r()*3,h:2+r()*4,r:r(),y:r()<.5?FLOORS[0]:FLOORS[1]});x+=6+r()*10}
  const dots=[];for(let k=0;k<90;k++)dots.push({x:r()*(T.w+60)-20,y:r()*T.h,r:r(),p:r()*6});
  return {kind,far,mid,dots}}
let FLOORS=[2,15];
function cloud(x,y,s){ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.arc(x+s*.9,y+s*.25,s*.8,0,7);ctx.arc(x-s*.9,y+s*.15,s*.7,0,7);ctx.arc(x+s*.3,y+s*.7,s*.75,0,7);ctx.fill()}
function drawThemeBg(){const B=BGT,k=B.kind;
  const lay=(par,fn)=>{ctx.save();ctx.translate(cam.x*par,cam.y*par*.5);fn();ctx.restore()};
  if(k==='moon'||k==='city'){lay(.92,()=>{for(const d of B.dots){const a=.4+.6*Math.abs(Math.sin(perf*1.5+d.p));ctx.fillStyle=`rgba(255,255,255,${a*(k==='city'?.5:1)})`;ctx.fillRect(d.x,d.y*.5+T.h*.5,.09+d.r*.08,.09+d.r*.08)}})}
  if(k==='beach'){lay(.85,()=>{ctx.fillStyle='rgba(255,246,168,.9)';ctx.beginPath();ctx.arc(T.w*.62,T.h-6,2.6,0,7);ctx.fill();ctx.fillStyle='rgba(255,246,168,.25)';ctx.beginPath();ctx.arc(T.w*.62,T.h-6,4,0,7);ctx.fill()});
    lay(.55,()=>{ctx.fillStyle=C.far;for(const b of B.far)if(b.r<.35){ctx.beginPath();ctx.ellipse(b.x,6.2,b.w*.6,b.h*.25,0,0,Math.PI);ctx.fill()}
      ctx.fillStyle='rgba(40,170,230,.45)';ctx.fillRect(-40,-2,T.w+120,8.2);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=.08;
      for(let y=1;y<6;y+=1.6){ctx.beginPath();for(let x=-40;x<T.w+80;x+=.5)ctx.lineTo(x,y+Math.sin(x*.8+perf*1.6+y)*.12);ctx.stroke()}});
    lay(.3,()=>{for(const m of B.mid){const x=m.x,y=m.y;ctx.strokeStyle=C.mid;ctx.lineWidth=.35;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.8,y+m.h*.6,x+.3,y+m.h+2);ctx.stroke();
      ctx.fillStyle=C.mid;for(let a=0;a<5;a++){const an=a/4*Math.PI*.9+.15;ctx.beginPath();ctx.ellipse(x+.3+Math.cos(an)*1.2,y+m.h+2+Math.sin(an)*.4-.2,1.3,.32,Math.cos(an)*.6,0,7);ctx.fill()}}})}
  else if(k==='lake'){lay(.6,()=>{for(const b of B.far){ctx.fillStyle=C.far;ctx.beginPath();ctx.moveTo(b.x-b.w,4);ctx.lineTo(b.x,4+b.h+4);ctx.lineTo(b.x+b.w,4);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.moveTo(b.x-b.w*.22,4+(b.h+4)*.78);ctx.lineTo(b.x,4+b.h+4);ctx.lineTo(b.x+b.w*.22,4+(b.h+4)*.78);ctx.fill()}
      ctx.fillStyle='rgba(60,150,220,.42)';ctx.fillRect(-40,-2,T.w+120,6);ctx.fillStyle='rgba(255,255,255,.5)';for(const d of B.dots)if(d.y<5)ctx.fillRect(d.x+Math.sin(perf+d.p)*.3,d.y*.8,.5,.06)});
    lay(.3,()=>{ctx.fillStyle=C.mid;for(const m of B.mid){for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(m.x-1.4+i*.3,m.y+i*1.3);ctx.lineTo(m.x,m.y+2+i*1.3+m.h*.3);ctx.lineTo(m.x+1.4-i*.3,m.y+i*1.3);ctx.fill()}}})}
  else if(k==='forest'){lay(.55,()=>{ctx.fillStyle=C.far;for(const b of B.far){ctx.beginPath();ctx.arc(b.x,6+b.h*.5,b.w*.45,0,7);ctx.arc(b.x+b.w*.3,4+b.h*.4,b.w*.35,0,7);ctx.fill();ctx.fillRect(b.x-.3,0,.6,6)}});
    lay(.3,()=>{for(const m of B.mid){ctx.fillStyle='rgba(70,45,30,.35)';ctx.fillRect(m.x-.3,m.y,.6,m.h+1.5);ctx.fillStyle=C.mid;ctx.beginPath();ctx.arc(m.x,m.y+m.h+2.2,1.8,0,7);ctx.arc(m.x+1.2,m.y+m.h+1.4,1.3,0,7);ctx.arc(m.x-1.2,m.y+m.h+1.5,1.3,0,7);ctx.fill()}});
    ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=(i*T.w/6+7)%T.w,f=.05+.03*Math.sin(perf+i);const g=ctx.createLinearGradient(0,T.h,0,0);g.addColorStop(0,`rgba(255,255,200,${f*2})`);g.addColorStop(1,'rgba(255,255,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,T.h);ctx.lineTo(x+1.5,T.h);ctx.lineTo(x+7,0);ctx.lineTo(x+5,0);ctx.fill()}ctx.restore()}
  else if(k==='snow'){lay(.6,()=>{for(const b of B.far){const hh=b.h+6;ctx.fillStyle=C.far;ctx.beginPath();ctx.moveTo(b.x-b.w*1.1,0);ctx.lineTo(b.x,hh);ctx.lineTo(b.x+b.w*1.1,0);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.moveTo(b.x-b.w*.35,hh*.68);ctx.lineTo(b.x,hh);ctx.lineTo(b.x+b.w*.35,hh*.68);ctx.lineTo(b.x+b.w*.12,hh*.62);ctx.lineTo(b.x,hh*.7);ctx.lineTo(b.x-b.w*.15,hh*.6);ctx.fill()}});
    lay(.3,()=>{for(const m of B.mid){ctx.fillStyle=C.mid;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(m.x-1.3+i*.3,m.y+i*1.2);ctx.lineTo(m.x,m.y+2+i*1.2+m.h*.25);ctx.lineTo(m.x+1.3-i*.3,m.y+i*1.2);ctx.fill()}ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(m.x,m.y+4.4+m.h*.25,.25,0,7);ctx.fill()}});
    ctx.fillStyle='rgba(255,255,255,.85)';for(const d of B.dots){const y=T.h-((perf*(.8+d.r)+d.p*9)%(T.h+2));ctx.beginPath();ctx.arc(d.x+Math.sin(perf+d.p)*.6,y,.07+d.r*.07,0,7);ctx.fill()}}
  else if(k==='city'){lay(.55,()=>{for(const b of B.far){ctx.fillStyle=C.far;ctx.fillRect(b.x,-2,b.w*.7,b.h+8);ctx.fillStyle='rgba(255,220,120,.55)';
      for(let yy=1;yy<b.h+5;yy+=1.3)for(let xx=b.x+.4;xx<b.x+b.w*.7-.5;xx+=1)if(((xx*7+yy*13+b.r*10)|0)%3)ctx.fillRect(xx,yy,.45,.6)}});
    lay(.3,()=>{for(const b of B.far)if(b.r<.5){ctx.fillStyle=C.mid;ctx.fillRect(b.x+3,-2,b.w*.5,b.h*.6+4);ctx.fillStyle=`rgba(255,95,210,${.5+.4*Math.sin(perf*3+b.r*9)})`;ctx.fillRect(b.x+3.2,b.h*.6+1.2,b.w*.4,.25)}})}
  else if(k==='volcano'){lay(.7,()=>{const cx=T.w*.55;ctx.fillStyle=C.far;ctx.beginPath();ctx.moveTo(cx-26,-2);ctx.lineTo(cx-4,18);ctx.lineTo(cx+4,18);ctx.lineTo(cx+26,-2);ctx.fill();
      const gl=.6+.3*Math.sin(perf*2);ctx.fillStyle=`rgba(255,120,30,${gl})`;ctx.beginPath();ctx.moveTo(cx-4,18);ctx.lineTo(cx-2,15);ctx.lineTo(cx-.6,16.4);ctx.lineTo(cx+1,13.5);ctx.lineTo(cx+2.6,16);ctx.lineTo(cx+4,18);ctx.fill();
      ctx.fillStyle='rgba(80,60,70,.45)';for(let i=0;i<6;i++){const t=(perf*.15+i/6)%1;cloud(cx+Math.sin(i*2)*2+t*6,19+t*12,1+t*3)}});
    lay(.35,()=>{ctx.fillStyle=C.mid;for(const m of B.mid){ctx.beginPath();ctx.moveTo(m.x-2,m.y);ctx.lineTo(m.x-.6,m.y+m.h*.7);ctx.lineTo(m.x+.4,m.y+m.h*.45);ctx.lineTo(m.x+1.6,m.y+m.h*.9);ctx.lineTo(m.x+2.5,m.y);ctx.fill()}});
    for(const d of B.dots){const y=((perf*(1+d.r)+d.p*7)%(T.h+2));ctx.fillStyle=`rgba(255,${120+d.r*100|0},40,${.8-y/T.h*.6})`;ctx.fillRect(d.x+Math.sin(perf*2+d.p)*.4,y,.12,.12)}}
  else if(k==='moon'){lay(.85,()=>{const ex=T.w*.3,ey=T.h-6;ctx.fillStyle='#3b7bff';ctx.beginPath();ctx.arc(ex,ey,2.4,0,7);ctx.fill();ctx.fillStyle='#4fd17a';ctx.beginPath();ctx.ellipse(ex-.6,ey+.4,.9,.6,.4,0,7);ctx.ellipse(ex+.9,ey-.7,.7,.5,-.3,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(ex+.3,ey+1.4,1.2,.3,0,0,7);ctx.fill()});
    lay(.55,()=>{for(const b of B.far){ctx.fillStyle=C.far;ctx.beginPath();ctx.ellipse(b.x,1,b.w,b.h*.55,0,0,Math.PI);ctx.fill();ctx.fillStyle='rgba(0,0,30,.25)';ctx.beginPath();ctx.ellipse(b.x+b.w*.2,b.h*.3,b.w*.25,b.h*.07,0,0,7);ctx.fill()}})}
  else if(k==='sky'){lay(.8,()=>{const cx=T.w*.5,cy=-6;['#ff5f6d','#ffb347','#ffe14d','#6ee07a','#5fc8ff','#9b7bff'].forEach((c,i)=>{ctx.strokeStyle=c;ctx.globalAlpha=.45;ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(cx,cy,30-i*1.1,0,Math.PI);ctx.stroke()});ctx.globalAlpha=1});
    lay(.55,()=>{ctx.fillStyle=C.far;for(const b of B.far)cloud(b.x+((perf*.3)%8),3+b.h*1.5,1.2+b.r*1.6)});
    lay(.3,()=>{ctx.fillStyle=C.mid;for(const m of B.mid)cloud(m.x,m.y+m.h+1,1+m.r)})}
}

function txt(s,x,y,size,col,align='center',stroke){ctx.save();ctx.translate(x,y);ctx.scale(1,-1);ctx.font=`${size*40}px 'Lilita One',sans-serif`;ctx.scale(1/40,1/40);ctx.textAlign=align;ctx.textBaseline='middle';
  if(stroke){ctx.lineWidth=stroke*40;ctx.strokeStyle='#2a1840';ctx.lineJoin='round';ctx.strokeText(s,0,0)}ctx.fillStyle=col;ctx.fillText(s,0,0);ctx.restore()}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function drawDecor(d){if(d.t==='prop'){drawProp(d);return}
  if(d.t==='sign'){const x=d.x-d.w/2,y=d.y-d.h/2;
    ctx.fillStyle='rgba(42,24,64,.18)';rr(x+.15,y-.18,d.w,d.h,.3);ctx.fill();
    ctx.fillStyle='#fff3d6';rr(x,y,d.w,d.h,.3);ctx.fill();ctx.lineWidth=.14;ctx.strokeStyle='#ff6aa8';ctx.stroke();
    let tx=d.x;if(d.ic){tx=d.x+.45;ctx.save();ctx.translate(x+.8,d.y);ctx.strokeStyle='#22c67e';ctx.lineWidth=.13;ctx.lineCap='round';
      if(d.ic==='rope'){ctx.beginPath();ctx.moveTo(.3,.75);ctx.quadraticCurveTo(-.2,.1,-.1,-.25);ctx.stroke();ctx.fillStyle='#22d68a';rr(-.35,-.6,.5,.45,.12);ctx.fill()}
      else{ctx.fillStyle='#22d68a';rr(-.05,-.35,.45,.45,.12);ctx.fill();ctx.beginPath();ctx.moveTo(.47,-.75);ctx.lineTo(.47,.75);ctx.stroke();ctx.strokeStyle='#2a1840';ctx.beginPath();ctx.moveTo(.18,.3);ctx.lineTo(.18,.7);ctx.moveTo(.05,.55);ctx.lineTo(.18,.72);ctx.lineTo(.31,.55);ctx.stroke()}
      ctx.restore()}
    const n=d.l.length;d.l.forEach((s,i)=>{const t=Tx(s);ctx.font="22px 'Lilita One',sans-serif";const mw=(d.w-(d.ic?1.1:.35))/ (ctx.measureText(t).width/40);txt(t,tx,d.y+(n-1)*.3-i*.6,Math.min(.55,mw),'#2a1840')})}
  else if(d.t==='arrow'){ctx.fillStyle='rgba(255,255,255,.28)';rr(d.x-1,d.y-1.3,2,2.6,.3);ctx.fill();ctx.lineWidth=.1;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.stroke();
    ctx.save();ctx.translate(d.x,d.y);ctx.scale(1,d.d);const k=(perf*1.5)%1;ctx.globalAlpha=.9;ctx.fillStyle='#fff';
    ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(.7,.2);ctx.lineTo(.25,.2);ctx.lineTo(.25,-.9);ctx.lineTo(-.25,-.9);ctx.lineTo(-.25,.2);ctx.lineTo(-.7,.2);ctx.closePath();ctx.fill();
    ctx.globalAlpha=.5*(1-k);ctx.translate(0,k*.6);ctx.fill();ctx.restore()}
  else if(d.t==='clock'){const x=d.x-2,y=d.y-1;ctx.fillStyle='rgba(42,31,74,.85)';rr(x,y,4,2,.35);ctx.fill();ctx.lineWidth=.12;ctx.strokeStyle='#8bffd9';ctx.stroke();
    const t=state==='race'||state==='result'?raceT:0,m=Math.floor(t/60),s=Math.floor(t%60);txt((m<10?'0':'')+m+':'+(s<10?'0':'')+s,d.x,d.y,1.05,'#8bffd9')}
  else if(d.t==='tank'){const x=d.x,y=d.y;ctx.fillStyle='#5b4d8a';rr(x-.8,y,1.6,.35,.1);ctx.fill();rr(x-.8,y+2.65,1.6,.35,.1);ctx.fill();
    ctx.fillStyle='rgba(180,255,230,.45)';rr(x-.65,y+.35,1.3,2.3,.15);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=.07;ctx.stroke();
    const b=Math.sin(perf*2+x)*.12;ctx.save();ctx.translate(x,y+1.4+b);ctx.rotate(Math.sin(perf+x)*.2);ctx.fillStyle='#22d68a';rr(-.3,-.3,.6,.6,.14);ctx.fill();ctx.fillStyle='#2a1840';ctx.fillRect(-.14,0,.08,.13);ctx.fillRect(.06,0,.08,.13);ctx.restore();
    ctx.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<3;i++){const k=(perf*.6+i/3+x)%1;ctx.beginPath();ctx.arc(x-.3+i*.3,y+.5+k*2,.07,0,7);ctx.fill()}}
  else if(d.t==='poster'){const x=d.x-1.8,y=d.y-1.4;ctx.fillStyle='rgba(255,255,255,.75)';rr(x,y,3.6,2.8,.2);ctx.fill();ctx.strokeStyle='#ff6aa8';ctx.lineWidth=.1;ctx.stroke();
    ctx.strokeStyle='#4f7bff';ctx.lineWidth=.09;ctx.beginPath();ctx.moveTo(x+.4,y+.7);ctx.bezierCurveTo(x+1.2,y+2.4,x+2,y-.2,x+3.2,y+1.6);ctx.stroke();
    txt(Tx('FORMULA'),d.x,d.y+.95,.42,'#2a1840');txt(Tx('GELATINA'),d.x,d.y+.45,.42,'#ff3d8b')}
}

/* --- elementi della pista --- */
function drawSpikes(){const hz=T.hazard||'spike';
  for(const z of T.spikes){const w=z[1]-z[0],h=z[3]-z[2]+.15;
    if(hz==='water'||hz==='lava'){const top=z[3]+.15,lava=hz==='lava';
      ctx.fillStyle=lava?'#ff5a1f':'rgba(40,160,255,.85)';ctx.beginPath();ctx.moveTo(z[0],z[2]);
      for(let x=z[0];x<=z[1]+.01;x+=.25)ctx.lineTo(x,top+Math.sin(x*2.2+perf*(lava?2:3))*.09);ctx.lineTo(z[1],z[2]);ctx.closePath();ctx.fill();
      ctx.strokeStyle=lava?'#ffd23f':'rgba(255,255,255,.9)';ctx.lineWidth=.08;ctx.beginPath();for(let x=z[0];x<=z[1]+.01;x+=.25)ctx.lineTo(x,top+Math.sin(x*2.2+perf*(lava?2:3))*.09);ctx.stroke();
      if(lava){ctx.fillStyle='rgba(255,220,80,.9)';for(let i=0;i<w;i+=1.3){const t=(perf*.8+i*.37)%1;ctx.beginPath();ctx.arc(z[0]+i+.4,top-.2+t*.5,.09*(1-t)+.02,0,7);ctx.fill()}}
      else{ctx.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<w;i+=1.6){ctx.fillRect(z[0]+i+((perf*.6+i)%1.2),top-.25,.35,.05)}}
      continue}
    const n=Math.max(2,Math.round(w/.55)),sw=w/n;
    const col={spike:['#f4f6ff','#ff4d8b','#ff4d6d'],ice:['#e8fbff','#7cc8ff','#9fdcff'],thorn:['#4caf50','#1b5e20','#2e7d32'],crystal:['#c8fbff','#3ad1ff','#7f6bff'],bolt:['#fff6a8','#ffb300','#ffe14d']}[hz]||['#f4f6ff','#ff4d8b','#ff4d6d'];
    ctx.fillStyle=col[2];ctx.fillRect(z[0],z[2],w,.14);
    for(let i=0;i<n;i++){const x=z[0]+i*sw,hh=hz==='crystal'?h*(.7+.3*((i*7)%3)/2):h;ctx.beginPath();ctx.moveTo(x+.04,z[2]+.1);
      if(hz==='bolt'){ctx.lineTo(x+sw*.35,z[2]+hh*.55);ctx.lineTo(x+sw*.6,z[2]+hh*.45);ctx.lineTo(x+sw/2,z[2]+hh)}else ctx.lineTo(x+sw/2,z[2]+hh);
      ctx.lineTo(x+sw-.04,z[2]+.1);ctx.closePath();ctx.fillStyle=col[0];ctx.fill();ctx.lineWidth=.06;ctx.strokeStyle=col[1];ctx.stroke()}
    if(hz==='bolt'||hz==='crystal'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=hz==='bolt'?`rgba(255,230,80,${.15+.15*Math.sin(perf*12)})`:'rgba(120,220,255,.12)';ctx.fillRect(z[0],z[2],w,h+.3);ctx.restore()}}}

function drawProp(d){const x=d.x,y=d.y;ctx.save();
  switch(d.k){
  case 'palm':ctx.strokeStyle='#8a5a2b';ctx.lineWidth=.32;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.6,y+1.4,x+.25,y+2.8);ctx.stroke();ctx.fillStyle='#2fae4f';
    for(let a=0;a<5;a++){const an=a/4*Math.PI*.9+.15;ctx.beginPath();ctx.ellipse(x+.25+Math.cos(an)*.9,y+2.8+Math.sin(an)*.3-.15,1,.24,Math.cos(an)*.6+Math.sin(perf+a)*.05,0,7);ctx.fill()}
    ctx.fillStyle='#7a4a20';ctx.beginPath();ctx.arc(x+.1,y+2.65,.16,0,7);ctx.arc(x+.42,y+2.62,.16,0,7);ctx.fill();break;
  case 'shell':ctx.fillStyle='#ffb3c7';ctx.beginPath();ctx.moveTo(x-.35,y);ctx.arc(x,y,.35,Math.PI,0,true);ctx.fill();ctx.strokeStyle='#e0708f';ctx.lineWidth=.04;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+i*.14,y+.32);ctx.stroke()}break;
  case 'reed':ctx.strokeStyle='#4f8a3c';ctx.lineWidth=.07;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+i*.25,y);ctx.quadraticCurveTo(x+i*.25+.15,y+.9,x+i*.25+Math.sin(perf+i)*.1,y+1.8+i*.2);ctx.stroke()}ctx.fillStyle='#7a4a20';ctx.fillRect(x+.2,y+1.3,.12,.45);break;
  case 'lily':ctx.fillStyle='#4caf50';ctx.beginPath();ctx.ellipse(x,y+.06,.55,.12,0,0,7);ctx.fill();ctx.fillStyle='#ff9ad5';for(let a=0;a<5;a++){ctx.beginPath();ctx.ellipse(x+Math.cos(a*1.26)*.13,y+.28+Math.sin(a*1.26)*.06,.12,.2,a*1.26,0,7);ctx.fill()}break;
  case 'mushroom':ctx.fillStyle='#fff2d9';ctx.fillRect(x-.18,y,.36,.7);ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.ellipse(x,y+.75,.7,.45,0,0,Math.PI);ctx.fill();ctx.fillStyle='#fff';[[-.3,.95],[.2,1.05],[.05,.85]].forEach(([a,b])=>{ctx.beginPath();ctx.arc(x+a,y+b,.08,0,7);ctx.fill()});break;
  case 'bush':ctx.fillStyle='#3e9d4a';ctx.beginPath();ctx.arc(x-.4,y+.35,.45,0,7);ctx.arc(x+.3,y+.4,.5,0,7);ctx.arc(x,y+.7,.45,0,7);ctx.fill();ctx.fillStyle='#ff5f8a';ctx.beginPath();ctx.arc(x+.2,y+.75,.08,0,7);ctx.arc(x-.35,y+.5,.08,0,7);ctx.fill();break;
  case 'snowman':ctx.fillStyle='#fff';ctx.strokeStyle='#b9cbe8';ctx.lineWidth=.05;[[0,.45,.45],[0,1.15,.33],[0,1.66,.24]].forEach(([a,b,r])=>{ctx.beginPath();ctx.arc(x+a,y+b,r,0,7);ctx.fill();ctx.stroke()});
    ctx.fillStyle='#ff8a1f';ctx.beginPath();ctx.moveTo(x+.12,y+1.66);ctx.lineTo(x+.45,y+1.62);ctx.lineTo(x+.12,y+1.6);ctx.fill();ctx.fillStyle='#2a1840';ctx.fillRect(x-.2,y+1.88,.4,.08);ctx.fillRect(x-.12,y+1.9,.24,.3);break;
  case 'pine':ctx.fillStyle='#2f6e5a';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x-.8+i*.2,y+.3+i*.55);ctx.lineTo(x,y+1.2+i*.55);ctx.lineTo(x+.8-i*.2,y+.3+i*.55);ctx.fill()}ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x-.25,y+2.15);ctx.lineTo(x,y+2.4);ctx.lineTo(x+.25,y+2.15);ctx.fill();ctx.fillStyle='#6b4a2a';ctx.fillRect(x-.1,y,.2,.32);break;
  case 'lamp':ctx.fillStyle='#3a3f5c';ctx.fillRect(x-.06,y,.12,2.6);ctx.fillRect(x-.06,y+2.5,.5,.1);ctx.fillStyle='#ffe58a';ctx.beginPath();ctx.arc(x+.45,y+2.4,.16,0,7);ctx.fill();
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,230,140,.18)';ctx.beginPath();ctx.moveTo(x+.45,y+2.4);ctx.lineTo(x-.3,y);ctx.lineTo(x+1.2,y);ctx.fill();ctx.restore();break;
  case 'hydrant':ctx.fillStyle='#ff3d5a';rr(x-.18,y,.36,.6,.08);ctx.fill();ctx.beginPath();ctx.arc(x,y+.6,.18,0,Math.PI);ctx.fill();ctx.fillRect(x-.28,y+.32,.56,.12);break;
  case 'rock':ctx.fillStyle='#5a2e26';ctx.beginPath();ctx.moveTo(x-.7,y);ctx.lineTo(x-.5,y+.5);ctx.lineTo(x,y+.7);ctx.lineTo(x+.6,y+.45);ctx.lineTo(x+.75,y);ctx.fill();ctx.fillStyle='rgba(255,140,40,.7)';ctx.fillRect(x-.2,y+.2,.4,.06);break;
  case 'vent':ctx.fillStyle='#4a2622';ctx.beginPath();ctx.moveTo(x-.5,y);ctx.lineTo(x-.15,y+.5);ctx.lineTo(x+.15,y+.5);ctx.lineTo(x+.5,y);ctx.fill();ctx.fillStyle='rgba(120,110,120,.35)';for(let i=0;i<3;i++){const t=(perf*.5+i/3)%1;ctx.beginPath();ctx.arc(x+Math.sin(t*6)*.2,y+.6+t*2,.15+t*.4,0,7);ctx.fill()}break;
  case 'flag':ctx.fillStyle='#ccd';ctx.fillRect(x-.04,y,.08,2);ctx.fillStyle='#ff5fa8';ctx.beginPath();ctx.moveTo(x+.04,y+2);ctx.lineTo(x+.9,y+1.75+Math.sin(perf*2)*.03);ctx.lineTo(x+.04,y+1.5);ctx.fill();break;
  case 'antenna':ctx.strokeStyle='#ccd';ctx.lineWidth=.08;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+1.2);ctx.stroke();ctx.fillStyle='#dfe4ff';ctx.beginPath();ctx.ellipse(x,y+1.4,.5,.2,-.5,0,Math.PI);ctx.fill();ctx.fillStyle=`rgba(255,80,80,${.5+.5*Math.sin(perf*5)})`;ctx.beginPath();ctx.arc(x+.2,y+1.8,.08,0,7);ctx.fill();break;
  case 'star':{const yy=y+1.2+Math.sin(perf*2+x)*.15;ctx.fillStyle='#ffe14d';ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.16:.38;ctx.lineTo(x+Math.cos(a)*r,yy+Math.sin(a)*r)}ctx.fill();break}
  case 'balloon':{const yy=y+1.8+Math.sin(perf*1.5+x)*.12;ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(x,y+.2);ctx.lineTo(x,yy-.4);ctx.stroke();ctx.fillStyle=['#ff5f8a','#5fc8ff','#ffe14d'][Math.abs(x|0)%3];ctx.beginPath();ctx.ellipse(x,yy,.32,.4,0,0,7);ctx.fill();break}
  }ctx.restore()}

function drawPads(){for(const p of T.pads){const w=p.x1-p.x0;
  if(p.t==='b'){const sq=Math.max(0,p.anim||0);p.anim=(p.anim||0)-.05;
    ctx.fillStyle='#b3105a';rr(p.x0,p.y,w,.22,.08);ctx.fill();
    ctx.strokeStyle='#ffd1e6';ctx.lineWidth=.08;ctx.beginPath();const top=p.y+.5+sq*.6;for(let i=0;i<=6;i++){const yy=p.y+.2+(top-p.y-.2)*i/6;ctx.lineTo(p.x0+.3+(i%2)*(w-.6),yy)}ctx.stroke();
    ctx.fillStyle='#ff3d8b';rr(p.x0-.1,top,w+.2,.24,.1);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(p.x0+.1,top+.15,w-.2,.05)}
  else{ctx.save();ctx.beginPath();ctx.rect(p.x0,p.y-.02,w,.2);ctx.clip();ctx.fillStyle='#0b6f9c';ctx.fillRect(p.x0,p.y-.02,w,.2);
    ctx.fillStyle='#7ff6ff';const k=(perf*2.5)%1;for(let x=-1;x<w+1;x+=.6){const xx=p.d>0?p.x0+x+k*.6:p.x1-x-k*.6;ctx.beginPath();ctx.moveTo(xx,p.y);ctx.lineTo(xx+.25*p.d,p.y+.09);ctx.lineTo(xx,p.y+.18);ctx.lineTo(xx-.12*p.d,p.y+.18);ctx.lineTo(xx+.13*p.d,p.y+.09);ctx.lineTo(xx-.12*p.d,p.y);ctx.fill()}
    ctx.restore();ctx.fillStyle='rgba(127,246,255,.25)';ctx.fillRect(p.x0,p.y+.18,w,.5)}}}
function drawPortals(){for(const o of (T.ow||[])){const x=o[0],y0=o[1],y1=o[2],d=o[3],h=y1-y0,t=perf;
  const g=ctx.createLinearGradient(x-.9*d,0,x,0);g.addColorStop(0,'rgba(120,240,255,0)');g.addColorStop(1,'rgba(120,240,255,.55)');ctx.fillStyle=g;ctx.fillRect(Math.min(x,x-.9*d),y0,.9,h);
  ctx.fillStyle='#7ff6ff';ctx.fillRect(x-.06,y0,.12,h);ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x-.02,y0,.04,h);
  ctx.strokeStyle='#ffd23f';ctx.lineWidth=.14;ctx.lineCap='round';ctx.lineJoin='round';
  for(let k=0;k<3;k++){const yy=y0+h*(k+.5)/3,xx=x-d*(.75-((t*1.6+k*.33)%1)*.6);ctx.beginPath();ctx.moveTo(xx-.22*d,yy+.28);ctx.lineTo(xx+.08*d,yy);ctx.lineTo(xx-.22*d,yy-.28);ctx.stroke()}}}
function drawGate(){const x=T.gate?T.gate[0]:TR.cl[0][0],y0=T.gate?T.gate[1]:2,y1=T.gate?T.gate[2]:10,n=Math.round((y1-y0)/.45);
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i+j)%2?'#2a1840':'#fff';ctx.fillRect(x-.45+j*.45,y0+i*(y1-y0)/n,.45,(y1-y0)/n)}
  ctx.fillStyle='rgba(42,31,74,.9)';rr(x-1.7,7.4,1.15,1.3,.25);ctx.fill();ctx.strokeStyle='#8bffd9';ctx.lineWidth=.08;ctx.stroke();
  const l=player?Math.min(K.LAPS,Math.max(0,player.lap)):0;txt(l+'/'+K.LAPS,x-1.12,8.05,.62,'#fff')}

/* --- slime a cubo --- */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=f<0?0:255,k=Math.abs(f);r=Math.round(r+(t-r)*k);g=Math.round(g+(t-g)*k);b=Math.round(b+(t-b)*k);return`rgb(${r},${g},${b})`}
/* --- skin degli slime (coordinate come nella tavola: cubo da -48 a 48, y verso il basso) --- */
const SK_INK='#1d1030',dk=c=>shade(c,-.5);
const SKINS=[
 {n:'Fragola',c:'#ff3d7f',v:300},{n:'Menta',c:'#22d68a',v:250},{n:'Limone',c:'#ffc92a',v:340},{n:'Mirtillo',c:'#3f6bff',v:210},{n:'Arancia',c:'#ff8420',v:280},{n:'Uva',c:'#9b4dff',v:190},
 {n:'Micio',c:'#ff9a3c',v:360,back:[['p','M-44 -30 L-38 -72 L-12 -46Z','#ff9a3c',dk('#ff9a3c'),6],['p','M44 -30 L38 -72 L12 -46Z','#ff9a3c',dk('#ff9a3c'),6],['p','M-36 -40 L-34 -60 L-20 -46Z','#ffc6d9'],['p','M36 -40 L34 -60 L20 -46Z','#ffc6d9']],
   over:[['l','M-30 -20 q8 4 0 10 M30 -44 q8 4 0 10',shade('#ff9a3c',-.25),5]],top:[['p','M8 8 l-5 -4 h10z','#ff5a8c'],['l','M-22 10 h-26 M-22 16 h-24 M38 10 h26 M38 16 h24',SK_INK,2.5]]},
 {n:'Diavoletto',c:'#ff3d4f',v:170,back:[['p','M-30 -44 q-10 -26 -28 -26 q14 10 12 30z','#2a1840'],['p','M30 -44 q10 -26 28 -26 q-14 10 -12 30z','#2a1840'],['l','M46 30 q34 0 26 -26 l-8 6 l12 -2','#2a1840',5]],
   top:[['l','M-22 -18 l18 8 M38 -18 l-18 8',SK_INK,5]]},
 {n:'Angioletto',c:'#ffe9a8',v:390,back:[['p','M-48 -4 q-40 -30 -36 10 q-14 8 -2 18 q20 6 38 -6z','#fff','#d7c8e6',4],['p','M48 -4 q40 -30 36 10 q14 8 2 18 q-20 6 -38 -6z','#fff','#d7c8e6',4],['e',0,-66,30,8,null,'#ffc21a',7]]},
 {n:'Pirata',c:'#3f6bff',v:200,back:[['l','M48 -36 q18 6 14 26 M48 -36 q24 -2 26 14','#e8293f',7]],
   over:[['p','M-50 -30 q50 -40 100 0 l0 -14 q-50 -26 -100 0z','#e8293f'],['c',-28,-40,3.5,'#fff'],['c',-4,-46,3.5,'#fff'],['c',22,-44,3.5,'#fff']],
   top:[['l','M-48 -26 L48 -12',SK_INK,3.5],['e',23,-2,13,12,SK_INK]]},
 {n:'Ninja',c:'#2c2c44',v:230,back:[['l','M44 -16 q26 -14 34 -2 M44 -10 q22 6 30 16','#e8293f',7]],over:[['r',-48,-20,96,30,0,'#f4d7b5'],['r',-48,-30,96,10,0,'#e8293f']],noMouth:1},
 {n:'Re Budino',c:'#9b4dff',v:180,back:[['p','M-34 -46 L-38 -82 L-18 -62 L0 -88 L18 -62 L38 -82 L34 -46Z','#ffc21a','#b97a00',5],['c',0,-60,6,'#ff3d8b'],['c',-24,-56,4,'#22c8ff'],['c',24,-56,4,'#22d68a']],
   top:[['l','M-8 12 q6 -6 16 0 q10 -6 16 0',SK_INK,4]]},
 {n:'Robo-Slime',c:'#9fb3c8',v:260,back:[['l','M0 -48 V-70','#5b6b80',5],['c',0,-74,8,'#ff3d8b']],
   over:[['c',-40,-40,4,'#5b6b80'],['c',40,-40,4,'#5b6b80'],['c',-40,40,4,'#5b6b80'],['c',40,40,4,'#5b6b80'],['r',-30,-22,76,34,10,'#1d2a3a']],eye:'#4fffc4'},
 {n:'Unicorno',c:'#fff0fb',v:370,back:[['p','M-6 -46 L6 -96 L18 -46Z','#ffd84a','#d4a400',4],['l','M-2 -60 l16 -4 M0 -74 l12 -3','#d4a400',3],['l','M-48 -30 q-20 10 -8 36 q-16 10 -4 26','#ff7ccb',12],['l','M-40 -46 q-14 4 -14 22','#73e2ff',10],['l','M-20 -52 q-14 0 -22 14','#a8ff8a',10]],
   top:[['l','M-22 -20 l-6 -6 M-14 -22 l-2 -8 M30 -20 l6 -6 M22 -22 l2 -8',SK_INK,3]]},
 {n:'Fragolina',c:'#ff3d57',v:350,back:[['p','M-30 -48 q14 -24 30 -6 q16 -18 30 6 q-10 6 -30 4 q-20 2 -30 -4z','#22d68a','#0f8a52',4],['l','M0 -52 v-18','#0f8a52',6]],
   over:[[-36,-28],[-20,28],[34,30],[-38,30],[40,-24],[14,36],[-8,-30]].map(([x,y])=>['e',x,y,3,4.5,'#ffe9a8'])},
 {n:'Bollicina',c:'#4fe3ff',v:330,op:.66,over:[['r',-14,-14,30,30,8,'rgba(34,200,255,.55)'],...[[-30,26,6],[-18,34,4],[30,30,7],[-34,-24,4],[38,8,5]].map(([x,y,r])=>['c',x,y,r,null,'rgba(255,255,255,.9)',2.5])]},
 {n:'Zombino',c:'#8fd16a',v:160,back:[['l','M-36 -46 q4 -14 14 -8 q4 -12 14 -4','#5a8a3c',5]],over:[['l','M26 -30 l14 14 M30 -28 l-4 4 M36 -22 l-4 4 M-40 24 h18 M-36 20 v8 M-28 20 v8','#5a2a5a',3]]},
 {n:'Apetta',c:'#ffc92a',v:380,back:[['e',-30,-58,18,11,'#e6f9ff','#a5d8f0',3,-25],['e',30,-58,18,11,'#e6f9ff','#a5d8f0',3,25],['l','M-10 -48 q-6 -18 -16 -20 M18 -48 q6 -18 16 -20',SK_INK,4],['c',-26,-68,5,SK_INK],['c',34,-68,5,SK_INK]],
   over:[['r',-48,22,96,10,0,'rgba(29,16,48,.85)'],['r',-48,38,96,7,0,'rgba(29,16,48,.85)']]},
 {n:'Astronauta',c:'#ff8420',v:280,back:[['r',-22,58,44,12,5,'#e8f4ff','#9fb3c8',3]],top:[['c',0,-2,66,'rgba(200,240,255,.28)','#e8f4ff',6],['l','M-36 -54 a66 66 0 0 1 30 -12','#fff',7]]},
 {n:'Chef Gelée',c:'#ff7ccb',v:240,back:[['r',-30,-62,60,18,4,'#fff','#d7c8e6',4],['c',-20,-74,16,'#fff','#d7c8e6',4],['c',20,-74,16,'#fff','#d7c8e6',4],['c',0,-84,18,'#fff','#d7c8e6',4]],
   top:[['p','M8 12 q-10 -8 -18 4 q10 2 18 -2 q8 4 18 2 q-8 -12 -18 -4z',SK_INK]]},
 {n:'Ranocchio',c:'#22d68a',v:200,eyes:[-.24,.24,.47],back:[['c',-24,-46,20,'#22d68a',dk('#22d68a'),6],['c',24,-46,20,'#22d68a',dk('#22d68a'),6]]},
 {n:'Galattico',c:'#2f3fb8',v:220,over:[...[[-30,-26],[30,-34],[-36,30],[24,34],[38,6],[-6,38]].map(([x,y],i)=>['p',`M${x} ${y-6} L${x+1.8} ${y-1.8} L${x+6} ${y} L${x+1.8} ${y+1.8} L${x} ${y+6} L${x-1.8} ${y+1.8} L${x-6} ${y} L${x-1.8} ${y-1.8}Z`,i%2?'#ffe066':'#fff']),['c',-20,14,5,'rgba(255,158,203,.8)']]}
];
const PCACHE={};const P2=d=>PCACHE[d]||(PCACHE[d]=new Path2D(d));
function drawOps(ops,dir){if(!ops)return;ctx.save();ctx.scale(.01*dir,-.01);ctx.lineCap='round';ctx.lineJoin='round';
  for(const o of ops){const t=o[0];let fill,stroke,lw;
    if(t==='p'){[,,fill,stroke,lw]=o;const p=P2(o[1]);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke(p)}continue}
    if(t==='l'){ctx.strokeStyle=o[2];ctx.lineWidth=o[3];ctx.stroke(P2(o[1]));continue}
    ctx.beginPath();
    if(t==='c'){ctx.arc(o[1],o[2],o[3],0,7);[fill,stroke,lw]=[o[4],o[5],o[6]]}
    else if(t==='e'){ctx.ellipse(o[1],o[2],o[3],o[4],(o[8]||0)*Math.PI/180,0,7);[fill,stroke,lw]=[o[5],o[6],o[7]]}
    else if(t==='r'){const [,x,y,w,h,r]=o;if(r){ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}else ctx.rect(x,y,w,h);[fill,stroke,lw]=[o[6],o[7],o[8]]}
    if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
  ctx.restore()}

const SLIMES=SKINS;
function drawCube(v,x,y,ang,dir,col,alpha=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha=alpha;
  const sy=Math.max(.55,1+v.sq-(v.bob||0)),sx=1/Math.sqrt(sy);ctx.translate(0,-.45*(1-sy));if(v.jig>.01)ctx.transform(1,0,Math.sin(perf*32)*v.jig*.28,1,0,0);ctx.scale(sx*(1+(v.jig||0)*.06*Math.sin(perf*32+1.5)),sy);
  const s=.48,sk=v.skin||SKINS[0];
  drawOps(sk.back,dir);
  ctx.fillStyle='rgba(42,24,64,.22)';rr(-s+.04,-s-.07,2*s,2*s,.2);ctx.fill();
  const g=ctx.createLinearGradient(0,s,0,-s);g.addColorStop(0,shade(col,.32));g.addColorStop(.45,col);g.addColorStop(1,shade(col,-.28));
  ctx.save();if(sk.op)ctx.globalAlpha*=sk.op;ctx.fillStyle=g;rr(-s,-s,2*s,2*s,.2);ctx.fill();ctx.restore();
  ctx.save();rr(-s,-s,2*s,2*s,.2);ctx.clip();drawOps(sk.over,dir);ctx.restore();
  rr(-s,-s,2*s,2*s,.2);ctx.lineWidth=.07;ctx.strokeStyle=shade(col,-.5);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.55)';rr(-s+.1,s-.24,.34,.12,.06);ctx.fill();ctx.beginPath();ctx.arc(-s+.53,s-.18,.05,0,7);ctx.fill();
  drawFace(v,dir,sk);
  drawOps(sk.top,dir);if(v.outfit)drawOps(v.outfit.ops,dir);
  ctx.restore();
}
/* --- smorfie --- */
const INK='#1d1030';
function eyeArc(x,y,up){ctx.beginPath();ctx.moveTo(x-.09,y-.03*up);ctx.quadraticCurveTo(x,y+.09*up,x+.09,y-.03*up);ctx.stroke()}
function drawFace(v,dir,sk={}){
  const f=v.face||'normal',ex=dir*.1,blink=(v.blink%3.6)<.12&&(f==='normal'||f==='grit'),lk=v.look*.04;
  ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.fillStyle=INK;ctx.lineWidth=.05;
  const L=sk.eyes?sk.eyes[0]:ex-.15,R=sk.eyes?sk.eyes[1]:ex+.15,Y=sk.eyes?sk.eyes[2]:.06;
  const white=(rx,ry)=>{ctx.fillStyle=sk.eye||'#fff';for(const o of[L,R]){ctx.beginPath();ctx.ellipse(o,Y,rx,ry,0,0,7);ctx.fill()}ctx.fillStyle=INK};
  const pup=(r,dx=dir*.04,dy=lk)=>{for(const o of[L,R]){ctx.beginPath();ctx.ellipse(o+dx,Y-.02+dy,r,r*1.3,0,0,7);ctx.fill()}};
  const blush=()=>{ctx.fillStyle='rgba(255,90,140,.45)';for(const o of[L-.1,R+.1]){ctx.beginPath();ctx.ellipse(o,-.1,.07,.04,0,0,7);ctx.fill()}ctx.fillStyle=INK};
  const mouthOpen=(w,h,y=-.2,tongue=true)=>{ctx.beginPath();ctx.ellipse(ex,y,w,h,0,0,7);ctx.fill();if(tongue){ctx.fillStyle='#ff6f9c';ctx.beginPath();ctx.ellipse(ex,y-h*.45,w*.6,h*.4,0,0,7);ctx.fill();ctx.fillStyle=INK}};
  const grin=(w,y=-.17)=>{ctx.beginPath();ctx.moveTo(ex-w,y);ctx.quadraticCurveTo(ex,y-w*1.3,ex+w,y);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(ex-w*.7,y-.035,w*1.4,.03);ctx.fillStyle=INK};
  switch(f){
    case'open':white(.11,.15);pup(.05);mouthOpen(.06,.07);break;
    case'wee':ctx.lineWidth=.055;eyeArc(L,Y,1);eyeArc(R,Y,1);blush();grin(.14,-.13);break;
    case'effort':ctx.lineWidth=.05;for(const [o,s] of[[L,1],[R,-1]]){ctx.beginPath();ctx.moveTo(o-.08*s,Y+.07);ctx.lineTo(o+.06*s,Y);ctx.lineTo(o-.08*s,Y-.07);ctx.stroke()}
      ctx.fillStyle='#fff';ctx.fillRect(ex-.12,-.24,.24,.09);ctx.strokeRect(ex-.12,-.24,.24,.09);ctx.beginPath();ctx.moveTo(ex-.12,-.195);ctx.lineTo(ex+.12,-.195);ctx.lineWidth=.025;ctx.stroke();
      ctx.fillStyle='rgba(120,200,255,.9)';ctx.beginPath();ctx.ellipse(ex+dir*.33,.28,.04,.06,0,0,7);ctx.fill();break;
    case'scared':white(.12,.16);pup(.03,0,0);ctx.beginPath();for(let i=0;i<=6;i++)ctx.lineTo(ex-.13+i*.043,-.2+(i%2?.03:-.03));ctx.stroke();break;
    case'surprised':white(.12,.15);pup(.045,0,0);ctx.beginPath();ctx.ellipse(ex,-.2,.05,.06,0,0,7);ctx.fill();break;
    case'dizzy':ctx.lineWidth=.045;for(const o of[L,R]){ctx.beginPath();ctx.moveTo(o-.07,Y-.07);ctx.lineTo(o+.07,Y+.07);ctx.moveTo(o-.07,Y+.07);ctx.lineTo(o+.07,Y-.07);ctx.stroke()}
      ctx.beginPath();for(let i=0;i<=6;i++)ctx.lineTo(ex-.13+i*.043,-.2+(i%2?.025:-.025));ctx.stroke();break;
    case'swirl':ctx.lineWidth=.03;for(const o of[L,R]){ctx.beginPath();for(let a=0;a<12;a+=.4){const r=.012*a;ctx.lineTo(o+Math.cos(a+perf*8)*r,Y+Math.sin(a+perf*8)*r)}ctx.stroke()}
      ctx.lineWidth=.04;ctx.beginPath();ctx.arc(ex,-.24,.06,.2*Math.PI,.8*Math.PI,false);ctx.stroke();break;
    case'grit':white(.1,blink?.02:.11);if(!blink)pup(.05);ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(L-.1,Y+.17);ctx.lineTo(L+.08,Y+.11);ctx.moveTo(R+.1,Y+.17);ctx.lineTo(R-.08,Y+.11);ctx.stroke();grin(.12);break;
    case'happy':ctx.lineWidth=.055;eyeArc(L,Y,1);eyeArc(R,Y,1);blush();ctx.beginPath();ctx.arc(ex,-.12,.13,Math.PI,2*Math.PI,false);ctx.closePath();ctx.fill();ctx.fillStyle='#ff6f9c';ctx.beginPath();ctx.ellipse(ex,-.2,.06,.035,0,0,7);ctx.fill();break;
    case'sad':white(.1,.12);pup(.045,0,-.03);ctx.lineWidth=.04;ctx.beginPath();ctx.moveTo(L-.1,Y+.12);ctx.lineTo(L+.07,Y+.17);ctx.moveTo(R+.1,Y+.12);ctx.lineTo(R-.07,Y+.17);ctx.stroke();
      ctx.lineWidth=.045;ctx.beginPath();ctx.arc(ex,-.3,.08,.2*Math.PI,.8*Math.PI,false);ctx.stroke();ctx.fillStyle='rgba(120,200,255,.9)';ctx.beginPath();ctx.ellipse(L-.03,Y-.15,.03,.05,0,0,7);ctx.fill();break;
    case'taunt':white(.1,.12);ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(L+dir*.03,Y-.01,.05,.065,0,0,7);ctx.fill();ctx.lineWidth=.05;eyeArc(R,Y-.02,1);
      ctx.lineWidth=.045;ctx.beginPath();ctx.moveTo(ex-.11,-.17);ctx.lineTo(ex+.11,-.17);ctx.stroke();ctx.fillStyle='#ff6f9c';ctx.beginPath();ctx.ellipse(ex+dir*.03,-.23,.06,.07,0,0,7);ctx.fill();break;
    default:white(.1,blink?.02:.13);if(!blink)pup(.055);ctx.lineWidth=.045;ctx.beginPath();ctx.arc(ex,-.1,.08,1.2*Math.PI,1.8*Math.PI,false);ctx.stroke();
  }
}
function setFace(r,f,t){r.face=f;r.faceT=t}
function autoFace(r){
  if(r.faceT>0)return;const dead=r.me?r.dead>0:r.dead;
  if(r.stun>0){r.face='swirl';return}
  if(state==='result'&&r.fin){r.face=r.place===1?'happy':r.place<=3?'wee':'sad';return}
  if(r.mode==='rope')r.face='wee';else if(r.mode==='wall')r.face='effort';
  else if(r.mode==='air')r.face=(r.vy<-11?'scared':'open');
  else if(r.boostT>0||(Math.abs(r.vx||0)>10))r.face='grit';else r.face='normal';
}
/* --- versi (voce sintetizzata, ogni slime ha il suo timbro) --- */
const VOW={a:[800,1250],e:[480,1850],i:[320,2350],o:[480,850],u:[340,750],n:[280,1300]};
function syll(base,v,t0,d,f0,f1,vol){const a=AC,o=a.createOscillator(),g=a.createGain(),m=a.createGain();o.type='sawtooth';
  o.frequency.setValueAtTime(base*f0,t0);o.frequency.exponentialRampToValueAtTime(base*f1,t0+d);
  const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=7;lg.gain.value=base*.03;lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.02);g.gain.setValueAtTime(vol,t0+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
  o.connect(g);for(const fr of VOW[v]){const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=6;g.connect(bp).connect(m)}
  m.gain.value=2.2;m.connect(BUS);o.start(t0);lfo.start(t0);o.stop(t0+d+.05);lfo.stop(t0+d+.05)}
const CALLS={
  hop:[['u',.09,1,1.4]],wee:[['i',.45,1.1,1.9]],yay:[['i',.13,1.1,1.3],['u',.3,1.2,1.7]],hnn:[['n',.12,.8,.75],['n',.16,.85,.7]],
  oh:[['o',.18,1,1.5]],ahia:[['a',.14,1.4,1.2],['i',.1,1.3,1.25],['a',.3,1.2,.7]],aaah:[['a',.6,1.5,.6]],ops:[['o',.12,1.2,1.4],['u',.15,1.1,.8]],
  nyah:[['a',.12,1.2,1.4],['a',.22,1.3,1.1]],ehi:[['e',.12,1,1.2],['i',.18,1.3,1.1]],dai:[['a',.12,1,1.2],['i',.2,1.25,1.5]],noo:[['o',.5,1.1,.75]],evvai:[['e',.12,1,1.1],['a',.12,1.2,1.3],['i',.35,1.4,1.9]],
  giggle:[['i',.07,1.5,1.65,.05],['i',.07,1.45,1.6,.05],['i',.07,1.4,1.55,.05],['i',.12,1.5,1.8]],uhoh:[['u',.14,1.05,1.1,.06],['o',.24,.95,.7]],
  ooh:[['o',.38,.9,1.45]],lala:[['a',.11,1,1,.03],['a',.11,1.12,1.12,.03],['a',.11,1.26,1.26,.03],['a',.2,1.12,1.02]],
  wow:[['u',.09,.9,1],['a',.25,1.1,1.35]],hmm:[['n',.3,1,1.12]],grr:[['n',.28,.72,.78]]};
function voice(r,call,vol=1,cd=.3){if(muted||!AC||!r||r.vcd>0)return;let k=1;
  if(!r.me){const d=Math.hypot(r.x-cam.x,r.y-cam.y);if(d>16)return;k=.55*(1-d/18)}
  r.vcd=cd;let t=AC.currentTime+.01;const pp=r.pitch*1.22*rnd(.96,1.08);for(const [v,d,f0,f1,gap] of CALLS[call]){syll(pp,v,t,d,f0,f1,.05*vol*k);t+=d*.9+(gap||0)}}
/* --- fumetti --- */
function say(r,txt,d=1){r.bub={t:Tx(txt),l:d,d};if(r.me&&NET&&state==='race')NET.ch.send({t:'say',o:myId,txt:r.bub.t})}
function drawBubbles(s){
  ctx.font=`${15*DPR}px 'Lilita One', sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const r of racers){if(!r.bub||r.hide)continue;const b=r.bub;const X=cv.width/2+(r.x-cam.x)*s,Y=cv.height/2-(r.y-cam.y)*s-1.55*s;
    const age=b.d-b.l,sc=Math.min(1,age*8)*(b.l<.15?b.l/.15:1);if(sc<=0)continue;
    const w=ctx.measureText(b.t).width+18*DPR,h=26*DPR;ctx.save();ctx.translate(X,Y);ctx.scale(sc,sc);ctx.rotate(Math.sin(perf*6+r.x)*.04);
    ctx.fillStyle='#fff';ctx.strokeStyle='#2a1840';ctx.lineWidth=3*DPR;ctx.beginPath();const x=-w/2,y=-h/2,rd=12*DPR;
    ctx.moveTo(x+rd,y);ctx.arcTo(x+w,y,x+w,y+h,rd);ctx.arcTo(x+w,y+h,x,y+h,rd);ctx.lineTo(6*DPR,y+h);ctx.lineTo(-2*DPR,y+h+9*DPR);ctx.lineTo(-6*DPR,y+h);ctx.arcTo(x,y+h,x,y,rd);ctx.arcTo(x,y,x+w,y,rd);ctx.closePath();
    ctx.stroke();ctx.fill();ctx.fillStyle=r.me?'#ff3d8b':shade(r.col,-.35);ctx.fillText(b.t,0,1*DPR);ctx.restore()}}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function drawRope(x,y,ax,ay,col,t){const mx=(x+ax)/2,my=(y+ay)/2,dx=ax-x,dy=ay-y,L=Math.hypot(dx,dy)||1,w=Math.sin(t*20)*.25*Math.min(1,t*4);
  const cx=mx-dy/L*w,cy=my+dx/L*w;ctx.lineCap='round';
  ctx.strokeStyle=shade(col,-.35);ctx.lineWidth=.22;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,ax,ay);ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=.14;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=.04;ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(ax,ay-.05,.32,.16,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(ax+.12,ay-.22,.08,0,7);ctx.fill()}

/* --- particelle e scie --- */
const parts=[];
function burst(x,y,col,n,sp=5,up=3,size=1){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-sp,sp)/2,vy:rnd(0,up)+1,l:rnd(.4,.9),s:size*rnd(.08,.17),c:col,r:rnd(0,6)})}
function confetti(x,y){const cs=['#ff3d8b','#ffc92a','#22d68a','#4f7bff','#9b4dff','#fff'];for(let i=0;i<60;i++)parts.push({x:x+rnd(-.5,.5),y,vx:rnd(-6,6),vy:rnd(4,13),l:rnd(1,2),s:rnd(.09,.15),c:cs[i%6],r:rnd(0,6),cf:1})}
function updParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.vy-=(p.float?0:p.steam?-1:p.heart?-.5:p.cf?9:18)*dt;if(p.heart)p.vx*=.97;if(p.cf){p.vx*=.98}p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*6}}
function drawParts(){for(const p of parts){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.globalAlpha=Math.min(1,p.l*2);ctx.fillStyle=p.c;const s=p.s;
  if(p.star){ctx.rotate(perf*3);ctx.beginPath();for(let i=0;i<8;i++){const rr2=i%2?s*.4:s*1.3,an=i*Math.PI/4;ctx.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2)}ctx.closePath();ctx.fill()}
  else if(p.heart){const k=s*(1+.15*Math.sin(perf*12));ctx.rotate(-p.r);ctx.beginPath();ctx.moveTo(0,-k*1.1);ctx.bezierCurveTo(k*1.6,0,k*.9,k*1.3,0,k*.5);ctx.bezierCurveTo(-k*.9,k*1.3,-k*1.6,0,0,-k*1.1);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-k*.45,k*.45,k*.22,0,7);ctx.fill()}
  else if(p.steam){ctx.beginPath();ctx.arc(0,0,s*(2-p.l),0,7);ctx.fill()}
  else if(p.cf)ctx.fillRect(-s,-s*.5,2*s,s);
  else{ctx.beginPath();ctx.ellipse(0,0,s*1.1,s*(1+.25*Math.sin(perf*20+p.r)),0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(-s*.35,s*.35,s*.3,0,7);ctx.fill()}
  ctx.restore()}}
function hearts(x,y,n,c){const cs=['#ff5a8c','#ff8fb8','#ffc2d6'];for(let i=0;i<n;i++)parts.push({x:x+rnd(-.4,.4),y,vx:rnd(-1.5,1.5),vy:rnd(1.5,4),l:rnd(.9,1.5),s:rnd(.12,.2),c:c||cs[i%3],r:0,heart:1})}
function splash(x,y,c,max){if(typeof rings!=='undefined')rings.push({x,y,r:.2,max,c,flat:1})}
function trailPush(r,x,y,brk){const t=r.trail,l=t[t.length-1];if(l&&!brk&&Math.hypot(l.x-x,l.y-y)<.14)return;t.push({x,y,t:perf,b:brk||!l||Math.hypot(l.x-x,l.y-y)>.9});if(t.length>260)t.shift()}
function drawTrail(r){const t=r.trail;ctx.lineCap='round';ctx.lineWidth=.17;
  for(let i=1;i<t.length;i++){const a=t[i-1],b=t[i];if(b.b)continue;const age=perf-b.t;if(age>2.6)continue;ctx.globalAlpha=Math.max(0,1-age/2.6)*.8;ctx.strokeStyle=r.light;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
  ctx.globalAlpha=1;while(t.length&&perf-t[0].t>2.6)t.shift()}

/* --- audio --- */
/* --- audio gommoso: effetti morbidi + musichetta --- */
let AC=null,BUS=null,MUS=null,NOISE=null,audioMode=0;
try{audioMode=+(localStorage.getItem('slimerush_a')||0)}catch(e){}
let muted=audioMode===2;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();const comp=AC.createDynamicsCompressor();comp.connect(AC.destination);
  BUS=AC.createGain();BUS.connect(comp);MUS=AC.createGain();MUS.gain.value=audioMode===0?.55:0;MUS.connect(comp);
  NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}}
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function tone(f,d,type='sine',v=.12,f2){if(muted||!AC)return;const a=AC,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(BUS);o.start(t);o.stop(t+d+.02)}
function boing(f,d=.3,v=.11,wob=.35,type='sine',rise=.5){if(muted||!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;
  for(let i=0;i<=28;i++){const tt=i/28*d;o.frequency.setValueAtTime(f*(1+wob*Math.sin(tt*60)*Math.exp(-tt*8))*(1+tt*rise),t+tt)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(BUS);o.start(t);o.stop(t+d+.03)}
function noise(d,f0,f1,q,v,type='bandpass'){if(muted||!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;f.type=type;f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(BUS);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const squish=(v=1)=>{noise(.16,1600,280,1.4,.13*v);tone(150,.13,'sine',.11*v,55)};
const bloop=(f=320,v=.08)=>tone(f,.11,'sine',v,f*2.8);
const boop=()=>{tone(720,.11,'sine',.08,330);tone(1080,.07,'triangle',.03,520)};
function xylo(notes,step=.09,v=.09){notes.forEach((n,i)=>{const f=440*2**((n-69)/12);setTimeout(()=>{tone(f,.4,'triangle',v);tone(f*2,.12,'sine',v*.35)},i*step*1000)})}
const sfx={pick:()=>{bloop(380,.08);setTimeout(()=>bloop(560,.07),60);setTimeout(()=>bloop(840,.07),120)},
  jump:()=>boing(320+Math.random()*80,.22,.1,.22),land:(v=1)=>squish(v),grab:()=>{noise(.1,3500,700,2,.06);boing(380,.18,.06,.15,'triangle',2)},
  release:()=>boing(520,.26,.09,.3),stick:()=>squish(.85),walljump:()=>boing(430,.25,.11,.35,'sine',.9),bump:()=>boop(),
  bounce:()=>boing(190,.6,.15,.65,'sine',.8),speed:()=>{noise(.4,300,2800,.9,.07);boing(300,.3,.05,.1,'triangle',2.5)},
  die:()=>{boing(560,.5,.1,.5,'triangle',-.6);setTimeout(()=>squish(1.2),140)},lap:()=>xylo([72,76,79,84]),
  count:()=>bloop(480,.09),go:()=>xylo([72,79,84],.05,.08),finish:()=>xylo([72,76,79,84,79,84,88],.11,.1),
  pat:()=>noise(.045,1100,500,1,.022),plip:()=>tone(1300+Math.random()*400,.06,'sine',.02,2400),boop,pop:()=>bloop(240,.1)};
// musichetta a 8 battute (pentatonica di Do, marimba + basso morbido)
const MEL=[76,0,79,0,81,79,76,0,74,0,76,0,79,0,0,0,72,0,76,0,79,81,84,0,81,0,79,0,76,0,74,0,76,79,81,0,84,0,81,79,76,0,74,76,79,0,0,0,72,74,76,0,79,0,76,74,72,0,0,0,67,0,0,0];
const BAS=[48,0,55,0,48,0,55,0,45,0,52,0,45,0,52,0,41,0,48,0,41,0,48,0,43,0,50,0,43,0,50,0];
let musT=0,musStep=0;
function mnote(m,t,d,type,v){const f=440*2**((m-69)/12),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(MUS);o.start(t);o.stop(t+d+.02)}
function musicTick(){if(!AC||audioMode!==0||AC.state!=='running')return;const st=60/118/2;if(musT<AC.currentTime)musT=AC.currentTime+.05;
  while(musT<AC.currentTime+.2){const i=musStep%64,m=MEL[i],b=BAS[musStep%32];const fast=state==='race'&&player&&player.lap>=K.LAPS-1;
    if(m){mnote(m,musT,.28,'triangle',.05);mnote(m+12,musT,.08,'sine',.012)}if(b){mnote(b,musT,.3,'sine',.09);mnote(b+12,musT,.12,'triangle',.02)}
    if(musStep%2===1&&state!=='menu'){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.025,musT);g.gain.exponentialRampToValueAtTime(.0005,musT+.04);s.connect(f).connect(g).connect(MUS);s.start(musT,Math.random()*.5);s.stop(musT+.05)}
    musT+=st*(fast?.86:1);musStep++}}
function setAudioMode(m){audioMode=m;muted=m===2;try{localStorage.setItem('slimerush_a',m)}catch(e){}if(MUS)MUS.gain.value=m===0?.55:0;const b=$('#bMute');if(b)b.textContent=['♪','🔈','✕'][m]}


/* --- gara --- */
let racers=[],player=null,state='menu',raceT=0,perf=0,countT=0,resultT=-1,paused=false,lastCount=0,finCount=0,shake=0;
const cam={x:40,y:13,z:1};
function newVis(si){const sk=SKINS[si],col=sk.c;return {skin:sk,pitch:sk.v*rnd(.96,1.04),face:'normal',faceT:0,vcd:0,bub:null,sq:0,sqv:0,rot:0,blink:rnd(0,3),look:0,col,light:shade(col,.35),trail:[],ropeT:0}}
function mkBot(si,name,st,path,f,outfit,i,errMean){const b=Object.assign(newVis(si),{bot:true,nid:'b'+i,name,style:st,outfit,path,f,bt:-i*.07,ph:rnd(0,6),ph2:rnd(0,6),errT:rnd(4,errMean*1.6),errMean,stun:0,x:T.start[0],y:T.start[1],dir:1,mode:'ground',ax:0,ay:0,seg:0,s:0,lap:0,prog:0,fin:false,time:0,place:0,dead:false,px:T.start[0],py:T.start[1]});Core.progress(TR,b);return b}
function setup(opt){
  racers=[];finCount=0;parts.length=0;
  player=Object.assign(Core.newRacer(TR),newVis(save.color),{me:true,name:'Tu',place:0,outfit:OUTFITS[save.outfit||0]});Core.progress(TR,player);racers.push(player);
  if(opt&&opt.online){const g=opt.online,D=DIFF[save.diff];
    for(const m of g.members){if(m.id===myId)continue;const r=Object.assign(newVis(Math.min(SKINS.length-1,m.s|0)),{remote:true,nid:m.id,name:cleanName(m.n),outfit:OUTFITS[m.o]||null,x:T.start[0],y:T.start[1],dir:1,mode:'ground',ax:0,ay:0,seg:0,s:0,lap:0,prog:0,fin:false,time:0,place:0,dead:false,seen:perf,stun:0,px:T.start[0],py:T.start[1]});Core.progress(TR,r);racers.push(r)}
    g.bots.forEach((c,i)=>{const b=mkBot(c.s,c.fk?cleanName(c.n):c.s>=6?Tx(SKINS[c.s].n):c.n,c.st,BOT_PATHS[TRI][c.st][c.pi],c.f,OUTFITS[c.o]||null,i,D.err);b.fake=!!c.fk;racers.push(b)});
    return}
  const pc=save.color,others=SLIMES.map((s,i)=>i).filter(i=>i!==pc).sort(()=>Math.random()-.5);
  const NB=(save.np||8)-1,names=BOTN.slice().sort(()=>Math.random()-.5),D=DIFF[save.diff];
  const TS=TDATA[TRI].ts,tg=Array.from({length:NB},(_,i)=>(D.t[0]+(D.t[1]-D.t[0])*(NB>1?i/(NB-1):.5))*TS).sort(()=>Math.random()-.5);
  const sty=Array.from({length:NB},(_,i)=>'AMC'[i%3]).sort(()=>Math.random()-.5);let ni=0;
  for(let i=0;i<NB;i++){const st=sty[i],pl=BOT_PATHS[TRI][st],path=pl[Math.floor(Math.random()*pl.length)],dur=path.length/30,oi=others[i];
    racers.push(mkBot(oi,oi>=6?Tx(SKINS[oi].n):names[ni++],st,path,Math.max(.5,Math.min(1.04,dur/(tg[i]*rnd(.96,1.04)))),Math.random()<.4?OUTFITS[1+Math.floor(Math.random()*(OUTFITS.length-1))]:null,i,D.err))}
}
const MODES=['ground','air','wall','rope'];
function updBot(b,dt){
  if(b.fin){b.bt+=dt*.2}else{
    const gap=(player.prog-b.prog)/TR.L;   // >0: il giocatore è davanti (in giri)
    let r=b.f*(1+.07*Math.sin(b.bt*.9+b.ph)+.04*Math.sin(b.bt*2.3+b.ph2));   // ritmo variabile lungo il giro
    if(b.bboost>0)r+=.42;if(b.bslow>0)r*=.5;
    if(gap>0)r+=Math.min(.17,gap*.6);else r-=Math.min(.1,-gap*.35);       // insegue o si gestisce
    if(b.lap>=K.LAPS-1&&Math.abs(gap)<.2)r+=.06;                           // attacco all'ultimo giro
    if(Math.abs(gap)<.03&&gap<0)r+=.03;                                    // difende la posizione
    b.errT-=dt;if(b.errT<=0&&b.mode!=='rope'){b.stun=rnd(.35,.9);b.errT=b.errMean*rnd(.5,1.5);b.sq=.35;voice(b,'ops',.9,0);if(Math.random()<.6)say(b,pickT(['Ops!','Ehm...','Ups!','Mannaggia!']),1);burst(b.x,b.y+.5,'#fff',5,3,2,.8)}
    if(b.stun>0){b.stun-=dt;r=.1;b.wob=(b.wob||0)+dt*25}else b.wob=0;
    b.bt+=dt*Math.max(.1,r)}
  const P=b.path,f=Math.max(0,Math.min(P.length-1.001,b.bt*30)),i=Math.floor(f),k=f-i,a=P[i],c=P[i+1];
  b.px=b.x;b.py=b.y;b.x=a[0]+(c[0]-a[0])*k;b.y=a[1]+(c[1]-a[1])*k;
  const pm=b.mode;b.mode=MODES[a[2]>>1];b.dir=a[2]&1?1:-1;b.ax=a[3];b.ay=a[4];b.dead=!!a[5];
  if(b.mode==='rope'&&pm!=='rope'){b.ropeT=0;if(Math.random()<(b.style==='A'?.25:.6)){voice(b,'wee',.8,1.5);if(Math.random()<.3)say(b,pickT(['Wiii!','Yuhuu!','Olè!']),.9)}}
  if(b.mode==='air'&&pm==='ground'&&Math.random()<.2)voice(b,'hop',.7,.6);
  if(b.mode==='wall'&&pm!=='wall'&&Math.random()<.4)voice(b,'hnn',.7,1);
  if(b.dead&&!b.wasDead){voice(b,'ahia',.9,0);say(b,pickT(['Ahia!','Ops!','Nooo!']),1)}b.wasDead=b.dead;
  if(pm==='air'&&b.mode==='ground'){b.sqv-=6;b.jig=.4}if(b.mode==='wall'&&pm!=='wall')b.sq=.3;
  b.vx=(b.x-b.px)/Math.max(dt,1e-3);b.vy=(b.y-b.py)/Math.max(dt,1e-3);
  if(!b.fin){const pl=b.lap;Core.progress(TR,b);if(b.lap>pl&&b.lap>=K.LAPS){b.fin=true;b.time=raceT;b.place=++finCount;setFace(b,b.place===1?'happy':'wee',9);voice(b,'evvai',.9,0);say(b,b.place===1?'Primo!':'Fatto!',2)}}
  if(i>=P.length-2&&!b.fin){b.fin=true;b.time=raceT;b.place=++finCount}
}
function emit(type,p,a){
  funFx(type,p,a);
  const c=p.col;
  switch(type){
    case'jump':p.sq=-.28;p.sqv=0;burst(p.x,p.y-.45,p.light,5,3,1.5);sfx.jump();setFace(p,'open',.25);if(Math.random()<.35)voice(p,'hop',.8);break;
    case'land':if(a>7){p.sqv-=Math.min(9,a*.5);p.jig=Math.min(1,a*.05);burst(p.x,p.y-.45,p.light,6,5,1.5);sfx.land(Math.min(1.3,a/14));splash(p.x,p.y-.45,p.light,Math.min(1.8,.6+a*.06))}else{p.sqv-=2;sfx.pat()}break;
    case'grab':stat('ropes');p.ropeT=0;p.sq=-.2;sfx.grab();if(Math.random()<.5){voice(p,'wee',1,1);if(Math.random()<.4)say(p,pickT(['Wiii!','Yuhuu!','Si vola!']),.9)}burst(p.ax,p.ay,p.light,6,3,0);hintOnce('rope');break;
    case'turn':p.sq=.2;setFace(p,'surprised',.35);burst(p.x,p.y,p.light,4,3,1);break;
    case'release':p.sq=-.3;sfx.release();setFace(p,'wee',.4);burst(p.x,p.y,p.light,5,3,2);break;
    case'stick':p.sq=.32;p.sqv=0;p.jig=.5;if(Math.random()<.5)voice(p,'hnn',.9,.8);burst(p.x+p.ws*.45,p.y,p.light,6,2,2);sfx.stick();hintOnce('stick');break;
    case'walljump':stat('walljumps');p.sq=-.32;p.jig=.6;setFace(p,'open',.3);voice(p,'hop',.8);burst(p.x-p.dir*.45,p.y,p.light,6,3,2);sfx.walljump();break;
    case'bump':p.sq=.25;sfx.bump();setFace(p,'surprised',.5);voice(p,'oh',.9,.8);hintOnce('bump');break;
    case'bounce':p.sq=-.5;p.jig=1;hearts(p.x,p.y,3);setFace(p,'wee',.6);voice(p,'yay',.9);a.anim=1;burst(p.x,p.y-.45,'#ff3d8b',12,6,4);sfx.bounce();break;
    case'speed':burst(p.x,p.y,'#7ff6ff',10,5,2);sfx.speed();setFace(p,'grit',1.2);break;
    case'die':p.jig=1;splash(p.x,p.y-.4,p.light,2.2);say(p,pickT(['Ahia!','Noo!','Ouch!']),1.1);burst(p.x,p.y,c,22,9,6,1.3);burst(p.x,p.y,'#fff',8,7,4);sfx.die();shake=.35;break;
    case'respawn':burst(p.x,p.y,p.light,14,6,4);setFace(p,'dizzy',.9);break;
    case'lap':voice(player,'dai',1,0);say(player,pickT(['Dai!','Vai così!','Ancora!']),1);banner(player.lap+1===K.LAPS?U('FINALLAP'):U('LAP')+' '+(player.lap+1)+'/'+K.LAPS);confetti(TR.cl[0][0],3);sfx.lap();break;
    case'finish':p.time=raceT;p.place=++finCount;if(p.place<=3)hearts(p.x,p.y+.5,14);setFace(p,p.place===1?'happy':p.place<=3?'wee':'sad',9);voice(p,p.place<=3?'evvai':'noo',1.1,0);say(p,p.place===1?'Evvai!':p.place<=3?'Podio!':'Uffa...',2.5);confetti(TR.cl[0][0],3);confetti(TR.cl[0][0],6);sfx.finish();banner(U('FINISH'));resultT=1.8;break;
  }
}
function banner(t){const b=$('#banner');b.textContent=t;b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
async function start(opt){
  if(adBusy||state==='count')return;
  if(!opt&&NET)leaveRoom();
  if(!opt&&racesDone>0&&Date.now()-lastAd>120000){lastAd=Date.now();await Portal.interstitial()}
  ac();run={};$('#panel').classList.add('hide');setup(opt);prevRank=null;bombs=[];puddles=[];rings=[];roll=null;comics=[];chatT=4;racers&&0;BOXES.forEach(b=>b.t=0);updItemSlot();state='count';countT=opt&&opt.online?opt.online.delay/1000:2.7;const onl=!!(NET||(opt&&opt.online));$('#bPause').classList.toggle('hide',onl);$('#bRestart').classList.toggle('hide',onl);ONL=onl;raceT=0;resultT=-1;lastCount=0;paused=false;hints={};
  ['#menu','#res','#pauseOv'].forEach(s=>$(s).classList.add('hide'));$('#hud').classList.remove('hide');Portal.gameStart();
  $('#bar').innerHTML='<span class="cup">🏆</span><div class="fill"></div><div class="flag"></div>'+racers.map((r,i)=>`<div class="dot${r.me?' me':''}" id="d${i}" style="background:${r.col}"></div>`).join('');
  cam.x=player.x+4;cam.y=player.y+3;setTimeout(()=>{if(state==='count'||state==='race')hint('Tocca per saltare · TIENI PREMUTO in aria per la corda · prendi le scatole ?',4.5)},300);
}
function toMenu(){trialT=-1;leaveRoom();closeLobby();loadTrack(save.track||0);if(state==='race'||state==='count'||state==='result')Portal.gameStop();state='menu';pvIdx=save.color;$('#panel').classList.add('hide');paused=false;$('#hud').classList.add('hide');$('#res').classList.add('hide');$('#pauseOv').classList.add('hide');$('#count').textContent='';setupDemo();renderMenu();$('#menu').classList.remove('hide')}
function setupDemo(){setup();racers.forEach(r=>{if(r.me){r.hide=true}});player.hide=true;racers.slice(1).forEach(b=>{b.f=.85;b.bt=rnd(0,20)})}

/* --- input --- */
const inp={press:false,hold:false};
function down(){ac();if(state!=='race'&&state!=='count')return;inp.press=true;inp.hold=true}
function up(){inp.hold=false}
addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.code==='Escape'||e.code==='KeyP'){if(state==='race'||state==='count')togglePause();return}
  if(e.code==='KeyR'&&(state==='race'||state==='count'||state==='result')){start();return}
  if(e.repeat)return;
  if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();down()}
  if(['KeyE','ShiftLeft','ShiftRight','ArrowRight','KeyD'].includes(e.code)&&state==='race'&&player){e.preventDefault();useItem(player)}
  if(e.code==='Enter'&&state==='menu')start();
});
addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))up()});
cv.addEventListener('mousedown',e=>{if(e.button===0)down();if(e.button===2&&state==='race')useItem(player)});
const itemBtn=$('#item');const useBtn=e=>{e.preventDefault();e.stopPropagation();ac();if(state==='race'&&player)useItem(player)};itemBtn.addEventListener('touchstart',useBtn,{passive:false});itemBtn.addEventListener('mousedown',useBtn);
addEventListener('mouseup',e=>{if(e.button===0)up()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('touchstart',e=>{e.preventDefault();down()},{passive:false});
cv.addEventListener('touchend',e=>{if(e.touches.length===0)up()});
cv.addEventListener('touchcancel',up);addEventListener('blur',up);
$('#bMute').addEventListener('click',e=>{ac();setAudioMode((audioMode+1)%3);e.currentTarget.blur()});setAudioMode(audioMode);
addEventListener('pointerdown',()=>ac(),{once:true});
$('#bPause').addEventListener('click',e=>{togglePause();e.currentTarget.blur()});
$('#bRestart').addEventListener('click',e=>{start();e.currentTarget.blur()});
$('#bResume').addEventListener('click',togglePause);$('#bQuit').addEventListener('click',toMenu);
function togglePause(){if(NET||ONL)return;paused=!paused;$('#pauseOv').classList.toggle('hide',!paused);inp.hold=false;last=performance.now()}

/* --- menu --- */
const THUMBS={};
function thumb(i,o=0){const key=i+'_'+o;if(THUMBS[key])return THUMBS[key];const c=document.createElement('canvas');c.width=c.height=128;const keep=ctx;ctx=c.getContext('2d');
  ctx.setTransform(60,0,0,-60,64,74);drawCube({sq:0,blink:1,look:0,face:'normal',skin:SKINS[i],outfit:OUTFITS[o]},0,0,0,1,SKINS[i].c);ctx=keep;return THUMBS[key]=c.toDataURL()}
function applyIP(){const hd=$('#hud');hd.classList.remove('ip-l','ip-c','ip-r');hd.classList.add('ip-'+(save.ip||'l'))}

/* --- HUD --- */
let hudT=0,hints={},hintT=0,prevRank=null,lastPos=0;
function hint(t,d=3.4){const h=$('#hint');h.textContent=Tx(t);h.classList.add('on');hintT=d}
const HINTS={bump:'Contro il muro TOCCA subito per rimbalzare in alto!',stick:'Sei sul muro: TOCCA per rimbalzare sul muro di fronte e salire',rope:'Lascia al momento giusto per farti lanciare in avanti!',item:'Hai un oggetto! Usalo con E / Shift o con il pulsante giallo'};
let seenHint={};try{seenHint=JSON.parse(localStorage.getItem('slimerush_h')||'{}')}catch(e){}
function hintOnce(k){if(state!=='race'||hints[k]||seenHint[k]>=2)return;hints[k]=1;seenHint[k]=(seenHint[k]||0)+1;try{localStorage.setItem('slimerush_h',JSON.stringify(seenHint))}catch(e){}hint(HINTS[k])}
function lum(h){const n=parseInt(h.slice(1),16);return((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)/255}
function ranking(){return racers.filter(r=>!r.left).sort((a,b)=>(a.fin&&b.fin)?a.time-b.time:a.fin?-1:b.fin?1:b.prog-a.prog)}
function updHud(dt){
  if(hintT>0){hintT-=dt;if(hintT<=0)$('#hint').classList.remove('on')}
  hudT-=dt;if(hudT>0)return;hudT=.08;
  const rk=ranking(),pos=rk.indexOf(player)+1;if(pos!==lastPos){lastPos=pos;const pe=$('#pos');pe.classList.remove('pop');void pe.offsetWidth;pe.classList.add('pop')}
  if(state==='race'&&prevRank){for(const b of racers){if(!b.bot)continue;const was=prevRank.indexOf(b)<prevRank.indexOf(player),now=rk.indexOf(b)<rk.indexOf(player);
    const near=Math.hypot(b.x-player.x,b.y-player.y)<9;
    if(!was&&now&&near){setFace(b,'taunt',1.1);voice(b,'nyah',.9,0);say(b,pickT(['Ciao ciao!','Marameo!','Permesso!','Troppo lento!']),1.2);if(Math.random()<.6){setFace(player,'surprised',.6)}}
    if(was&&!now&&near){setFace(b,'sad',1);voice(b,'ehi',.8,0);if(Math.random()<.5)say(b,pickT(['Ehi!','Nooo!','Uffa!']),1);setFace(player,'taunt',.9);if(Math.random()<.4)say(player,pickT(['Sorpasso!','Ciao!','Ah ah!']),.9)}}}
  prevRank=rk;
  $('#pos').innerHTML=pos+'°<small>/'+racers.length+'</small>';$('#lap').textContent=U('LAP')+' '+Math.min(K.LAPS,Math.max(1,player.lap+1))+'/'+K.LAPS;
  $('#list').innerHTML=rk.map((r,i)=>`<div class="${r.me?'me':''}" style="background:${r.col};${lum(r.col)>.75?'color:#2a1840;text-shadow:none':''}"><b>${i+1}</b>${r.me?U('YOU').toUpperCase():(r.remote||r.fake?'🌐 ':'')+r.name}</div>`).join('');
  $('#tm').textContent=fmt(raceT);
  const tot=TR.L*K.LAPS;racers.forEach((r,i)=>{const f=Math.max(0,Math.min(1,(r.fin?tot:r.prog-TR.cum[0])/tot));const d=$('#d'+i);if(d)d.style.left=(f*100)+'%';if(r.me)$('#bar .fill').style.width=(f*100)+'%'});
  if(state==='race'&&!hints.shaft&&player.x>T.zones.shaft[0]-10&&player.y<6&&player.lap===0){hints.shaft=1;if(!(seenHint.stick>=2))hint('Il pozzo si sale rimbalzando: TOCCA ogni volta che tocchi un muro!',3.4)}
}
/* ===== OGGETTI DALLE SCATOLE "?" ===== */
const ITEMS={
  bomb:{n:'Bomba',ic:'💣',w:24},frizz:{n:'Frizz',ic:'🥤',w:24},shield:{n:'Bolla scudo',ic:'🫧',w:14},goo:{n:'Pozza di colla',ic:'🍯',w:18},
  quake:{n:'Tremarella',ic:'🌀',w:6},sick:{n:'Mal di pancia',ic:'🤢',w:7,malus:1},knot:{n:'Corda annodata',ic:'🪢',w:7,malus:1}};
let BOXES=TDATA[0].boxes.map(([x,y])=>({x,y,t:0}));
let bombs=[],puddles=[],rings=[],flash=0;
function rollItem(r){const rk0=ranking(),last=rk0.indexOf(r)>=rk0.length-2;let tot=0;const ks=Object.keys(ITEMS),ws=ks.map(k=>{let w=ITEMS[k].w;if(last&&(k==='frizz'||k==='quake'))w*=2;if(last&&ITEMS[k].malus)w*=.3;tot+=w;return w});
  let q=Math.random()*tot;for(let i=0;i<ks.length;i++){q-=ws[i];if(q<=0)return ks[i]}return 'frizz'}
function giveItem(r,k){
  const it=ITEMS[k];
  if(it.malus){applyItem(r,k);if(r.me){itemMsg(it.ic+' '+Tx(it.n)+'!',true)}return}
  r.item=k;r.itemT=0;if(r.me){updItemSlot();itemMsg(it.ic+' '+Tx(it.n)+'!');hintOnce('item')}
}
function applyItem(r,k){
  const it=ITEMS[k];
  switch(k){
    case'bomb':{const d=r.dir||1;if(Math.random()<.6)say(r,pickT(['Prendi!','Regalino!','Tiè!']),.9);const bb={x:r.x+d*.6,y:r.y+.4,vx:d*11+(r.vx||0)*.4,vy:7,t:0,owner:r};bombs.push(bb);sendItem(r,'bomb',{x:+bb.x.toFixed(2),y:+bb.y.toFixed(2),vx:+bb.vx.toFixed(2),vy:7});voice(r,'nyah',.7,.5);break}
    case'frizz':sendItem(r,'frizz',{});r.boostT=2.6;if(r.bot)r.bboost=2.6;burst(r.x,r.y,'#7ff6ff',14,6,4);setFace(r,'grit',2.4);voice(r,'yay',.9,.5);if(r.me)sfx.speed();break;
    case'shield':sendItem(r,'shield',{});r.shieldT=10;burst(r.x,r.y,'#bff3ff',12,5,3);hearts(r.x,r.y+.4,4,'#bff3ff');if(r.me)sfx.pop();break;
    case'goo':{if(Math.random()<.6)say(r,pickT(['Attenti!','Scivoloso!','Hihihi']),.9);const h=Core.ray(TR,r.x,r.y,0,-1,4);const y=h?h.y:r.y-.45;puddles.push({x:r.x-(r.dir||1)*.8,y,w:1.7,life:14,owner:r,born:perf});sendItem(r,'goo',{x:+(r.x-(r.dir||1)*.8).toFixed(2),y:+y.toFixed(2)});voice(r,'nyah',.7,.5);break}
    case'quake':sendItem(r,'quake',{});comic(r.x,r.y+1,'TREMA!','#c9a6ff',1.1);flash=.4;shake=.6;rings.push({x:r.x,y:r.y,r:0,max:40,c:'#c9a6ff'});for(const o of racers)if(o!==r)hitBy(o,'quake');voice(r,'evvai',.8,.5);break;
    case'sick':emote(r,'sweat',2);voice(r,'uhoh',.9,0);r.slowT=2.6;if(r.bot)r.bslow=2.6;setFace(r,'sad',2.6);voice(r,'noo',.8,0);say(r,'Bleah...',1.2);break;
    case'knot':r.noRopeT=5;setFace(r,'surprised',1);say(r,'La mia corda!',1.2);break;
  }
}
function hitBy(o,what){
  if(NET&&!authority(o))return;
  if(o.fin||(o.me?o.dead>0:o.dead))return;
  if(o.shieldT>0){o.shieldT=0;burst(o.x,o.y,'#bff3ff',16,7,4);say(o,'Scudo!',.9);comic(o.x,o.y+.7,'PLING!','#bff3ff',.7);return}
  if(Math.random()<.5)emote(o,'anger',1.3);if(Math.random()<.4)voice(o,'grr',.8,0);
  const st=what==='quake'?.9:1.3;
  if(o.me){o.stunT=st;if(what==='bomb'){o.vy=9;o.mode='air'}shake=Math.max(shake,.4)}else o.stun=Math.max(o.stun||0,st);
  o.jig=1;setFace(o,'dizzy',st);voice(o,'ahia',.9,0);if(Math.random()<.6)say(o,pickT(['Ahia!','Bum!','Ehi!','Che botta!']),1);
}
function useItem(r){if(!r.item)return;const k=r.item;r.item=null;applyItem(r,k);if(r.me){updItemSlot();stat('items')}}
function updItems(dt){
  for(const b of BOXES){if(b.t>0){b.t-=dt;continue}
    for(const r of racers){if(r.hide||r.item||(r.me?r.dead>0:r.dead)||(NET&&!authority(r)))continue;
      if(Math.hypot(r.x-b.x,r.y-b.y)<1){b.t=4;comic(b.x,b.y+.6,'POP!','#ffe066',.7);if(Math.random()<.5){voice(r,'ooh',.8,.3);if(Math.random()<.5)say(r,pickT(['Ooh, un regalo!','Cosa sarà?','Mio!']),1)}burst(b.x,b.y,'#ffe066',10,5,3);burst(b.x,b.y,'#ff7ccb',8,5,3);if(r.me)sfx.pick();
        if(r.me){stat('boxes');roll={t:.9,k:rollItem(r)};updItemSlot()}else{r.item='?';r.rollT=.9;r.rollK=rollItem(r)}break}}}
  if(roll){roll.t-=dt;if(roll.t<=0){const k=roll.k;roll=null;giveItem(player,k)}else if(Math.random()<.5)updItemSlot()}
  for(const r of racers){if(NET&&!authority(r))continue;r.shieldT=(r.shieldT||0)-dt;if(r.bot){r.bslow=(r.bslow||0)-dt;r.bboost=(r.bboost||0)-dt;r.boostT=r.bboost;r.slowT=r.bslow}
    if(r.bot&&r.item==='?'){r.rollT-=dt;if(r.rollT<=0){r.item=null;giveItem(r,r.rollK)}}
    else if(r.bot&&r.item&&state==='race')botUse(r,dt)}
  for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];b.t+=dt;b.vy-=24*dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
    const L=Math.hypot(nx-b.x,ny-b.y)||1e-3,h=Core.ray(TR,b.x,b.y,(nx-b.x)/L,(ny-b.y)/L,L+.25);
    let boom=b.t>1.8||!!h;if(!boom)for(const o of racers)if(o!==b.owner&&!o.hide&&Math.hypot(o.x-nx,o.y-ny)<.85){boom=true;break}
    if(boom){explode(h?h.x:b.x,h?h.y:b.y,b.owner);bombs.splice(i,1)}else{b.x=nx;b.y=ny;if(Math.random()<.6)parts.push({x:b.x,y:b.y+.3,vx:rnd(-.5,.5),vy:1,l:.4,s:.07,c:'#ffd23f',r:0})}}
  for(let i=puddles.length-1;i>=0;i--){const p=puddles[i];p.life-=dt;if(p.life<=0){puddles.splice(i,1);continue}
    for(const r of racers){if(r.hide||(r===p.owner&&perf-p.born<1.5)||(NET&&!authority(r)))continue;if(Math.abs(r.x-p.x)<p.w/2+.3&&r.y-p.y<.8&&r.y-p.y>-.2&&!(r.slowT>.5)){
      if(r.shieldT>0){r.shieldT=0;burst(r.x,r.y,'#bff3ff',12,6,3);continue}
      r.slowT=1.8;if(r.bot)r.bslow=1.8;setFace(r,'scared',1);comic(r.x,r.y+.5,'SPLOT!','#ffb43d',.7);emote(r,'sweat',1.2);burst(r.x,r.y-.4,'#ffb43d',10,4,2);voice(r,'oh',.8,.4);if(r.me)shake=.15}}}
  for(let i=rings.length-1;i>=0;i--){const g=rings[i];g.r+=dt*(g.flat?5:g.max>10?30:12);if(g.r>g.max)rings.splice(i,1)}
  flash=Math.max(0,flash-dt*2.5);
}
function explode(x,y,owner){
  comic(x,y+.8,'BOOM!','#ff7a3d',1.2);
  rings.push({x,y,r:0,max:3,c:'#ffd23f'});flash=Math.max(flash,Math.hypot(x-cam.x,y-cam.y)<14?.35:0);
  burst(x,y,'#ff7a3d',22,10,7,1.4);burst(x,y,'#ffd23f',16,8,6,1.2);burst(x,y,'#2a1840',8,6,5,1);
  if(Math.hypot(x-cam.x,y-cam.y)<14){shake=Math.max(shake,.45);tone(90,.5,'sawtooth',.12,40);tone(300,.2,'square',.05,60)}
  for(const o of racers)if(o!==owner&&!o.hide&&Math.hypot(o.x-x,o.y-y)<2.6){hitBy(o,'bomb');if(owner&&owner.me)stat('bombhits')}
}
function botUse(b,dt){
  b.itemT=(b.itemT||0)+dt;const k=b.item,ahead=player.prog-b.prog,near=Math.hypot(player.x-b.x,player.y-b.y);
  let go=false;
  if(k==='bomb')go=(ahead>.5&&ahead<9&&near<9&&Math.sign(player.x-b.x)===b.dir)||b.itemT>7;
  else if(k==='goo')go=(ahead<0&&ahead>-9&&near<9)||b.itemT>8;
  else if(k==='frizz')go=b.itemT>rnd(.3,1.6)&&b.mode!=='wall';
  else go=b.itemT>.6;
  if(go&&!b.stun){useItem(b)}
}
let roll=null;
function updItemSlot(){const el=$('#item');if(!el)return;
  if(roll){const ks=Object.keys(ITEMS);el.innerHTML=`<span class="ic">${ITEMS[ks[Math.floor(Math.random()*ks.length)]].ic}</span>`;el.classList.add('full','rolling');return}
  el.classList.remove('rolling');
  if(player&&player.item){el.innerHTML=`<span class="ic">${ITEMS[player.item].ic}</span><span class="nm">${U('USE')}</span>`;el.classList.add('full')}else{el.innerHTML='<span class="ic">?</span>';el.classList.remove('full')}}
function itemMsg(t,bad){const m=$('#itemMsg');m.textContent=t;m.className=bad?'bad go':'go';clearTimeout(m._t);m._t=setTimeout(()=>m.className='',1400)}
function drawItems(){
  for(const b of BOXES){const a=b.t>0?Math.max(.15,1-b.t*3):1,bob=Math.sin(perf*3+b.x)*.12,sc=b.t>0?.6:1;
    ctx.save();ctx.globalAlpha=a;ctx.translate(b.x,b.y+bob);ctx.rotate(Math.sin(perf*2+b.x)*.25);ctx.scale(sc,sc);
    const g=ctx.createLinearGradient(-.4,-.4,.4,.4);const h=(perf*120+b.x*30)%360;g.addColorStop(0,`hsl(${h},95%,65%)`);g.addColorStop(1,`hsl(${(h+120)%360},95%,60%)`);
    ctx.shadowColor='rgba(255,230,120,.9)';ctx.shadowBlur=18;ctx.fillStyle=g;rr(-.4,-.4,.8,.8,.16);ctx.fill();ctx.shadowBlur=0;
    ctx.lineWidth=.06;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
    if(b.t<=0)txt('?',b.x,b.y+bob-.02,.62,'#fff','center',.12)}
  for(const p of puddles){const a=Math.min(1,p.life/1.5);ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#ffb43d';ctx.beginPath();ctx.ellipse(p.x,p.y+.06,p.w/2,.14,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(p.x-.3,p.y+.12,.25,.04,0,0,7);ctx.fill();
    for(let i=0;i<3;i++){const k=(perf*.8+i/3)%1;ctx.globalAlpha=a*(1-k);ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.arc(p.x-.5+i*.5,p.y+.15+k*.5,.07,0,7);ctx.fill()}ctx.restore()}
  for(const b of bombs){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.t*8);ctx.fillStyle='#2a1840';ctx.beginPath();ctx.arc(0,0,.3,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.arc(-.1,.1,.08,0,7);ctx.fill();
    ctx.strokeStyle='#c98a3a';ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(0,.28);ctx.quadraticCurveTo(.15,.45,.08,.55);ctx.stroke();ctx.fillStyle=Math.sin(perf*40)>0?'#ffd23f':'#ff5a3d';ctx.beginPath();ctx.arc(.08,.58,.09,0,7);ctx.fill();ctx.restore()}
  for(const g of rings){ctx.save();ctx.globalAlpha=Math.max(0,1-g.r/g.max)*.8;ctx.strokeStyle=g.c;ctx.lineWidth=g.flat?.14:g.max>10?.5:.25;ctx.beginPath();if(g.flat)ctx.ellipse(g.x,g.y+.05,g.r,g.r*.18,0,0,7);else ctx.arc(g.x,g.y,g.r,0,7);ctx.stroke();ctx.restore()}
}
function drawRacerFx(r){
  if(r.shieldT>0){ctx.save();ctx.globalAlpha=.55+.15*Math.sin(perf*6);ctx.strokeStyle='#bff3ff';ctx.lineWidth=.08;ctx.fillStyle='rgba(191,243,255,.18)';ctx.beginPath();ctx.arc(r.x,r.y,.82,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(r.x-.35,r.y+.4,.15,.08,-.6,0,7);ctx.fill();ctx.restore()}
  const st=r.me?r.stunT:r.stun;
  if(st>0){for(let i=0;i<3;i++){const a=perf*6+i*2.1;txt('★',r.x+Math.cos(a)*.55,r.y+.75+Math.sin(a)*.15,.32,'#ffd23f')}}
  if(r.slowT>0&&Math.random()<.15)parts.push({x:r.x+rnd(-.4,.4),y:r.y-.4,vx:0,vy:-1,l:.5,s:.06,c:r.noRopeT>0?'#fff':'#9be36a',r:0});
  // scivola strusciando sulla parete: gocce di gelatina, scia e "fsss"
  if(r.mode==='wall'&&!r.hide&&(r.vy||0)<-1.2){const ws=r.ws||r.dir||1,sp=Math.min(1,-r.vy/9);
    if(Math.random()<.35+sp*.5)parts.push({x:r.x+ws*.46,y:r.y-.35+rnd(-.1,.1),vx:-ws*rnd(.4,1.6),vy:rnd(.5,2.2)*sp,l:rnd(.25,.5),s:rnd(.05,.11),c:Math.random()<.5?r.light||'#fff':'#fff',r:0});
    r.jig=Math.max(r.jig||0,.12*sp);r.rub=(r.rub||0)-1/60;
    if(r.me&&r.rub<=0){r.rub=.11;noise(.12,2600+sp*900,1200,1.1,.035+sp*.04)}}
}

/* ===== EFFETTI SCENOGRAFICI ===== */
let BEAMS=TDATA[0].beams;
let VENTS=TDATA[0].vents.map(([x,y])=>({x,y,t:rnd(0,3)}));
let PIPES=TDATA[0].pipes;
let drips=[],bgBub=[];for(let i=0;i<46;i++)bgBub.push({x:rnd(0,T.w),y:rnd(0,T.h),r:rnd(.06,.22),s:rnd(.3,1),ph:rnd(0,6)});
let CEIL=mkCeil();function mkCeil(){const CEIL=[];for(const s of TR.segs){const dx=s.bx-s.ax,dy=s.by-s.ay,L=Math.hypot(dx,dy);if(L<1||Math.abs(dy)>.2*L)continue;const mx=(s.ax+s.bx)/2,my=(s.ay+s.by)/2;return CEIL}
  const below=Core.ray(TR,mx,my-.05,0,-1,30);if(below&&below.d>.3&&my>.5&&my<T.h-.1&&!(Core.ray(TR,mx,my+.05,0,1,.2)===null&&my>=T.h-.01))CEIL.push(s)}
function updScene(dt){
  if(Math.random()<dt*3&&CEIL.length){const s=CEIL[Math.floor(Math.random()*CEIL.length)],t=Math.random(),x=s.ax+(s.bx-s.ax)*t,y=s.ay+(s.by-s.ay)*t;const h=Core.ray(TR,x,y-.1,0,-1,40);
    if(h&&Math.abs(x-cam.x)<20&&Math.abs(y-cam.y)<14)drips.push({x,y,y0:y,floor:h.y,g:0,vy:0,ph:0})}
  for(let i=drips.length-1;i>=0;i--){const d=drips[i];if(d.ph===0){d.g+=dt*.8;if(d.g>=1)d.ph=1}else{d.vy-=20*dt;d.y+=d.vy*dt;if(d.y<=d.floor){if(Math.hypot(d.x-cam.x,d.y-cam.y)<7&&Math.random()<.5)sfx.plip();for(let k=0;k<5;k++)parts.push({x:d.x,y:d.floor+.05,vx:rnd(-2,2),vy:rnd(1,3),l:.35,s:.05,c:'#8bffd9',r:0});drips.splice(i,1)}}}
  for(const v of VENTS){v.t-=dt;if(v.t<=0){v.t=rnd(1.8,3.5);v.puff=1}if(v.puff>0){v.puff-=dt;if(Math.random()<.6)parts.push({x:v.x+rnd(-.2,.2),y:v.y+.1,vx:rnd(-.3,.3),vy:rnd(2,3.5),l:rnd(.6,1),s:rnd(.12,.22),c:'rgba(255,255,255,.75)',r:0,steam:1})}}
  for(const b of bgBub){b.y+=b.s*dt;if(b.y>T.h)b.y=-.3,b.x=rnd(0,T.w)}
}
function drawSceneBack(){
  // fasci di luce
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [x,w] of BEAMS){const f=.05+.02*Math.sin(perf*1.3+x);const g=ctx.createLinearGradient(0,T.h,0,0);g.addColorStop(0,`rgba(255,255,230,${f*2})`);g.addColorStop(1,'rgba(255,255,230,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,T.h);ctx.lineTo(x+w,T.h);ctx.lineTo(x+w+7,0);ctx.lineTo(x+7-w*.5,0);ctx.closePath();ctx.fill()}
  ctx.restore();
  // bolle di sfondo
  ctx.save();ctx.translate(cam.x*.15,0);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=.035;
  if(!C.bg||C.bg==='lake'||C.bg==='sky')for(const b of bgBub){ctx.beginPath();ctx.arc(b.x+Math.sin(perf+b.ph)*.3,b.y,b.r,0,7);ctx.stroke()}ctx.restore();
  // tubi con gelatina che scorre
  for(const [x0,y,x1] of PIPES){const xe=x1||T.w;if(!x1)continue;ctx.lineCap='round';ctx.strokeStyle='#6fb6d6';ctx.lineWidth=.42;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(xe,y);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=.08;ctx.beginPath();ctx.moveTo(x0,y+.1);ctx.lineTo(xe,y+.1);ctx.stroke();
    ctx.fillStyle='#22d68a';for(let x=x0+((perf*3)%2);x<xe;x+=2){ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(x,y,.28,.11,0,0,7);ctx.fill()}ctx.globalAlpha=1;
    ctx.fillStyle='#4f8fb0';for(let x=x0+3;x<xe;x+=6)ctx.fillRect(x-.08,y-.27,.16,.54)}
  // sfiati di vapore (griglie)
  for(const v of VENTS){ctx.fillStyle='#3c3266';rr(v.x-.45,v.y,.9,.12,.04);ctx.fill();ctx.fillStyle='#8bffd9';for(let i=0;i<3;i++)ctx.fillRect(v.x-.3+i*.25,v.y+.03,.1,.06)}
}
function drawSceneFront(){
  for(const d of drips){ctx.fillStyle='#8bffd9';const r=d.ph===0?.04+d.g*.07:.1;ctx.beginPath();ctx.ellipse(d.x,d.y-(d.ph===0?r:0),r*.8,r*(d.ph===0?1.2:1.5),0,0,7);ctx.fill()}
}
function drawScreenFx(){
  ctx.setTransform(1,0,0,1,0,0);
  const g=ctx.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.35,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.75);
  g.addColorStop(0,'rgba(20,10,40,0)');g.addColorStop(1,'rgba(20,10,40,.38)');ctx.fillStyle=g;ctx.fillRect(0,0,cv.width,cv.height);
  if(player&&state==='race'){const sp=Math.hypot(player.vx||0,player.vy||0);if(sp>10.5){const a=Math.min(.5,(sp-10.5)*.12);ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=2*DPR;
    for(let i=0;i<10;i++){const y=Math.random()*cv.height,x=Math.random()*cv.width,l=(40+Math.random()*80)*DPR;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-(player.vx>0?l:-l),y);ctx.stroke()}}}
  if(flash>0){ctx.fillStyle=`rgba(255,250,220,${flash})`;ctx.fillRect(0,0,cv.width,cv.height)}
}

/* ===== EFFETTINI SIMPATICI: onomatopee, emoticon, chiacchiere ===== */
let comics=[],chatT=3;
function comic(x,y,txt,col,size=.8){txt=Tx(txt);if(Math.hypot(x-cam.x,y-cam.y)>13)return;comics.push({x:x+rnd(-.2,.2),y,txt,col,size,rot:rnd(-.25,.25),t:0,life:.95})}
function emote(r,k,d=1.1){r.emo={k,t:0,d}}
function updFun(dt){
  for(let i=comics.length-1;i>=0;i--){const c=comics[i];c.t+=dt;c.y+=dt*.8;if(c.t>c.life)comics.splice(i,1)}
  for(const r of racers){if(r.emo){r.emo.t+=dt;if(r.emo.t>r.emo.d)r.emo=null}
    // scia arcobaleno col turbo
    if((r.boostT>0)&&!r.hide&&Math.random()<.8)parts.push({x:r.x-(r.dir||1)*.35,y:r.y+rnd(-.2,.2),vx:-(r.dir||1)*.5,vy:0,l:.5,s:.13,c:`hsl(${(perf*400)%360},95%,68%)`,r:0,float:1})}
  // il primo in classifica luccica
  if(state==='race'){const lead=ranking()[0];if(lead&&!lead.hide&&Math.random()<dt*5)parts.push({x:lead.x+rnd(-.5,.5),y:lead.y+rnd(0,.7),vx:0,vy:.6,l:.7,s:.12,c:'#ffe066',r:0,star:1,float:1})}
  // chiacchiere
  if(state==='race'){chatT-=dt;if(chatT<=0){chatT=rnd(3.5,7);chatter()}}
}
function ctxLine(r){
  const rk=ranking(),pos=rk.indexOf(r);
  if((r.me?r.stunT:r.stun)>0)return ['Vedo le stelle...','hmm'];
  if(r.boostT>0)return [pickT(['Ziiiip!','Turbooo!','Frizzante!']),'wee'];
  if(r.mode==='rope')return [pickT(['Wiiiiii!','Sono Tarzan!','Che volo!']),'wee'];
  const Z=T.zones,inZ=z=>r.x>z[0]&&r.x<z[1]&&r.y>z[2]&&r.y<z[3];
  if(r.mode==='wall'||inZ(Z.shaft))return [pickT(['Su, su, su!','Boing boing!','Quasi in cima!']),'hnn'];
  if(Z.low.some(inZ))return [pickT(['Che stretto!','Mi schiaccio!','Permesso...']),'hmm'];
  if(pos===0)return [pickT(['Sono primo!','Nessuno mi prende!','Prendetemi!']),'giggle'];
  if(pos===rk.length-1)return [pickT(['Aspettatemi!','Arrivo arrivo!','Uffa...']),'uhoh'];
  if(r.lap===K.LAPS-1)return [pickT(['Ultimo giro!','Dai dai dai!','Tutto o niente!']),'dai'];
  return [pickT(['Lalala ♪','Sono gelatina!','Gnam!','Che bello!','Tremolo tutto!','Hihihi','Boing!','Sono morbidoso']),'lala'];
}
function chatter(){
  const pool=racers.filter(r=>!r.hide&&!r.bub&&!(r.me?r.dead>0:r.dead)&&Math.hypot(r.x-cam.x,r.y-cam.y)<10);if(!pool.length)return;
  const r=Math.random()<.4&&pool.includes(player)?player:pick(pool);const [t,v]=ctxLine(r);
  say(r,t,1.4);voice(r,t.startsWith('Hihi')?'giggle':v,.8,.5);if(t.includes('♪'))emote(r,'note',1.4);
}
function countChatter(n){
  const pool=racers.filter(r=>r.bot&&!r.bub);if(!pool.length)return;const r=pick(pool);
  if(n>0){say(r,pickT(['Pronto!','Ci sono!','Uh...','Sono carico!','Mmh...','Via via via!']),.8);voice(r,pickT(['hmm','ooh','giggle']),.7,.2);r.sq=-.25}
  else{say(player,pickT(['Andiamo!','Vai!','Si parte!']),1);voice(player,'yay',1,0);for(const b of pool.slice(0,2)){say(b,pickT(['Viaaa!','Yuhuu!','Ciao ciao!']),1);voice(b,'yay',.6,0)}
    racers.forEach(x=>{x.sq=-.4;x.jig=.6})}
}
function funFx(type,p,a){
  switch(type){
    case'jump':if(Math.random()<.16)comic(p.x,p.y+.7,'HOP!','#7ff6ff',.6);break;
    case'land':if(a>12)comic(p.x,p.y+.3,'SPLAT!',p.light,.75);break;
    case'bounce':comic(p.x,p.y+.8,'BOING!','#ff7ccb',1);emote(p,'heart');break;
    case'walljump':if(Math.random()<.35)comic(p.x,p.y+.6,pickT(['BOING!','TOING!']),'#ffe066',.65);if(Math.random()<.3)emote(p,'sweat',.8);break;
    case'grab':if(Math.random()<.4)comic(p.x,p.y+.7,'ZIP!','#b8ff9a',.65);if(Math.random()<.5)emote(p,'note',1.2);break;
    case'stick':if(Math.random()<.3)emote(p,'sweat',.9);break;
    case'bump':emote(p,'?',.8);if(Math.random()<.4)comic(p.x+p.bumpDir*.4,p.y+.5,'TONK!','#ffd27a',.6);break;
    case'turn':emote(p,'!',.6);break;
    case'speed':comic(p.x,p.y+.7,'ZOOM!','#7ff6ff',.8);break;
    case'die':comic(p.x,p.y+.5,'SPLASH!',p.light,.85);emote(p,'anger',1.2);break;
    case'finish':if(p.place<=3){comic(p.x,p.y+1,pickT(['EVVAI!','SÌÌÌ!','GRANDE!']),'#ffe066',1.1);emote(p,'heart',3)}else emote(p,'sweat',3);break;
  }
}
function drawComics(){
  for(const c of comics){const k=c.t<.18?1.25*Math.sin(c.t/.18*Math.PI/2)+(c.t/.18)*-.25+.0:1;const a=c.t>c.life-.3?(c.life-c.t)/.3:1,sc=Math.max(.01,c.t<.18?k*1.25:1+Math.sin(c.t*20)*.03);
    ctx.save();ctx.translate(c.x,c.y);ctx.scale(sc,-sc);ctx.rotate(c.rot);ctx.globalAlpha=Math.max(0,a);ctx.font=`${c.size*40}px 'Lilita One',sans-serif`;ctx.scale(1/40,1/40);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.lineWidth=11;ctx.strokeStyle='#2a1840';ctx.strokeText(c.txt,0,0);ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.strokeText(c.txt,0,0);ctx.fillStyle=c.col;ctx.fillText(c.txt,0,0);ctx.restore()}}
function drawEmotes(){
  for(const r of racers){const e=r.emo;if(!e||r.hide||(r.me?r.dead>0:r.dead))continue;
    const k=Math.min(1,e.t*8),a=e.t>e.d-.25?(e.d-e.t)/.25:1,x=r.x+(r.dir||1)*.42,y=r.y+.85+Math.sin(perf*6)*.06+k*.1;
    ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(x,y);ctx.scale(k,k);ctx.lineCap='round';ctx.lineJoin='round';
    if(e.k==='note'){ctx.fillStyle='#ff3d8b';ctx.strokeStyle='#2a1840';ctx.lineWidth=.04;ctx.beginPath();ctx.ellipse(0,0,.13,.1,-.4,0,7);ctx.fill();ctx.stroke();ctx.fillRect(.09,0,.045,.4);ctx.beginPath();ctx.moveTo(.13,.4);ctx.quadraticCurveTo(.3,.33,.25,.18);ctx.lineWidth=.06;ctx.strokeStyle='#ff3d8b';ctx.stroke()}
    else if(e.k==='sweat'){ctx.fillStyle='#7fd3ff';ctx.strokeStyle='#2a1840';ctx.lineWidth=.035;ctx.beginPath();ctx.moveTo(0,.22);ctx.quadraticCurveTo(.15,0,0,-.12);ctx.quadraticCurveTo(-.15,0,0,.22);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(-.04,.02,.03,0,7);ctx.fill()}
    else if(e.k==='anger'){ctx.strokeStyle='#ff3d4f';ctx.lineWidth=.07;for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2+.4);ctx.beginPath();ctx.moveTo(.06,.06);ctx.quadraticCurveTo(.22,.06,.2,.22);ctx.stroke();ctx.restore()}}
    else if(e.k==='heart'){const s=.16*(1+.15*Math.sin(perf*10));ctx.fillStyle='#ff5a8c';ctx.strokeStyle='#2a1840';ctx.lineWidth=.035;ctx.beginPath();ctx.moveTo(0,-s*1.1);ctx.bezierCurveTo(s*1.6,0,s*.9,s*1.3,0,s*.5);ctx.bezierCurveTo(-s*.9,s*1.3,-s*1.6,0,0,-s*1.1);ctx.fill();ctx.stroke()}
    else txt(e.k,0,0,.5,e.k==='!'?'#ffd23f':'#7ff6ff','center',.1);
    ctx.restore()}}

/* --- camera e disegno --- */
function drawWorld(){
  const zt=player&&state==='race'?Math.min(.12,Math.max(0,(Math.hypot(player.vx||0,player.vy||0)-8)*.02)):0;cam.zz=(cam.zz||0)+(zt-(cam.zz||0))*.05;
  const s=Math.min(H/15.5,W/12.5)*DPR*(1-cam.zz);cam.z=s;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C.rock;ctx.fillRect(0,0,cv.width,cv.height);
  const sx=(Math.random()-.5)*shake*s*.5,sy=(Math.random()-.5)*shake*s*.5;
  ctx.setTransform(s,0,0,-s,cv.width/2-cam.x*s+sx,cv.height/2+cam.y*s+sy);
  // interno del laboratorio
  ctx.save();ctx.clip(bounds);
  const g=ctx.createLinearGradient(0,0,0,T.h);g.addColorStop(0,C.bgBot);g.addColorStop(1,C.bgTop);ctx.fillStyle=g;ctx.fillRect(0,0,T.w,T.h);
  if(C.bg&&BGT)drawThemeBg();else{drawSky(SKY1,C.far,.55,-2);drawSky(SKY2,C.mid,.3,-3)}
  if(C.panel){ctx.strokeStyle=C.panel;ctx.lineWidth=.08;ctx.stroke(panels)}
  drawSceneBack();
  for(const d of DECOR)drawDecor(d);
  ctx.restore();
  // bordi luminosi e roccia
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.globalAlpha=.75+.25*Math.sin(perf*2.2);ctx.strokeStyle=C.glow;ctx.lineWidth=.75;ctx.stroke(allRock);ctx.stroke(bounds);
  ctx.globalAlpha=1;ctx.strokeStyle=C.edge;ctx.lineWidth=.24;ctx.stroke(allRock);ctx.stroke(bounds);
  ctx.fillStyle=rockPat;ctx.fill(allRock,'nonzero');ctx.fill(frame,'evenodd');
  ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=.05;
  drawSpikes();drawPads();drawPortals();drawGate();drawSceneFront();drawItems();
  // slime
  for(const r of racers)if(!r.hide)drawTrail(r);
  const order=racers.filter(r=>!r.hide).sort((a,b)=>(a.me?1:0)-(b.me?1:0));
  for(const r of order){if(r.mode==='rope'&&!(r.dead>0||r.dead===true))drawRope(r.x,r.y,r.ax,r.ay,r.col,r.ropeT)}
  for(const r of order){const dead=r.me?r.dead>0:r.dead;if(dead)continue;if(r.me&&r.freeze>0&&Math.sin(perf*40)>.3)continue;
    drawCube(r,r.x,r.y,r.rot,r.slideDn?-r.dir:r.dir,r.col,r.me?1:.95);drawRacerFx(r)}
  drawParts();drawEmotes();drawComics();
  // etichette
  ctx.setTransform(1,0,0,1,0,0);ctx.textAlign='center';ctx.font=`${13*DPR}px Nunito, sans-serif`;ctx.font=`900 ${13*DPR}px Nunito, sans-serif`;
  if(state!=='menu')for(const r of order){const dead=r.me?r.dead>0:r.dead;if(dead)continue;const X=cv.width/2+(r.x-cam.x)*s,Y=cv.height/2-(r.y-cam.y)*s-.95*s;
    const t=r.me?U('YOU').toUpperCase():(r.remote||r.fake?'🌐 ':'')+r.name;ctx.lineWidth=4*DPR;ctx.strokeStyle='#2a1840';ctx.lineJoin='round';ctx.strokeText(t,X,Y);ctx.fillStyle=r.me?'#fff':r.light;ctx.fillText(t,X,Y)}
  if(state!=='menu')drawBubbles(s);
  drawScreenFx();
}
function camUpdate(dt){
  const vis=Math.min(H/15.5,W/12.5),hw=W/2/vis,hh=H/2/vis;let tx,ty;
  if(state==='menu'){const b=racers[1];tx=b.x+2;ty=b.y+2}
  else{const p=(window.__follow!=null&&racers[window.__follow])||player;tx=p.x+(p.mode==='wall'?-p.ws*2:p.dir*3)+(p.vx||0)*.12;ty=(p.dead>0?p.safe.y:p.y)+(p.mode==='wall'?2.5:1.5)}
  cam.x+=(tx-cam.x)*Math.min(1,dt*4);cam.y+=(ty-cam.y)*Math.min(1,dt*4);
  cam.x=T.w+2<2*hw?T.w/2:Math.max(hw-1.5,Math.min(T.w+1.5-hw,cam.x));cam.y=T.h+2<2*hh?T.h/2:Math.max(hh-1.5,Math.min(T.h+1.5-hh,cam.y));
}
function visUpdate(r,dt){
  r.faceT-=dt;r.vcd-=dt;if(r.bub){r.bub.l-=dt;if(r.bub.l<=0)r.bub=null}autoFace(r);
  if(r.me&&r.mode==='air'&&r.vy<-14&&!r.screamed){r.screamed=1;voice(r,'aaah',.8,0)}if(r.mode!=='air')r.screamed=0;
  r.sqv+=(-90*r.sq-6*r.sqv)*dt;r.sq+=r.sqv*dt;r.jig=(r.jig||0)*Math.exp(-dt*3.5);
  const run=r.mode==='ground'&&Math.abs(r.vx||0)>2;r.bob=state==='count'?Math.abs(Math.sin(perf*7+(r.ph||0)))*.14:run?Math.abs(Math.sin(perf*15+(r.ph||0)))*.07:0;
  if(r.me&&run){r.stepT=(r.stepT||0)-dt;if(r.stepT<=0){r.stepT=.17;sfx.pat();if(Math.random()<.3)parts.push({x:r.x-r.dir*.3,y:r.y-.4,vx:-r.dir*rnd(.5,1.5),vy:rnd(1,2),l:.4,s:.05,c:r.light,r:0})}}r.blink+=dt;r.ropeT+=dt;
  r.slideDn=r.mode==='wall'&&(r.vy||0)<-.8;if(r.slideDn&&(r.face==='effort'||r.face==='normal'))r.face='wee';
  let target=0;
  if(r.mode==='ground'){if(r.me){const fn=r.fn||[0,1];target=Math.atan2(fn[1],fn[0])-Math.PI/2}else if(Math.abs(r.vx)>1)target=Math.max(-.6,Math.min(.6,Math.atan(r.vy/r.vx)))}
  else if(r.mode==='wall'){const ws=r.ws||r.dir;target=ws>0?Math.PI/2:-Math.PI/2;if(r.slideDn)target+=ws*.18}
  else if(r.mode==='rope'){const ux=r.x-r.ax,uy=r.y-r.ay;target=Math.atan2(-uy,-ux)-Math.PI/2}
  else target=-Math.max(-.5,Math.min(.5,(r.vx||0)*.03))*(r.vy>0?1:-.5);
  if(r.wob)target+=Math.sin(r.wob)*.35;
  let d=target-r.rot;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;r.rot+=d*Math.min(1,dt*16);
  r.look+=((r.vy>2?1:r.vy<-2?-1:0)-r.look)*Math.min(1,dt*8);
  const dead=r.me?r.dead>0:r.dead;
  if(!dead&&r.mode==='wall'){trailPush(r,r.x+(r.ws||r.dir)*.47,r.y-.1,r.brk);r.brk=false}
  else if(!dead&&r.mode==='ground'){const fn=r.fn||[0,1];trailPush(r,r.x-fn[0]*.47,r.y-fn[1]*.47,r.brk);r.brk=false}
  else r.brk=true;
}

/* --- ciclo --- */
let last=performance.now();
function frameLoop(now){
  requestAnimationFrame(frameLoop);
  const dt=Math.min(.033,(now-last)/1000);last=now;
  if(sysPaused){return}
  if(paused){drawWorld();return}
  perf+=dt;musicTick();
  if(state==='count'){
    countT-=dt;const n=Math.ceil(countT-.6),el=$('#count');
    if(countT>.6&&n!==lastCount&&n<=3){lastCount=n;el.textContent=n;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');sfx.count();countChatter(n)}
    if(countT<=.6&&lastCount!==0){lastCount=0;el.textContent=U('GO');el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');sfx.go();countChatter(0)}
    if(countT<=0){state='race';inp.press=false;setTimeout(()=>{if(state==='race')$('#count').textContent=''},500)}
  }
  if(state==='race'||state==='result'){
    if(state==='race')raceT+=dt;
    const AB=window.__auto!=null&&racers[window.__auto];
    if(!AB)Core.update(TR,player,player.fin?{press:false,hold:false}:{press:inp.press,hold:inp.hold},dt,emit);
    for(const b of racers)if(b.bot&&authority(b))updBot(b,dt);
    if(AB){AB.hide=true;AB.left=true;for(const k of ['x','y','px','py','vx','vy','mode','dir','ws','ax','ay','lap','prog','seg','s','dead','fin','time'])player[k]=AB[k];if(AB.mode==='rope'&&!(player.ropeT>0))player.ropeT=.01}
    netTick(dt);
    updItems(dt);
  }
  if(state!=='menu')updFun(dt);else if(state==='menu'){for(const b of racers)if(b.bot){b.bt+=dt*.85;if(b.bt*30>b.path.length-3)b.bt=0;const P=b.path,f=b.bt*30,i=Math.floor(f),k=f-i,a=P[i],c=P[i+1];b.px=b.x;b.py=b.y;b.x=a[0]+(c[0]-a[0])*k;b.y=a[1]+(c[1]-a[1])*k;const pm=b.mode;b.mode=MODES[a[2]>>1];b.dir=a[2]&1?1:-1;b.ws=b.dir;b.ax=a[3];b.ay=a[4];b.dead=!!a[5];if(b.mode==='rope'&&pm!=='rope')b.ropeT=0;b.vx=(b.x-b.px)/dt;b.vy=(b.y-b.py)/dt}}
  inp.press=false;
  if(resultT>0){resultT-=dt;if(resultT<=0&&state==='race')showResult()}
  for(const r of racers){if(r.bot)r.ws=r.dir;visUpdate(r,dt)}
  if(state==='race'&&player&&!(player.dead>0))for(const b of racers){if(!b.bot||b.dead)continue;b.boopT=(b.boopT||0)-dt;
    if(b.boopT<=0&&Math.hypot(b.x-player.x,b.y-player.y)<.8){b.boopT=1.5;b.jig=.7;player.jig=.7;comic((b.x+player.x)/2,(b.y+player.y)/2+.8,'BOOP!','#ff8fb8',.7);emote(b,'heart',1);b.sq=.3;player.sq=.3;sfx.boop();hearts((b.x+player.x)/2,(b.y+player.y)/2+.5,2);if(Math.random()<.3)say(b,pickT(['Boop!','Scusa!','Ehi tu!','Coccole!']),.8)}}
  if(player&&player.boostT>0&&Math.random()<.7)burst(player.x-player.dir*.4,player.y,Math.random()<.5?'#7ff6ff':player.light,1,1,.5,.8);
  updScene(dt);shake=Math.max(0,shake-dt);updParts(dt);camUpdate(dt);
  drawWorld();
  if(state==='race'||state==='count'||state==='result')updHud(dt);
  if(state==='menu')drawPreview(dt);
}

function loadTrack(i){
  TRI=Math.max(0,Math.min(TRACKS.length-1,i|0));TR=Core.build(TRACKS[TRI]);T=TR.T;const D=TDATA[TRI];C.bg='';C.haz='';Object.assign(C,D.theme);FLOORS=T.floors||[2,15];BGT=C.bg?mkBgTheme(C.bg):null;
  islandPaths=T.islands.map(islPath);
  allRock=new Path2D();islandPaths.forEach(p=>allRock.addPath(p));bounds=new Path2D();bounds.rect(0,0,T.w,T.h);
  frame=new Path2D();frame.rect(-80,-80,T.w+160,T.h+160);frame.rect(0,0,T.w,T.h);rockPat=mkRockPat();panels=mkPanels();
  SKY1=mkSky(7+TRI*31,0,6,15);SKY2=mkSky(99+TRI*17,0,3,9);DECOR=D.decor;BOXES=D.boxes.map(([x,y])=>({x,y,t:0}));BEAMS=D.beams;
  VENTS=D.vents.map(([x,y])=>({x,y,t:rnd(0,3)}));PIPES=D.pipes;bgBub=[];for(let k=0;k<46;k++)bgBub.push({x:rnd(0,T.w),y:rnd(0,T.h),r:rnd(.06,.22),s:rnd(.3,1),ph:rnd(0,6)});
  CEIL=mkCeil();drips=[];
}
const TR_ICON=['🧪','🍬','🏝️','🦆','🍄','🏔️','🏙️','🌋','🌙','🌈'],TR_DIFF=[1,2,2,2,3,3,4,4,3,5];
function trackPreview(i){const key='pv'+i;if(THUMBS[key])return THUMBS[key];
  const keepT=TRI,keepCam={x:cam.x,y:cam.y},keepCtx=ctx,keepBox=BOXES,keepVent=VENTS;
  try{loadTrack(i);const c=document.createElement('canvas');c.width=560;c.height=320;ctx=c.getContext('2d');
    const L=TR.L,sp=(TRACKS[i].previewAt||.08)*L;let s0=0,k=0;while(k<TR.cl.length-1&&TR.cum[k+1]<sp)k++;
    const a=TR.cl[k],b=TR.cl[(k+1)%TR.cl.length],u=(sp-TR.cum[k])/((TR.cum[k+1]-TR.cum[k])||1),px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u;
    const vh=13.5,sc=c.height/vh;cam.x=Math.max(c.width/sc/2,Math.min(T.w-c.width/sc/2,px+4));cam.y=Math.max(vh/2,Math.min(T.h-vh/2,py+2.5));
    ctx.fillStyle=C.rock;ctx.fillRect(0,0,c.width,c.height);
    ctx.setTransform(sc,0,0,-sc,c.width/2-cam.x*sc,c.height/2+cam.y*sc);
    ctx.save();ctx.clip(bounds);const g=ctx.createLinearGradient(0,0,0,T.h);g.addColorStop(0,C.bgBot);g.addColorStop(1,C.bgTop);ctx.fillStyle=g;ctx.fillRect(0,0,T.w,T.h);
    if(C.bg&&BGT)drawThemeBg();else{drawSky(SKY1,C.far,.55,-2);drawSky(SKY2,C.mid,.3,-3)}
    if(C.panel){ctx.strokeStyle=C.panel;ctx.lineWidth=.08;ctx.stroke(panels)}for(const d of DECOR)drawDecor(d);ctx.restore();
    ctx.lineJoin='round';ctx.strokeStyle=C.glow;ctx.lineWidth=.75;ctx.stroke(allRock);ctx.strokeStyle=C.edge;ctx.lineWidth=.24;ctx.stroke(allRock);
    ctx.fillStyle=rockPat;ctx.fill(allRock,'nonzero');ctx.fill(frame,'evenodd');drawSpikes();drawPads();drawPortals();drawItems();
    // tre slime in corsa
    [[0,3],[1,1],[2,12]].forEach(([n,si],j)=>{const ss=sp+3-j*2.2;let kk=0;while(kk<TR.cl.length-1&&TR.cum[kk+1]<ss)kk++;const A=TR.cl[kk],Bp=TR.cl[(kk+1)%TR.cl.length],uu=(ss-TR.cum[kk])/((TR.cum[kk+1]-TR.cum[kk])||1);
      const v=newVis(si);v.face=j?'happy':'wee';drawCube(v,A[0]+(Bp[0]-A[0])*uu,A[1]+(Bp[1]-A[1])*uu+(j===1?.6:0),j===1?-.25:0,1,v.col,1)});
    THUMBS[key]=c.toDataURL('image/jpeg',.86)}
  catch(e){console.error(e);THUMBS[key]=trackThumb(i)}
  ctx=keepCtx;loadTrack(keepT);cam.x=keepCam.x;cam.y=keepCam.y;BOXES=keepBox;VENTS=keepVent;return THUMBS[key]}
function trackThumb(i){const key='trk'+i;if(THUMBS[key])return THUMBS[key];const t=TRACKS[i],th=TDATA[i].theme,W=320,H=Math.round(320*t.h/t.w),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const s=W/t.w;g.setTransform(s,0,0,-s,0,H);const gr=g.createLinearGradient(0,0,0,t.h);gr.addColorStop(0,th.bgBot);gr.addColorStop(1,th.bgTop);g.fillStyle=gr;g.fillRect(0,0,t.w,t.h);
  g.fillStyle=th.rock;g.strokeStyle=th.edge;g.lineWidth=.6;g.lineJoin='round';for(const I of t.islands){g.beginPath();for(const P of (Array.isArray(I)?[I]:[I.o,...(I.h||[])])){P.forEach((v,k)=>k?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath()}g.stroke();g.fill()}
  g.fillStyle='#ff4d8b';for(const z of t.spikes)g.fillRect(z[0],z[2],z[1]-z[0],z[3]-z[2]+.3);
  g.fillStyle='#ffe066';for(const b of TDATA[i].boxes)g.fillRect(b[0]-.5,b[1]-.5,1,1);
  g.fillStyle='#fff';g.fillRect(t.line[0][0]-.4,2,.8,7);g.strokeStyle=th.rock;g.lineWidth=1.2;g.strokeRect(0,0,t.w,t.h);
  return THUMBS[key]=c.toDataURL()}
/*NET*/
/* ===================== MULTIPLAYER ONLINE (Supabase Realtime) ===================== */
const SB_URL='https://skqmwnoewpqflpfaiuzj.supabase.co',SB_KEY='sb_publishable_jKb4CFJlNv0nJJHC27WA-A_nH0c3xho';
const NETV=1,ROOM_MAX=8,QS=new URLSearchParams(location.search);
const LOBBY_WAIT=(+QS.get('lbwait')||15)*1000;
const myId=Math.random().toString(36).slice(2,10);
function myName(){if(!save.nick){const pn=cleanName(Portal.playerName()||'');if(pn.length>=2){save.nick=pn;persist();return pn}save.nick='Slime'+(1000+Math.floor(Math.random()*9000));persist()}return save.nick}
const cleanName=s=>String(s||'').replace(/[<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,12)||'Slime';
// --- trasporti ---
const SupaT={client:null,
  chan(name,onMsg,onPres,onStatus){
    if(!this.client)this.client=window.supabase.createClient(SB_URL,SB_KEY,{realtime:{params:{eventsPerSecond:40}},auth:{persistSession:false,autoRefreshToken:false}});
    const cl=this.client,ch=cl.channel(name,{config:{broadcast:{self:false,ack:false},presence:{key:myId}}});let meta=null,ok=false;
    ch.on('broadcast',{event:'m'},({payload})=>{try{onMsg(payload)}catch(e){}});
    if(onPres)ch.on('presence',{event:'sync'},()=>{try{onPres(Object.values(ch.presenceState()).map(a=>a[0]))}catch(e){}});
    ch.subscribe(s=>{if(s==='SUBSCRIBED'){ok=true;if(meta)ch.track(meta).catch(()=>{});onStatus&&onStatus('ok')}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){onStatus&&onStatus('err')}});
    setTimeout(()=>{if(!ok)onStatus&&onStatus('err')},9000);
    return {send(p){if(ok)ch.send({type:'broadcast',event:'m',payload:p}).catch(()=>{})},track(m){meta=m;if(ok)ch.track(m).catch(()=>{})},leave(){try{cl.removeChannel(ch)}catch(e){}}};
  }};
const LocalT={  // per le prove: più finestre dello stesso browser
  chan(name,onMsg,onPres,onStatus){
    const bc=new BroadcastChannel('sr_'+name),peers={};let meta=null;
    const emitP=()=>{if(!onPres)return;const now=Date.now(),l=meta?[meta]:[];for(const k in peers)if(now-peers[k].t<3000)l.push(peers[k].m);onPres(l)};
    bc.onmessage=e=>{const d=e.data;if(d.__p){peers[d.id]={m:d.meta,t:Date.now()};emitP()}else if(d.__l){delete peers[d.id];emitP()}else{try{onMsg(d)}catch(err){console.error(err)}}};
    const iv=setInterval(()=>{if(meta)bc.postMessage({__p:1,id:myId,meta});emitP()},600);
    setTimeout(()=>onStatus&&onStatus('ok'),80);
    return {send(p){bc.postMessage(p)},track(m){meta=m;bc.postMessage({__p:1,id:myId,meta});emitP()},leave(){clearInterval(iv);bc.postMessage({__l:1,id:myId});bc.close()}};
  }};
function transport(){
  if(window.SR_ONLINE===false)return null;
  if(QS.get('net')==='local'&&'BroadcastChannel' in window)return LocalT;
  return window.supabase&&window.supabase.createClient?SupaT:null;
}
let NET=null,lobby=null,ONL=false,lastPriv=null;

/* --- sala d'attesa --- */
const FAKEN=['Luca07','Giuly','Marco_98','SlimeKing','Ale_x','Fede2012','Bubu','Chiara','Matty','Tommy_G','Nico','Lollo','Giorgia','Ste','Vale','Leo10','Mia','Emma_B',
 'Kevin','Noah','Lucas','Lena','Max_M','Toni','Pablo','Lucía','Hugo','Inès','Jules','Ben','Finn','Hanna','Pedro','Bia','Rafa','Zoe','KiraXD','NinjaPro','GummyBoy',
 'Jellyfan','xSlimex','ProGamer','DarkJelly','Sara_04','Ricky','Paoletto','Mimì','Tiz','Gabri','Davide','Martina','Andre_22','Simo','Elisa','Lorenzo','Bea','Manu'];
const FILL_MIN=(+QS.get('lbwait')||50)*1000;   // la sala si riempie in circa 50-95 secondi
function openOnline(code){
  if(lobby||NET)return;ac();$('#panel').classList.add('hide');
  const T_=transport();if(code&&!T_){toast(U('NONET'));return}$('#lobby').classList.remove('hide');$('#lbList').innerHTML='';$('#lbBar').style.width='0%';
  if(TRI!==save.track)loadTrack(save.track);$('#lbTrk').textContent='🗺️ '+U('TRK_'+TRACKS[save.track].id);
  const ni=$('#lbNick');ni.value=cleanName(myName());
  lobby={code:code||null,t0:Date.now(),list:[],ch:null,iv:0,local:!T_,T:T_,fk:[],rf:[],rfT:0,lfT:0,me:{id:myId,n:cleanName(myName()),s:save.color,o:save.outfit||0,t:Date.now(),v:NETV}};
  $('#lbStatus').textContent=U('SEARCHING');$('#lbCodeBox').classList.toggle('hide',!code);$('#lbGo').classList.add('hide');
  $('#lbCopy').textContent=U('COPY');$('#lbInv').textContent=U('INVITE');
  if(code){$('#lbCode').textContent=code;$('#lbTrk').textContent='👫 '+U('FRIENDS')}
  if(T_){
    lobby.ch=T_.chan(code?'sr_priv_v'+NETV+'_'+code:'sr_lobby_v'+NETV+'_'+TRACKS[save.track].id,lobbyMsg,l=>{if(!lobby)return;lobby.list=l.filter(m=>m&&m.v===NETV).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1)).slice(0,30)},
      st=>{if(!lobby)return;if(st==='err'&&lobby.list.length<=1){if(lobby.code){closeLobby();toast(U('NONET'))}else goLocal()}});
    lobby.ch.track(lobby.me)}
  else goLocal();
  lobby.iv=setInterval(lobbyTick,250);
}
// senza rete: sala d'attesa solo sul dispositivo
function goLocal(){if(!lobby||lobby.local)return;lobby.local=true;try{lobby.ch&&lobby.ch.leave()}catch(e){}lobby.ch=null}
function closeLobby(){if(lobby){clearInterval(lobby.iv);try{lobby.ch&&lobby.ch.leave()}catch(e){}}lobby=null;$('#lobby').classList.add('hide')}
function lobbyReal(){if(lobby.local)return [lobby.me];const L=lobby.list.length?lobby.list:[lobby.me];return L.some(m=>m.id===myId)?L:[...L,lobby.me]}
function newFake(at){const used=new Set([...lobby.fk.map(f=>f.n),...lobbyReal().map(m=>m.n)]);const n=FAKEN.filter(x=>!used.has(x));
  return {id:'f'+Math.random().toString(36).slice(2,8),n:n[Math.floor(Math.random()*n.length)]||('Slime'+(1000+Math.floor(Math.random()*9000))),s:Math.floor(Math.random()*SKINS.length),o:Math.random()<.55?1+Math.floor(Math.random()*(OUTFITS.length-1)):0,at}}
function renderLobby(show){
  $('#lbList').innerHTML=show.slice(0,ROOM_MAX).map((m,i)=>`<div class="lbP${m.id===myId?' me':''}${m.fresh?' fresh':''}"><img src="${thumb(Math.min(SKINS.length-1,m.s|0),Math.min(OUTFITS.length-1,m.o|0))}" alt=""><span>${i===0?'👑 ':''}${cleanName(m.n)}</span></div>`).join('')+
    Array.from({length:Math.max(0,ROOM_MAX-show.length)},()=>`<div class="lbP empty"><i>⏳</i><span>…</span></div>`).join('')}
function lobbyTick(){
  if(!lobby)return;if(lobby.code)return privTick();const now=Date.now(),real=lobbyReal(),host=real[0],amHost=host.id===myId;let fakes;
  if(amHost){
    // il capo stanza decide chi "entra": i posti liberi si riempiono piano piano
    if(!lobby.end)lobby.end=now+FILL_MIN+Math.random()*FILL_MIN*.8;
    const need=ROOM_MAX-Math.min(ROOM_MAX,real.length);
    while(lobby.fk.length>need)lobby.fk.pop();
    while(lobby.fk.length<need){const left=need-lobby.fk.length,from=Math.max(now+1500,(lobby.fk.length?lobby.fk[lobby.fk.length-1].at:now)+1500);
      lobby.fk.push(newFake(from+Math.random()*Math.max(1500,(lobby.end-from)/left)))}
    fakes=lobby.fk.filter(f=>f.at<=now);
    if(lobby.ch&&now-lobby.lfT>900){lobby.lfT=now;lobby.ch.send({t:'lf',h:myId,f:fakes.map(f=>({id:f.id,n:f.n,s:f.s,o:f.o})),v:NETV})}
  } else fakes=(now-lobby.rfT<4000)?lobby.rf:[];
  const show=[...real,...fakes].slice(0,ROOM_MAX);
  const key=show.map(m=>m.id).join();if(key!==lobby.key){lobby.key=key;const old=lobby.shown||new Set();show.forEach(m=>m.fresh=!old.has(m.id));lobby.shown=new Set(show.map(m=>m.id));renderLobby(show);if(lobby.key&&old.size)sfx.boop&&sfx.boop()}
  $('#lbBar').style.width=(show.length/ROOM_MAX*100)+'%';
  $('#lbStatus').textContent=`${U('FOUND')} ${show.length}/${ROOM_MAX} · `+(show.length>=ROOM_MAX?U('STARTS')+'…':U('SEARCHING'));
  // un giocatore vero appena entrato prende il posto di un bot: qualche secondo per vedersi in sala
  if(real.length!==lobby.nReal){if(real.length>(lobby.nReal||0))lobby.joinT=now;lobby.nReal=real.length}
  if(!amHost||show.length<ROOM_MAX||lobby.going||now-(lobby.joinT||0)<4000)return;
  lobby.going=true;
  const members=real.slice(0,ROOM_MAX).map(m=>({id:m.id,n:cleanName(m.n),s:m.s|0,o:m.o|0}));
  const msg={t:'go',tr:save.track,room:myId+now.toString(36),members,bots:makeBots(ROOM_MAX-members.length,members.map(m=>m.s),fakes),delay:3200,v:NETV};
  if(lobby.ch)lobby.ch.send(msg);setTimeout(()=>enterRoom(msg),lobby.local?400:60);
}
function privTick(){const real=lobbyReal(),amHost=real[0].id===myId,show=real.slice(0,ROOM_MAX);
  const key=show.map(m=>m.id+m.n).join();if(key!==lobby.key){const old=lobby.shown||new Set();show.forEach(m=>m.fresh=!old.has(m.id));if(lobby.key&&show.length>old.size)sfx.boop&&sfx.boop();lobby.key=key;lobby.shown=new Set(show.map(m=>m.id));renderLobby(show)}
  $('#lbBar').style.width=(show.length/ROOM_MAX*100)+'%';
  $('#lbStatus').textContent=`${U('FOUND')} ${show.length}/${ROOM_MAX} · `+(amHost?U('WAIT_FR'):U('WAIT_HOST'));
  $('#lbGo').classList.toggle('hide',!amHost||lobby.going)}
function privGo(){if(!lobby||!lobby.code||lobby.going)return;const real=lobbyReal();if(real[0].id!==myId)return;lobby.going=true;
  const members=real.slice(0,ROOM_MAX).map(m=>({id:m.id,n:cleanName(m.n),s:m.s|0,o:m.o|0}));
  const msg={t:'go',tr:save.track,room:lobby.code+Date.now().toString(36),members,bots:makeBots(ROOM_MAX-members.length,members.map(m=>m.s)),delay:3200,v:NETV};
  lobby.ch.send(msg);setTimeout(()=>enterRoom(msg),60)}
const CODE_AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from({length:5},()=>CODE_AB[Math.floor(Math.random()*CODE_AB.length)]).join('');
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const gameURL=()=>{const pu=Portal.shareURL();if(pu)return pu;if(PORTAL_NAME==='none')return /^https?:/.test(location.protocol)?location.origin+location.pathname:'';const r=document.referrer||'';return /^https:\/\/([a-z0-9-]+\.)*gamepix\.com\//.test(r)?r.split('?')[0].split('#')[0]:''};
async function shareText(text,url){
  try{if(await Portal.share(text,url))return true}catch(e){}
  try{if(navigator.share){await navigator.share(url?{text,url}:{text});return true}}catch(e){if(e&&e.name==='AbortError')return true}
  try{await navigator.clipboard.writeText(url?text+' '+url:text);toast('📋 '+U('COPIED'));return true}catch(e){}
  return false}
function lobbyMsg(p){if(!lobby||!p||p.v!==NETV)return;
  if(p.t==='lf'){const real=lobbyReal();if(real[0]&&p.h===real[0].id){lobby.rf=p.f;lobby.rfT=Date.now()}return}
  if(p.t==='go'&&p.members.some(m=>m.id===myId))enterRoom(p)}
function lobbyNick(){const ni=$('#lbNick'),o=save.nick;save.nick=cleanName(ni.value);ni.value=save.nick;persist();if(o!==save.nick)lbName();
  if(lobby){lobby.me.n=save.nick;lobby.key='';if(lobby.ch)lobby.ch.track(lobby.me)}}
function makeBots(nb,taken,fakes=[]){
  const D=DIFF[save.diff],others=SKINS.map((s,i)=>i).filter(i=>!taken.includes(i)).sort(()=>Math.random()-.5),names=BOTN.slice().sort(()=>Math.random()-.5);
  const tg=Array.from({length:nb},(_,i)=>(D.t[0]+(D.t[1]-D.t[0])*(nb>1?i/(nb-1):.5))*TDATA[TRI].ts).sort(()=>Math.random()-.5);
  return Array.from({length:nb},(_,i)=>{const st='AMC'[i%3],pi=Math.floor(Math.random()*3),dur=BOT_PATHS[TRI][st][pi].length/30,si=others[i%others.length];
    const fk=fakes[i];if(fk)return {s:fk.s|0,n:fk.n,fk:1,st,pi,f:+Math.max(.5,Math.min(1.04,dur/tg[i])).toFixed(3),o:fk.o|0};
    return {s:si,n:si>=6?SKINS[si].n:names[i%names.length],st,pi,f:+Math.max(.5,Math.min(1.04,dur/tg[i])).toFixed(3),o:Math.random()<.4?1+Math.floor(Math.random()*(OUTFITS.length-1)):0}})}
function enterRoom(p){
  if(NET)return;const T_=lobby&&!lobby.local?lobby.T:null;lastPriv=lobby&&lobby.code||null;closeLobby();
  loadTrack(p.tr|0);
  if(!T_){start({online:p});return}
  NET={room:p.room,members:p.members,bots:p.bots,host:p.members[0].id,isHost:p.members[0].id===myId,sendT:0,hostSeen:0,T:T_};
  NET.ch=T_.chan('sr_room_'+p.room,roomMsg,null,()=>{});
  start({online:p});
}
function leaveRoom(){if(!NET)return;try{NET.ch.send({t:'bye',i:myId});NET.ch.leave()}catch(e){}NET=null}
const netId=r=>r.me?myId:r.nid;
const byNid=id=>racers.find(r=>netId(r)===id);
const MCODE={ground:0,air:1,wall:2,rope:3};
const authority=r=>r.me||(r.bot&&(!NET||NET.isHost));
function netTick(dt){
  if(!NET||!player)return;
  for(const r of racers)if(r.remote||(r.bot&&!NET.isHost))updRemote(r,dt);
  // il capo stanza è sparito: passa il ruolo
  if(!NET.isHost&&state==='race'){const hs=perf-(byNid(NET.host)||{}).seen;if(NET.hostSeen&&hs>3){const alive=[myId,...racers.filter(r=>r.remote&&perf-r.seen<3).map(r=>r.nid)].sort();NET.host=alive[0];if(NET.host===myId){NET.isHost=true;for(const b of racers)if(b.bot){b.f=b.f||.7}}}}
  NET.sendT-=dt;if(NET.sendT>0)return;NET.sendT=1/12;
  const p=player,msg={t:'s',i:myId,tt:Math.round(performance.now()),x:+p.x.toFixed(2),y:+p.y.toFixed(2),vx:+(p.vx||0).toFixed(1),vy:+(p.vy||0).toFixed(1),c:MCODE[p.mode]*2+(p.dir>0?1:0),ax:p.mode==='rope'?+p.ax.toFixed(2):0,ay:p.mode==='rope'?+p.ay.toFixed(2):0,
    l:p.lap,p:+p.prog.toFixed(1),f:p.fin?1:0,tm:+(p.time||0).toFixed(2),st:(p.stunT>0)?1:0,sh:p.shieldT>0?1:0,bo:p.boostT>0?1:0,fc:p.face,d:p.dead>0?1:0};
  if(NET.isHost)msg.b=racers.filter(r=>r.bot).map(b=>[+b.x.toFixed(2),+b.y.toFixed(2),MCODE[b.mode]*2+(b.dir>0?1:0),+(b.ax||0).toFixed(2),+(b.ay||0).toFixed(2),b.dead?1:0,b.lap,+b.prog.toFixed(1),b.fin?1:0,+(b.time||0).toFixed(2),b.stun>0?1:0,+b.bt.toFixed(3),b.face,+(b.vx||0).toFixed(1),+(b.vy||0).toFixed(1)]);
  NET.ch.send(msg);
}
// ---- movimento degli altri: buffer di istantanee + interpolazione (niente scatti) ----
const NET_DELAY=120;   // ms di ritardo voluto: sempre due istantanee tra cui interpolare
function applyNetState(r,a,ts){
  r.seen=perf;r.lap=a.l;r.prog=a.p;
  r.stun=a.st?1:0;r.shieldT=a.sh?1:0;r.boostT=a.bo?1:0;if(a.fc&&!(r.faceT>0))r.face=a.fc;
  if(a.f&&!r.fin){r.fin=true;r.time=a.tm;r.place=++finCount;setFace(r,'happy',5)}
  const now=performance.now();if(ts===undefined)ts=now;
  const o=now-ts;if(r.noff===undefined||o<r.noff)r.noff=o;else r.noff+=(o-r.noff)*.02;   // differenza d'orologio (segue il minimo)
  const S=r.snaps||(r.snaps=[]),last=S[S.length-1];
  if(last&&ts<=last.t)return;                       // pacchetto vecchio o doppio
  const jump=last&&Math.hypot(a.x-last.x,a.y-last.y)>4;   // ripartenza / teletrasporto
  S.push({t:ts,x:a.x,y:a.y,vx:a.vx,vy:a.vy,c:a.c,ax:a.ax,ay:a.ay,d:a.d,j:jump});if(S.length>14)S.shift();
  if(r.tx0===undefined){r.x=a.x;r.y=a.y;r.tx0=1;netMode(r,S[S.length-1])}
}
function netMode(r,s){if(r.curSnap===s)return;r.curSnap=s;const pm=r.mode;r.mode=MODES[s.c>>1];r.dir=s.c&1?1:-1;r.ws=r.dir;r.ax=s.ax;r.ay=s.ay;r.dead=!!s.d;
  if(r.mode==='rope'&&pm!=='rope')r.ropeT=0;if(pm==='air'&&r.mode==='ground'){r.sqv-=6;r.jig=.4}if(r.mode==='wall'&&pm!=='wall')r.sq=.3}
function updRemote(r,dt){
  r.px=r.x;r.py=r.y;const S=r.snaps;if(!S||!S.length)return;
  const rt=performance.now()-r.noff-NET_DELAY;let x,y,s=S[0];
  if(rt<=S[0].t){x=S[0].x;y=S[0].y}
  else{let k=S.length-1;while(k>0&&S[k].t>rt)k--;s=S[k];const n=S[k+1];
    if(n&&!n.j){const T=(n.t-s.t)/1000,u=(rt-s.t)/(n.t-s.t);
      if(s.vx!==undefined&&n.vx!==undefined&&T<.4){   // curva di Hermite con le velocità: segue salti e dondoli
        const u2=u*u,u3=u2*u,h1=2*u3-3*u2+1,h2=u3-2*u2+u,h3=-2*u3+3*u2,h4=u3-u2;
        x=h1*s.x+h2*T*s.vx+h3*n.x+h4*T*n.vx;y=h1*s.y+h2*T*s.vy+h3*n.y+h4*T*n.vy}
      else{x=s.x+(n.x-s.x)*u;y=s.y+(n.y-s.y)*u}}
    else if(n&&n.j){x=s.x;y=s.y}
    else{const e=Math.min(rt-s.t,220)/1000,vx=s.vx||0,vy=s.vy||0,air=MODES[s.c>>1]==='air';   // nessuna istantanea nuova: prevedo un poco
      x=s.x+vx*e;y=s.y+vy*e-(air?.5*K.G*e*e:0)}}
  netMode(r,s);
  // piccolo ammorbidimento finale e niente salti dovuti a ritardi improvvisi
  if(Math.hypot(x-r.x,y-r.y)>4){r.x=x;r.y=y}else{const k=Math.min(1,dt*30);r.x+=(x-r.x)*k;r.y+=(y-r.y)*k}
  r.vx=(r.x-r.px)/Math.max(dt,1e-3);r.vy=(r.y-r.py)/Math.max(dt,1e-3)}
function roomMsg(p){
  if(!NET||!p)return;
  if(p.t==='s'){const r=byNid(p.i);if(!r)return;applyNetState(r,p,p.tt);if(p.i===NET.host)NET.hostSeen=1;
    if(p.b&&!NET.isHost){const bots=racers.filter(x=>x.bot);p.b.forEach((a,i)=>{const b=bots[i];if(!b)return;applyNetState(b,{x:a[0],y:a[1],vx:a[13],vy:a[14],c:a[2],ax:a[3],ay:a[4],d:a[5],l:a[6],p:a[7],f:a[8],tm:a[9],st:a[10],fc:a[12]},p.tt);b.bt=a[11]})}}
  else if(p.t==='e'){const o=byNid(p.o);if(!o)return;remoteItem(o,p)}
  else if(p.t==='say'){const o=byNid(p.o);if(o)say(o,p.txt,1.2)}
  else if(p.t==='bye'){const r=byNid(p.i);if(r){r.left=true;r.seen=-99;say(r,'👋',2)}}
}
function sendItem(r,k,extra){if(!NET||!authority(r))return;NET.ch.send(Object.assign({t:'e',o:netId(r),k},extra))}
function remoteItem(o,p){
  switch(p.k){
    case'bomb':bombs.push({x:p.x,y:p.y,vx:p.vx,vy:p.vy,t:0,owner:o});voice(o,'nyah',.6,.5);break;
    case'goo':puddles.push({x:p.x,y:p.y,w:1.7,life:14,owner:o,born:perf});break;
    case'quake':comic(o.x,o.y+1,'TREMA!','#c9a6ff',1.1);flash=.4;shake=.6;rings.push({x:o.x,y:o.y,r:0,max:40,c:'#c9a6ff'});for(const r of racers)if(r!==o&&authority(r))hitBy(r,'quake');break;
    case'frizz':burst(o.x,o.y,'#7ff6ff',14,6,4);setFace(o,'grit',2.4);break;
    case'shield':burst(o.x,o.y,'#bff3ff',12,5,3);break;
  }
}

/*MENU*/
/* ===================== LINGUE ===================== */
let LANG=(()=>{try{const s=JSON.parse(localStorage.getItem('slimerush')||'{}');if(s.lang)return s.lang}catch(e){}const n=(navigator.language||'en').toLowerCase().slice(0,2);return ['it','en','es','fr','de','pt'].includes(n)?n:'en'})();
const UI={
 it:{USE:'USA',CHARACTERS:'PERSONAGGI',OUTFITS:'VESTITI',PRIZES:'PREMI',PLAY:'GIOCA',PAUSE:'PAUSA',RESUME:'RIPRENDI',OPTIONS:'OPZIONI',UNLOCK:'SBLOCCA',NEED:'Servono',
   OWNED:'Tuo',SELECTED:'In uso',LOCKED:'Da sbloccare',FREE:'Gratis',NONE:'Nessuno',DAILY:'Regalo del giorno',DAY:'Giorno',CLAIM:'PRENDI',COMEBACK:'Torna domani!',
   VIDEO:'Video premio',VIDEO_T:'Guarda un video e ricevi',WAIT:'Tra poco',MISSIONS:'Missioni del giorno',TROPHIES:'Trofei',DONE:'FATTO',
   PLAYERS:'Giocatori',RIVALS:'Avversari',ITEMBTN:'Pulsante oggetto',AUDIO:'Audio',LANGUAGE:'Lingua',HOWTO:'Come si gioca',LEFT:'Sinistra',CENTER:'Centro',RIGHT:'Destra',
   A_ALL:'Tutto',A_SFX:'Solo effetti',A_OFF:'Muto',EASY:'Facili',NORMAL:'Normali',HARD:'Tosti',SLIMES:'slime',LAPS:'3 giri',RECORD:'record',
   EARNED:'Gocce guadagnate',DOUBLE:'RADDOPPIA',AGAIN:'RIGIOCA',PLACE:'Posizione',RACE:'gara',FALLS:'cadute',NOFALL:'Senza cadute',HITS:'Colpi a segno',
   TIME:'Tempo',RACING:'in corsa',WIN:'Vittoria gelatinosa!',PODIUM:'Sul podio!',RETRY:'Ritenta, ce la puoi fare!',BOUGHT:'Sbloccato!',GOT:'Hai ricevuto',
   H1:'<b>Tocca</b> per saltare: lo slime corre da solo.',H2:'<b>Tieni premuto</b> in aria: lanci la corda al soffitto e dondoli. Lascia per volare via!',
   H3:'Contro un <b>muro</b> tocca per rimbalzare su quello di fronte: così sali i pozzi a zig-zag.',H4:'Prendi le scatole <b>?</b> e usa l\'oggetto col pulsante giallo (o E / Shift).',
   STYLE_A:'Acrobata',ONLINE:'ONLINE',CONNECTING:'Collegamento…',SEARCHING:'Cerco giocatori…',NONET:'Online non disponibile adesso. Gioca con i bot!',FOUND:'Giocatori',STARTS:'si parte tra',BOTSPLAY:'GIOCA CON I BOT',CANCEL:'ANNULLA',NICK:'Il tuo nome online',ONLINEAGAIN:'ANCORA ONLINE',HUMAN:'online',STYLE_M:'Misto',STYLE_C:'Corridore',LAP:'GIRO',FINALLAP:'ULTIMO GIRO!',FINISH:'TRAGUARDO!',GO:'VIA!',TRACK:'Laboratorio Gelatina'},
 en:{USE:'USE',CHARACTERS:'CHARACTERS',OUTFITS:'OUTFITS',PRIZES:'PRIZES',PLAY:'PLAY',PAUSE:'PAUSED',RESUME:'RESUME',OPTIONS:'OPTIONS',UNLOCK:'UNLOCK',NEED:'You need',
   OWNED:'Yours',SELECTED:'In use',LOCKED:'Locked',FREE:'Free',NONE:'None',DAILY:'Daily gift',DAY:'Day',CLAIM:'CLAIM',COMEBACK:'Come back tomorrow!',
   VIDEO:'Video reward',VIDEO_T:'Watch a video and get',WAIT:'Soon',MISSIONS:'Daily missions',TROPHIES:'Trophies',DONE:'DONE',
   PLAYERS:'Players',RIVALS:'Rivals',ITEMBTN:'Item button',AUDIO:'Audio',LANGUAGE:'Language',HOWTO:'How to play',LEFT:'Left',CENTER:'Center',RIGHT:'Right',
   A_ALL:'All on',A_SFX:'Effects only',A_OFF:'Muted',EASY:'Easy',NORMAL:'Normal',HARD:'Tough',SLIMES:'slimes',LAPS:'3 laps',RECORD:'best',
   EARNED:'Drops earned',DOUBLE:'DOUBLE',AGAIN:'PLAY AGAIN',PLACE:'Place',RACE:'race',FALLS:'falls',NOFALL:'No falls',HITS:'Hits',
   TIME:'Time',RACING:'racing',WIN:'Jelly victory!',PODIUM:'On the podium!',RETRY:'Try again, you can do it!',BOUGHT:'Unlocked!',GOT:'You got',
   H1:'<b>Tap</b> to jump: your slime runs by itself.',H2:'<b>Hold</b> in the air: shoot a rope to the ceiling and swing. Let go to fly!',
   H3:'Against a <b>wall</b>, tap to bounce to the opposite one: that\'s how you climb shafts.',H4:'Grab the <b>?</b> boxes and use the item with the yellow button (or E / Shift).',
   STYLE_A:'Acrobat',ONLINE:'ONLINE',CONNECTING:'Connecting…',SEARCHING:'Looking for players…',NONET:'Online is not available right now. Play with bots!',FOUND:'Players',STARTS:'starting in',BOTSPLAY:'PLAY WITH BOTS',CANCEL:'CANCEL',NICK:'Your online name',ONLINEAGAIN:'ONLINE AGAIN',HUMAN:'online',STYLE_M:'Mixed',STYLE_C:'Runner',LAP:'LAP',FINALLAP:'FINAL LAP!',FINISH:'FINISH!',GO:'GO!',TRACK:'Jelly Lab'}};
const U=k=>(UI[LANG]&&UI[LANG][k])||UI.en[k]||UI.it[k]||k;
// frasi e nomi del gioco (scritti in italiano nel codice): traduzione inglese
const EN={'Ops!':'Oops!','Ehm...':'Umm...','Ups!':'Whoops!','Mannaggia!':'Darn it!','Wiii!':'Wheee!','Yuhuu!':'Yoohoo!','Olè!':'Olé!','Ahia!':'Ouch!','Nooo!':'Nooo!',
 'Primo!':'First!','Fatto!':'Done!','Si vola!':"I'm flying!",'Noo!':'Noo!','Dai!':'Go go!','Vai così!':'Keep it up!','Ancora!':'Again!','Evvai!':'Yay!','Podio!':'Podium!',
 'Uffa...':'Ugh...','Ciao ciao!':'Bye bye!','Marameo!':'Nyah nyah!','Permesso!':'Excuse me!','Troppo lento!':'Too slow!','Ehi!':'Hey!','Uffa!':'Ugh!','Sorpasso!':'Overtake!',
 'Ciao!':'Bye!','Ah ah!':'Ha ha!','Bomba':'Bomb','Frizz':'Fizz','Bolla scudo':'Bubble shield','Pozza di colla':'Glue puddle','Tremarella':'Wobble quake','Mal di pancia':'Tummy ache',
 'Corda annodata':'Knotted rope','Prendi!':'Take that!','Regalino!':'A little gift!','Tiè!':'Ha!','Attenti!':'Watch out!','Scivoloso!':'Slippery!','Hihihi':'Hehehe',
 'Bleah...':'Blegh...','La mia corda!':'My rope!','Scudo!':'Shield!','Bum!':'Bam!','Che botta!':'What a hit!','Ooh, un regalo!':'Ooh, a gift!','Cosa sarà?':'What is it?',
 'Mio!':'Mine!','Vedo le stelle...':'Seeing stars...','Ziiiip!':'Zoooom!','Turbooo!':'Turbooo!','Frizzante!':'Fizzy!','Wiiiiii!':'Wheeeee!','Sono Tarzan!':"I'm Tarzan!",
 'Che volo!':'What a flight!','Su, su, su!':'Up, up, up!','Boing boing!':'Boing boing!','Quasi in cima!':'Almost there!','Che stretto!':'So tight!','Mi schiaccio!':"I'm squished!",
 'Permesso...':'Excuse me...','Sono primo!':"I'm first!",'Nessuno mi prende!':"Can't catch me!",'Prendetemi!':'Catch me!','Aspettatemi!':'Wait for me!',
 'Arrivo arrivo!':'Coming, coming!','Ultimo giro!':'Final lap!','Dai dai dai!':'Go go go!','Tutto o niente!':'All or nothing!','Sono gelatina!':"I'm jelly!",'Gnam!':'Yum!',
 'Che bello!':'So fun!','Tremolo tutto!':"I'm all wobbly!",'Sono morbidoso':"I'm squishy",'Pronto!':'Ready!','Ci sono!':"I'm here!",'Sono carico!':'Pumped up!','Mmh...':'Hmm...',
 'Via via via!':'Go go go!','Andiamo!':"Let's go!",'Vai!':'Go!','Si parte!':'Here we go!','Viaaa!':'Gooo!','EVVAI!':'YAY!','SÌÌÌ!':'YESSS!','GRANDE!':'GREAT!','TREMA!':'QUAKE!',
 'Scusa!':'Sorry!','Ehi tu!':'Hey you!','Coccole!':'Cuddles!','DONDOLA':'SWING','QUI!':'HERE!','PASSAGGIO':'LOW','BASSO':'PASSAGE','TOCCA E':'TAP TO','RIMBALZA':'BOUNCE',
 'SALTA!':'JUMP!','FORMULA':'JELLY','GELATINA':'FORMULA','Fragola':'Strawberry','Menta':'Mint','Limone':'Lemon','Mirtillo':'Blueberry','Arancia':'Orange','Uva':'Grape',
 'Micio':'Kitty','Diavoletto':'Little Devil','Angioletto':'Little Angel','Pirata':'Pirate','Re Budino':'King Pudding','Unicorno':'Unicorn','Fragolina':'Berry',
 'Bollicina':'Bubbles','Zombino':'Zombie','Apetta':'Bee','Astronauta':'Astronaut','Ranocchio':'Froggy','Galattico':'Galaxy','Lalala ♪':'Lalala ♪','Uh...':'Uh...',
 'Tocca per saltare · TIENI PREMUTO in aria per la corda · prendi le scatole ?':'Tap to jump · HOLD in the air to swing · grab the ? boxes',
 'Il pozzo si sale rimbalzando: TOCCA ogni volta che tocchi un muro!':'Bounce up the shaft: TAP every time you touch a wall!',
 'Contro il muro TOCCA subito per rimbalzare in alto!':'Against a wall, TAP right away to bounce up!',
 'Sei sul muro: TOCCA per rimbalzare sul muro di fronte e salire':'On a wall: TAP to bounce to the opposite wall and climb',
 'Lascia al momento giusto per farti lanciare in avanti!':'Let go at the right moment to fling forward!',
 'Hai un oggetto! Usalo con E / Shift o con il pulsante giallo':'You got an item! Use it with E / Shift or the yellow button',
 'Fiocco':'Bow','Occhiali da sole':'Sunglasses','Cappellino':'Cap','Cuffie':'Headphones','Sciarpa':'Scarf','Papillon':'Bow tie','Baffi':'Mustache','Cilindro':'Top hat',
 'Fascia':'Headband','Occhialini':'Nerd glasses','Fiorellino':'Flower','Nessuno':'None'};
/*I18N*/
const LANGS=[['it','Italiano'],['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['pt','Português']];
const UI_NEW={
 it:{TRACKSEL:'SCHEMA',CHOOSE:'Scegli lo schema',RANKS:'CLASSIFICA',P_DAY:'Oggi',P_WEEK:'Settimana',P_ALL:'Sempre',M_ALL:'Tutti',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Carico la classifica…',LB_EMPTY:'Nessun tempo ancora: sii il primo!',LB_OFF:'Classifica non disponibile adesso. Riprova più tardi.',YOU:'Tu',YOURPOS:'La tua posizione',
   DAYRANK:'Classifica di oggi',NEWREC:'Nuovo record!',BEST:'Record',NOREC:'Nessun record',TRK_lab:'Laboratorio Gelatina',TRK_fab:'Fabbrica di Caramelle',
   TD_lab:'Il classico: pozzo da risalire a rimbalzi e grandi dondoli con la corda.',TD_fab:'Pieno di incroci: sopra o sotto? Tunnel basso, scorciatoie e pozzo.',ON:'di'},
 en:{TRACKSEL:'TRACK',CHOOSE:'Choose a track',RANKS:'RANKING',P_DAY:'Today',P_WEEK:'This week',P_ALL:'All time',M_ALL:'All',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Loading ranking…',LB_EMPTY:'No times yet: be the first!',LB_OFF:'Ranking not available right now. Try again later.',YOU:'You',YOURPOS:'Your position',
   DAYRANK:"Today's ranking",NEWREC:'New record!',BEST:'Best',NOREC:'No record',TRK_lab:'Jelly Lab',TRK_fab:'Candy Factory',
   TD_lab:'The classic: bounce up the shaft and take big rope swings.',TD_fab:'Full of crossroads: over or under? Low tunnel, shortcuts and a shaft.',ON:'of'},
 es:{USE:'USAR',CHARACTERS:'PERSONAJES',OUTFITS:'ROPA',PRIZES:'PREMIOS',PLAY:'JUGAR',PAUSE:'PAUSA',RESUME:'SEGUIR',OPTIONS:'OPCIONES',UNLOCK:'DESBLOQUEAR',NEED:'Necesitas',
   OWNED:'Tuyo',SELECTED:'En uso',LOCKED:'Bloqueado',FREE:'Gratis',NONE:'Ninguno',DAILY:'Regalo diario',DAY:'Día',CLAIM:'COGER',COMEBACK:'¡Vuelve mañana!',
   VIDEO:'Vídeo premio',VIDEO_T:'Mira un vídeo y recibe',WAIT:'En breve',MISSIONS:'Misiones del día',TROPHIES:'Trofeos',DONE:'HECHO',
   PLAYERS:'Jugadores',RIVALS:'Rivales',ITEMBTN:'Botón de objeto',AUDIO:'Audio',LANGUAGE:'Idioma',HOWTO:'Cómo se juega',LEFT:'Izquierda',CENTER:'Centro',RIGHT:'Derecha',
   A_ALL:'Todo',A_SFX:'Solo efectos',A_OFF:'Silencio',EASY:'Fáciles',NORMAL:'Normales',HARD:'Duros',SLIMES:'slimes',LAPS:'3 vueltas',RECORD:'récord',
   EARNED:'Gotas ganadas',DOUBLE:'DOBLAR',AGAIN:'OTRA VEZ',PLACE:'Puesto',RACE:'carrera',FALLS:'caídas',NOFALL:'Sin caídas',HITS:'Impactos',
   TIME:'Tiempo',RACING:'en carrera',WIN:'¡Victoria gelatinosa!',PODIUM:'¡En el podio!',RETRY:'¡Inténtalo otra vez, tú puedes!',BOUGHT:'¡Desbloqueado!',GOT:'Has recibido',
   H1:'<b>Toca</b> para saltar: tu slime corre solo.',H2:'<b>Mantén pulsado</b> en el aire: lanzas la cuerda al techo y te balanceas. ¡Suelta para volar!',
   H3:'Contra una <b>pared</b>, toca para rebotar a la de enfrente: así subes los pozos en zigzag.',H4:'Coge las cajas <b>?</b> y usa el objeto con el botón amarillo (o E / Shift).',
   STYLE_A:'Acróbata',ONLINE:'ONLINE',CONNECTING:'Conectando…',SEARCHING:'Buscando jugadores…',NONET:'Online no disponible ahora. ¡Juega con los bots!',FOUND:'Jugadores',STARTS:'empieza en',
   BOTSPLAY:'JUGAR CON BOTS',CANCEL:'CANCELAR',NICK:'Tu nombre online',ONLINEAGAIN:'OTRA ONLINE',HUMAN:'online',STYLE_M:'Mixto',STYLE_C:'Corredor',LAP:'VUELTA',FINALLAP:'¡ÚLTIMA VUELTA!',
   FINISH:'¡META!',GO:'¡YA!',TRACKSEL:'CIRCUITO',CHOOSE:'Elige el circuito',RANKS:'RANKING',P_DAY:'Hoy',P_WEEK:'Semana',P_ALL:'Siempre',M_ALL:'Todos',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Cargando ranking…',LB_EMPTY:'Aún no hay tiempos: ¡sé el primero!',LB_OFF:'Ranking no disponible ahora. Inténtalo más tarde.',YOU:'Tú',YOURPOS:'Tu posición',
   DAYRANK:'Ranking de hoy',NEWREC:'¡Nuevo récord!',BEST:'Récord',NOREC:'Sin récord',TRK_lab:'Laboratorio Gelatina',TRK_fab:'Fábrica de Caramelos',
   TD_lab:'El clásico: sube el pozo rebotando y haz grandes balanceos con la cuerda.',TD_fab:'Lleno de cruces: ¿arriba o abajo? Túnel bajo, atajos y pozo.',ON:'de'},
 fr:{USE:'UTILISE',CHARACTERS:'PERSOS',OUTFITS:'TENUES',PRIZES:'PRIX',PLAY:'JOUER',PAUSE:'PAUSE',RESUME:'REPRENDRE',OPTIONS:'OPTIONS',UNLOCK:'DÉBLOQUER',NEED:'Il faut',
   OWNED:'À toi',SELECTED:'Utilisé',LOCKED:'Verrouillé',FREE:'Gratuit',NONE:'Aucun',DAILY:'Cadeau du jour',DAY:'Jour',CLAIM:'PRENDRE',COMEBACK:'Reviens demain !',
   VIDEO:'Vidéo bonus',VIDEO_T:'Regarde une vidéo et reçois',WAIT:'Bientôt',MISSIONS:'Missions du jour',TROPHIES:'Trophées',DONE:'FAIT',
   PLAYERS:'Joueurs',RIVALS:'Adversaires',ITEMBTN:'Bouton objet',AUDIO:'Audio',LANGUAGE:'Langue',HOWTO:'Comment jouer',LEFT:'Gauche',CENTER:'Centre',RIGHT:'Droite',
   A_ALL:'Tout',A_SFX:'Effets seuls',A_OFF:'Muet',EASY:'Faciles',NORMAL:'Normaux',HARD:'Coriaces',SLIMES:'slimes',LAPS:'3 tours',RECORD:'record',
   EARNED:'Gouttes gagnées',DOUBLE:'DOUBLER',AGAIN:'REJOUER',PLACE:'Place',RACE:'course',FALLS:'chutes',NOFALL:'Sans chute',HITS:'Touchés',
   TIME:'Temps',RACING:'en course',WIN:'Victoire gélatineuse !',PODIUM:'Sur le podium !',RETRY:'Réessaie, tu peux le faire !',BOUGHT:'Débloqué !',GOT:'Tu as reçu',
   H1:'<b>Touche</b> pour sauter : ton slime court tout seul.',H2:'<b>Maintiens</b> en l\'air : tu lances la corde au plafond et tu te balances. Lâche pour t\'envoler !',
   H3:'Contre un <b>mur</b>, touche pour rebondir sur celui d\'en face : c\'est comme ça qu\'on monte les puits.',H4:'Attrape les boîtes <b>?</b> et utilise l\'objet avec le bouton jaune (ou E / Shift).',
   STYLE_A:'Acrobate',ONLINE:'EN LIGNE',CONNECTING:'Connexion…',SEARCHING:'Recherche de joueurs…',NONET:'Le jeu en ligne n\'est pas disponible. Joue avec les bots !',FOUND:'Joueurs',STARTS:'départ dans',
   BOTSPLAY:'JOUER AVEC LES BOTS',CANCEL:'ANNULER',NICK:'Ton nom en ligne',ONLINEAGAIN:'ENCORE EN LIGNE',HUMAN:'en ligne',STYLE_M:'Mixte',STYLE_C:'Coureur',LAP:'TOUR',FINALLAP:'DERNIER TOUR !',
   FINISH:'ARRIVÉE !',GO:'PARTEZ !',TRACKSEL:'CIRCUIT',CHOOSE:'Choisis le circuit',RANKS:'CLASSEMENT',P_DAY:'Aujourd\'hui',P_WEEK:'Semaine',P_ALL:'Toujours',M_ALL:'Tous',M_SOLO:'Solo',M_ONLINE:'En ligne',
   LB_LOAD:'Chargement du classement…',LB_EMPTY:'Aucun temps pour l\'instant : sois le premier !',LB_OFF:'Classement indisponible. Réessaie plus tard.',YOU:'Toi',YOURPOS:'Ta position',
   DAYRANK:'Classement du jour',NEWREC:'Nouveau record !',BEST:'Record',NOREC:'Pas de record',TRK_lab:'Labo Gélatine',TRK_fab:'Usine à Bonbons',
   TD_lab:'Le classique : remonte le puits en rebondissant et balance-toi à la corde.',TD_fab:'Plein de croisements : dessus ou dessous ? Tunnel bas, raccourcis et puits.',ON:'sur'},
 de:{USE:'NUTZEN',CHARACTERS:'FIGUREN',OUTFITS:'OUTFITS',PRIZES:'PREISE',PLAY:'SPIELEN',PAUSE:'PAUSE',RESUME:'WEITER',OPTIONS:'OPTIONEN',UNLOCK:'FREISCHALTEN',NEED:'Du brauchst',
   OWNED:'Deins',SELECTED:'Aktiv',LOCKED:'Gesperrt',FREE:'Gratis',NONE:'Keins',DAILY:'Tagesgeschenk',DAY:'Tag',CLAIM:'HOLEN',COMEBACK:'Komm morgen wieder!',
   VIDEO:'Video-Bonus',VIDEO_T:'Schau ein Video und erhalte',WAIT:'Gleich',MISSIONS:'Tagesmissionen',TROPHIES:'Trophäen',DONE:'ERLEDIGT',
   PLAYERS:'Spieler',RIVALS:'Gegner',ITEMBTN:'Item-Taste',AUDIO:'Audio',LANGUAGE:'Sprache',HOWTO:'So wird gespielt',LEFT:'Links',CENTER:'Mitte',RIGHT:'Rechts',
   A_ALL:'Alles',A_SFX:'Nur Effekte',A_OFF:'Stumm',EASY:'Leicht',NORMAL:'Normal',HARD:'Knallhart',SLIMES:'Slimes',LAPS:'3 Runden',RECORD:'Rekord',
   EARNED:'Tropfen verdient',DOUBLE:'VERDOPPELN',AGAIN:'NOCHMAL',PLACE:'Platz',RACE:'Rennen',FALLS:'Stürze',NOFALL:'Ohne Sturz',HITS:'Treffer',
   TIME:'Zeit',RACING:'im Rennen',WIN:'Glibber-Sieg!',PODIUM:'Auf dem Podest!',RETRY:'Versuch es nochmal, du schaffst das!',BOUGHT:'Freigeschaltet!',GOT:'Du hast erhalten',
   H1:'<b>Tippe</b> zum Springen: dein Slime läuft von allein.',H2:'<b>Halte gedrückt</b> in der Luft: du schießt ein Seil an die Decke und schwingst. Loslassen zum Fliegen!',
   H3:'An einer <b>Wand</b> tippen, um zur gegenüberliegenden zu springen: so kletterst du Schächte hoch.',H4:'Schnapp dir die <b>?</b>-Kisten und nutze das Item mit der gelben Taste (oder E / Shift).',
   STYLE_A:'Akrobat',ONLINE:'ONLINE',CONNECTING:'Verbinde…',SEARCHING:'Suche Spieler…',NONET:'Online gerade nicht verfügbar. Spiel mit Bots!',FOUND:'Spieler',STARTS:'Start in',
   BOTSPLAY:'MIT BOTS SPIELEN',CANCEL:'ABBRECHEN',NICK:'Dein Online-Name',ONLINEAGAIN:'NOCHMAL ONLINE',HUMAN:'online',STYLE_M:'Gemischt',STYLE_C:'Läufer',LAP:'RUNDE',FINALLAP:'LETZTE RUNDE!',
   FINISH:'ZIEL!',GO:'LOS!',TRACKSEL:'STRECKE',CHOOSE:'Wähle die Strecke',RANKS:'RANGLISTE',P_DAY:'Heute',P_WEEK:'Woche',P_ALL:'Immer',M_ALL:'Alle',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Lade Rangliste…',LB_EMPTY:'Noch keine Zeiten: sei der Erste!',LB_OFF:'Rangliste gerade nicht verfügbar. Versuch es später.',YOU:'Du',YOURPOS:'Deine Position',
   DAYRANK:'Rangliste heute',NEWREC:'Neuer Rekord!',BEST:'Rekord',NOREC:'Kein Rekord',TRK_lab:'Glibber-Labor',TRK_fab:'Bonbonfabrik',
   TD_lab:'Der Klassiker: Schacht hochspringen und große Seilschwünge.',TD_fab:'Voller Kreuzungen: oben oder unten? Niedriger Tunnel, Abkürzungen und Schacht.',ON:'von'},
 pt:{USE:'USAR',CHARACTERS:'PERSONAGENS',OUTFITS:'ROUPAS',PRIZES:'PRÊMIOS',PLAY:'JOGAR',PAUSE:'PAUSA',RESUME:'CONTINUAR',OPTIONS:'OPÇÕES',UNLOCK:'DESBLOQUEAR',NEED:'Precisa de',
   OWNED:'Seu',SELECTED:'Em uso',LOCKED:'Bloqueado',FREE:'Grátis',NONE:'Nenhum',DAILY:'Presente do dia',DAY:'Dia',CLAIM:'PEGAR',COMEBACK:'Volte amanhã!',
   VIDEO:'Vídeo prêmio',VIDEO_T:'Veja um vídeo e ganhe',WAIT:'Em breve',MISSIONS:'Missões do dia',TROPHIES:'Troféus',DONE:'FEITO',
   PLAYERS:'Jogadores',RIVALS:'Rivais',ITEMBTN:'Botão do item',AUDIO:'Áudio',LANGUAGE:'Idioma',HOWTO:'Como jogar',LEFT:'Esquerda',CENTER:'Centro',RIGHT:'Direita',
   A_ALL:'Tudo',A_SFX:'Só efeitos',A_OFF:'Mudo',EASY:'Fáceis',NORMAL:'Normais',HARD:'Durões',SLIMES:'slimes',LAPS:'3 voltas',RECORD:'recorde',
   EARNED:'Gotas ganhas',DOUBLE:'DOBRAR',AGAIN:'DE NOVO',PLACE:'Posição',RACE:'corrida',FALLS:'quedas',NOFALL:'Sem quedas',HITS:'Acertos',
   TIME:'Tempo',RACING:'correndo',WIN:'Vitória gelatinosa!',PODIUM:'No pódio!',RETRY:'Tente de novo, você consegue!',BOUGHT:'Desbloqueado!',GOT:'Você recebeu',
   H1:'<b>Toque</b> para pular: seu slime corre sozinho.',H2:'<b>Segure</b> no ar: lance a corda no teto e balance. Solte para voar!',
   H3:'Contra uma <b>parede</b>, toque para quicar na da frente: assim você sobe os poços.',H4:'Pegue as caixas <b>?</b> e use o item com o botão amarelo (ou E / Shift).',
   STYLE_A:'Acrobata',ONLINE:'ONLINE',CONNECTING:'Conectando…',SEARCHING:'Procurando jogadores…',NONET:'Online indisponível agora. Jogue com os bots!',FOUND:'Jogadores',STARTS:'começa em',
   BOTSPLAY:'JOGAR COM BOTS',CANCEL:'CANCELAR',NICK:'Seu nome online',ONLINEAGAIN:'ONLINE DE NOVO',HUMAN:'online',STYLE_M:'Misto',STYLE_C:'Corredor',LAP:'VOLTA',FINALLAP:'ÚLTIMA VOLTA!',
   FINISH:'CHEGADA!',GO:'JÁ!',TRACKSEL:'PISTA',CHOOSE:'Escolha a pista',RANKS:'RANKING',P_DAY:'Hoje',P_WEEK:'Semana',P_ALL:'Sempre',M_ALL:'Todos',M_SOLO:'Solo',M_ONLINE:'Online',
   LB_LOAD:'Carregando ranking…',LB_EMPTY:'Nenhum tempo ainda: seja o primeiro!',LB_OFF:'Ranking indisponível agora. Tente mais tarde.',YOU:'Você',YOURPOS:'Sua posição',
   DAYRANK:'Ranking de hoje',NEWREC:'Novo recorde!',BEST:'Recorde',NOREC:'Sem recorde',TRK_lab:'Laboratório Gelatina',TRK_fab:'Fábrica de Doces',
   TD_lab:'O clássico: suba o poço quicando e faça grandes balanços com a corda.',TD_fab:'Cheio de cruzamentos: por cima ou por baixo? Túnel baixo, atalhos e poço.',ON:'de'}};
for(const l in UI_NEW){UI[l]=Object.assign(UI[l]||{},UI_NEW[l])}
const UI_FR={"it": {"FRIENDS": "GIOCA CON GLI AMICI", "FR_D": "Gara privata: crea una stanza e manda il codice ai tuoi amici, oppure inserisci il codice che ti hanno mandato.", "CREATE": "CREA STANZA E INVITA", "JOIN": "ENTRA", "CODE": "Codice stanza", "ENTER_CODE": "Hai un codice?", "COPY": "📋 COPIA", "COPIED": "Copiato!", "INVITE": "📨 INVITA", "SHARE_G": "Condividi il gioco", "START_NOW": "VIA!", "WAIT_HOST": "Aspetta che il capo stanza premi VIA!", "WAIT_FR": "Aspetto gli amici…", "INV_TXT": "Sfidami a Jelly Slime Rush! Codice stanza: {c}", "SHARE_TXT": "Gioca con me a Jelly Slime Rush, corse di slime gommosi!", "BADCODE": "Codice non valido", "ROOMFULL": "Stanza piena o già partita"}, "en": {"FRIENDS": "PLAY WITH FRIENDS", "FR_D": "Private race: create a room and send the code to your friends, or enter the code they sent you.", "CREATE": "CREATE ROOM & INVITE", "JOIN": "JOIN", "CODE": "Room code", "ENTER_CODE": "Got a code?", "COPY": "📋 COPY", "COPIED": "Copied!", "INVITE": "📨 INVITE", "SHARE_G": "Share the game", "START_NOW": "GO!", "WAIT_HOST": "Wait for the host to press GO!", "WAIT_FR": "Waiting for friends…", "INV_TXT": "Race me in Jelly Slime Rush! Room code: {c}", "SHARE_TXT": "Play Jelly Slime Rush with me, squishy slime races!", "BADCODE": "Invalid code", "ROOMFULL": "Room full or already started"}, "es": {"FRIENDS": "JUGAR CON AMIGOS", "FR_D": "Carrera privada: crea una sala y envía el código a tus amigos, o escribe el código que te enviaron.", "CREATE": "CREAR SALA E INVITAR", "JOIN": "ENTRAR", "CODE": "Código de sala", "ENTER_CODE": "¿Tienes un código?", "COPY": "📋 COPIAR", "COPIED": "¡Copiado!", "INVITE": "📨 INVITAR", "SHARE_G": "Compartir el juego", "START_NOW": "¡YA!", "WAIT_HOST": "Espera a que el anfitrión pulse ¡YA!", "WAIT_FR": "Esperando a los amigos…", "INV_TXT": "¡Échame una carrera en Jelly Slime Rush! Código de sala: {c}", "SHARE_TXT": "¡Juega conmigo a Jelly Slime Rush, carreras de slimes blanditos!", "BADCODE": "Código no válido", "ROOMFULL": "Sala llena o ya empezada"}, "fr": {"FRIENDS": "JOUER ENTRE AMIS", "FR_D": "Course privée : crée un salon et envoie le code à tes amis, ou entre le code qu'ils t'ont envoyé.", "CREATE": "CRÉER ET INVITER", "JOIN": "ENTRER", "CODE": "Code du salon", "ENTER_CODE": "Tu as un code ?", "COPY": "📋 COPIER", "COPIED": "Copié !", "INVITE": "📨 INVITER", "SHARE_G": "Partager le jeu", "START_NOW": "PARTEZ !", "WAIT_HOST": "Attends que l'hôte appuie sur PARTEZ !", "WAIT_FR": "J'attends les amis…", "INV_TXT": "Défie-moi sur Jelly Slime Rush ! Code du salon : {c}", "SHARE_TXT": "Joue avec moi à Jelly Slime Rush, des courses de slimes tout mous !", "BADCODE": "Code invalide", "ROOMFULL": "Salon plein ou déjà lancé"}, "de": {"FRIENDS": "MIT FREUNDEN SPIELEN", "FR_D": "Privates Rennen: Erstelle einen Raum und schick den Code an deine Freunde, oder gib den Code ein, den du bekommen hast.", "CREATE": "RAUM ERSTELLEN & EINLADEN", "JOIN": "BEITRETEN", "CODE": "Raumcode", "ENTER_CODE": "Hast du einen Code?", "COPY": "📋 KOPIEREN", "COPIED": "Kopiert!", "INVITE": "📨 EINLADEN", "SHARE_G": "Spiel teilen", "START_NOW": "LOS!", "WAIT_HOST": "Warte, bis der Gastgeber LOS! drückt", "WAIT_FR": "Warte auf Freunde…", "INV_TXT": "Fahr gegen mich in Jelly Slime Rush! Raumcode: {c}", "SHARE_TXT": "Spiel mit mir Jelly Slime Rush, Rennen mit knautschigen Slimes!", "BADCODE": "Ungültiger Code", "ROOMFULL": "Raum voll oder schon gestartet"}, "pt": {"FRIENDS": "JOGAR COM AMIGOS", "FR_D": "Corrida privada: crie uma sala e mande o código para seus amigos, ou digite o código que você recebeu.", "CREATE": "CRIAR SALA E CONVIDAR", "JOIN": "ENTRAR", "CODE": "Código da sala", "ENTER_CODE": "Tem um código?", "COPY": "📋 COPIAR", "COPIED": "Copiado!", "INVITE": "📨 CONVIDAR", "SHARE_G": "Compartilhar o jogo", "START_NOW": "JÁ!", "WAIT_HOST": "Espere o anfitrião apertar JÁ!", "WAIT_FR": "Esperando os amigos…", "INV_TXT": "Corra comigo em Jelly Slime Rush! Código da sala: {c}", "SHARE_TXT": "Jogue Jelly Slime Rush comigo, corridas de slimes molinhos!", "BADCODE": "Código inválido", "ROOMFULL": "Sala cheia ou já começou"}};for(const l in UI_FR)Object.assign(UI[l],UI_FR[l]);const UI_PG={"it": {"PG_BOARDS": "Google Play Games", "PG_ACH": "Obiettivi"}, "en": {"PG_BOARDS": "Google Play Games", "PG_ACH": "Achievements"}, "es": {"PG_BOARDS": "Google Play Juegos", "PG_ACH": "Logros"}, "fr": {"PG_BOARDS": "Google Play Jeux", "PG_ACH": "Succès"}, "de": {"PG_BOARDS": "Google Play Spiele", "PG_ACH": "Erfolge"}, "pt": {"PG_BOARDS": "Google Play Games", "PG_ACH": "Conquistas"}};for(const l in UI_PG)Object.assign(UI[l],UI_PG[l]);const UI_TR={"it": {"TRK_beach": "Spiaggia Tropicale", "TD_beach": "Dune, pozze d'acqua e una passerella di legno: il primo tuffo!", "TRK_lake": "Lago Incantato", "TD_lake": "Salta di ninfea in ninfea, poi la collina e il sentiero alto.", "TRK_forest": "Bosco Gommoso", "TD_forest": "Arrampicati dentro un albero gigante fino alla chioma!", "TRK_snow": "Vetta Innevata", "TD_snow": "Grotta di ghiaccio sotto, cresta di montagna sopra.", "TRK_city": "Città Neon", "TD_city": "Un grattacielo di 4 piani: ascensori, scale e un tuffo nel vuoto.", "TRK_volcano": "Vulcano Caramellato", "TD_volcano": "Caverna di lava ondulata e la salita al cratere.", "TRK_moon": "Base Lunare", "TD_moon": "Crateri e asteroidi con gravità bassa: salti lunghissimi!", "TRK_sky": "Nuvole Arcobaleno", "TD_sky": "Isole di nuvole sospese sopra un mare di fulmini.", "STARS_HOW": "1° = ★★★ · 2° = ★★ · 3° = ★ — le stelle aprono nuovi schemi", "NEEDSTARS": "Servono {n} ★", "NEWTRACK": "Nuovo schema sbloccato!"}, "en": {"TRK_beach": "Tropical Beach", "TD_beach": "Dunes, tide pools and a wooden boardwalk: your first splash!", "TRK_lake": "Enchanted Lake", "TD_lake": "Hop from lily pad to lily pad, then the hill and the high path.", "TRK_forest": "Gummy Forest", "TD_forest": "Climb up inside a giant tree all the way to the canopy!", "TRK_snow": "Snowy Peak", "TD_snow": "An ice cave below, a mountain ridge above.", "TRK_city": "Neon City", "TD_city": "A 4-floor skyscraper: elevators, stairs and a big drop.", "TRK_volcano": "Caramel Volcano", "TD_volcano": "A wavy lava cave and the climb to the crater.", "TRK_moon": "Moon Base", "TD_moon": "Craters and asteroids in low gravity: huge jumps!", "TRK_sky": "Rainbow Clouds", "TD_sky": "Floating cloud islands above a sea of lightning.", "STARS_HOW": "1st = ★★★ · 2nd = ★★ · 3rd = ★ — stars unlock new tracks", "NEEDSTARS": "Needs {n} ★", "NEWTRACK": "New track unlocked!"}, "es": {"TRK_beach": "Playa Tropical", "TD_beach": "Dunas, charcas y una pasarela de madera: ¡el primer chapuzón!", "TRK_lake": "Lago Encantado", "TD_lake": "Salta de nenúfar en nenúfar, luego la colina y el sendero alto.", "TRK_forest": "Bosque Gomoso", "TD_forest": "¡Trepa por dentro de un árbol gigante hasta la copa!", "TRK_snow": "Cumbre Nevada", "TD_snow": "Una cueva de hielo abajo, una cresta de montaña arriba.", "TRK_city": "Ciudad Neón", "TD_city": "Un rascacielos de 4 pisos: ascensores, escaleras y una gran caída.", "TRK_volcano": "Volcán de Caramelo", "TD_volcano": "Una cueva de lava ondulada y la subida al cráter.", "TRK_moon": "Base Lunar", "TD_moon": "Cráteres y asteroides con gravedad baja: ¡saltos enormes!", "TRK_sky": "Nubes Arcoíris", "TD_sky": "Islas de nubes flotantes sobre un mar de rayos.", "STARS_HOW": "1º = ★★★ · 2º = ★★ · 3º = ★ — las estrellas abren circuitos", "NEEDSTARS": "Necesitas {n} ★", "NEWTRACK": "¡Nuevo circuito desbloqueado!"}, "fr": {"TRK_beach": "Plage Tropicale", "TD_beach": "Dunes, flaques d'eau et un ponton en bois : le premier plongeon !", "TRK_lake": "Lac Enchanté", "TD_lake": "Saute de nénuphar en nénuphar, puis la colline et le chemin du haut.", "TRK_forest": "Forêt Gommeuse", "TD_forest": "Grimpe à l'intérieur d'un arbre géant jusqu'à la cime !", "TRK_snow": "Sommet Enneigé", "TD_snow": "Une grotte de glace en bas, une crête de montagne en haut.", "TRK_city": "Ville Néon", "TD_city": "Un gratte-ciel de 4 étages : ascenseurs, escaliers et un grand saut.", "TRK_volcano": "Volcan Caramel", "TD_volcano": "Une grotte de lave ondulée et la montée vers le cratère.", "TRK_moon": "Base Lunaire", "TD_moon": "Cratères et astéroïdes en basse gravité : des sauts immenses !", "TRK_sky": "Nuages Arc-en-ciel", "TD_sky": "Des îles de nuages flottantes au-dessus d'une mer d'éclairs.", "STARS_HOW": "1er = ★★★ · 2e = ★★ · 3e = ★ — les étoiles ouvrent des circuits", "NEEDSTARS": "Il faut {n} ★", "NEWTRACK": "Nouveau circuit débloqué !"}, "de": {"TRK_beach": "Tropenstrand", "TD_beach": "Dünen, Wasserpfützen und ein Holzsteg: der erste Sprung ins Wasser!", "TRK_lake": "Zaubersee", "TD_lake": "Hüpf von Seerose zu Seerose, dann über den Hügel und den hohen Pfad.", "TRK_forest": "Gummiwald", "TD_forest": "Klettere im Inneren eines Riesenbaums bis zur Krone!", "TRK_snow": "Schneegipfel", "TD_snow": "Unten eine Eishöhle, oben ein Berggrat.", "TRK_city": "Neonstadt", "TD_city": "Ein Hochhaus mit 4 Etagen: Aufzüge, Treppen und ein tiefer Fall.", "TRK_volcano": "Karamellvulkan", "TD_volcano": "Eine wellige Lavahöhle und der Aufstieg zum Krater.", "TRK_moon": "Mondbasis", "TD_moon": "Krater und Asteroiden bei niedriger Schwerkraft: riesige Sprünge!", "TRK_sky": "Regenbogenwolken", "TD_sky": "Schwebende Wolkeninseln über einem Blitzmeer.", "STARS_HOW": "1. = ★★★ · 2. = ★★ · 3. = ★ — Sterne schalten Strecken frei", "NEEDSTARS": "Braucht {n} ★", "NEWTRACK": "Neue Strecke freigeschaltet!"}, "pt": {"TRK_beach": "Praia Tropical", "TD_beach": "Dunas, poças d'água e um passadiço de madeira: o primeiro mergulho!", "TRK_lake": "Lago Encantado", "TD_lake": "Pule de vitória-régia em vitória-régia, depois a colina e a trilha alta.", "TRK_forest": "Floresta Gomosa", "TD_forest": "Escale por dentro de uma árvore gigante até a copa!", "TRK_snow": "Pico Nevado", "TD_snow": "Uma caverna de gelo embaixo, uma crista de montanha em cima.", "TRK_city": "Cidade Neon", "TD_city": "Um arranha-céu de 4 andares: elevadores, escadas e uma grande queda.", "TRK_volcano": "Vulcão de Caramelo", "TD_volcano": "Uma caverna de lava ondulada e a subida até a cratera.", "TRK_moon": "Base Lunar", "TD_moon": "Crateras e asteroides em gravidade baixa: saltos enormes!", "TRK_sky": "Nuvens Arco-íris", "TD_sky": "Ilhas de nuvens flutuantes sobre um mar de raios.", "STARS_HOW": "1º = ★★★ · 2º = ★★ · 3º = ★ — estrelas liberam pistas", "NEEDSTARS": "Precisa de {n} ★", "NEWTRACK": "Nova pista liberada!"}};for(const l in UI_TR)Object.assign(UI[l],UI_TR[l]);const UI_CAR={"it": {"DIFF_L": "Difficoltà", "LOWG": "Gravità bassa", "CHOOSE_BTN": "SCEGLI", "TRY_AD": "Gioca con un video", "SOON_T": "Nuovi schemi in arrivo!", "SOON_D": "Lago, montagna, città, luna... stiamo costruendo nuovi schemi. Torna presto!", "SOON_B": "PRESTO!", "AD_LEFT": "{n} su 3"}, "en": {"DIFF_L": "Difficulty", "LOWG": "Low gravity", "CHOOSE_BTN": "SELECT", "TRY_AD": "Play with a video", "SOON_T": "New tracks coming soon!", "SOON_D": "Lake, mountain, city, moon... we're building new tracks. Check back soon!", "SOON_B": "SOON!", "AD_LEFT": "{n} of 3"}, "es": {"DIFF_L": "Dificultad", "LOWG": "Gravedad baja", "CHOOSE_BTN": "ELEGIR", "TRY_AD": "Jugar con un vídeo", "SOON_T": "¡Nuevas pistas muy pronto!", "SOON_D": "Lago, montaña, ciudad, luna... estamos creando nuevas pistas. ¡Vuelve pronto!", "SOON_B": "¡PRONTO!", "AD_LEFT": "{n} de 3"}, "fr": {"DIFF_L": "Difficulté", "LOWG": "Gravité faible", "CHOOSE_BTN": "CHOISIR", "TRY_AD": "Jouer avec une vidéo", "SOON_T": "Nouveaux circuits bientôt !", "SOON_D": "Lac, montagne, ville, lune... on prépare de nouveaux circuits. Reviens vite !", "SOON_B": "BIENTÔT !", "AD_LEFT": "{n} sur 3"}, "de": {"DIFF_L": "Schwierigkeit", "LOWG": "Wenig Schwerkraft", "CHOOSE_BTN": "WÄHLEN", "TRY_AD": "Mit Video spielen", "SOON_T": "Neue Strecken kommen bald!", "SOON_D": "See, Berge, Stadt, Mond... wir bauen neue Strecken. Schau bald wieder vorbei!", "SOON_B": "BALD!", "AD_LEFT": "{n} von 3"}, "pt": {"DIFF_L": "Dificuldade", "LOWG": "Gravidade baixa", "CHOOSE_BTN": "ESCOLHER", "TRY_AD": "Jogar com um vídeo", "SOON_T": "Novas pistas em breve!", "SOON_D": "Lago, montanha, cidade, lua... estamos criando novas pistas. Volte logo!", "SOON_B": "EM BREVE!", "AD_LEFT": "{n} de 3"}};for(const l in UI_CAR)Object.assign(UI[l],UI_CAR[l]);

// missioni e trofei: [es, fr, de, pt] nello stesso ordine
const MIS_X=[['Termina 2 carreras','Termine 2 courses','Beende 2 Rennen','Termine 2 corridas'],['Sube al podio','Monte sur le podium','Komm aufs Podest','Suba ao pódio'],
 ['Gana una carrera','Gagne une course','Gewinne ein Rennen','Vença uma corrida'],['Usa 5 objetos','Utilise 5 objets','Nutze 5 Items','Use 5 itens'],
 ['Golpea a 3 slimes con bombas','Touche 3 slimes avec des bombes','Triff 3 Slimes mit Bomben','Acerte 3 slimes com bombas'],['Haz 25 rebotes en paredes','Fais 25 rebonds sur les murs','Mach 25 Wandsprünge','Faça 25 quiques nas paredes'],
 ['Lanza la cuerda 30 veces','Lance la corde 30 fois','Schwing 30 Mal am Seil','Lance a corda 30 vezes'],['Coge 8 cajas ?','Attrape 8 boîtes ?','Schnapp dir 8 ?-Kisten','Pegue 8 caixas ?'],
 ['Termina una carrera sin caer','Termine une course sans tomber','Beende ein Rennen ohne Sturz','Termine uma corrida sem cair']];
const TRO_X=[['Primera victoria','Première victoire','Erster Sieg','Primeira vitória'],['10 victorias','10 victoires','10 Siege','10 vitórias'],['50 victorias','50 victoires','50 Siege','50 vitórias'],
 ['25 carreras','25 courses','25 Rennen','25 corridas'],['500 lanzamientos de cuerda','500 lancers de corde','500 Seilschwünge','500 lances de corda'],['300 rebotes en paredes','300 rebonds sur les murs','300 Wandsprünge','300 quiques nas paredes'],
 ['25 bombas acertadas','25 bombes réussies','25 Bombentreffer','25 bombas certeiras'],['5 personajes desbloqueados','5 persos débloqués','5 Figuren freigeschaltet','5 personagens desbloqueados'],
 ['5 trajes desbloqueados','5 tenues débloquées','5 Outfits freigeschaltet','5 roupas desbloqueadas'],['20 podios','20 podiums','20 Podestplätze','20 pódios']];
const LX={es:0,fr:1,de:2,pt:3};
const misT=m=>LANG==='it'?m[3]:LANG==='en'?m[4]:MIS_X[MISSIONS.indexOf(m)][LX[LANG]];
const troT=t=>LANG==='it'?t[3]:LANG==='en'?t[4]:TRO_X[TROPHIES.indexOf(t)][LX[LANG]];

// frasi del gioco (chiave = testo italiano), in ordine: es | fr | de | pt
const PHR=`Ops!|¡Uy!|Oups !|Hoppla!|Opa!
Ehm...|Ehm...|Euh...|Ähm...|Hum...
Ups!|¡Ups!|Oups !|Ups!|Ops!
Mannaggia!|¡Jolín!|Zut !|Mist!|Droga!
Wiii!|¡Yuju!|Youpi !|Juhu!|Uhuu!
Yuhuu!|¡Yujuu!|Youhou !|Juhuu!|Iuhuu!
Olè!|¡Olé!|Olé !|Olé!|Olé!
Ahia!|¡Ay!|Aïe !|Autsch!|Ai!
Nooo!|¡Nooo!|Nooon !|Neeein!|Nãooo!
Primo!|¡Primero!|Premier !|Erster!|Primeiro!
Fatto!|¡Hecho!|Fini !|Geschafft!|Feito!
Si vola!|¡A volar!|Je vole !|Ich fliege!|Voando!
Noo!|¡Noo!|Noon !|Neein!|Nãoo!
Dai!|¡Venga!|Allez !|Los!|Vai!
Vai così!|¡Así se hace!|Continue !|Weiter so!|Isso aí!
Ancora!|¡Otra!|Encore !|Nochmal!|De novo!
Evvai!|¡Bien!|Ouais !|Juhu!|Eba!
Podio!|¡Podio!|Podium !|Podest!|Pódio!
Uffa...|Jo...|Pff...|Menno...|Afe...
Ciao ciao!|¡Adiós!|Bye bye !|Tschüssi!|Tchau tchau!
Marameo!|¡Chincha!|Nananère !|Ätsch!|Bem feito!
Permesso!|¡Con permiso!|Pardon !|Platz da!|Licença!
Troppo lento!|¡Muy lento!|Trop lent !|Zu langsam!|Muito lento!
Ehi!|¡Eh!|Hé !|Hey!|Ei!
Uffa!|¡Jo!|Pff !|Menno!|Afe!
Sorpasso!|¡Adelantado!|Dépassé !|Überholt!|Ultrapassei!
Ciao!|¡Chao!|Salut !|Tschüss!|Tchau!
Ah ah!|¡Ja ja!|Ha ha !|Ha ha!|Ha ha!
Bomba|Bomba|Bombe|Bombe|Bomba
Frizz|Burbuja|Pétillant|Brause|Efervescente
Bolla scudo|Burbuja escudo|Bulle bouclier|Schutzblase|Bolha escudo
Pozza di colla|Charco de pegamento|Flaque de colle|Klebepfütze|Poça de cola
Tremarella|Temblequeo|Tremblote|Wackelbeben|Tremedeira
Mal di pancia|Dolor de barriga|Mal de ventre|Bauchweh|Dor de barriga
Corda annodata|Cuerda anudada|Corde nouée|Verknotetes Seil|Corda com nó
Prendi!|¡Toma!|Tiens !|Nimm das!|Toma!
Regalino!|¡Regalito!|Petit cadeau !|Geschenkchen!|Presentinho!
Tiè!|¡Toma ya!|Et toc !|Bätsch!|Toma essa!
Attenti!|¡Cuidado!|Attention !|Achtung!|Cuidado!
Scivoloso!|¡Resbala!|Ça glisse !|Rutschig!|Escorregadio!
Hihihi|Jijiji|Hihihi|Hihihi|Hihihi
Bleah...|Puaj...|Beurk...|Bäh...|Eca...
La mia corda!|¡Mi cuerda!|Ma corde !|Mein Seil!|Minha corda!
Scudo!|¡Escudo!|Bouclier !|Schild!|Escudo!
Bum!|¡Bum!|Boum !|Bumm!|Bum!
Che botta!|¡Qué golpe!|Quel choc !|Was ein Schlag!|Que pancada!
Ooh, un regalo!|¡Oh, un regalo!|Oh, un cadeau !|Oh, ein Geschenk!|Oh, um presente!
Cosa sarà?|¿Qué será?|Qu'est-ce que c'est ?|Was ist das?|O que será?
Mio!|¡Mío!|À moi !|Meins!|Meu!
Vedo le stelle...|Veo estrellas...|Je vois des étoiles...|Ich seh Sterne...|Vendo estrelas...
Ziiiip!|¡Ziiiip!|Ziiiip !|Ziiiip!|Ziiiip!
Turbooo!|¡Turbooo!|Turbooo !|Turbooo!|Turbooo!
Frizzante!|¡Burbujeante!|Pétillant !|Prickelnd!|Borbulhante!
Wiiiiii!|¡Yujuuuu!|Youhouuu !|Juhuuuu!|Uhuuuu!
Sono Tarzan!|¡Soy Tarzán!|Je suis Tarzan !|Ich bin Tarzan!|Sou o Tarzan!
Che volo!|¡Qué vuelo!|Quel vol !|Was ein Flug!|Que voo!
Su, su, su!|¡Arriba, arriba!|Monte, monte !|Hoch, hoch, hoch!|Sobe, sobe, sobe!
Boing boing!|¡Boing boing!|Boing boing !|Boing boing!|Boing boing!
Quasi in cima!|¡Casi arriba!|Presque en haut !|Fast oben!|Quase no topo!
Che stretto!|¡Qué estrecho!|C'est étroit !|So eng!|Que apertado!
Mi schiaccio!|¡Me aplasto!|Je m'écrase !|Ich werd zerquetscht!|Tô amassado!
Permesso...|Con permiso...|Pardon...|Darf ich...|Com licença...
Sono primo!|¡Voy primero!|Je suis premier !|Ich bin Erster!|Sou o primeiro!
Nessuno mi prende!|¡Nadie me pilla!|Personne ne m'attrape !|Mich kriegt keiner!|Ninguém me pega!
Prendetemi!|¡Pilladme!|Attrapez-moi !|Fangt mich!|Me peguem!
Aspettatemi!|¡Esperadme!|Attendez-moi !|Wartet auf mich!|Me esperem!
Arrivo arrivo!|¡Ya voy, ya voy!|J'arrive, j'arrive !|Ich komme!|Tô chegando!
Ultimo giro!|¡Última vuelta!|Dernier tour !|Letzte Runde!|Última volta!
Dai dai dai!|¡Vamos, vamos!|Allez allez !|Los los los!|Vai vai vai!
Tutto o niente!|¡Todo o nada!|Tout ou rien !|Alles oder nichts!|Tudo ou nada!
Sono gelatina!|¡Soy gelatina!|Je suis en gelée !|Ich bin Glibber!|Sou gelatina!
Gnam!|¡Ñam!|Miam !|Mampf!|Nham!
Che bello!|¡Qué guay!|Trop bien !|Wie toll!|Que legal!
Tremolo tutto!|¡Tiemblo entero!|Je tremblote !|Ich wackel!|Tô tremendo!
Sono morbidoso|Soy blandito|Je suis tout mou|Ich bin knautschig|Sou molinho
Pronto!|¡Listo!|Prêt !|Bereit!|Pronto!
Ci sono!|¡Aquí estoy!|Je suis là !|Bin da!|Tô aqui!
Sono carico!|¡A tope!|À fond !|Voll motiviert!|Tô animado!
Mmh...|Mmm...|Mmh...|Mmh...|Hmm...
Via via via!|¡Vamos vamos!|Go go go !|Los los los!|Vai vai vai!
Andiamo!|¡Vamos!|C'est parti !|Auf geht's!|Vamos!
Vai!|¡Ya!|Go !|Los!|Vai!
Si parte!|¡Allá vamos!|On y va !|Es geht los!|Lá vamos nós!
Viaaa!|¡Vamooos!|Gooo !|Looos!|Vaaai!
EVVAI!|¡BIEN!|OUAIS !|JUHU!|EBA!
SÌÌÌ!|¡SÍÍÍ!|OUIII !|JAAA!|SIIIM!
GRANDE!|¡GENIAL!|GÉNIAL !|SUPER!|DEMAIS!
TREMA!|¡TIEMBLA!|TREMBLE !|BEBEN!|TREME!
Scusa!|¡Perdón!|Pardon !|Sorry!|Desculpa!
Ehi tu!|¡Eh, tú!|Hé, toi !|Hey du!|Ei, você!
Coccole!|¡Mimos!|Câlins !|Kuscheln!|Abraços!
DONDOLA|BALANCÉATE|BALANCE-TOI|SCHWING|BALANCE
QUI!|¡AQUÍ!|ICI !|HIER!|AQUI!
PASSAGGIO|PASO|PASSAGE|NIEDRIGER|PASSAGEM
BASSO|BAJO|BAS|DURCHGANG|BAIXA
TOCCA E|TOCA Y|TOUCHE ET|TIPPEN UND|TOQUE E
RIMBALZA|REBOTA|REBONDIS|ABPRALLEN|QUIQUE
SALTA!|¡SALTA!|SAUTE !|SPRING!|PULE!
SOPRA O|¿ARRIBA O|DESSUS OU|OBEN ODER|EM CIMA OU
SOTTO?|ABAJO?|DESSOUS ?|UNTEN?|EMBAIXO?
SALTA O|¿SALTAS O|SAUTE OU|SPRINGEN|PULA OU
SCENDI?|BAJAS?|DESCENDS ?|ODER RUNTER?|DESCE?
FORMULA|FÓRMULA|FORMULE|GLIBBER|FÓRMULA
GELATINA|GELATINA|GÉLATINE|FORMEL|GELATINA
Fragola|Fresa|Fraise|Erdbeere|Morango
Menta|Menta|Menthe|Minze|Menta
Limone|Limón|Citron|Zitrone|Limão
Mirtillo|Arándano|Myrtille|Blaubeere|Mirtilo
Arancia|Naranja|Orange|Orange|Laranja
Uva|Uva|Raisin|Traube|Uva
Micio|Gatito|Minou|Kätzchen|Gatinho
Diavoletto|Diablillo|Diablotin|Teufelchen|Diabinho
Angioletto|Angelito|Angelot|Engelchen|Anjinho
Pirata|Pirata|Pirate|Pirat|Pirata
Re Budino|Rey Flan|Roi Flan|König Pudding|Rei Pudim
Unicorno|Unicornio|Licorne|Einhorn|Unicórnio
Fragolina|Fresita|Fraisette|Beerchen|Moranguinho
Bollicina|Burbujita|Bulle|Bläschen|Bolhinha
Zombino|Zombito|Zombinet|Zombiechen|Zumbizinho
Apetta|Abejita|Abeille|Bienchen|Abelhinha
Astronauta|Astronauta|Astronaute|Astronaut|Astronauta
Ranocchio|Ranita|Grenouille|Fröschchen|Sapinho
Galattico|Galáctico|Galactique|Galaktisch|Galáctico
Tocca per saltare · TIENI PREMUTO in aria per la corda · prendi le scatole ?|Toca para saltar · MANTÉN PULSADO en el aire para la cuerda · coge las cajas ?|Touche pour sauter · MAINTIENS en l'air pour la corde · prends les boîtes ?|Tippen zum Springen · in der Luft GEDRÜCKT HALTEN fürs Seil · schnapp dir die ?-Kisten|Toque para pular · SEGURE no ar para a corda · pegue as caixas ?
Il pozzo si sale rimbalzando: TOCCA ogni volta che tocchi un muro!|El pozo se sube rebotando: ¡TOCA cada vez que toques una pared!|On monte le puits en rebondissant : TOUCHE à chaque mur !|Den Schacht hoch springst du: TIPPE bei jeder Wand!|Sobe-se o poço quicando: TOQUE sempre que bater numa parede!
Contro il muro TOCCA subito per rimbalzare in alto!|¡Contra la pared TOCA enseguida para rebotar hacia arriba!|Contre le mur, TOUCHE vite pour rebondir vers le haut !|An der Wand sofort TIPPEN, um hochzuspringen!|Na parede TOQUE logo para quicar para cima!
Sei sul muro: TOCCA per rimbalzare sul muro di fronte e salire|Estás en la pared: TOCA para rebotar a la de enfrente y subir|Tu es sur le mur : TOUCHE pour rebondir sur celui d'en face et monter|Du hängst an der Wand: TIPPE, um zur anderen Wand zu springen|Você está na parede: TOQUE para quicar na da frente e subir
Lascia al momento giusto per farti lanciare in avanti!|¡Suelta en el momento justo para salir lanzado!|Lâche au bon moment pour être propulsé !|Lass im richtigen Moment los, um nach vorn zu fliegen!|Solte na hora certa para ser lançado!
Hai un oggetto! Usalo con E / Shift o con il pulsante giallo|¡Tienes un objeto! Úsalo con E / Shift o con el botón amarillo|Tu as un objet ! Utilise-le avec E / Shift ou le bouton jaune|Du hast ein Item! Nutze es mit E / Shift oder der gelben Taste|Você tem um item! Use com E / Shift ou o botão amarelo
Fiocco|Lazo|Nœud|Schleife|Laço
Occhiali da sole|Gafas de sol|Lunettes de soleil|Sonnenbrille|Óculos de sol
Cappellino|Gorra|Casquette|Kappe|Boné
Cuffie|Auriculares|Casque audio|Kopfhörer|Fones
Sciarpa|Bufanda|Écharpe|Schal|Cachecol
Papillon|Pajarita|Nœud papillon|Fliege|Gravata-borboleta
Baffi|Bigote|Moustache|Schnurrbart|Bigode
Cilindro|Chistera|Haut-de-forme|Zylinder|Cartola
Fascia|Cinta|Bandeau|Stirnband|Faixa
Occhialini|Gafitas|Lunettes|Brille|Oculinhos
Fiorellino|Florecita|Petite fleur|Blümchen|Florzinha
Nessuno|Ninguno|Aucun|Keins|Nenhum`;
const PH={es:{},fr:{},de:{},pt:{}};
PHR.split('\n').forEach(l=>{const a=l.split('|');if(a.length!==5)return;PH.es[a[0]]=a[1];PH.fr[a[0]]=a[2];PH.de[a[0]]=a[3];PH.pt[a[0]]=a[4]});
Object.assign(EN,{'SOPRA O':'OVER OR','SOTTO?':'UNDER?','SALTA O':'JUMP OR','SCENDI?':'DROP?'});
/*ENDI18N*/

const Tx=s=>LANG==='it'?s:LANG==='en'?(EN[s]??s):((PH[LANG]&&PH[LANG][s])??EN[s]??s);
const pickT=a=>Tx(a[Math.floor(Math.random()*a.length)]);

/* ===================== ADATTATORE PORTALE ===================== */
let sysPaused=false,adBusy=false,lastAd=0,racesDone=0;
function sysPause(on){sysPaused=on;if(AC){if(on)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}inp.hold=false;last=performance.now()}
async function adSession(fn){if(adBusy)return;adBusy=true;sysPause(true);
  try{await Promise.race([Promise.resolve().then(fn),new Promise(r=>setTimeout(r,60000))])}catch(e){}
  adBusy=false;sysPause(false)}
// cosa sa fare ogni versione (sito, GamePix, Android): il gioco chiama sempre Portal.xxx e ogni versione risponde a modo suo
const PortalBase={name:'none',async init(){},loading(p){},async loaded(){},gameStart(){},gameStop(){},happy(){},async interstitial(){},canReward(){return false},async reward(){return false},
  score(track,ms){},trophy(i){},hasBoards(){return false},showBoards(track){},showTrophies(){},playerName(){return ''},back(){return false},
  async share(text,url){return false},shareURL(){return ''}};
/*PORTAL*/
const Portal=Object.assign({},PortalBase,typeof PortalImpl!=='undefined'?PortalImpl:{});
const PORTAL_NAME=Portal.name;
document.addEventListener('visibilitychange',()=>{if(adBusy)return;sysPause(document.hidden)});

/* ===================== PROGRESSI ===================== */
const PRICES=[0,0,0,0,0,0,300,450,500,350,600,800,700,650,400,500,900,550,1000,750,450,1200];
const OUTFITS=[
 {n:'Nessuno',p:0,ops:null},
 {n:'Fiocco',p:150,ops:[['p','M24 -50 L4 -66 L6 -36Z','#ff5a8c','#b3105a',3],['p','M24 -50 L44 -66 L42 -36Z','#ff5a8c','#b3105a',3],['c',24,-50,7,'#ff8fb8','#b3105a',3]]},
 {n:'Occhiali da sole',p:250,ops:[['r',-24,-15,32,20,8,'#1d1030'],['r',9,-15,32,20,8,'#1d1030'],['l','M6 -8 h5','#1d1030',4],['l','M-24 -10 l-22 -6 M41 -10 l8 -3','#1d1030',4],['l','M-17 -9 l8 -2 M16 -9 l8 -2','rgba(255,255,255,.7)',3]]},
 {n:'Cappellino',p:300,ops:[['p','M-42 -44 Q0 -90 42 -44Z','#3f6bff','#1f3a9e',4],['p','M22 -48 L74 -44 L70 -37 L20 -41Z','#2f56d8','#1f3a9e',3],['c',0,-70,5,'#ffd23f']]},
 {n:'Cuffie',p:350,ops:[['l','M-50 -8 Q-52 -74 0 -74 Q52 -74 50 -8','#2a1840',8],['r',-62,-26,18,32,7,'#ff3d8b','#2a1840',3],['r',44,-26,18,32,7,'#ff3d8b','#2a1840',3]]},
 {n:'Sciarpa',p:400,ops:[['p','M-50 24 Q0 46 50 24 L50 40 Q0 62 -50 40Z','#e8293f','#9e1428',3],['p','M-22 38 L-32 74 L-12 74 L-6 42Z','#e8293f','#9e1428',3],['l','M-40 32 Q0 50 40 32','#fff',3]]},
 {n:'Papillon',p:200,ops:[['p','M8 38 L-14 27 L-14 49Z','#ffd23f','#b97a00',3],['p','M8 38 L30 27 L30 49Z','#ffd23f','#b97a00',3],['c',8,38,5,'#ff8420','#b97a00',2]]},
 {n:'Baffi',p:200,ops:[['p','M8 10 q-14 -12 -32 4 q16 8 32 -1 q16 9 32 1 q-18 -16 -32 -4z','#5a3a2a']]},
 {n:'Cilindro',p:600,ops:[['r',-26,-98,52,48,4,'#2a1840','#120a20',3],['r',-40,-56,80,9,4,'#2a1840','#120a20',3],['r',-26,-66,52,9,0,'#ff3d8b']]},
 {n:'Fascia',p:250,ops:[['r',-50,-38,100,13,0,'#ffffff'],['r',-50,-33,100,4,0,'#ff3d8b'],['p','M46 -36 l18 -10 l-4 14z','#ffffff','#d7c8e6',2]]},
 {n:'Occhialini',p:300,ops:[['c',-8,-4,15,null,'#1d1030',4.5],['c',24,-4,15,null,'#1d1030',4.5],['l','M7 -6 h2 M-23 -6 l-24 -4','#1d1030',4]]},
 {n:'Fiorellino',p:350,ops:[...[0,72,144,216,288].map(a=>['c',-24+Math.cos(a*Math.PI/180)*9,-52+Math.sin(a*Math.PI/180)*9,7,'#fff','#ffb3d1',2]),['c',-24,-52,6,'#ffd23f','#b97a00',2]]}];
const DAILY=[50,75,100,125,150,200,300];
const MISSIONS=[['races',2,60,'Finisci 2 gare','Finish 2 races'],['podium',1,80,'Arriva sul podio','Finish on the podium'],['wins',1,120,'Vinci una gara','Win a race'],
 ['items',5,70,'Usa 5 oggetti','Use 5 items'],['bombhits',3,90,'Colpisci 3 slime con le bombe','Hit 3 slimes with bombs'],['walljumps',25,60,'Fai 25 rimbalzi sui muri','Do 25 wall bounces'],
 ['ropes',30,60,'Lancia la corda 30 volte','Swing on the rope 30 times'],['boxes',8,60,'Prendi 8 scatole ?','Grab 8 ? boxes'],['nofall',1,90,'Finisci una gara senza cadere','Finish a race without falling']];
const TROPHIES=[['wins',1,100,'Prima vittoria','First win'],['wins',10,300,'10 vittorie','10 wins'],['wins',50,600,'50 vittorie','50 wins'],['races',25,200,'25 gare','25 races'],
 ['ropes',500,200,'500 lanci di corda','500 rope swings'],['walljumps',300,200,'300 rimbalzi sui muri','300 wall bounces'],['bombhits',25,250,'25 bombe a segno','25 bomb hits'],
 ['chars',5,300,'5 personaggi sbloccati','5 characters unlocked'],['outfits',5,250,'5 vestiti sbloccati','5 outfits unlocked'],['podium',20,300,'20 podi','20 podiums']];
const TR_REQ=[0,3,5,9,12,15,18,21,24,27],TR_PRICE=[0,500,900,1200,1500,1800,2100,2400,2800,3200];
const trStars=i=>{const b=save.bests&&save.bests[TRACKS[i].id];return b&&b.place?Math.max(0,4-b.place):0};
const totStars=()=>TRACKS.reduce((s,t,i)=>s+trStars(i),0);
const AD_UNL=3;let trialT=-1;
const trOpen=i=>i<1||(save.trBuy||[]).includes(i)||totStars()>=(TR_REQ[i]||0);
const starStr=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function initSave(){
  save.coins??=100;save.track??=0;if(!(save.track>=0&&save.track<TRACKS.length))save.track=0;save.bests??={};save.trBuy??=[];save.trAd??={};if(save.trAdV!==2){save.trAd={};save.trAdV=2}if(save.bests.fab&&!save.trBuy.includes(1))save.trBuy.push(1);if(!(save.track<1||save.trBuy.includes(save.track)||TRACKS.reduce((s,t,i)=>{const b=save.bests[t.id];return s+(b&&b.place?Math.max(0,4-b.place):0)},0)>=(TR_REQ[save.track]||0)))save.track=0;if(save.best&&!save.bests.lab){save.bests.lab=save.best}delete save.best;save.owned??=[0,1,2,3,4,5];save.outfit??=0;save.outs??=[0];save.stats??={};save.tro??=[];save.daily??={last:0,streak:0};
  if(!save.owned.includes(save.color))save.color=save.owned[0];
  const d=today();if(!save.mis||save.mis.day!==d){let s=d;const r=()=>(s=(s*16807)%2147483647)/2147483647;const ids=MISSIONS.map((m,i)=>i).sort(()=>r()-.5).slice(0,3);save.mis={day:d,ids,prog:{},got:[]}}
  persist()}
let run={};
function stat(k,n=1){if(!player||state!=='race')return;run[k]=(run[k]||0)+n}
function commitRun(){
  const st=save.stats,mp=save.mis.prog;for(const k in run){st[k]=(st[k]||0)+run[k];mp[k]=(mp[k]||0)+run[k]}
  st.chars=save.owned.length-6;st.outfits=save.outs.length-1;persist();updBadge();syncTrophies()}
function syncTrophies(){save.trSent??=[];TROPHIES.forEach((t,i)=>{if(!save.trSent.includes(i)&&(save.stats[t[0]]||0)>=t[1]){save.trSent.push(i);try{Portal.trophy(i)}catch(e){}}});persist()}
function addCoins(n,src){save.coins+=n;persist();const c=$('#coins');if(c){c.textContent=save.coins;const b=$('#coinsBox');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}sfx.pick&&sfx.pick();if(src)toast(`${U('GOT')} <i class="drop"></i> ${n}`)}
function toast(html){const t=$('#toast');t.innerHTML=html;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800)}
function canDaily(){return save.daily.last!==today()}
function updBadge(){const m=save.mis,n=(canDaily()?1:0)+m.ids.filter(i=>!m.got.includes(i)&&(m.prog[MISSIONS[i][0]]||0)>=MISSIONS[i][1]).length+TROPHIES.filter((t,i)=>!save.tro.includes(i)&&(save.stats[t[0]]||0)>=t[1]).length;
  const b=$('#prBadge');b.textContent=n;b.classList.toggle('hide',!n)}

/* ===================== MENU ===================== */
let pvIdx=0,pv={sq:0,sqv:0,blink:0,look:0,face:'normal',faceT:2,jig:0,hopT:1.2};
function applyTexts(){document.querySelectorAll('[data-t]').forEach(e=>e.textContent=U(e.dataset.t));document.documentElement.lang=LANG}
function renderMenu(){
  applyTexts();$('#coins').textContent=save.coins;
  const sk=SKINS[pvIdx],own=save.owned.includes(pvIdx);
  $('#skName').textContent=Tx(sk.n);
  $('#skInfo').textContent=own?(save.color===pvIdx?'✓ '+U('SELECTED'):U('OWNED')):'🔒 '+U('LOCKED');
  const b=$('#buySk');b.classList.toggle('hide',own);
  if(!own){const pr=PRICES[pvIdx];b.disabled=save.coins<pr;b.innerHTML=(save.coins<pr?`${U('NEED')} `:`🔓 ${U('UNLOCK')} `)+`<i class="drop"></i> ${pr}`}
  const best=save.bests[TRACKS[save.track].id];$('#bTrackN').textContent=U('TRK_'+TRACKS[save.track].id);$('#bTrackS').textContent='⭐ '+totStars()+'/'+TRACKS.length*3;$('#mFoot').textContent=`${U('LAPS')} · ${save.np||8} ${U('SLIMES')} · ${U(['EASY','NORMAL','HARD'][save.diff])}`+(best?` · ${U('RECORD')} ${fmt(best.time)}`:'');
  $('#mSnd').textContent=['♪','🔈','✕'][audioMode];updBadge()}
function stepSkin(d){pvIdx=(pvIdx+d+SKINS.length)%SKINS.length;if(save.owned.includes(pvIdx)){save.color=pvIdx;persist()}pv.sq=-.35;pv.jig=.7;pv.face=pick(['happy','wee','open']);pv.faceT=.8;sfx.boop&&sfx.boop();renderMenu()}
function buySkin(i){const pr=PRICES[i];if(save.owned.includes(i)||save.coins<pr)return false;save.coins-=pr;save.owned.push(i);save.color=i;persist();commitRun();pv.face='happy';pv.faceT=1.5;pv.jig=1;
  hearts&&0;toast('🎉 '+U('BOUGHT'));sfx.finish&&sfx.finish();renderMenu();return true}
$('#prevSk').addEventListener('click',()=>stepSkin(-1));$('#nextSk').addEventListener('click',()=>stepSkin(1));
$('#buySk').addEventListener('click',()=>buySkin(pvIdx));
$('#pv').addEventListener('pointerdown',()=>{ac();pv.sq=-.45;pv.sqv=0;pv.jig=1;pv.face=pick(['happy','wee','taunt','surprised','open']);pv.faceT=1;sfx.jump&&sfx.jump();voice({pitch:SKINS[pvIdx].v,me:true,vcd:0},pick(['giggle','yay','wee','hop','ooh']),1,0)});
$('#mSnd').addEventListener('click',()=>{ac();setAudioMode((audioMode+1)%3);renderMenu()});
$('#mOpt').addEventListener('click',()=>openPanel('opts'));
$('#bFriends').addEventListener('click',()=>{ac();openPanel('friends')});$('#mShare').addEventListener('click',()=>shareGame());
function shareGame(){shareText(U('SHARE_TXT'),gameURL())}
function shareInvite(){if(!lobby||!lobby.code)return;const u=gameURL();shareText(U('INV_TXT').replace('{c}',lobby.code),u?(PORTAL_NAME==='none'?u+'?room='+lobby.code:u):'')}
$('#lbCopy').addEventListener('click',async()=>{if(!lobby||!lobby.code)return;try{await navigator.clipboard.writeText(lobby.code);toast('📋 '+U('COPIED'))}catch(e){toast(lobby.code)}});
$('#lbInv').addEventListener('click',shareInvite);$('#lbGo').addEventListener('click',()=>{ac();privGo()});$('#bTrack').addEventListener('click',()=>{ac();openPanel('tracks')});
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>openPanel(t.dataset.p)));
$('#pClose').addEventListener('click',closePanel);$('#panel').addEventListener('pointerdown',e=>{if(e.target.id==='panel')closePanel()});
$('#bPlay').addEventListener('click',()=>{ac();start()});
$('#bOnline').addEventListener('click',async()=>{ac();if(racesDone>0&&Date.now()-lastAd>120000){lastAd=Date.now();await Portal.interstitial()}openOnline()});
$('#lbCancel').addEventListener('click',closeLobby);{const ni=$('#lbNick');ni.onchange=ni.onblur=lobbyNick;ni.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ni.blur()}}
let panelKind=null;
function handleBack(){
  if(!$('#panel').classList.contains('hide')){closePanel();return true}
  if(lobby){closeLobby();return true}
  if(state==='race'||state==='count'){if(ONL||NET){toMenu();return true}if(!paused)togglePause();else{paused=false;$('#pauseOv').classList.add('hide');toMenu()}return true}
  if(state==='result'){$('#res').classList.add('hide');toMenu();return true}
  return false}
function closePanel(){$('#panel').classList.add('hide');panelKind=null;renderMenu()}
function openPanel(k){panelKind=k;$('#panel').classList.remove('hide');drawPanel()}
const dropI='<i class="drop"></i>';
function drawPanel(){
  const k=panelKind,B=$('#pBody');if(!k)return;
  if(k==='chars'){$('#pTitle').textContent=U('CHARACTERS');
    B.innerHTML='<div class="grid">'+SKINS.map((s,i)=>{const own=save.owned.includes(i);return `<div class="card${i===save.color?' sel':''}${own?'':' lock'}" data-i="${i}"><img src="${thumb(i,save.outfit)}" alt=""><span>${Tx(s.n)}</span>${own?`<span class="own">${i===save.color?'✓ '+U('SELECTED'):U('OWNED')}</span>`:`<span class="pr">${dropI}${PRICES[i]}</span>`}</div>`}).join('')+'</div>';
    B.querySelectorAll('.card').forEach(c=>c.onclick=()=>{const i=+c.dataset.i;if(save.owned.includes(i)){save.color=i;pvIdx=i;persist()}else if(!buySkin(i)){c.classList.remove('no');void c.offsetWidth;c.classList.add('no');pvIdx=i;sfx.bump&&sfx.bump()}else pvIdx=i;renderMenu();drawPanel()})}
  else if(k==='outfits'){$('#pTitle').textContent=U('OUTFITS');
    B.innerHTML='<div class="grid">'+OUTFITS.map((o,i)=>{const own=save.outs.includes(i);return `<div class="card${i===save.outfit?' sel':''}${own?'':' lock'}" data-i="${i}"><img src="${thumb(save.color,i)}" alt=""><span>${Tx(o.n)}</span>${own?`<span class="own">${i===save.outfit?'✓ '+U('SELECTED'):U('OWNED')}</span>`:`<span class="pr">${dropI}${o.p}</span>`}</div>`}).join('')+'</div>';
    B.querySelectorAll('.card').forEach(c=>c.onclick=()=>{const i=+c.dataset.i,o=OUTFITS[i];
      if(!save.outs.includes(i)){if(save.coins<o.p){c.classList.remove('no');void c.offsetWidth;c.classList.add('no');sfx.bump&&sfx.bump();return}save.coins-=o.p;save.outs.push(i);commitRun();toast('🎉 '+U('BOUGHT'));sfx.finish&&sfx.finish()}
      save.outfit=i;persist();pv.jig=1;pv.face='happy';pv.faceT=1;renderMenu();drawPanel()})}
  else if(k==='prizes'){$('#pTitle').textContent=U('PRIZES');const d=save.daily,can=canDaily(),streak=can?(d.last===today()-1||isYesterday(d.last)?d.streak:0):d.streak;
    let h=`<div class="sec">🎁 ${U('DAILY')}</div><div class="days">${DAILY.map((v,i)=>`<div class="${i<streak%7||(!can&&i===(streak-1)%7)?'done':''}${can&&i===streak%7?' today':''}">${U('DAY')} ${i+1}<b>${v}</b></div>`).join('')}</div>
      <div class="rowc"><span class="ic">🎁</span><span class="tx">${U('DAILY')}<small>${can?'+'+DAILY[streak%7]+' 💧':U('COMEBACK')}</small></span><button class="sbtn gold" id="clDaily" ${can?'':'disabled'}>${U('CLAIM')}</button></div>`;
    if(Portal.canReward()){const wait=Math.max(0,180-(Date.now()-(save.vidT||0))/1000|0);h+=`<div class="rowc"><span class="ic">📺</span><span class="tx">${U('VIDEO')}<small>${U('VIDEO_T')} 100 💧</small></span><button class="sbtn" id="clVid" ${wait?'disabled':''}>${wait?U('WAIT'):'▶ +100'}</button></div>`}
    h+=`<div class="sec">🎯 ${U('MISSIONS')}</div>`+save.mis.ids.map(i=>{const m=MISSIONS[i],p=Math.min(m[1],save.mis.prog[m[0]]||0),got=save.mis.got.includes(i);
      return `<div class="rowc"><span class="ic">${got?'✅':'🎯'}</span><span class="tx">${misT(m)}<small>${p}/${m[1]}</small><div class="prog"><i style="width:${p/m[1]*100}%"></i></div></span><button class="sbtn gold" data-m="${i}" ${got||p<m[1]?'disabled':''}>${got?U('DONE'):dropI+m[2]}</button></div>`}).join('');
    h+=`<div class="sec">🏆 ${U('TROPHIES')}</div>`+TROPHIES.map((t,i)=>{const v=Math.min(t[1],save.stats[t[0]]||0),got=save.tro.includes(i);
      return `<div class="rowc"><span class="ic">${got?'🏆':'🥚'}</span><span class="tx">${troT(t)}<small>${v}/${t[1]}</small><div class="prog"><i style="width:${v/t[1]*100}%"></i></div></span><button class="sbtn gold" data-tr="${i}" ${got||v<t[1]?'disabled':''}>${got?U('DONE'):dropI+t[2]}</button></div>`}).join('');
    B.innerHTML=h;
    const cd=$('#clDaily');if(cd)cd.onclick=()=>{if(!canDaily())return;const s=(save.daily.last&&isYesterday(save.daily.last))?save.daily.streak:0;save.daily={last:today(),streak:s+1};addCoins(DAILY[s%7],1);drawPanel();renderMenu()};
    const cv2=$('#clVid');if(cv2)cv2.onclick=async()=>{cv2.disabled=true;const ok=await Portal.reward();if(ok){save.vidT=Date.now();addCoins(100,1)}drawPanel()};
    B.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const i=+b.dataset.m;if(save.mis.got.includes(i))return;save.mis.got.push(i);addCoins(MISSIONS[i][2],1);drawPanel();renderMenu()});
    B.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const i=+b.dataset.tr;if(save.tro.includes(i))return;save.tro.push(i);addCoins(TROPHIES[i][2],1);drawPanel();renderMenu()})}
  else if(k==='tracks'){$('#pTitle').textContent=U('CHOOSE');
    const ts=totStars(),cur=save.track;
    B.innerHTML=`<div class="starhead">⭐ ${ts} / ${TRACKS.length*3}<small>${U('STARS_HOW')}</small></div>
      <div class="car" id="car">${TRACKS.map((t,i)=>{const b=save.bests[t.id],op=trOpen(i),th=TDATA[i].theme,st=trStars(i);
        return `<div class="tcard${op?'':' lock'}${i===cur?' sel':''}" data-i="${i}" style="--c1:${th.bgTop};--c2:${th.bgBot};--ed:${th.edge};--rk:${th.rock}">
          <div class="tpic"><img src="${trackPreview(i)}" alt=""><span class="tnum">${i+1}</span>${i===cur?`<span class="tcur">✓ ${U('SELECTED')}</span>`:''}
            ${op?'':`<div class="tlock"><span class="pad">🔒</span><b>${U('NEEDSTARS').replace('{n}',TR_REQ[i])}</b><small>⭐ ${ts} / ${TR_REQ[i]}</small></div>`}</div>
          <div class="tinfo"><div class="tname"><span class="tico">${TR_ICON[i]}</span>${U('TRK_'+t.id)}</div>
            <div class="tdesc">${U('TD_'+t.id)}</div>
            <div class="trow"><span class="tst">${'<i class="on">★</i>'.repeat(st)}${'<i>★</i>'.repeat(3-st)}</span>
              <span class="tdif">${U('DIFF_L')} ${'<i class="on"></i>'.repeat(TR_DIFF[i])}${'<i></i>'.repeat(5-TR_DIFF[i])}</span></div>
            <div class="trow"><span class="tbest">🏁 ${b?fmt(b.time):U('NOREC')}</span>${TRACKS[i].g&&TRACKS[i].g!==1?`<span class="ttag">🪶 ${U('LOWG')}</span>`:''}</div>
            ${op?`<button class="big tgo" data-go="${i}">${i===cur?'▶ '+U('PLAY'):U('CHOOSE_BTN')}</button>`:`<button class="big tbuy" data-b="${i}"><i class="drop"></i> ${TR_PRICE[i]} · ${U('UNLOCK')}</button>${Portal.canReward()&&(save.trAd[i]||0)<AD_UNL?`<button class="big alt tad" data-a="${i}">📺 ${U('TRY_AD')} <small>${U('AD_LEFT').replace('{n}',AD_UNL-(save.trAd[i]||0))}</small></button>`:''}`}
          </div></div>`}).join('')}<div class="tcard soon" data-i="${TRACKS.length}"><div class="tpic"><div class="soonart"><span>🏖️</span><span>🏔️</span><span>🌙</span><span>🏙️</span><b>?</b></div><span class="tnum">${TRACKS.length+1}</span></div>
          <div class="tinfo"><div class="tname"><span class="tico">🚧</span>${U('SOON_T')}</div><div class="tdesc">${U('SOON_D')}</div><div class="big soonpill">⏳ ${U('SOON_B')}</div></div></div></div>
      <div class="carnav"><button class="ib" id="carL">◀</button><div class="dots">${TRACKS.map((t,i)=>`<i data-d="${i}" class="${trOpen(i)?'':'lk'}"></i>`).join('')}<i data-d="${TRACKS.length}" class="lk"></i></div><button class="ib" id="carR">▶</button></div>`;
    const car=$('#car'),cards=[...car.children],dots=[...B.querySelectorAll('.dots i')];
    const go=(i,sm=true)=>{i=Math.max(0,Math.min(cards.length-1,i));car.scrollTo({left:cards[i].offsetLeft-(car.clientWidth-cards[i].clientWidth)/2,behavior:sm?'smooth':'auto'})};
    const curIdx=()=>{let best=0,bd=1e9;const c=car.scrollLeft+car.clientWidth/2;cards.forEach((el,i)=>{const d=Math.abs(el.offsetLeft+el.clientWidth/2-c);if(d<bd){bd=d;best=i}});return best};
    const upd=()=>{const i=curIdx();dots.forEach((d,k)=>d.classList.toggle('on',k===i));cards.forEach((c,k)=>c.classList.toggle('act',k===i))};
    car.addEventListener('scroll',()=>{clearTimeout(car._t);car._t=setTimeout(upd,60)});
    $('#carL').onclick=()=>{sfx.boop&&sfx.boop();go(curIdx()-1)};$('#carR').onclick=()=>{sfx.boop&&sfx.boop();go(curIdx()+1)};
    dots.forEach((d,k)=>d.onclick=()=>go(k));
    const fit=()=>B.querySelectorAll('.tgo,.tbuy,.tad').forEach(bt=>{bt.style.fontSize='';let f=parseFloat(getComputedStyle(bt).fontSize),n=0;while(bt.scrollWidth>bt.clientWidth+1&&f>10&&n++<30){f-=1;bt.style.fontSize=f+'px'}});
    requestAnimationFrame(()=>{go(cur,false);upd();fit()});
    B.querySelectorAll('.tbuy').forEach(bt=>bt.onclick=e=>{e.stopPropagation();const i=+bt.dataset.b;if(save.coins<TR_PRICE[i]){toast(U('NEED')+' <i class="drop"></i> '+TR_PRICE[i]);return}
      save.coins-=TR_PRICE[i];save.trBuy.push(i);persist();toast('🔓 '+U('TRK_'+TRACKS[i].id));sfx.pick&&sfx.pick();renderMenu();drawPanel();requestAnimationFrame(()=>go(i,false))});
    B.querySelectorAll('.tad').forEach(bt=>bt.onclick=async e=>{e.stopPropagation();const i=+bt.dataset.a;bt.disabled=true;const ok=await Portal.reward();if(!ok){bt.disabled=false;return}
      save.trAd[i]=(save.trAd[i]||0)+1;toast('📺 '+U('TRK_'+TRACKS[i].id)+'<br><small>'+U('AD_LEFT').replace('{n}',AD_UNL-save.trAd[i])+'</small>');persist();
      closePanel();trialT=trOpen(i)?-1:i;if(trialT<0){save.track=i;lbView.track=TRACKS[i].id;persist()}loadTrack(i);start()});
    B.querySelectorAll('.tgo').forEach(bt=>bt.onclick=e=>{e.stopPropagation();const i=+bt.dataset.go;const wasCur=i===save.track;
      if(!wasCur){save.track=i;lbView.track=TRACKS[i].id;persist();loadTrack(i);setupDemo();sfx.pick&&sfx.pick()}closePanel();if(wasCur)$('#bPlay').click()});
    cards.forEach(c=>c.querySelector('.tpic').onclick=()=>{const i=+c.dataset.i;if(i!==curIdx()){go(i);return}if(i>=TRACKS.length)return;if(!trOpen(i)){c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}})}
  else if(k==='ranks'){$('#pTitle').textContent=U('RANKS');const L=lbView;
    const ch=(id,opts,cur)=>`<div class="chips sm" id="${id}">${opts.map(([v,n])=>`<button class="chip${String(cur)===String(v)?' sel':''}" data-v="${v}">${n}</button>`).join('')}</div>`;
    B.innerHTML=(Portal.hasBoards()?`<div class="plat"><button class="sbtn gold" id="pbB">🎮 ${U('PG_BOARDS')}</button><button class="sbtn" id="pbT">🏆 ${U('PG_ACH')}</button></div>`:'')+ch('lbT',TRACKS.map(t=>[t.id,U('TRK_'+t.id)]),L.track)+ch('lbP',[['day',U('P_DAY')],['week',U('P_WEEK')],['all',U('P_ALL')]],L.period)+ch('lbM',[['all',U('M_ALL')],['solo','🤖 '+U('M_SOLO')],['online','🌐 '+U('M_ONLINE')]],L.mode)+'<div id="lbBody" class="lbbody"></div>';
    const on=(id,key)=>$('#'+id).onclick=e=>{const b=e.target.closest('.chip');if(!b)return;L[key]=b.dataset.v;drawPanel()};on('lbT','track');on('lbP','period');on('lbM','mode');
    if($('#pbB')){$('#pbB').onclick=()=>Portal.showBoards(L.track);$('#pbT').onclick=()=>Portal.showTrophies()}
    lbLoad()}
  else if(k==='friends'){$('#pTitle').textContent='👫 '+U('FRIENDS');
    B.innerHTML=`<p class="frd">${U('FR_D')}</p><button class="big" id="frNew" style="width:100%">${U('CREATE')}</button>
     <div class="sec">🔑 ${U('ENTER_CODE')}</div><div class="frrow"><input id="frCode" maxlength="5" placeholder="ABC12" autocomplete="off" spellcheck="false"><button class="sbtn gold" id="frJoin">${U('JOIN')}</button></div>
     <div class="sec">🔗 ${U('SHARE_G')}</div><button class="big alt" id="frShare" style="width:100%">🔗 ${U('SHARE_G')}</button>`;
    const ci=$('#frCode');ci.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('#frJoin').click()};ci.oninput=()=>{ci.value=normCode(ci.value)};
    $('#frNew').onclick=()=>{ac();openOnline(newCode())};
    $('#frJoin').onclick=()=>{const c=normCode(ci.value);if(c.length!==5){toast(U('BADCODE'));ci.focus();return}ac();openOnline(c)};
    $('#frShare').onclick=()=>shareGame()}
  else if(k==='opts'){$('#pTitle').textContent=U('OPTIONS');
    const ch=(id,opts,cur)=>`<div class="chips" id="${id}">${opts.map(([v,n])=>`<button class="chip${String(cur)===String(v)?' sel':''}" data-v="${v}">${n}</button>`).join('')}</div>`;
    B.innerHTML=`<div class="optrow"><h4>${U('NICK')}</h4><input id="oNick" maxlength="12" value="${cleanName(myName())}" autocomplete="off"></div><div class="optrow"><h4>${U('PLAYERS')}</h4>${ch('oNp',[[4,'4'],[6,'6'],[8,'8']],save.np||8)}</div>
     <div class="optrow"><h4>${U('RIVALS')}</h4>${ch('oDiff',[[0,U('EASY')],[1,U('NORMAL')],[2,U('HARD')]],save.diff)}</div>
     <div class="optrow"><h4>${U('ITEMBTN')}</h4>${ch('oIp',[['l','⬅ '+U('LEFT')],['c',U('CENTER')],['r',U('RIGHT')+' ➡']],save.ip||'l')}</div>
     <div class="optrow"><h4>${U('AUDIO')}</h4>${ch('oAu',[[0,'♪ '+U('A_ALL')],[1,'🔈 '+U('A_SFX')],[2,'✕ '+U('A_OFF')]],audioMode)}</div>
     <div class="optrow"><h4>${U('LANGUAGE')}</h4>${ch('oLang',LANGS,LANG)}</div>
     <div class="sec">❓ ${U('HOWTO')}</div>${['H1','H2','H3','H4'].map((h,i)=>`<div class="rowc"><span class="ic">${['👆','🪢','🧱','🎁'][i]}</span><span class="tx" style="font-weight:800">${U(h)}</span></div>`).join('')}`;
    const on=(id,f)=>$('#'+id).onclick=e=>{const b=e.target.closest('.chip');if(!b)return;f(b.dataset.v);persist();drawPanel();renderMenu()};
    const ni=$('#oNick');ni.onchange=ni.onblur=()=>{const o=save.nick;save.nick=cleanName(ni.value);ni.value=save.nick;persist();if(o!==save.nick)lbName()};ni.onkeydown=e=>e.stopPropagation();
    on('oNp',v=>save.np=+v);on('oDiff',v=>save.diff=+v);on('oIp',v=>{save.ip=v;applyIP()});on('oAu',v=>{ac();setAudioMode(+v)});on('oLang',v=>{LANG=v;save.lang=v;for(const k in THUMBS)delete THUMBS[k]})}
}
function isYesterday(d){const t=new Date();t.setDate(t.getDate()-1);return d===t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate()}
function drawPreview(dt){
  const c=$('#pv');if(!c||$('#menu').classList.contains('hide'))return;const w=c.clientWidth;if(!w)return;
  const px=Math.round(w*DPR);if(c.width!==px){c.width=c.height=px}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);
  pv.sqv+=(-90*pv.sq-6*pv.sqv)*dt;pv.sq+=pv.sqv*dt;pv.blink+=dt;pv.jig*=Math.exp(-dt*3);pv.faceT-=dt;pv.hopT-=dt;
  if(pv.faceT<=0){pv.face=pick(['normal','normal','normal','happy','wee','open','taunt']);pv.faceT=rnd(1.5,3)}
  if(pv.hopT<=0){pv.hopT=rnd(1.4,2.6);pv.sqv-=5;pv.jig=.5}
  const own=save.owned.includes(pvIdx),S=px/3.1;
  // ombra
  g.fillStyle='rgba(42,24,64,.35)';g.beginPath();g.ellipse(px/2,px*.8,px*.2*(1+pv.sq*.3),px*.04,0,0,7);g.fill();
  const keep=ctx;ctx=g;ctx.setTransform(S,0,0,-S,px/2,px*.62);
  const v={sq:pv.sq,blink:pv.blink,look:Math.sin(perf*.7)*.6,face:pv.face,skin:SKINS[pvIdx],outfit:OUTFITS[save.outfit],jig:pv.jig,bob:Math.abs(Math.sin(perf*2.2))*.05};
  if(!own)ctx.globalAlpha=.55;drawCube(v,0,.1+Math.max(0,-pv.sq)*.6,Math.sin(perf*1.3)*.08,Math.sin(perf*.35)>0?1:-1,SKINS[pvIdx].c);ctx.globalAlpha=1;
  ctx=keep;
  if(!own){g.font=`${px*.16}px 'Lilita One',sans-serif`;g.textAlign='center';g.fillText('🔒',px*.78,px*.3)}
}
/* ===================== CLASSIFICA ONLINE ===================== */
const lbView={track:'lab',period:'day',mode:'all'};let lbSeq=0;
const LBMOCK=QS.get('lb')==='mock'?{p:{},t:[]}:null;   // solo per le prove
function sbc(){if(window.SR_ONLINE===false)return null;if(SupaT.client)return SupaT.client;if(!(window.supabase&&window.supabase.createClient))return null;
  SupaT.client=window.supabase.createClient(SB_URL,SB_KEY,{realtime:{params:{eventsPerSecond:40}},auth:{persistSession:false,autoRefreshToken:false}});return SupaT.client}
async function rpc(fn,args){
  if(LBMOCK)return mockRpc(fn,args);
  const c=sbc();if(!c)throw new Error('off');
  const r=await Promise.race([c.rpc(fn,args),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),8000))]);if(r.error)throw r.error;return r.data}
function mockRpc(fn,a){const M=LBMOCK;
  if(fn==='sr_new_player'){const id='tok'+Math.random().toString(36).slice(2);M.p[id]={name:a.p_name};return {id,name:a.p_name}}
  if(fn==='sr_set_name'){if(M.p[a.p_id])M.p[a.p_id].name=a.p_name;return {ok:true}}
  if(fn==='sr_submit_time'){M.t.push({id:a.p_id,tr:a.p_track,md:a.p_mode,ms:a.p_time_ms,skin:a.p_skin,outfit:a.p_outfit});const best={};M.t.filter(t=>t.tr===a.p_track).forEach(t=>best[t.id]=Math.min(best[t.id]??1e9,t.ms));const mine=best[a.p_id];return {ok:true,day_rank:1+Object.values(best).filter(v=>v<mine).length,day_best:mine}}
  if(fn==='sr_leaderboard'){const fake=[['Gommolo',61200,'online',3],['BluBlu',64900,'solo',7],['Zuppa',70100,'online',11]].map(([n,ms,mode,skin])=>({id:'f'+n,name:n,ms,mode,skin,outfit:0}));
    const best={};[...fake,...M.t.filter(t=>t.tr===a.p_track).map(t=>({id:t.id,name:M.p[t.id].name,ms:t.ms,mode:t.md,skin:t.skin,outfit:t.outfit}))].filter(t=>a.p_mode==='all'||t.mode===a.p_mode).forEach(t=>{if(!best[t.id]||t.ms<best[t.id].ms)best[t.id]=t});
    const rows=Object.values(best).sort((x,y)=>x.ms-y.ms).map((t,i)=>({pos:i+1,me:t.id===a.p_id,name:t.name,ms:t.ms,mode:t.mode,skin:t.skin,outfit:t.outfit}));
    return {rows:rows.slice(0,a.p_limit),me:rows.find(r=>r.me)||null,total:rows.length}}}
async function lbPid(){if(save.pid)return save.pid;const r=await rpc('sr_new_player',{p_name:myName(),p_skin:save.color|0,p_outfit:save.outfit|0});if(r&&r.id){save.pid=r.id;persist()}return save.pid}
async function lbName(){if(!save.pid)return;try{await rpc('sr_set_name',{p_id:save.pid,p_name:myName()})}catch(e){}}
async function lbSubmit(track,mode,t,place,racers){const box=$('#lbRes');
  try{const pid=await lbPid();if(!pid)throw 0;const r=await rpc('sr_submit_time',{p_id:pid,p_track:track,p_mode:mode,p_time_ms:Math.round(t*1000),p_place:place,p_racers:racers,p_skin:save.color|0,p_outfit:save.outfit|0});
    if(r&&r.ok&&box&&state==='result'){box.innerHTML=`🏅 ${U('DAYRANK')}: <b>${r.day_rank}°</b> <small>(${fmt(r.day_best/1000)})</small> <button class="sbtn" id="lbOpen">${U('RANKS')}</button>`;box.classList.add('on');
      $('#lbOpen').onclick=()=>{lbView.track=track;lbView.period='day';lbView.mode='all';$('#res').classList.add('hide');toMenu();openPanel('ranks')}}}
  catch(e){if(box)box.classList.remove('on')}}
async function lbLoad(){const B=$('#lbBody');if(!B)return;const my=++lbSeq,L={...lbView};B.innerHTML=`<p class="lbmsg">${U('LB_LOAD')}</p>`;
  try{const r=await rpc('sr_leaderboard',{p_track:L.track,p_period:L.period,p_mode:L.mode,p_limit:20,p_id:save.pid||null});if(my!==lbSeq||panelKind!=='ranks')return;
    const row=x=>`<div class="lbr${x.me?' me':''}"><span class="lp">${x.pos<=3?['🥇','🥈','🥉'][x.pos-1]:x.pos+'°'}</span><img src="${thumb(Math.min(SKINS.length-1,x.skin|0),Math.min(OUTFITS.length-1,x.outfit|0))}" alt=""><span class="ln">${cleanName(x.name)}${x.me?' <small>('+U('YOU')+')</small>':''}</span><span class="lm">${x.mode==='online'?'🌐':'🤖'}</span><span class="lt">${fmt(x.ms/1000)}</span></div>`;
    if(!r.rows.length){B.innerHTML=`<p class="lbmsg">🏁 ${U('LB_EMPTY')}</p>`;return}
    B.innerHTML=r.rows.map(row).join('')+(r.me&&!r.rows.some(x=>x.me)?`<div class="lbsep">${U('YOURPOS')}</div>`+row({...r.me,me:true}):'')+`<p class="lbmsg sm">${r.total} slime</p>`}
  catch(e){if(my===lbSeq&&$('#lbBody'))$('#lbBody').innerHTML=`<p class="lbmsg">📡 ${U('LB_OFF')}</p>`}}
/* ===================== RISULTATI ===================== */
const PLACE_COINS=[120,90,70,55,45,35,30,25];
let resCoins=0,resDoubled=false;
function showResult(){
  state='result';Portal.gameStop();const rk=ranking();racers.forEach(r=>{if(!r.fin)r.place=0});
  const pl=player.place,N=racers.length,tid=TRACKS[TRI].id,b=save.bests[tid],openBefore=TRACKS.map((t,i)=>trOpen(i));const newRec=!b||player.time<b.time;save.bests[tid]={time:b?Math.min(b.time,player.time):player.time,place:b?Math.min(b.place,pl):pl};
  stat('races');if(pl<=3)stat('podium');if(pl===1){stat('wins');Portal.happy()}if(!player.deaths)stat('nofall');
  const base=PLACE_COINS[Math.min(7,pl-1)]*(N<8?(N===4?.8:.9):1)|0,nf=player.deaths?0:20,hits=(run.bombhits||0)*10;resCoins=base+nf+hits;resDoubled=false;
  commitRun();state='result';racesDone++;
  save.coins+=resCoins;persist();
  const msg=pl===1?U('WIN'):pl<=3?U('PODIUM'):U('RETRY');
  $('#resBox').innerHTML=`<div class="place">${pl}°</div><p class="sub" style="margin:0">${msg}</p>
   <div class="stars">${starStr(Math.max(0,4-pl))}</div><div class="stat"><span>${U('TIME')} ${fmt(player.time)}${newRec?' 🎉 '+U('NEWREC'):''}</span><span>${player.deaths} ${U('FALLS')}</span></div>
   <div class="tbl"><table>${rk.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}°</td><td><span class="cd" style="background:${r.col}"></span>${r.me?U('YOU'):(r.remote||r.fake?'🌐 ':'')+r.name+' <small style="color:#a58bb8">'+(r.remote||r.fake?U('HUMAN'):U('STYLE_'+r.style))+'</small>'}</td><td>${r.fin?fmt(r.time):U('RACING')}</td></tr>`).join('')}</table></div>
   <div class="lbres" id="lbRes"></div><div class="earn"><i class="drop" style="transform:rotate(180deg)"></i><span>+<b id="earnN">${resCoins}</b><small>${U('PLACE')} ${base}${nf?' · '+U('NOFALL')+' +'+nf:''}${hits?' · '+U('HITS')+' +'+hits:''}</small></span></div>
   <div class="row">${Portal.canReward()?`<button class="big alt" id="bDouble">📺 ${U('DOUBLE')}</button>`:''}<button class="big" id="bAgain">${ONL?U('ONLINEAGAIN'):U('AGAIN')}</button><button class="big alt" id="bMenu">MENU</button></div>`;
  $('#res').classList.remove('hide');$('#hud').classList.add('hide');
  {const nu=TRACKS.map((t,i)=>!openBefore[i]&&trOpen(i)?i:-1).filter(i=>i>=0);if(nu.length)setTimeout(()=>{toast('🔓 '+U('NEWTRACK')+'<br><b>'+nu.map(i=>U('TRK_'+TRACKS[i].id)).join(', ')+'</b>');sfx.pick&&sfx.pick()},900)}
  if(player.fin&&player.time>=30){lbSubmit(tid,ONL?'online':'solo',player.time,pl,N);try{Portal.score(tid,Math.round(player.time*1000))}catch(e){}}
  $('#bAgain').onclick=()=>{ac();if(trialT>=0&&!trOpen(trialT)){toMenu();setTimeout(()=>openPanel&&openPanel('tracks'),50);return}if(ONL){const pc=lastPriv;leaveRoom();$('#res').classList.add('hide');state='menu';setupDemo();$('#menu').classList.remove('hide');openOnline(pc)}else start()};$('#bMenu').onclick=toMenu;
  const bd=$('#bDouble');if(bd)bd.onclick=async()=>{if(resDoubled)return;bd.disabled=true;const ok=await Portal.reward();if(ok){resDoubled=true;save.coins+=resCoins;persist();$('#earnN').textContent=resCoins*2;toast(`${U('GOT')} <i class="drop"></i> ${resCoins}`);bd.remove()}else bd.disabled=false};
}

/*ENDMENU*/
if(QS.get('dbg'))window.__portal=Portal;if(QS.get('dbg'))window.__R=()=>racers;if(QS.get('dbg'))window.__give=(k)=>{giveItem(player,k)};if(QS.get('dbg'))window.__use=()=>useItem(player);if(QS.get('dbg'))window.__big=(i,o,S,face)=>{const c=document.createElement('canvas');c.width=c.height=S;const keep=ctx;ctx=c.getContext('2d');ctx.setTransform(S*.47,0,0,-S*.47,S/2,S*.58);drawCube({sq:0,blink:1,look:.3,face:face||'happy',skin:SKINS[i],outfit:OUTFITS[o]},0,0,0,1,SKINS[i].c);ctx=keep;return c.toDataURL()};if(QS.get('dbg'))window.__dbg={get save(){return save},get player(){return player},get state(){return state},get TRI(){return TRI},showResult,finishMe(t){player.fin=true;player.time=t;player.place=1;racers.forEach(r=>{if(!r.me){r.fin=true;r.time=t+5}});showResult()}};
window.__slime=()=>player&&{x:player.x,y:player.y,mode:player.mode,lap:player.lap,prog:player.prog};
initSave();applyIP();loadTrack(save.track);lbView.track=TRACKS[save.track].id;
(async function boot(){
  const bar=$('#bootBar');const prog=p=>{bar.style.width=p+'%';Portal.loading(p)};
  try{await Portal.init()}catch(e){}prog(30);
  try{await Promise.race([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,2500))])}catch(e){}prog(70);
  for(let i=0;i<SKINS.length;i++)thumb(i,0);prog(100);
  try{await Portal.loaded()}catch(e){}
  $('#boot').classList.add('out');setTimeout(()=>$('#boot').remove(),500);
  toMenu();requestAnimationFrame(frameLoop);
  const rc=normCode(QS.get('room'));if(rc.length===5){try{history.replaceState(null,'',location.pathname)}catch(e){}setTimeout(()=>openOnline(rc),400)}
})();
}
