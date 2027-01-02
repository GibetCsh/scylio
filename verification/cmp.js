const {planDive}=require('./deco.js');
const cases=require('./cases.json');
const last6=process.argv[2]==='6',douce=process.argv[2]==='douce';
const ref=require(last6?'./dt6.json':douce?'./dt3_douce.json':'./dt3.json');
cases.forEach((c,i)=>{
 const r=planDive({surf:1.01325,barPerM:douce?0.0980665:0.09985,asc:10,desc:20,last:last6?6:3,gfLo:c.gf[0]/100,gfHi:c.gf[1]/100,depth:c.depth,time:c.time,
  bottom:{o2:c.bottom[0]/100,he:c.bottom[1]/100},deco:c.deco.map(([o,h,s])=>({o2:o/100,he:h/100,sw:s}))});
 const mine=r.stops.map(s=>s.depth+':'+s.time).join(' '),theirs=ref[i].stops.map(s=>s[0]+':'+s[1]).join(' ');
 console.log((mine===theirs?'OK  ':'DIFF')+' '+c.name+'\n   moi  '+mine+' RT '+r.runtime.toFixed(1)+'\n   DT   '+theirs+' RT '+ref[i].rt);
});
