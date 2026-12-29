// 页面里的 JS 和 ref/ 里的 Python 逐个数比。node tools/parity.js [0 1 …]
const {open,PAGE}=require('./lib.js'),{execFileSync}=require('child_process'),path=require('path');
const JS={
 0:()=>{
  const {A1,A2,GOOD,DEP,census,wave,nearest}=VM0,T=a=>a[0].map((_,i)=>a.map(v=>v[i])),V=T([A1,A2]),V2=V.slice(0,2),G=T([A1,A2,GOOD]),D=T([A1,A2,DEP]),F=G.slice(0,2),b=[3,4,3],n=[1,-2,3],O={};
  O.wave=[...Array(9)].map((_,i)=>wave([2,1],i*Math.PI/4));O.chain=[[1,2],[2,1],[3,0],[1,-1]].map(x=>VV.combine(V,x));O.flat=VV.sols(V2,[3,3]).x;O.blue=[[1,-1],[2,1],[3,3]].map(x=>VV.combine(V2,x));O.pink=[[3,0],[2,1],[1,2]].map(x=>VV.combine(V2,x));
  O.three=VV.sols(G,b).x;O.normal=[A1,A2,DEP,b].map(v=>VV.dot(n,v));O.gap=Math.abs(VV.dot(n,b))/VV.norm(n);O.near=[...nearest(D,b),0];O.nearpos=VV.combine(D,O.near);
  const m=VV.sols(D,[3,3,1]);O.many=m.x;O.null=m.N[0].map(v=>v/m.N[0][2]);O.census=[1,2,3].map(s=>census(s));O.more=[0,1,2,3].map(h=>VV.sols(V,[3,3,h]).k);
  const l=VV.sols(F,[3,4]);O.less=[l.k,l.x,l.N[0].map(v=>v/l.N[0][2])];O.almost=[2,2.005,2.01,2.015,2.02].map(h=>VV.sols([[1,1],[1,1.01]],[2,h]).x);return O},
 1:()=>{
  const {GOOD:A,DEP:D,X3:X,I3:I,mul,tr,beside,inv,two,work,cramer,years,sweep,dominant,errs}=VM1,O={},b=[3,4,3],c=[3,3,1],star=v=>v.map(q=>[q]);
  O['乘']=mul(A,X);O['换个先后']=mul(X,A);
  const save=(k,M,n,q)=>{const L=VV.cuts(M,n,q);O[k]=L.map(o=>[[o.k,o.t,o.s,o.f],o.M]);O[k+' 打头']=VV.stair(L[L.length-1].M,n).P.map(p=>p[1]);return L[L.length-1].M},half={up:false,div:false};
  save('正好一个',beside(A,star(b)),3);O['不管减几份']=[-1,.25,.5,1.5,2].map(k=>[k,VV.dot(VV.add(A[1],A[0],-k),[2,1,1]),b[1]-k*b[0]]);save('没有解',beside(D,star(b)),3,half);save('数不完',beside(D,star(c)),3);
  O['特解']=VV.sols(D,c).x;O['等于没开']=VV.null(D)[0];const V=save('逆',beside(A,I),3).map(r=>r.slice(3));O['逆 四倍']=inv(A).map(r=>r.map(v=>4*v));O['一乘就有']=[[3,4,3],[3,3,1],[1,0,0],[0,4,2]].map(s=>VV.combine(V,s));save('白给的没有逆',beside(D,I),3,half);
  O['横过来']=tr(mul(A,X));O['对称']=mul(tr(A),A);O['打头太小']=[...Array(20)].map((_,i)=>{const e=10**-(i+1);return [two([[e,1,1],[1,1,2]]),two([[1,1,2],[e,1,1]])]});
  const ns=[...Array(19)].map((_,i)=>i+2);O['消元']=ns.map(work);O['展开']=ns.map(cramer);O['年']=years(20);O['一趟一趟凑']=errs(12).slice(1);
  const [G,,g]=dominant(20,3),L=VV.cuts(beside(G,star(g)),20,half);O['二十个']=[L.length,L[L.length-1].M.flat().reduce((s,v)=>s+Math.abs(v),0)];
  const walk=(P,x,n)=>{const q=[x];for(let i=0;i<n;i++)q.push(x=sweep(P,[3,3],x));return q};O['往里转']=walk([[2,-1],[1,1]],[0,0],6);O['往外转']=walk([[1,1],[2,-1]],[2,1.2],4);return O},
 2:()=>{
  const {A1:a,A2:b,FREE:c,GOOD:d,E5:e,FIVE,SETS,STARS:S,STAR,F0:n,reach,shares,flatAll,draws,isFlat,apart,kit3,need,total,within,BENT,inBent}=VM2,{cols,rank,cross,dot,norm,add,combine,lerp}=VV,O={},by=(v,k)=>v.map(q=>q*k),got=(L,s)=>VV.sols(cols(L),s).x;
  O['几颗']=[[a],[b],[c],[d],[a,b],[a,d],[b,d],[a,c],[c,d],[a,b,c],[a,b,d]].map(L=>[rank(cols(L)),reach(L).length]);
  const {p,q}=VM2.DEF,r=[1,1,-2],k=1.5,m=-.5;O['规矩']=[[add(p,q),add(q,p)],[add(add(p,q),r),add(p,add(q,r))],[add(p,by(p,0)),p],[add(p,p,-1),[0,0,0]],[by(add(p,q),k),add(by(p,k),q,k)],[by(p,k+m),add(by(p,k),p,m)],[by(p,k*m),by(by(p,m),k)]];
  O['法线']=cross(a,b);O['平面上']=reach([a,b]).map(s=>[s,shares(s)]);const u=[0,0,1],v=[2,1,1];O['抬高']=[u,v,add(u,v),by(u,0)].map(s=>dot(n,s));O['一角']=[shares(add(a,b)),shares(by(add(a,b),-1))];O['圆盘']=[a,c,add(a,c)].map(norm);O['整数点']=[by(c,.5),by(c,.5).map(q=>+(q===Math.round(q)))];
  const D=cols([a,b,c]),P=cols([a,b,d]),W=cols(FIVE);O['等于没开']=VV.null(D)[0];O['不用三号']=[combine(D,[.5,-1,1.5]),combine(cols([a,b]),[2,.5])];
  const save=(k,M)=>{const L=VV.cuts(M,M[0].length);O[k]=L.map(o=>[[o.k,o.t,o.s,o.f],o.M]);O[k+' 打头']=VV.stair(L[L.length-1].M,M[0].length).P.map(p=>p[1])};save('三支',D);save('五支',W);save('换成有用的',P);
  const X=S.map(s=>got([a,b,d],s)),fl=X.flat().map(Math.abs);O['每颗的配方']=[0,1,2].map(j=>X.reduce((s,x)=>s+x[j],0)).concat(fl.reduce((s,v)=>s+v,0),Math.max(...fl));O['第四支']=[rank(cols([a,b,d,e])),VV.null(cols([a,b,d,e]))[0]];
  const s0=STAR[0],mix=(A,B,t)=>A.map((v,i)=>lerp(v,B[i],t));O['三份配方']=['I','P','Q'].map(k=>got(SETS[k],s0));O['半路上']=[['I','P'],['P','Q']].flatMap(([p,q])=>[.25,.5,.75].map(t=>got(mix(SETS[p],SETS[q],t),s0)));
  O['秩']=[D,P,W].map(M=>[rank(M),rank(cols(M))]);const h=cross(D[0],D[1]);O['横着的平面']=[h,S.filter(s=>dot(h,s)===0).length];const R=VV.rref(D);O['拆成两块']=D.map(q=>[0,1,2].map(j=>R.piv.reduce((t,c,i)=>t+q[c]*R.R[i][j],0)));O['贴上星星']=STAR.map(s=>[rank(D),rank(D.map((q,i)=>[...q,s[i]]))]);
  O['正好躺平']=[flatAll(),343**3,flatAll()/343**3];O['一百回']=[...Array(10)].map((_,i)=>draws(i+1,100).filter(isFlat).length);const w=draws(1,20000,false).map(apart);O['带小数的']=[w.filter(v=>v<1e-9).length,Math.min(...w)];
  O['差一点点']=[1,.5,.2,.1,.05,.02,.01].map(h=>[h,need(h,d),total(need(h,d))]);O['十份油']=[1,.5,.3,.2,.1,.05].map(h=>within(h,10).length);O['曲线']=[inBent([1,-2,1]),inBent([2,-1,.5])];O['秩和白给']=[D,P,W].map(M=>[M[0].length,rank(M),VV.null(M).length]);return O}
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
