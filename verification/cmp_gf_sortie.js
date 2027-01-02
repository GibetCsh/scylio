// node cmp_gf_sortie.js [cas.json reference.json]
const fs=require('fs'),{planDive,satur,gfSurf}=require('./deco.js');
const [cases,ref]=[process.argv[2]||'cases.json',process.argv[3]||'dt_gf_sortie.json'].map(f=>JSON.parse(fs.readFileSync(f)));
const surf=1.01325,bpm=0.09985;
let ok=0,skip=0,max=0;
cases.forEach((c,i)=>{
 if(ref[i].skip){skip++;return}
 const r=planDive({surf,barPerM:bpm,asc:10,desc:20,gfLo:c.gf[0]/100,gfHi:c.gf[1]/100,depth:c.depth,time:c.time,
  bottom:{o2:c.bottom[0]/100,he:c.bottom[1]/100},deco:c.deco.map(([o,h,s])=>({o2:o/100,he:h/100,sw:s}))});
 const g=gfSurf(satur(r.segs,surf,bpm),surf),d=Math.abs(g.gf-ref[i].gf);
 const same=d<0.05&&r.stops.map(s=>s.depth+':'+s.time).join()===ref[i].stops.map(s=>s.join(':')).join();
 ok+=same;max=Math.max(max,d);
 if(!same||cases.length<=20)console.log(`${same?'OK  ':'DIFF'} ${c.name} : moi ${g.gf.toFixed(2)} %, DT ${ref[i].gf.toFixed(2)} %`);
});
console.log(`${ok} identiques sur ${cases.length-skip}${skip?` (${skip} non calculables par DecoTengu)`:''}, écart max ${max.toFixed(3)} point`);
