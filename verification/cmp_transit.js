// node cmp_transit.js [cas.json reference.json]
const fs=require('fs'),{planDive}=require('./deco.js');
const [cases,ref]=[process.argv[2]||'cases_transit.json',process.argv[3]||'dt_transit.json'].map(f=>JSON.parse(fs.readFileSync(f)));
const g=([o,h,s])=>({o2:o/100,he:h/100,sw:s});
let ok=0,skip=0;
cases.forEach((c,i)=>{
 if(ref[i].skip){skip++;return}
 const r=planDive({surf:1.01325,barPerM:0.09985,asc:10,desc:20,gfLo:c.gf[0]/100,gfHi:c.gf[1]/100,depth:c.depth,time:c.time,
  bottom:g(c.bottom),deco:c.deco.map(g),travel:{gas:g(c.travel),sw:c.travel[2],back:!c.lost}});
 const mine=r.stops.map(s=>s.depth+':'+s.time).join(' '),theirs=ref[i].stops.map(s=>s.join(':')).join(' ');
 const same=mine===theirs&&Math.abs(r.runtime-ref[i].rt)<=0.1;ok+=same;
 if(!same||cases.length<=20)console.log((same?'OK  ':'DIFF')+' '+c.name+'\n   moi  '+mine+' RT '+r.runtime.toFixed(1)+'\n   DT   '+theirs+' RT '+ref[i].rt);
});
console.log(`${ok} identiques sur ${cases.length-skip}${skip?` (${skip} non calculables par DecoTengu)`:''}`);
