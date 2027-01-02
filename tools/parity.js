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
  O['差一点点']=[1,.5,.2,.1,.05,.02,.01].map(h=>[h,need(h,d),total(need(h,d))]);O['十份油']=[1,.5,.3,.2,.1,.05].map(h=>within(h,10).length);O['曲线']=[inBent([1,-2,1]),inBent([2,-1,.5])];O['秩和白给']=[D,P,W].map(M=>[M[0].length,rank(M),VV.null(M).length]);return O},
 3:()=>{
  const {A1:a,A2:b,FREE:c,GOOD:d,F0:n,G3,G2,MOVE,BAD,MIRROR:F,BASE,BOX,Z1:z,STARS,P0,places,thick,part,slide,rot,spinTo,apart,press,FLOOR,big}=VM3,{cols,rank,dot,norm,add,lerp,combine,mul,change}=VV,O={},by=(v,k)=>v.map(q=>q*k),f0=v=>v.map(q=>q+0),I2=[[1,0],[0,1]];
  const D=cols([a,b,c]),P=cols([a,b,d]),M=MOVE.skew.M,x=[2,1];O['落脚点']=[[1,0],[0,1],x].map(v=>combine(M,v));O['半路上']=[.25,.5,.75].map(t=>combine(part(M,t).ship,x));
  const u=[1,1],v=[1,0],k=-1.5;O['线性']=[[combine(M,add(u,v)),add(combine(M,u),combine(M,v))],[combine(M,by(u,k)),by(combine(M,u),k)]];const L=['bend','far','move'].map(q=>BAD[q].f);O['不算']=L.map(g=>[g(add(u,v)),add(g(u),g(v)),f0(g([0,0]))]);
  const mid=(g,p,q)=>norm(add(g(by(add(p,q),.5)),by(add(g(p),g(q)),.5),-1));O['正中间']=[...L.map(g=>mid(g,[-2,1],[2,1])),...L.map(g=>mid(g,[1,-2],[1,2]))];
  const W=['long','turn','push','flip'].map(q=>MOVE[q].M),same=(p,q)=>+(Math.max(...p.flat().map((v,i)=>Math.abs(v-q.flat()[i])))<1e-9);O['两次']=W.flatMap(A=>W.map(B=>[mul(B,A),same(mul(A,B),mul(B,A))]));O['落点']=[combine(mul(W[1],W[0]),x),combine(mul(W[0],W[1]),x)];O['平地上转两次']=[mul(rot(.7),rot(1.1)),mul(rot(1.1),rot(.7))];
  const S=['I','P','Q'].map(q=>BASE[q].B),s=[3,-1],got=(A,t)=>VV.sols(A,t).x;O['换基']=S.map(B=>change(F,B));O['同一颗星']=S.map(B=>[got(B,s),got(B,combine(F,s))]);O['各用各的基']=change(I2,mul(F,S[1])).map((r,i)=>r);O['换来换去不变的']=S.map(B=>{const C=change(F,B);return [rank(C),+(C[0][0]+C[1][1]).toFixed(12)+0]});
  O['落在几处']=[places(D),places(P)];O['都在平面上']=Math.max(...G3.map(g=>Math.abs(dot(n,combine(D,g)))));O['三号躺下来']=[0,.25,.5,.75,1].map(t=>{const q=lerp(d,c,t);return [t,thick(q),places(cols([a,b,q]))]});
  O['核']=f0(by(VV.null(D)[0],-1));O['掉在一起']=[...STARS.map(g=>combine(D,g)),add(STARS[0],STARS[1],-1)];const cnt={};G3.forEach(g=>{let q=g;while([q[0]+1,q[1]+1,q[2]-1].every(v=>Math.abs(v)<=2))q=add(q,z);cnt[q]=(cnt[q]||0)+1});O['一根一根']=[5,4,3,2,1].map(m=>[m,Object.values(cnt).filter(w=>w===m).length]);
  const B=['good','free','down','up','line'].map(q=>BOX[q].M);O['留下和丢掉']=B.map(A=>{const r=rank(A),l=VV.null(A).length;return [A[0].length,r,l,+(l===0),+(r===A.length)]});O['各落在几处']=B.map(places);O['各丢了哪个方向']=B.map(A=>VV.null(A).map(f0));
  const y=l=>add(add(P0,a,l[0]),b,l[1]),q1=y([1,1]),q2=y([-1,.5]),p1=[3,0,1];O['搬高的平面']=[q1,q2,[P0,q1,q2,add(q1,q2),add(q1,q2,-1),by(add(q1,q2),.5)].map(w=>dot(n,w))];O['换个落脚点']=[dot(n,p1),got(cols([a,b]),add(q1,p1,-1))];O['方程的解']=[-1,0,1,2].map(t=>add(STARS[0],z,t));
  const t=VM3.DEF.t,mv=(A,w)=>v=>add(combine(A,v),w),R=MOVE.turn.M,w=[0,1];O['搬家']=[[0,0],[1,0],[0,1],[2,1]].map(mv(M,t));O['先搬再拉']=[combine(M,t),combine(M,add(x,t)),add(combine(M,x),combine(M,t))];O['两次搬家']=[mul(R,M),add(combine(R,t),w),mv(R,w)(mv(M,t)(x))];
  O['船头']=[0,1].map(q=>spinTo(90,2,q).map(r=>+r[0].toFixed(12)+0));O['差几度']=[1,5,10,20,30,45,60,90].map(g=>[g,apart(g)]);O['两次半扁']=[90,60,45,30,10,1,0].map(g=>{const E=mul(press(g),FLOOR);return [g,rank(press(g)),rank(E),norm(combine(E,[1,0,0]))]});
  const H=big(I2,[2,1]);O['写成一块']=[[0,0,0],[0,0,1],[0,0,2],[1,1,1]].map(q=>combine(H,q));O['两块一乘']=mul(big(R,w),big(M,t));return O},
 4:()=>{
  const {RULE,road,knob,TRI,sad,piv,qd,GRID,tt,KIND,XY,BIRD,WHO,MU,SD,S2,RHO,three,least,ought,four,fair,middle,fan,free,HOME,GOAL,mean,cov,inv}=VM4,{dot,norm,angle,add,combine,pull,mul,cols}=VV,O={},F=['walk','fly','king'].map(k=>RULE[k].f),dir=t=>[Math.cos(t*Math.PI/180),Math.sin(t*Math.PI/180)],x=[3,4],y=[2,-1],u=[1,1],w=[1,-1];
  O['到星星']=[x,[2,1,2],[-1.5,2],[4,-4]].map(v=>F.map(f=>f(v)));O['一步远']=F.map(f=>[0,30,45,90,200].map(t=>1/f(dir(t))));O['斜着跨']=[x,[-1.5,2]].map(v=>road([0,0],v,'king').map(([a,b])=>add(b,a,-1)));
  O['点积']=[dot(x,x),norm(x),dot(x,y),dot(y,x),dot(x,[4,-3]),dot(add(x,y),[1,2]),dot(x,[1,2])+dot(y,[1,2])];O['塞一块']=[qd(TRI,x),norm(x,TRI),norm([1,0],TRI),norm([0,1],TRI),dot(x,y,TRI),dot(y,x,TRI)];
  O['拧一拧']=[[1,1,0],[3,1,0],[1,1,.5],[2,3,-.9],[4,1,.9]].map(([a,b,c])=>[a,b,c,norm(x,knob(a,b,c)),dot(x,y,knob(a,b,c))]);O['圈有多远']=[TRI,knob(2,3,-.9)].map(M=>[0,30,45,90,135].map(t=>1/norm(dir(t),M)));
  O['斜着的那一格']=[-1.5,-1,0,.5,1,1.5,2].map(c=>[c,qd(sad(c),u),qd(sad(c),w),...piv(sad(c)),Math.min(...[...Array(36)].map((_,i)=>qd(sad(c),dir(5*i))))]);O['不对称']=[dot([1,0],[0,1],[[1,1],[0,1]]),dot([0,1],[1,0],[[1,1],[0,1]])];
  O['拉格子']=['skew','long','turn','flat'].map(k=>{const A=GRID[k].M,s=[2,1];return [tt(A),combine(A,s),norm(s,tt(A)),norm(combine(A,s))]});O['压扁量不出']=[qd(tt(GRID.flat.M),u),piv(tt(GRID.flat.M))];O['找回来']=[TRI,knob(2,3,-.9),tt(GRID.skew.M)].map(pull);
  const W=WHO.map(i=>XY[i]),V4=BIRD.map(p=>p.v),S4=cov(V4),dg=v=>v.map((q,i)=>v.map((_,j)=>i===j?q:0)),W4=WHO.map(i=>V4[i]),far=XY.map(v=>norm(add(v,MU,-1),KIND[2].M));
  O['企鹅']=[XY.length,...W4];O['散开']=[MU,SD,S2,RHO];O['多远']=KIND.map(k=>three(k.M,W));O['最像的']=O['多远'].map(least);O['四个尺寸']=[dg([1,1,1,1]),dg(S4.map((r,i)=>1/r[i])),inv(S4)].map(M=>three(M,W4));O['重画']=KIND.map(k=>W.map(v=>combine(k.A,add(v,MU,-1))));
  O['乙怪不怪']=[far[WHO[1]],far.filter(v=>v>far[WHO[1]]).length,far[WHO[0]],far[WHO[2]]];O['照鳍长该有多重']=W.map(ought);const d=(a,b)=>norm(add(a,b,-1),KIND[2].M);O['换个距离']=[d(W[0],W[1]),d(W[1],W[0]),d(W[0],W[0])];
  const p=[3,1];O['夹角']=[[3,1],[1,3],[-1,3],[-3,1],[-3,-1],[2,6]].map(q=>[dot(p,q),norm(q),angle(p,q)]);O['变了几度']=[.25,1,2,3,4].map(k=>[k,angle(u,w,knob(k,1,0))]);O['这把尺子下的垂直']=[dot(u,[1,-3],TRI),angle(u,[1,-3]),norm(u,TRI),norm(w,TRI),dot(u,w,TRI)];
  const e=[3,1],h=[1,2],L=[...F,v=>norm(v,TRI)];O['平行四边形']=L.map(f=>four(f,e,h));O['倒推点积']=O['平行四边形'].map(q=>(q[0]-q[1])/4);
  const r=NV.rng(5),ran=(n,k=6)=>[...Array(n)].map(()=>r()*k-k/2);for(let i=0;i<300;i++){const n=2+Math.floor(r()*4);ran(n);ran(n);r()}for(let i=0;i<300;i++){r();ran(2)}for(let i=0;i<300;i++)ran(15);const c=[0,0,0];for(let i=0;i<1000;i++){const a=ran(2),b=ran(2);F.forEach((f,j)=>{c[j]+=fair(four(f,a,b))})}O['随便抓一千个']=c;
  const D=[2,3,10,100,1000];O['多半几度']=D.map(q=>[q,...middle(q)]);O['真抽三百对']=D.map(q=>{const v=fan(q);return [q,Math.min(...v),Math.max(...v),v.reduce((s,a)=>s+a,0)/300,v.filter(a=>Math.abs(a-90)<10).length]});
  const via=[-1,3];O['绕过去']=F.map(f=>[f(add(GOAL,HOME,-1)),f(add(via,HOME,-1))+f(add(GOAL,via,-1))]);O['不算绕路']=free(HOME,GOAL);return O},
 5:()=>{
  const {A1:a,A2:b,F0:n,PL,PM,GM,STAR:s,half,rhs,best,spot_,onb,SKEW,T2:t,foot,each,WAVE,fdot,signed,share,bent,unbend,B2,QQ,lifted,spin,sun,cast,TOP,part,left,peak,drift,pairs,worst,RAD,DEF}=VM5,{cols,dot,norm,angle,add,combine,mul,sols}=VV,O={},by=(v,k)=>v.map(q=>q*k),I3=[[1,0,0],[0,1,0],[0,0,1]],S=Math.sqrt(14),r12=v=>+v.toFixed(12)+0;
  const [q1,q2]=onb(DEF.w),[p1,p2]=SKEW;O['点一下']=[[dot(q1,t),dot(q2,t)],sols(cols([q1,q2]),t).x,[norm(q1),norm(q2),dot(q1,q2)]];O['歪的不行']=[[dot(p1,t),dot(p2,t)],sols(cols(SKEW),t).x];O['长短的平方']=[dot(t,t),dot(q1,t)**2+dot(q2,t)**2];
  const [u,v]=half(s);O['两半']=[u,v,[dot(s,s),dot(u,u),dot(v,v)],[dot(v,a),dot(v,b)]];O['别的星']=[[1,2,1],[0,0,4],[-2,3,2],[1,-2,3]].map(half);
  const W=Object.values(WAVE).map(q=>q.f),sq=WAVE.square.f;O['两两点一下']=W.map(g=>W.map(h=>fdot(g,h)));O['切成几条']=[4,8,16,32,64].map(m=>[m,fdot(sq,Math.sin,m),fdot(Math.sin,WAVE.sin2.f,m)]);O['方波里有几份']=[1,2,3,4,5,6,7].map(share);O['蓝的和橙的']=[signed(Math.sin,WAVE.sin2.f),signed(sq,Math.sin)];
  O['停在别处']=[[0,0],[1,1],[2,1],[2,0],[3,2],[1.5,-.5]].map(c=>{const r=add(s,spot_(c),-1);return [...c,norm(r),dot(r,a),dot(r,b)]});O['球和平面碰出一圈']=[4,5].map(r=>[r,RAD(r,S)]);
  O['方程']=[GM,rhs(s),best(s)];O['投影矩阵']=[PM,combine(PM,s),mul(PM,PM)];O['一条线上的影子']=[foot(a,s),by(a,foot(a,s)),a.map(x=>a.map(y=>x*y/dot(a,a)))];O['同一个影子']=[-1,.5,1].map(k=>combine(PM,add(s,n,k)));
  O['各照各的']=[each([a,b],s),[foot(a,s),foot(b,s)],each([a,B2],s),[foot(a,s),foot(B2,s)]];const Qt=cols(QQ.Q),c=combine(Qt,s);O['扶正']=[B2,QQ.Q,QQ.R,c,combine(QQ.Q,c)];O['还是那张平面']=[Math.max(...Qt.map(q=>Math.abs(dot(n,q)))),dot(b,a)];O['扶到一半']=[0,.5,1].map(k=>[k,each([a,unbend(k)],s),dot(a,unbend(k))]);
  O['抬高了照']=[0,1,2,3].map(h=>{const p=lifted(h,s);return [h,p,norm(add(s,p,-1)),dot(n,p)]});O['换个支撑点']=[[0,0,2],[3,0,1],[6,0,0]].map(p=>add(p,combine(PM,add(s,p,-1))));
  const Z=[[0,1],[1,2],[0,2]].map(q=>spin(3,...q,60)),x=[2,1,2],y=[-1,2,0],go=M=>[combine(M,x),norm(combine(M,x)),angle(combine(M,x),combine(M,y))];O['转一下']=Z.map(M=>[M,...go(M)]);O['没转的时候']=[norm(x),angle(x,y)];const V=spin(5,1,3,90);O['五维里转']=[V,combine(V,[1,2,3,4,5]).map(r12)];
  const same=(A,B)=>A.flat().every((q,i)=>Math.abs(q-B.flat()[i])<1e-8),R=w=>spin(2,0,1,w);O['先后']=[same(mul(R(30),R(50)),mul(R(50),R(30))),same(mul(Z[0],Z[1]),mul(Z[1],Z[0]))];const F=[[1,0,0],[0,1,0],[0,0,-1]];O['还会翻面']=[mul(cols(F),F),norm(combine(F,x)),angle(combine(F,x),combine(F,y))];
  O['斜着照']=[0,15,30,TOP,60,-30].map(w=>{const p=cast(s,sun(w));return [w,p,norm(add(s,p,-1))]});const C=cols(I3.map(e=>cast(e,[0,0,1])));O['斜着照的矩阵']=[C,same(mul(C,C),C),same(C,cols(C))];
  O['几个音']=[1,2,3,5,10,30].map(m=>[m,left(m),peak(m)]);const D=[0,1,2,3].map(i=>pairs(drift(i))),lo=M=>Math.min(...M.flatMap((r,i)=>r.filter((_,j)=>j<i).map(Math.abs)));O['走样']=[worst(D[0]),lo(D[0]),worst(D[1])];O['走样的零头']=[2,3].map(i=>+Math.log10(worst(D[i])).toFixed(1));return O}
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
