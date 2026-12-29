// 页面里的 JS 和 ref/ 里的 Python 逐个数比。node tools/parity.js [0 1 …]
const {open,PAGE}=require('./lib.js'),{execFileSync}=require('child_process'),path=require('path');
const JS={
 0:()=>{
  const {A1,A2,GOOD,DEP,census,wave,nearest}=VM0,T=a=>a[0].map((_,i)=>a.map(v=>v[i])),V=T([A1,A2]),V2=V.slice(0,2),G=T([A1,A2,GOOD]),D=T([A1,A2,DEP]),F=G.slice(0,2),b=[3,4,3],n=[1,-2,3],O={};
  O.wave=[...Array(9)].map((_,i)=>wave([2,1],i*Math.PI/4));O.chain=[[1,2],[2,1],[3,0],[1,-1]].map(x=>VV.combine(V,x));O.flat=VV.sols(V2,[3,3]).x;O.blue=[[1,-1],[2,1],[3,3]].map(x=>VV.combine(V2,x));O.pink=[[3,0],[2,1],[1,2]].map(x=>VV.combine(V2,x));
  O.three=VV.sols(G,b).x;O.normal=[A1,A2,DEP,b].map(v=>VV.dot(n,v));O.gap=Math.abs(VV.dot(n,b))/VV.norm(n);O.near=[...nearest(D,b),0];O.nearpos=VV.combine(D,O.near);
  const m=VV.sols(D,[3,3,1]);O.many=m.x;O.null=m.N[0].map(v=>v/m.N[0][2]);O.census=[1,2,3].map(s=>census(s));O.more=[0,1,2,3].map(h=>VV.sols(V,[3,3,h]).k);
  const l=VV.sols(F,[3,4]);O.less=[l.k,l.x,l.N[0].map(v=>v/l.N[0][2])];O.almost=[2,2.005,2.01,2.015,2.02].map(h=>VV.sols([[1,1],[1,1.01]],[2,h]).x);return O}
};
(async()=>{
  const want=process.argv.slice(2),list=want.length?want:Object.keys(JS);let bad=0;
  for(const n of list){
    const {b,p,errs}=await open(PAGE[n],{rm:true}),J=await p.evaluate(`(${JS[n]})()`),R=JSON.parse(execFileSync('python3',[path.join(__dirname,'parity_ref.py'),n],{maxBuffer:1<<28}));await b.close();
    let mx=0,at='',cnt=0,off=[];const cmp=(a,c,k)=>{if(Array.isArray(c)){if(!Array.isArray(a)||a.length!==c.length)return off.push(k+' 个数不一样');c.forEach((v,i)=>cmp(a[i],v,k+'.'+i));return}cnt++;if(typeof c==='number'){const d=Math.abs(a-c)/Math.max(1,Math.abs(c));if(!(d<=mx)){mx=d;at=k}if(!(d<1e-9))off.push(`${k}：页面 ${a}，Python ${c}`)}else if(a!==c)off.push(`${k}：页面 ${a}，Python ${c}`)};
    for(const k of new Set([...Object.keys(R),...Object.keys(J)]))k in R&&k in J?cmp(J[k],R[k],k):off.push('只有一边有 '+k);
    console.log(`第${n}层：比了 ${cnt} 个数，最大差 ${mx.toExponential(1)}（${at}）`,off.length?off.slice(0,12):'全都对上',errs.length?errs:'');if(off.length||errs.length)bad=1;
  }
  process.exit(bad);
})();
