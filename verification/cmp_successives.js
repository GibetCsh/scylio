// node cmp_successives.js [cas.json reference.json]
const fs=require('fs'),{planDive,satur}=require('./deco.js');
const [cases,ref]=[process.argv[2]||'cases_successives.json',process.argv[3]||'dt_successives.json'].map(f=>JSON.parse(fs.readFileSync(f)));
const g=([o,h,s])=>({o2:o/100,he:h/100,sw:s}),surf=1.01325,bpm=0.09985;
let ok=0,skip=0;
cases.forEach((c,i)=>{
 if(ref[i].skip){skip++;return}
 let T=null,r;
 for(const p of c.dives){
  if(T)T=satur([{g:{o2:0.2098,he:0},d0:0,d1:0,t:p.gap}],surf,bpm,T);
  r=planDive({surf,barPerM:bpm,asc:10,desc:20,gfLo:c.gf[0]/100,gfHi:c.gf[1]/100,depth:p.depth,time:p.time,bottom:g(p.bottom),deco:p.deco.map(g),start:T});
  T=satur(r.segs,surf,bpm,T);
 }
 const mine=r.stops.map(s=>s.depth+':'+s.time).join(' '),theirs=ref[i].stops.map(s=>s.join(':')).join(' ');
 const same=mine===theirs&&Math.abs(r.runtime-ref[i].rt)<=0.1;ok+=same;
 if(!same||cases.length<=20)console.log((same?'OK  ':'DIFF')+' '+c.name+'\n   moi  '+mine+' RT '+r.runtime.toFixed(1)+'\n   DT   '+theirs+' RT '+ref[i].rt);
});
console.log(`${ok} identiques sur ${cases.length-skip}${skip?` (${skip} non calculables par DecoTengu)`:''}`);
