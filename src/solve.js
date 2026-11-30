const {Core,TRACKS}=require('./core.js');
const ti=+(process.argv[2]||0),seed=+(process.argv[3]||1),laps=+(process.argv[4]||3),BW=+(process.argv[5]||250),PEN=+(process.argv[6]||0),TAG=process.argv[7]||'';
const tr=Core.build(TRACKS[ti]);Core.K.LAPS=laps;
let rs=seed;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
const clone=p=>Object.assign({},p,{safe:Object.assign({},p.safe),fn:p.fn.slice()});
const MC={ground:0,air:1,wall:2,rope:3};
const ev={};const emit=t=>{ev[t]=(ev[t]||0)+1};
let beam=[{p:Core.newRacer?null:null}];
const p0=Object.assign((()=>{const s=tr.T.start;return {x:s[0],y:s[1],vx:0,vy:0,dir:1,mode:'ground',fn:[0,1],ws:0,ax:0,ay:0,ropeL:0,coy:0,jbuf:0,bumpT:0,bumpDir:1,aCool:0,boostT:0,dead:0,freeze:0,safe:{x:s[0],y:s[1],dir:1},fin:false,time:0,deaths:0,lap:0,seg:0,s:0,prog:0}})());
Core.progress(tr,p0);
beam=[{p:p0,hold:false,par:null,fr:[]}];
const dt=1/60;let sol=null,c;
for(c=0;c<1500&&!sol;c++){
  const next=[],seen=new Set();
  for(const b of beam)for(const a of [0,1]){
    const p=clone(b.p);let press=a&&!b.hold;const fr=[];const em=t=>{emit(t);if(t==='grab')p.grabs=(p.grabs||0)+1};
    for(let k=0;k<6;k++){Core.update(tr,p,{press,hold:!!a},dt,em);press=false;if(k%2===1)fr.push([+p.x.toFixed(2),+p.y.toFixed(2),MC[p.mode]*2+(p.dir>0?1:0),p.mode==='rope'?+p.ax.toFixed(2):0,p.mode==='rope'?+p.ay.toFixed(2):0,p.dead>0?1:0]);if(p.fin)break}
    const key=[Math.round(p.x*3),Math.round(p.y*3),p.mode,p.dir,Math.round(p.vx),a].join();
    if(seen.has(key))continue;seen.add(key);
    const n={p,hold:!!a,par:b,fr,sc:p.prog-p.deaths*25-(p.grabs||0)*PEN+(rnd()-.5)*1.2};
    if(p.fin){sol=n;break}next.push(n)}
  next.sort((x,y)=>y.sc-x.sc);beam=next.slice(0,BW);
}
const best=sol||beam[0];const frames=[];for(let n=best;n;n=n.par)frames.unshift(...n.fr);
console.error('stile',TAG,'pen',PEN,'grab',best.p.grabs||0,'seed',seed,sol?'FINITO':'NON finito',(frames.length/30).toFixed(1)+'s','giri',best.p.lap,'morti',best.p.deaths,'L',tr.L.toFixed(0),'pos',best.p.x.toFixed(1),best.p.y.toFixed(1),JSON.stringify(ev));
require('fs').writeFileSync(`path_${ti}_${TAG}${seed}.json`,JSON.stringify(frames));
