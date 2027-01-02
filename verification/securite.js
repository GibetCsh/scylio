// node securite.js : palier de sécurité sur des plongées tirées au hasard (simples et multi-niveaux, 0 à 2 gaz de déco, transit)
const {planDive,satur,gfSurf}=require('./deco.js');
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const N=+process.argv[2]||1000,near=(a,b)=>Math.abs(a-b)<1e-6,bad=[];let deco=0,ndl=0,err=0,hausse=0;
for(let i=0;i<N;i++){
 const [o2,he]=pick([[21,0],[32,0],[28,0],[21,35],[18,45],[15,55]]),hypo=o2<18,depth=Math.round(12+rnd()*(hypo?55:45))+(hypo?10:0),time=Math.ceil(depth/20)+2+Math.round(rnd()*40);
 const gf=pick([[30,70],[70,85],[85,85]]),g=(o,sw)=>({o2:o/100,he:0,sw}),surf=pick([1.013,0.9]),bpm=pick([0.1,0.0980665]);
 const o={surf,barPerM:bpm,asc:9,ascStops:pick([3,6,9]),desc:20,last6:rnd()<.3,gfLo:gf[0]/100,gfHi:gf[1]/100,bottom:{o2:o2/100,he:he/100},
  deco:pick([[],[g(50,21)],[g(50,21),g(100,6)]]),...(hypo?{travel:{gas:g(32,0),sw:pick([3,6])}}:{}),
  ...(rnd()<.3?{levels:[{depth,time},{depth:Math.max(hypo?9:6,Math.round(depth*.6)),time:10}]}:{depth,time})};
 const a=planDive(o);if(a.error){err++;continue}
 const out=x=>gfSurf(satur(x.segs,surf,bpm),surf).gf,sum=x=>x.segs.reduce((t,s)=>t+s.t,0);
 a.ndl?ndl++:deco++;
 for(const m of[3,5]){
  const b=planDive({...o,safety:m}),obl=x=>JSON.stringify(x.stops.filter(s=>!s.safety)),sec=b.stops.filter(s=>s.safety),l=a.stops[a.stops.length-1];
  const ok=b.ndl===a.ndl&&obl(a)===obl(b)&&sec.length===1&&sec[0]===b.stops[b.stops.length-1]&&sec[0].time===m&&near(sum(b),b.runtime)&&near(b.runtime-b.bt,b.tts)
   // en plus de la déco obligatoire : même profondeur et même gaz que le dernier palier, tout le reste inchangé
   &&(a.ndl?sec[0].depth===(o.last6?6:3):sec[0].depth===l.depth&&sec[0].gas===l.gas&&near(sec[0].rt,l.rt+m)&&near(b.runtime,a.runtime+m)&&near(b.tts,a.tts+m));
  if(!ok)bad.push(i);
  if(out(b)>out(a)+1e-9)hausse++;
 }
}
console.log(`${deco} plongées avec paliers obligatoires, ${ndl} sans, ${err} refusées : ${bad.length} écart${bad.length>1?'s':''}, GF de sortie en hausse ${hausse} fois`);
if(bad.length)process.exitCode=1;
