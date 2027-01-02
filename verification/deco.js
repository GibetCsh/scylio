// Moteur Bühlmann ZH-L16C (compartiment 1b) + gradient factors (Baker)
const ZHL16C={
 n2t:[5.0,8.0,12.5,18.5,27.0,38.3,54.3,77.0,109.0,146.0,187.0,239.0,305.0,390.0,498.0,635.0],
 n2a:[1.1696,1.0,0.8618,0.7562,0.62,0.5043,0.441,0.4,0.375,0.35,0.3295,0.3065,0.2835,0.261,0.248,0.2327],
 n2b:[0.5578,0.6514,0.7222,0.7825,0.8126,0.8434,0.8693,0.891,0.9092,0.9222,0.9319,0.9403,0.9477,0.9544,0.9602,0.9653],
 het:[1.88,3.02,4.72,6.99,10.21,14.48,20.53,29.11,41.2,55.19,70.69,90.34,115.29,147.42,188.24,240.03],
 hea:[1.6189,1.383,1.1919,1.0458,0.922,0.8205,0.7305,0.6502,0.595,0.5545,0.5333,0.5189,0.5181,0.5176,0.5172,0.5119],
 heb:[0.477,0.5747,0.6527,0.7223,0.7582,0.7957,0.8279,0.8553,0.8757,0.8903,0.8997,0.9073,0.9122,0.9171,0.9217,0.9267]
};
function planDive(o){
 const M=o.model||ZHL16C,PWV=0.0627,EPS=1e-9;
 const kN=M.n2t.map(t=>Math.LN2/t),kH=M.het.map(t=>Math.LN2/t);
 const P=d=>o.surf+d*o.barPerM;
 const ascS=o.ascStops||o.asc; // vitesse fond -> 1er palier : o.asc ; entre paliers et vers la surface : ascS
 let inDeco=false;
 // tissus : [pN2[], pHe[]], saturés à l'air en surface, ou tels que laissés par la plongée précédente (o.start, voir satur)
 let [n2,he]=o.start?o.start.map(x=>x.slice()):[Array(16).fill(0.7902*(o.surf-PWV)),Array(16).fill(0)];
 // Schreiner : profondeur d0 -> d1 en t minutes (t>0), gaz g
 function load(T,d0,d1,t,g){
  const fN=1-g.o2-g.he,fH=g.he,p0=P(d0)-PWV,rate=(P(d1)-P(d0))/t;
  const nn=T[0].slice(),hh=T[1].slice();
  for(let i=0;i<16;i++){
   nn[i]=sch(nn[i],fN*p0,fN*rate,kN[i],t);
   hh[i]=sch(hh[i],fH*p0,fH*rate,kH[i],t);
  }
  return [nn,hh];
 }
 function sch(pi,pa,r,k,t){return pa+r*(t-1/k)-(pa-pi-r/k)*Math.exp(-k*t)}
 // plafond (pression absolue tolérée) avec un GF donné
 function ceil(T,gf){
  let m=0;
  for(let i=0;i<16;i++){
   const pn=T[0][i],ph=T[1][i],p=pn+ph;
   const a=(M.n2a[i]*pn+M.hea[i]*ph)/p,b=(M.n2b[i]*pn+M.heb[i]*ph)/p;
   m=Math.max(m,(p-a*gf)/(gf/b+1-gf));
  }
  return m;
 }
 const travel=(d0,d1)=>Math.abs(d1-d0)/(d1>d0?o.desc:inDeco?ascS:o.asc);
 // gaz de transit, o.travel = {gas, sw} (sw multiple de 3) : respiré de la surface à sw à la descente, puis mélange fond ;
 // repris à sw à la remontée si aucun gaz de déco n'a pris le relais plus bas ; back:false = bloc perdu au fond, non repris
 const tr=o.travel,back=tr&&tr.back!==false;
 // trajet d0 -> d1 au gaz g, coupé à sw si l'on y quitte ou retrouve le transit : [[gaz, prof. début, prof. fin, durée], ...]
 function legs(d0,d1,t,g){
  if(!tr||g!==o.bottom||Math.min(d0,d1)>=tr.sw-EPS||(d1<d0&&!back)) return [[g,d0,d1,t]];
  if(Math.max(d0,d1)<=tr.sw+EPS) return [[tr.gas,d0,d1,t]];
  const t1=t*Math.abs(d0-tr.sw)/Math.abs(d0-d1),up=d1<d0;
  return [[up?g:tr.gas,d0,tr.sw,t1],[up?tr.gas:g,tr.sw,d1,t-t1]];
 }
 const move=(T,d0,d1,t,g)=>legs(d0,d1,t,g).reduce((X,[x,a,b,k])=>load(X,a,b,k,x),T);
 // gaz disponibles à la profondeur d (le plus riche en O2 dont la prof. de changement >= d)
 const gases=[o.bottom,...(o.deco||[])];
 function bestGas(d,cur){
  let g=cur;
  for(const x of o.deco||[]) if(d<=x.sw+EPS && x.o2>g.o2) g=x;
  return back&&g===o.bottom&&d<=tr.sw+EPS?tr.gas:g;
 }
 let T=[n2,he],rt=0,gas=o.bottom;
 const segs=[]; // segments réels : gaz, prof. début, prof. fin, durée, phase
 const seg=(g,d0,d1,t,ph)=>{const l=segs[segs.length-1];if(l&&l.g===g&&l.d0===d0&&l.d1===d0&&d0===d1&&l.ph===ph)l.t+=t;else segs.push({g,d0,d1,t,ph})};
 const segMove=(g,d0,d1,t,ph)=>legs(d0,d1,t,g).forEach(([x,a,b,k])=>seg(x,a,b,k,ph));
 // niveaux : un seul (o.depth, o.time) ou plusieurs (o.levels), tous au gaz fond.
 // Durée du 1er niveau : descente incluse. Durée des suivants : temps passé au niveau, trajet en plus.
 const L=o.levels||[{depth:o.depth,time:o.time}],levels=[];
 // remontée directe en surface possible (GF haut), au gaz fond (prudent), sauf transit repris près de la surface
 const direct=(T,d)=>ceil(move(T,d,0,d/o.asc,gas),o.gfHi)<=o.surf+EPS;
 // descente
 let D=L[0].depth;
 const td=D/o.desc;
 if(td>=L[0].time) return {error:(L.length>1?'Niveau 1 : la durée doit être supérieure':'Le temps fond doit être supérieur')+' au temps de descente ('+td.toFixed(1).replace('.',',')+' min).'};
 T=move(T,0,D,td,gas);rt+=td;segMove(gas,0,D,td,'fond');
 T=load(T,D,D,L[0].time-td,gas);rt=L[0].time;seg(gas,D,D,L[0].time-td,'fond');
 levels.push({depth:D,move:td,arr:td,dep:rt});
 for(let i=1;i<L.length;i++){
  const to=L[i].depth,tt=travel(D,to);
  if(to<D&&!direct(T,D)){
   // des paliers sont dus : remontée de 3 m en 3 m, seulement si le plafond GF bas permet la profondeur suivante
   for(let x=D,X=T;x>to+EPS;){
    const nx=Math.max(to,Math.ceil(x/3-EPS)*3-3);
    if(ceil(X,o.gfLo)>P(nx)+EPS) return {error:'ceiling',level:i,depth:to,blocked:x};
    X=load(X,x,nx,travel(x,nx),gas);x=nx;
   }
  }
  if(tt>0){T=load(T,D,to,tt,gas);rt+=tt;seg(gas,D,to,tt,'fond')}
  T=load(T,to,to,L[i].time,gas);seg(gas,to,to,L[i].time,'fond');
  levels.push({depth:to,move:tt,arr:rt,dep:rt+L[i].time});
  rt+=L[i].time;D=to;
 }
 const lastStop=o.last||3; // dernier palier : 3, 4,5 ou 6 m
 // profondeur suivante en remontant : multiple de 3 m au-dessus, puis le dernier palier, puis la surface
 const upTo=d=>{const n=Math.ceil(d/3-EPS)*3-3;return n>=lastStop?n:d>lastStop+EPS?lastStop:0};
 const bt=rt; // début de la remontée finale, depuis D (dernier niveau)
 // sans palier ?
 {
  const t=D/o.asc;
  if(direct(T,D)){
   const switches=back?[{depth:tr.sw,gas:tr.gas,rt:bt+(D-tr.sw)/o.asc}]:[];
   // palier de sécurité optionnel, à la profondeur du dernier palier ; avec des paliers obligatoires, voir plus bas
   if(o.safety>0&&D>lastStop){
    const X=lastStop;
    const t1=(D-X)/o.asc,t2=X/ascS;
    const gX=back&&tr.sw>=X?tr.gas:gas; // gaz respiré au palier
    if(back&&tr.sw<X)switches[0].rt=bt+t1+o.safety+(X-tr.sw)/ascS;
    segMove(gas,D,X,t1,'remontee');seg(gX,X,X,o.safety,'deco');segMove(gX,X,0,t2,'deco');
    const tts=t1+o.safety+t2;
    return {ndl:true,stops:[{depth:X,time:o.safety,gas:gX,rt:bt+t1+o.safety,safety:true}],switches,segs,levels,bt,runtime:bt+tts,tts,firstStop:0};
   }
   segMove(gas,D,0,t,'remontee');return {ndl:true,stops:[],switches,segs,levels,bt,runtime:bt+t,tts:t,firstStop:0};
  }
 }
 // remontée libre par paliers de 3 m jusqu'au premier palier (GF bas)
 let d=D;
 const stops=[],switches=[];
 while(true){
  const nd=upTo(d);
  if(nd<=0) break;
  const tt=travel(d,nd);
  const T2=move(T,d,nd,tt,gas);
  if(ceil(T,o.gfLo)>P(nd)+EPS) break; // plafond actuel plus profond que la cible : premier palier ici
  T=T2;rt+=tt;segMove(gas,d,nd,tt,'remontee');d=nd;
  const g=bestGas(d,gas);
  if(g!==gas){gas=g;switches.push({depth:d,gas:g,rt});}
 }
 const first=d;inDeco=true;
 const gfAt=x=>o.gfHi+(o.gfLo-o.gfHi)*x/first;
 while(d>0){
  const nd=upTo(d);
  const g=bestGas(d,gas);
  if(g!==gas){gas=g;switches.push({depth:d,gas:g,rt});}
  const gfN=gfAt(nd);
  let t=0;
  // au moins 1 min par palier, puis minute par minute
  do{T=load(T,d,d,1,gas);t++;rt++;seg(gas,d,d,1,'deco');}while(ceil(T,gfN)>P(nd)+EPS&&t<2000);
  if(t>=2000) return {error:'Calcul impossible (palier infini).'};
  stops.push({depth:d,time:t,gas,rt});
  // palier de sécurité en plus de la déco obligatoire : au dernier palier, sur le même gaz
  if(nd===0&&o.safety>0){T=load(T,d,d,o.safety,gas);rt+=o.safety;seg(gas,d,d,o.safety,'deco');stops.push({depth:d,time:o.safety,gas,rt,safety:true})}
  const tt=travel(d,nd);
  const go=legs(d,nd,tt,gas); // en deux parties si le transit n'est repris qu'après le dernier palier
  T=move(T,d,nd,tt,gas);segMove(gas,d,nd,tt,'deco');
  if(go.length>1){gas=go[1][0];switches.push({depth:tr.sw,gas,rt:rt+go[0][3]})}
  rt+=tt;d=nd;
 }
 return {ndl:false,stops,switches,segs,levels,bt,runtime:rt,tts:rt-bt,firstStop:first};
}
// tissus [pN2[], pHe[]] après une suite de segments {g, d0, d1, t}, à partir des tissus T (par défaut saturés à l'air en surface)
function satur(segs,surf,bpm,T){
 const M=ZHL16C,W=0.0627,X=T?T.map(x=>x.slice()):[Array(16).fill(0.7902*(surf-W)),Array(16).fill(0)];
 for(const s of segs){
  if(!(s.t>0))continue;
  const p=surf+s.d0*bpm-W,r=(s.d1-s.d0)*bpm/s.t,f=[1-s.g.o2-s.g.he,s.g.he];
  [M.n2t,M.het].forEach((H,j)=>{for(let i=0;i<16;i++){
   const k=Math.LN2/H[i],a=f[j]*p,b=f[j]*r;
   X[j][i]=a+b*(s.t-1/k)-(a-X[j][i]-b/k)*Math.exp(-k*s.t);
  }});
 }
 return X;
}
// GF à l'arrivée en surface : pour le compartiment le plus chargé, part (en %) de l'écart entre la pression de surface et sa
// limite de Bühlmann (M-value). i : numéro du compartiment, de 0 à 15. 0 si aucun compartiment n'est au-dessus de la surface
function gfSurf(T,surf){
 const M=ZHL16C;let gf=0,k=0,m=-Infinity;
 for(let i=0;i<16;i++){
  const pn=T[0][i],ph=T[1][i],p=pn+ph,a=(M.n2a[i]*pn+M.hea[i]*ph)/p,b=(M.n2b[i]*pn+M.heb[i]*ph)/p,g=(p-surf)/(a+surf/b-surf);
  if(g>m){m=g;k=i;gf=Math.max(0,g*100)}
 }
 return {gf,i:k};
}
if(typeof module!=='undefined') module.exports={planDive,satur,gfSurf,ZHL16C};
