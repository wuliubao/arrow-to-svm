/* vecviz.js v0.6 — 「从一支箭头到支持向量机」这套课的公共零件
 * 空间（有格子有刻度，把一列数换成画面里的位置）、一份一个环的箭头、一堆平面和它们的交线、飞船、星星、推导板、工具箱条、去硬币课的链接、按章排的路线。
 * 第1层添的：数字墙和贴着星星的墙（能一刀一刀消）、整套的天上（路、飞船、垂线）、整只的石台配方图、一段接一段地放。
 * 第2层添的：飞船在正中间、四周都是星点的一片天，几支箭头撑起来的线、平面和整片空间，立着的石板（画曲线），自己让开的箭头名字，轻点一下。
 * 第3层添的：交给一块矩阵或者一个函数就变形的格子，跟着格子一起歪的分组（飞船也逃不掉），能斜过来摆的平地。
 * 第4层添的：带着尺子的点积、长短、夹角，整套的平地，离原点几步远的圈，照尺子量的夹角弧，系着数的绳子。
 * 第5层添的：一支一支扶正，照影子；一束光，光照出来的影子（把一个东西压到平面上），空间里的直角记号，石板上的一条条柱子。
 * 依赖：three.js r128、nnviz.js、mvworld.js、pgviz.js；飞船用动画画法，要再加 pleintoon.js，没加载也照样能用；会变形的格子用 wireframe.js 画线。
 * 一页课的骨架用 PG.lesson；本文件把它的两行代码条换成工具箱条，把它的路线换成按章排的。
 *
 *   const F = VV.space(S, {group:'sky', at:[-4,0,0], u:.8, lo:[-3,-2,0], hi:[6,6,4]});   // 往右、往前、往上
 *   const A = VV.arrows(S, {group:'path', n:3});  A.set(0, F.at([0,0,0]), F.at([4,2,0]), VV.COL[0], {units:2}).end();
 *   const P = VV.planes(S, {group:'cube', frame:F, n:3});  P.set(0, [2,-1,0], 3, VV.ROW[0]).end();   // 2 x₁ − x₂ = 3
 */
(function(root){
'use strict';
const VV={version:'0.6.0'};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- 约定：第一、二、三支箭头，第一、二、三行 ---------- */
VV.COL=[0x00F2A9,0xA78BFA,0xFBBF24];            // 一号薄荷绿、二号紫、三号淡金
VV.ROW=[0x60A5FA,0xF472B6,0xA3E635];            // 往右蓝、往前粉、往上青柠
VV.DIR=['往右','往前','往上'];VV.NTH=['一号','二号','三号'];
VV.hex=c=>'#'+c.toString(16).padStart(6,'0');
VV.num=(v,d=2)=>{let s=(Math.abs(v)<5e-10?0:v).toFixed(d);if(d>0)s=s.replace(/\.?0+$/,'');return (s==='-0'?'0':s).replace('-','−')};   // 3、2.5、−1：去掉小数末尾的 0
VV.vec=(a,d=2)=>`(${a.map(v=>VV.num(v,d)).join(', ')})`;
// 两位小数写得尽的写小数（0.5、−0.75），写不尽的写分数（4/3），都不是就取两位
const cut3=v=>{if(Math.abs(v)<5e-10||Math.abs(v-Math.round(v*100)/100)<1e-9)return null;for(let q=3;q<=12;q++){const p=Math.round(v*q);if(Math.abs(v*q-p)<1e-9)return [p,q]}return null};
VV.frac=(v,d=2)=>{const f=cut3(v);return f?`${f[0]<0?'−':''}${Math.abs(f[0])}/${f[1]}`:VV.num(v,d)};
VV.fvec=a=>`(${a.map(v=>VV.frac(v)).join(', ')})`;
VV.tf=(v,d=2)=>{const f=cut3(v);return f?`${f[0]<0?'-':''}\\tfrac{${Math.abs(f[0])}}{${f[1]}}`:VV.num(v,d).replace('−','-')};      // 写进 TeX

/* ---------- 工具箱：和 ref/box.py 逐行对应。矩阵写成一行一行的数组 ---------- */
VV.combine=(V,x)=>{const s=V.map(()=>0);x.forEach((k,j)=>V.forEach((r,i)=>{s[i]+=k*r[j]}));return s};      // V 的每一列是一支箭头，x 是各走几份
VV.rref=(A0,tol=1e-9)=>{                         // 推到底：看得出有几个解
  const A=A0.map(r=>r.slice()),m=A.length,n=A[0].length,piv=[];let r=0;
  for(let c=0;c<n&&r<m;c++){
    let p=r;for(let i=r+1;i<m;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;
    if(Math.abs(A[p][c])<tol)continue;
    [A[r],A[p]]=[A[p],A[r]];const k=A[r][c];A[r]=A[r].map(v=>v/k);
    for(let i=0;i<m;i++)if(i!==r){const q=A[i][c];A[i]=A[i].map((v,j)=>v-q*A[r][j])}
    piv.push(c);r++;
  }
  return {R:A,piv};
};
VV.null=A=>{const {R,piv}=VV.rref(A),n=A[0].length,out=[];for(let f=0;f<n;f++){if(piv.includes(f))continue;const v=new Array(n).fill(0);v[f]=1;piv.forEach((c,r)=>{v[c]=-R[r][f]});out.push(v)}return out};      // 等于没开的开法
VV.rank=A=>VV.rref(A).piv.length;                // 留几维：消成台阶，数一数有几级
VV.cols=L=>L[0].map((_,i)=>L.map(v=>v[i]));      // 几支箭头竖着排成一面墙；再叫一次，又变回一支一支
VV.sols=(A,b)=>{                                 // 有几个解：one 正好一个、none 没有、many 解不完；x 是其中一个，N 是等于没开的开法
  const n=A[0].length,{R,piv}=VV.rref(A.map((r,i)=>[...r,b[i]]));if(piv.includes(n))return {k:'none',x:null,N:VV.null(A)};
  const x=new Array(n).fill(0);piv.forEach((c,r)=>{x[c]=R[r][n]});return {k:piv.length===n?'one':'many',x,N:VV.null(A)};
};
// 一刀一刀消，和手算一样：打头的数是 0 才对调。n 是左边几列。返回 [{k 做什么, t 哪一行, s 减掉谁, f 几份, M 做完的样子}, ...]
// sub 是第 t 行减掉 f 份第 s 行，swap 是两行对调，div 是第 t 行除以 f
VV.cuts=(M0,n,{up=true,div=true}={})=>{
  let M=M0.map(r=>r.slice());const out=[],piv=[],Z=1e-9,go=(k,t,s,f)=>{const op={k,t,s,f};M=VV.cut(M,op);op.M=M;out.push(op)};let r=0;
  for(let j=0;j<n&&r<M.length;j++){
    let p=r;while(p<M.length&&Math.abs(M[p][j])<=Z)p++;if(p===M.length)continue;
    if(p!==r)go('swap',r,p,0);for(let i=r+1;i<M.length;i++)if(Math.abs(M[i][j])>Z)go('sub',i,r,M[i][j]/M[r][j]);
    piv.push(j);r++;
  }
  if(up)for(let q=piv.length-1;q>=0;q--)for(let i=q-1;i>=0;i--)if(Math.abs(M[i][piv[q]])>Z)go('sub',i,q,M[i][piv[q]]/M[q][piv[q]]);
  if(div)piv.forEach((j,q)=>{if(M[q][j]!==1)go('div',q,q,M[q][j])});
  return out;
};
VV.cut=(M,o,u=1)=>M.map((r,i)=>o.k==='swap'?M[i===o.t?o.s:i===o.s?o.t:i]:i!==o.t?r:o.k==='sub'?r.map((v,j)=>v-u*o.f*M[o.s][j]):u===1?r.map(v=>v/o.f):r.map(v=>v*(1+u*(1/o.f-1))));      // u 从 0 到 1：做到一半是什么样
// 消到哪一级了：每一级打头的数在 [行, 列]；done 是不是已经消成台阶
VV.stair=(M,n,eps=1e-9)=>{const P=[],z=v=>Math.abs(v)<=eps;let r=0,j=0;for(;j<n&&r<M.length;j++){if(M.slice(r).every(q=>z(q[j])))continue;if(z(M[r][j])||!M.slice(r+1).every(q=>z(q[j])))break;P.push([r,j]);r++}return {P,done:j===n||r===M.length}};
VV.mul=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));      // 先动 B，再动 A：第 j 列是 B 的第 j 列被 A 再送一次
VV.change=(A,B)=>VV.cols(VV.cols(VV.mul(A,B)).map(v=>VV.sols(B,v).x));            // 同一次动手，换到 B 这组基里怎么写
// 量：M 是尺子，一块对称、正定的矩阵；不给就是普通的点积
VV.dot=(a,b,M)=>{const c=Array.isArray(M)?VV.combine(M,b):b;return a.reduce((s,v,i)=>s+v*c[i],0)};VV.norm=(a,M)=>Math.sqrt(VV.dot(a,a,M));
VV.angle=(a,b,M)=>Math.acos(clamp(VV.dot(a,b,M)/VV.norm(a,M)/VV.norm(b,M),-1,1))*180/Math.PI;
VV.pull=M=>{const a=Math.sqrt(M[0][0]);return [[a,M[0][1]/a],[0,Math.sqrt(M[1][1]-M[0][1]**2/M[0][0])]]};      // 给一把平地上的尺子，找一块能把格子拉成它的：拉完用普通尺子量，和拉之前用它量一样。往右那根轴不拐弯
VV.qr=A=>{const Q=VV.cols(A).map(v=>v.slice()),n=Q.length,R=Q.map(()=>new Array(n).fill(0));for(let i=0;i<n;i++){for(let j=0;j<i;j++){const k=VV.dot(Q[j],Q[i]);R[j][i]+=k;Q[i]=Q[i].map((v,c)=>v-k*Q[j][c])}R[i][i]=VV.norm(Q[i]);Q[i]=Q[i].map(v=>v/R[i][i])}return {Q:VV.cols(Q),R}};      // 一支一支扶正：减掉落在前面几支上的影子，再把长短变成 1
VV.project=(A,b)=>{const {Q}=VV.qr(A);return VV.combine(Q,VV.combine(VV.cols(Q),b))};      // 影子：扶正以后，各照各的再相加
VV.cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
VV.add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);VV.lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

/* ---------- 空间：一列数 [往右, 往前, 往上] 换成画面里的位置。往前是往屏幕里，往上是 y ---------- */
// o：group、at 原点放在画面哪儿（或者 mid：正中间放在哪儿）、u 一格多大、lo hi 画到哪儿、yaw 整个转多少、tilt 往镜头这边斜过来多少（平地斜着摆，旁边立着的墙照样正对镜头）
VV.space=(S,o)=>{
  const u=o.u||1,yaw=o.yaw||0,tilt=o.tilt||0,c=Math.cos(yaw),s=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),R=(X,Y,Z)=>{const p=X*c+Z*s,q=Z*c-X*s;return [p,Y*ct-q*st,Y*st+q*ct]};let [x,y,z]=o.at||[0,0,0];
  if(o.mid){const m=o.lo.map((v,k)=>(v+o.hi[k])/2*u),q=R(m[0],m[2],-m[1]);[x,y,z]=o.mid.map((v,k)=>v-q[k])}
  const F={id:o.group,u,lo:o.lo,hi:o.hi,yaw,tilt,O:V3(x,y,z),up:V3(0,ct,st)};
  F.at=(v,dy=0)=>{const q=R(v[0]*u,(v[2]||0)*u+dy,-(v[1]||0)*u);return V3(x+q[0],y+q[1],z+q[2])};
  F.inv=p=>{const X=p.x-x,Y=(p.y-y)*ct+(p.z-z)*st,Z=(p.z-z)*ct-(p.y-y)*st;return [(X*c-Z*s)/u,-(X*s+Z*c)/u,Y/u]};
  F.dir=(a,b,k)=>F.at([a,b,k]).sub(F.O);
  F.m4=()=>new THREE.Matrix4().makeBasis(F.dir(1,0,0),F.dir(0,1,0),F.dir(0,0,1)).setPosition(F.O);      // 格子里的坐标换成画面里的位置，写成一块矩阵
  F.box=(lo=o.lo,hi=o.hi)=>{const q={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};for(let i=0;i<8;i++){const p=F.at([i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]]);for(const a of 'xyz'){q[a+'0']=Math.min(q[a+'0'],p[a]);q[a+'1']=Math.max(q[a+'1'],p[a])}}return q};
  return F;
};
// 地上的格子：越远越淡，没有边。它一直不动，会变形的那张网是 VV.lattice
VV.floor=(S,F,o={})=>{
  const id=o.group||F.id,m=o.more===undefined?3:o.more,a0=F.lo[0]-m,a1=F.hi[0]+m,b0=F.lo[1]-m,b1=F.hi[1]+m,seg=[];
  for(let i=a0;i<=a1;i++)for(let j=b0;j<b1;j++)seg.push([i,j,i,j+1]);for(let j=b0;j<=b1;j++)for(let i=a0;i<a1;i++)seg.push([i,j,i+1,j]);
  const pos=new Float32Array(seg.length*6),col=new Float32Array(seg.length*6),g=new THREE.BufferGeometry(),K=new THREE.Color(o.color===undefined?0x4E7FB5:o.color);
  const fade=(a,b)=>{const p=Math.max(0,F.lo[0]-a,a-F.hi[0]),q=Math.max(0,F.lo[1]-b,b-F.hi[1]);return clamp(1-Math.hypot(p,q)/(m+.01),0,1)**1.6};
  seg.forEach((q,k)=>{const ax=(q[0]===q[2]&&q[0]===0)||(q[1]===q[3]&&q[1]===0);[[q[0],q[1]],[q[2],q[3]]].forEach(([a,b],e)=>{const p=F.at([a,b,0]),f=fade(a,b)*(ax?1.5:.62);pos.set([p.x,p.y,p.z],k*6+e*3);col.set([K.r*f,K.g*f,K.b*f],k*6+e*3)})});
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const L=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));L.frustumCulled=false;S.add(id,L);return L;
};
/* ---------- 格子：空间自己的格子，画成一张网。交给它一块矩阵或者一个函数，它就照着变形 ---------- */
// 线是 wireframe.js 画的：直接算在面上，拉得再歪也一样细，压成一张纸也不闪。没加载它也看得见，只是多出斜线
// o：group、frame（VV.space）、lo hi 从哪画到哪（两个数是一张平的，三个数是一整块立体的）、div 一格再分几份（弯的要密一点）、
//    color line 面和线的颜色、back 翻了面以后的 [面, 线]、opacity 面有多实、net 线有多实、width 线几个像素、ghost 没动过的那一份，只画淡淡的线
// L.set(f, {at 整个搬到哪, lift 离地多高, k 亮度, flip 算不算翻了面（不写就看矩阵）})：f 是矩阵（一行一行的数组，几行几列都行），或者函数 v => 落在哪；不给就是没动
VV.m4=M=>{const n=M[0].length,g=(i,j)=>j<n?M[i]?M[i][j]:0:i===j?1:0;return new THREE.Matrix4().set(g(0,0),g(0,1),g(0,2),0,g(1,0),g(1,1),g(1,2),0,g(2,0),g(2,1),g(2,2),0,0,0,0,1)};      // 少的行补 0；少的列补上原来的方向
VV.wire=S=>root.Wireframe?S.wire||(S.wire=new root.Wireframe(THREE,S.renderer,{mode:'mix',edges:'quad',rule:o=>o.userData.wire?undefined:false}).install()):null;
VV.lattice=(S,o)=>{
  const F=o.frame,{lo,hi}=o,flat=lo.length<3,w=hi.map((v,i)=>v-lo[i]),c=hi.map((v,i)=>(v+lo[i])/2),n=w.map(v=>Math.max(1,Math.round(v*(o.div||1)))),fr=F.m4(),I=[[1,0],[0,1]],W=VV.wire(S),ghost=!!o.ghost;
  const g=flat?new THREE.PlaneGeometry(w[0],w[1],n[0],n[1]):new THREE.BoxGeometry(w[0],w[1],w[2],n[0],n[1],n[2]);g.translate(c[0],c[1],flat?0:c[2]);const P=g.attributes.position,P0=P.array.slice();
  if(!flat&&!ghost){const N=g.attributes.normal,t=new Float32Array(P.count*3);for(let i=0;i<P.count;i++)t.fill(Math.abs(N.getX(i))>.5?1:Math.abs(N.getY(i))>.5?.72:1.35,i*3,i*3+3);g.setAttribute('color',new THREE.BufferAttribute(t,3))}      // 三个方向的面深浅不一样，歪了也看得出是一整块
  const front=[!W&&!ghost?o.line||'#9BD8FA':o.color===undefined?ghost?0x6B82AD:0x2F6EA5:o.color,o.line||'#9BD8FA'],back=o.back||[0x9A5A2C,'#FDBA74'],op=o.opacity===undefined?ghost?.8:flat?.32:.2:o.opacity;
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:front[0],vertexColors:!flat&&!ghost,transparent:!ghost,opacity:ghost?1:op,side:THREE.DoubleSide,depthWrite:false,wireframe:!W}));m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=o.order||1;
  Object.assign(m.userData,ghost?{wire:'frag',wireWidth:o.width||1,wireOpacity:op}:{wire:'mix',wireWidth:o.width||1.5,wireColor:front[1],wireOpacity:o.net||.9});S.add(o.group,m);
  const B=ghost?null:PG.bars(S,{group:o.group,n:1,size:.045,color:new THREE.Color(front[1]).getHex()}),K=[...Array(flat?4:8)].map((_,i)=>V3(i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:flat?0:lo[2])),q1=V3(),q2=V3();      // 压成一条线的时候，面没有了，补一根线
  const at=new THREE.Matrix4(),L={m,line:B,flip:false,bent:false,set(f,e={}){
    const fn=typeof f==='function';m.matrix.copy(fr);if(e.at||e.lift){const v=e.at||[0,0,0];m.matrix.multiply(at.makeTranslation(v[0],v[1],(v[2]||0)+(e.lift||0)/F.u))}
    if(fn&&W&&!L.warm){L.warm=true;const q=m.parent,sc=new THREE.Scene(),rt=new THREE.WebGLRenderTarget(4,4),v=m.visible;sc.add(m);m.visible=true;W.render(sc,S.camera,{target:rt});rt.dispose();q.add(m);m.visible=v}      // 哪些边要画，只在第一次画的时候找：趁还平着先画一遍，弯了以后就不会多出斜线
    if(fn){for(let i=0;i<P.count;i++){const v=f(flat?[P0[i*3],P0[i*3+1]]:[P0[i*3],P0[i*3+1],P0[i*3+2]]);P.setXYZ(i,v[0],v[1],v[2]||0)}P.needsUpdate=true;L.bent=true;L.flip=false}
    else{if(L.bent){P.array.set(P0);P.needsUpdate=true;L.bent=false}const q=VV.m4(f||I);m.matrix.multiply(q);L.flip=(!flat||!f||f.length<3)&&q.determinant()<-1e-9}if(e.flip!==undefined)L.flip=e.flip;
    if(!ghost){const q=L.flip?back:front;m.material.color.set(q[0]);m.userData.wireColor=q[1]}const k=e.k===undefined?1:e.k;m.material.opacity=ghost?1:op*k;m.userData.wireOpacity=(ghost?op:o.net||.9)*k;m.matrixWorldNeedsUpdate=true;
    if(B){let n=0;if(!fn&&k>.01){const C=K.map(v=>v.clone().applyMatrix4(m.matrix));let a=C[0],b=C[0],d=0;C.forEach(p=>C.forEach(r=>{const w=p.distanceTo(r);if(w>d+1e-9){d=w;a=p;b=r}}));if(d>1e-6&&C.every(p=>q1.copy(p).sub(a).cross(q2.copy(b).sub(a)).length()<1e-4*d*d)){B.set(0,a,b);n=1}}B.end(n)}
    return L}};
  return L.set();
};
// 跟着歪：把几个分组整个搁进一片空间，再按矩阵拉歪。W.set(M, F, p)：M 同上，F 是哪片空间（VV.space，斜着摆的话跟着斜），p 是画面里的中心；W.off() 放回原样
// 压扁了也留一点点厚，免得闪
VV.warp=(S,...ids)=>{
  const G=new THREE.Group(),a=new THREE.Matrix4(),R=new THREE.Matrix4(),q=new THREE.Matrix4(),P=new THREE.Matrix4().set(1,0,0,0,0,0,-1,0,0,1,0,0,0,0,0,1);G.matrixAutoUpdate=false;S.scene.add(G);ids.forEach(id=>S.group(id).objs.slice().forEach(o=>G.add(o)));
  return {G,off(){G.matrix.identity();G.matrixWorldNeedsUpdate=true},set(M,F,p,e=.03){
    q.copy(VV.m4(M));for(let j=0;j<3;j++)for(let i=0;i<3;i++){const k=j*4+i;q.elements[k]=q.elements[k]*(1-e)+(i===j?e:0)}
    R.makeBasis(F.dir(1/F.u,0,0),F.dir(0,1/F.u,0),F.dir(0,0,1/F.u));G.matrix.makeTranslation(p.x,p.y,p.z).multiply(R).multiply(q).multiply(P).multiply(a.makeTranslation(-p.x,-p.y,-p.z));G.matrixWorldNeedsUpdate=true}};
};
// 刻度和三个方向的名字。o：names 三个名字、colors、up 要不要画往上那根、every 每几格写一个数
VV.axes=(S,F,o={})=>{
  const id=o.group||F.id,nm=o.names||VV.DIR,co=o.colors||VV.ROW,B=PG.bars(S,{group:id,n:3,size:o.size||.028}),L=[],e=.32/F.u;let k=0;
  const tag=(v,i)=>S.label(`<b style="color:${VV.hex(co[i])}">${nm[i]}</b>`,F.at(v),{group:id});
  B.set(k++,F.at([0,0,0]),F.at([F.hi[0]+.45,0,0]),co[0]);B.set(k++,F.at([0,0,0]),F.at([0,F.hi[1]+.45,0]),co[1]);L.push(tag([F.hi[0]+.45+e*1.55,0,0],0),tag([0,F.hi[1]+.45+e*1.5,0],1));
  if(o.up){B.set(k++,F.at([0,0,0]),F.at([0,0,F.hi[2]+.3]),co[2]);L.push(tag([0,0,F.hi[2]+.3+e],2))}
  B.end(k);
  const num=(v,t)=>S.label(String(t).replace('-','−'),F.at(v),{group:id,cls:'sm',minPPU:o.minPPU===undefined?26:o.minPPU}),nf=[];
  for(let i=F.lo[0];i<=F.hi[0];i++)if(i)num([i,-e*.95,0],i);for(let j=F.lo[1];j<=F.hi[1];j++)if(j)nf.push([num([-e*.95,j,0],j),j]);if(o.up)for(let q=1;q<=F.hi[2];q++)num([-e*.8,0,q],q);
  return {bars:B,labels:L,side:k=>nf.forEach(([l,j])=>l.p.copy(F.at([k*e*.95,j,0])))};      // side(1)：往前那排刻度挪到轴的右边，给往上那排让地方
};

// 名字贴在箭头尖外面，躺平的箭头贴在尖的上面或者下面：镜头转到哪边都不压着箭头，也不压着同一个方向接下去的路。和前面的名字、和 A 里的标签撞上了，就换个边。标签上记着 a、b：箭头的两头（l.p 就是 b）；low：名字贴在尖的下面
VV.beyond=(S,L,A=[])=>{
  const p=V3(),q=V3();
  S.onFrame(()=>{const used=[],size=l=>{if(l.w0!==l.h||!l.ww){l.w0=l.h;l.ww=l.el.offsetWidth;l.wh=l.el.offsetHeight}};A.forEach(l=>{if(!l.on||!l.el.textContent)return;size(l);q.copy(l.p).project(S.camera);used.push([(q.x+1)/2*S.W,(1-q.y)/2*S.H,l.ww/2-4,l.wh/2-2])});L.forEach(l=>{
    if(!l.on||!l.a)return;p.copy(l.a).project(S.camera);q.copy(l.b).project(S.camera);const x=(q.x-p.x)*S.W,y=(p.y-q.y)*S.H,d=Math.hypot(x,y),up=d<14;size(l);
    const ux=up?0:x/d,uy=up?-1:y/d,w=l.ww/2,h=l.wh/2,k=Math.min((w+7)/Math.max(1e-6,Math.abs(ux)),(h+8)/Math.max(1e-6,Math.abs(uy))),X=(q.x+1)/2*S.W,Y=(1-q.y)/2*S.H,sx=ux<0?-1:1;
    const C=[l.low?[ux*l.ww*.45,h+9]:Math.abs(uy)<.35?[ux*l.ww*.3,uy<.12?-h-10:h+10]:[ux*k,uy*k],[sx*(w+9),0],[sx*(w+9),-7],[sx*(w+9),7],[sx*w*.6,h+10],[sx*w*.6,-h-10],[-sx*(w+9),0]],free=([a,b],m)=>used.every(r=>Math.abs(X+a-r[0])>w+r[2]+3+m||Math.abs(Y+b-r[1])>h+r[3]+m);
    const i=Math.max(0,C.findIndex((c,j)=>free(c,j===l.side?0:3))),[a,b]=C[i],m=`${b.toFixed(0)}px 0 0 ${a.toFixed(0)}px`;l.side=i;used.push([X+a,Y+b,w,h]);if(l.mk!==m){l.mk=m;l.el.style.margin=m}})});
};
// 受光、但不过曝的材质：颜色在亮处也不变味
VV.mat=(k=.35)=>{const m=new THREE.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`)};return m};
/* ---------- 转盘：把一个分组整个搁上去，绕着中心转 ---------- */
// T.adopt(分组...)：东西都建好以后叫一次；T.to(角度, 马上)；T.put(标签, 没转时的位置)；T.back(画面里的点) 换回没转时的位置
VV.turn=(S,c)=>{
  const G=new THREE.Group(),A=V3(0,1,0),T={G,a:0,b:0,c:c.clone(),L:[],live:false},spin=(p,a)=>p.clone().sub(T.c).applyAxisAngle(A,a).add(T.c);G.position.copy(c);S.scene.add(G);G.updateMatrixWorld();
  T.adopt=(...ids)=>{ids.forEach(id=>{S.group(id).objs.forEach(o=>{if(o.parent!==G)G.attach(o)});S.labels.forEach(l=>{if(l.group===id&&!l.p0){l.p0=l.p.clone();T.L.push(l)}})});return T};
  T.put=(l,p)=>{if(!l.p0){l.p0=V3(0,0,0);T.L.push(l)}l.p0.copy(p);l.p.copy(spin(p,T.a))};T.map=p=>spin(p,T.a);T.back=p=>spin(p,-T.a);
  const lay=()=>{G.rotation.y=T.a;T.L.forEach(l=>l.p.copy(spin(l.p0,T.a)))};
  T.to=(a,now)=>{T.b=a;if(now||NV.RM){T.a=a;T.live=false;lay()}else T.live=true;return T};
  S.onFrame((t,dt)=>{if(!T.live)return;const d=T.b-T.a;if(Math.abs(d)<.002){T.a=T.b;T.live=false}else T.a+=d*Math.min(1,dt*3.2);lay()});
  return T;
};

/* ---------- 箭头：立体的，开几份就套几个环 ---------- */
// o：group、n 最多几支、r 粗细、opacity、rings 最多几个环。A.set(i, 从哪儿, 到哪儿, 颜色, {units 几份, k 粗细})，画完 A.end(用了几支)
VV.arrows=(S,o)=>{
  const n=o.n||3,r0=o.r||.065,RN=n*(o.rings||6),mat=VV.mat();if(o.opacity!==undefined)Object.assign(mat,{transparent:true,opacity:o.opacity,depthWrite:false});
  const mk=(g,c)=>{const m=new THREE.InstancedMesh(g,mat,c);m.frustumCulled=false;for(let i=0;i<c;i++)m.setColorAt(i,NV.colors().ice);m.count=0;S.add(o.group,m);return m};
  const sh=mk(new THREE.CylinderGeometry(1,1,1,16),n),hd=mk(new THREE.ConeGeometry(1,1,22),n),rg=mk(new THREE.CylinderGeometry(1,1,1,20),RN),up=V3(0,1,0),d=V3(),q=new THREE.Quaternion(),M=new THREE.Matrix4(),p=V3(),sc=V3(),tc=new THREE.Color();let nr=0;
  const put=(m,i,h,w,col)=>{m.setMatrixAt(i,M.compose(p,q,sc.set(w,h,w)));m.setColorAt(i,col)};
  const A={heads:hd,tip:[...Array(n)].map(()=>V3(0,-99,0)),
    set(i,a,b,col,w={}){
      if(i===0)nr=0;const r=r0*(w.k||1);d.copy(b).sub(a);const L=d.length();A.tip[i].copy(b);tc.set(col).multiplyScalar(.82);
      if(L<1e-3){p.set(0,-99,0);q.identity();put(sh,i,1e-4,1e-4,tc);put(hd,i,1e-4,1e-4,tc);return A}
      d.multiplyScalar(1/L);q.setFromUnitVectors(up,d);const h=Math.min(L*.55,r*5.6);
      p.copy(a).addScaledVector(d,(L-h)/2);put(sh,i,L-h,r,tc);p.copy(a).addScaledVector(d,L-h/2);put(hd,i,h,r*2.5,tc);
      const N=Math.abs(w.units||0);if(N>1.001){tc.set(col).lerp(NV.colors().ice,.6).multiplyScalar(.8);for(let k=1;k<N-1e-6&&nr<RN;k++){const u=L*k/N;if(u>L-h*.9)continue;p.copy(a).addScaledVector(d,u);put(rg,nr++,r*.9,r*1.75,tc)}}
      return A;
    },
    end(k=n){sh.count=hd.count=k;rg.count=k?nr:0;[sh,hd,rg].forEach(m=>{m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true});return A}};
  return A;
};

/* ---------- 平面：a₁x₁ + a₂x₂ + a₃x₃ = d 落在一个方盒子里的那一块 ---------- */
const EDGE=[];for(let i=0;i<8;i++)for(let k=0;k<3;k++)if(!(i>>k&1))EDGE.push([i,i|1<<k]);
VV.clip=(n,d,lo,hi)=>{                           // 返回多边形的顶点，绕一圈排好；碰不到盒子就是空的
  const C=i=>[i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]],P=[],put=p=>{if(!P.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<1e-7))P.push(p)};
  for(const [i,j] of EDGE){const a=C(i),b=C(j),s=VV.dot(n,a)-d,t=VV.dot(n,b)-d;if(Math.abs(s)<1e-12)put(a);if(Math.abs(t)<1e-12)put(b);if(s*t<0)put(VV.lerp(a,b,s/(s-t)))}
  if(P.length<3)return [];
  const c=P.reduce((s,p)=>VV.add(s,p,1/P.length),[0,0,0]),e=VV.add(P[0],c,-1),f=VV.cross(n,e);
  return P.map(p=>{const v=VV.add(p,c,-1);return [Math.atan2(VV.dot(v,f)/VV.norm(f),VV.dot(v,e)/VV.norm(e)),p]}).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
};
VV.slab=(p,v,lo,hi)=>{let a=-1e9,b=1e9;for(let i=0;i<p.length;i++){if(Math.abs(v[i])<1e-12){if(p[i]<lo[i]-1e-9||p[i]>hi[i]+1e-9)return null;continue}const s=(lo[i]-p[i])/v[i],t=(hi[i]-p[i])/v[i];a=Math.max(a,Math.min(s,t));b=Math.min(b,Math.max(s,t))}return a<b?[VV.add(p,v,a),VV.add(p,v,b)]:null};      // 一条直线在盒子里的那一段
VV.seam=(n1,d1,n2,d2,lo,hi)=>{const v=VV.cross(n1,n2);if(VV.norm(v)<1e-9)return null;const p=PG.lin([n1,n2,v],[d1,d2,0]);return p&&VV.slab(p,v,lo,hi)};      // 两张平面的交线
VV.line2=(n,d,lo,hi)=>{const q=n[0]*n[0]+n[1]*n[1];return q<1e-12?null:VV.slab([n[0]*d/q,n[1]*d/q],[-n[1],n[0]],lo,hi)};      // 平地上的一条线
// o：group、frame（VV.space）、n 最多几张、opacity、size 边线粗细、seam 交线粗细。P.set(i, 法线, d, 颜色)；P.seams([[0,1],...])；P.end(k)
VV.planes=(S,o)=>{
  const F=o.frame,n=o.n||3,lo=o.lo||F.lo,hi=o.hi||F.hi,op=o.opacity===undefined?.2:o.opacity,ed=PG.bars(S,{group:o.group,n:n*7,size:o.size||.022}),sm=PG.bars(S,{group:o.group,n:n*n,size:o.seam||.045});
  const L=[...Array(n)].map((_,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));g.setDrawRange(0,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false}));m.frustumCulled=false;m.renderOrder=2+i;S.add(o.group,m);return {g,m,q:null}});
  const P={L,lo,hi,
    set(i,nv,d,col,w={}){const l=L[i],raw=VV.clip(nv,d,lo,hi),p=raw.map(v=>F.at(v)),a=l.g.attributes.position;l.q=[nv,d,col,p,raw];let k=0;for(let j=1;j+1<p.length;j++)[p[0],p[j],p[j+1]].forEach(v=>a.setXYZ(k++,v.x,v.y,v.z));l.g.setDrawRange(0,k);a.needsUpdate=true;l.m.material.color.set(col);l.m.material.opacity=op*(w.k===undefined?1:w.k);return P},
    end(k=n){let e=0;for(let i=0;i<n;i++){const l=L[i];if(i>=k){l.q=null;l.g.setDrawRange(0,0);continue}const p=l.q[3];for(let j=0;j<p.length;j++)ed.set(e++,p[j],p[(j+1)%p.length],l.q[2])}ed.end(e);return P},
    seams(pairs,col=0xF0F9FF){let e=0;const R=[];pairs.forEach(([i,j,c,w])=>{const a=L[i].q,b=L[j].q;if(!a||!b)return;const s=VV.seam(a[0],a[1],b[0],b[1],lo,hi);if(s){R.push(s);sm.set(e++,F.at(s[0]),F.at(s[1]),c===undefined?col:c,w)}});sm.end(e);return R}};
  // 名字放哪个角上：离别的平面最远的那个角。up 是多偏向上面
  P.spot=(i,up=.25)=>{const q=L[i].q;if(!q||!q[4].length)return null;let b=-1e9,k=0;q[4].forEach((v,j)=>{let m=1e9;L.forEach((l,c)=>{if(c!==i&&l.q)m=Math.min(m,Math.abs(VV.dot(l.q[0],v)-l.q[1])/VV.norm(l.q[0]))});const w=(m>1e8?0:m)+up*v[2];if(w>b){b=w;k=j}});return q[4][k]};
  return P;
};
// 盒子的十二条棱，和三条带刻度的边。o：names、colors、edge 刻度放在哪几条棱上（默认挨着镜头的那几条）、at 名字放在 [刻度几, 往外几份]。返回的 tags[k] 是第 k 条边上的标签，spots[k] 是名字在哪
VV.crate=(S,F,o={})=>{
  const id=o.group||F.id,{lo,hi}=F,C=i=>[i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]],B=PG.bars(S,{group:id,n:12,size:o.size||.018,color:0x3B5478});
  EDGE.forEach(([i,j],k)=>B.set(k,F.at(C(i)),F.at(C(j))));B.end(12);
  const nm=o.names,co=o.colors||VV.COL,g=o.gap||.34/F.u,num=(v,t)=>S.label(String(t).replace('-','−'),F.at(v),{group:id,cls:'sm',minPPU:o.minPPU||0}),nam=(v,i)=>S.label(`<b style="color:${VV.hex(co[i])}">${nm[i]}</b>`,F.at(v),{group:id});B.tags=[[],[],[]];B.spots=[];
  const R=o.edge||[[null,lo[1],lo[2]],[lo[0],null,lo[2]],[hi[0],lo[1],null]],off=o.off||[[0,-g,0],[-g,0,0],[g*.8,-g*.4,0]];
  R.forEach((e,k)=>{for(let i=lo[k];i<=hi[k];i++){const v=e.slice();v[k]=i;B.tags[k].push(num(VV.add(v,off[k]),i))}const v=e.slice(),h=o.at&&o.at[k];v[k]=h?h[0]:(lo[k]+hi[k])/2;const p=VV.add(v,off[k],h?h[1]:o.far||2.5);B.spots.push(p);B.tags[k].push(nam(p,k))});
  return B;
};

/* ---------- 飞船：开船的是一只企鹅。A.set(位置)；A.fire(哪支, 往哪边走, 多大) 喷哪种颜色的火 ---------- */
VV.ship=(S,o)=>{
  const id=o.group,k=o.size||1,G=new THREE.Group(),PT=root.PT,pen=PG.flock(S,{toon:1,group:id,data:[{i:0,sp:0,isl:0,sex:1,v:[47,17,204,4300]}],size:.47*k,seed:3});pen.color(0,0x3A4C70);
  const tn=(c,q)=>S.cel?PT.toon(c,Object.assign({rim:1.3,stroke:1.2},q)):new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.22}),lathe=(p,m)=>new THREE.Mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),48),m);
  const prof=[];for(let i=0;i<=14;i++){const a=-Math.PI/2+Math.PI*i/14;prof.push([Math.max(1e-3,.5*Math.cos(a)**.72),.13*Math.sin(a)*(a>0?.62:1)])}      // 扁扁的飞碟，边缘圆
  const hull=lathe(prof,tn('#DCE7F5',{gloss:.35})),belt=lathe([[.497,-.022],[.512,0],[.497,.022]],tn('#5B6E93')),seat=lathe([[.001,.076],[.33,.07],[.368,.092],[.362,.118],[.325,.124],[.001,.1]],tn('#8FA3C4'));
  const dome=new THREE.Mesh(new THREE.SphereGeometry(.365,30,16,0,Math.PI*2,0,Math.PI*.5),new THREE.MeshBasicMaterial({color:0x9BD4FF,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));dome.position.y=.1;dome.scale.y=1.92;dome.renderOrder=6;
  const glare=new THREE.Mesh(new THREE.TorusGeometry(.345,.008,6,24,Math.PI*.3).rotateZ(Math.PI*.6),new THREE.MeshBasicMaterial({color:0xE8F6FF,transparent:true,opacity:.75,depthWrite:false}));glare.position.set(0,.1,.02);glare.scale.y=1.88;glare.renderOrder=7;
  G.add(hull,belt,seat,dome,glare);
  const jets=VV.COL.map((c,i)=>{const a=Math.PI*(.5+2*i/3),j=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),tn(VV.hex(c)));j.scale.set(1,.8,1);j.position.set(.3*Math.cos(a),-.115,.3*Math.sin(a));G.add(j);return j});
  const lamp=[...Array(10)].map((_,i)=>{const a=Math.PI*2*i/10+.3,m=new THREE.Mesh(new THREE.SphereGeometry(.024,10,8),new THREE.MeshBasicMaterial({color:0xFFE9A8}));m.position.set(.455*Math.cos(a),.034,.455*Math.sin(a));G.add(m);return m});
  G.scale.setScalar(k);S.add(id,G);
  const fg=new THREE.ConeGeometry(.5,1,18,1,true);fg.translate(0,.5,0);fg.rotateX(Math.PI);      // 尖朝下，底在原点
  const fire=[0,1].map(i=>{const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({transparent:true,opacity:i?.75:.38,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.userData.nvManual=true;m.visible=false;S.add(id,m);return m});
  const A={G,pen,jets,p:V3(0,0,0),lit:-1,on:0,f:0,dir:V3(0,1,0),size:k,bob:0,yaw:.12},qt=new THREE.Quaternion(),dn=V3(0,-1,0),bk=V3();
  A.set=p=>{A.p.copy(p);return A};
  A.fire=(i,dir,w=1)=>{if(i<0||!dir||dir.lengthSq()<1e-9){A.on=0;return A}A.lit=i;A.dir.copy(dir).normalize();A.on=w;return A};
  A.top=(dy=.95)=>V3(A.p.x,A.p.y+dy*k,A.p.z);
  S.onFrame((now,dt)=>{
    const on=S.visible(id);A.bob=NV.RM?0:Math.sin(now*1.7)*.022*k;const y=A.p.y+.2*k+A.bob;G.position.set(A.p.x,y,A.p.z);
    const tilt=A.f*.16;G.rotation.set(A.dir.z*tilt,0,-A.dir.x*tilt);const s=pen.s[0];s.p.set(A.p.x,y+.005*k,A.p.z);s.yaw=s.rest=A.yaw;s.roll=-A.dir.x*tilt;s.pitch=A.dir.z*tilt;s.dirty=true;
    A.f+=(A.on-A.f)*(NV.RM?1:Math.min(1,dt*9));const show=on&&A.f>.03&&A.lit>=0;
    fire.forEach((m,i)=>{m.visible=show;if(!show)return;const fl=NV.RM?1:.86+.14*Math.sin(now*47+i*2)+.08*Math.sin(now*31),h=(i?.42:.72)*A.f*fl*k,w=(i?.17:.3)*k;bk.copy(A.dir).negate();qt.setFromUnitVectors(dn,bk);m.quaternion.copy(qt);m.scale.set(w,h,w);m.position.set(A.p.x,y-.05*k,A.p.z).addScaledVector(bk,.2*k);m.material.color.set(i?0xFFFFFF:VV.COL[A.lit]);if(i)m.material.color.lerp(new THREE.Color(VV.COL[A.lit]),.45)});
  });
  return A;
};

/* ---------- 星星：想去的地方。船停上去，它就升到头顶亮起来 ---------- */
VV.star=(S,o)=>{
  const id=o.group,k=o.size||1,sh=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.098:.235;sh[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:4,curveSegments:4});g.translate(0,0,-.025);
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xFFF4CF,emissive:0xFFE28A,emissiveIntensity:.5})),gl=new THREE.Sprite(new THREE.SpriteMaterial({map:NV.softTex(.3,128),color:0xFFE9A8,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}));
  const hit=new THREE.Mesh(new THREE.SphereGeometry(.42*k,10,8),new THREE.MeshBasicMaterial({visible:false}));S.add(id,m,gl,hit);
  const A={m,hit,p:V3(0,0,0),got:0,up:0,set(p){A.p.copy(p);hit.position.set(p.x,p.y+.3*k,p.z);return A},top:()=>V3(A.p.x,A.p.y+(.3+A.up*.98)*k+.42*k,A.p.z)};
  S.onFrame((now,dt)=>{const e=NV.RM?1:Math.min(1,dt*6);A.up+=(A.got-A.up)*e;const y=A.p.y+(.3+A.up*.98)*k+(NV.RM?0:Math.sin(now*1.3+1)*.02);m.position.set(A.p.x,y,A.p.z);m.scale.setScalar(k*(1+.12*A.up));m.rotation.y=NV.RM?.3:Math.sin(now*.9)*.55;gl.position.copy(m.position);gl.scale.setScalar(k*(1.05+.75*A.up));gl.material.opacity=.34+.34*A.up;m.material.emissiveIntensity=.45+.4*A.up});
  return A;
};

/* ---------- 一段接一段地放 ---------- */
// film.run([{d 几秒, f(u) 从 0 到 1 每帧叫一次, on 开始时, off 放完时, wait 先等多久, gap 放完歇多久}, ...], 全放完以后)；film.stop()
VV.film=S=>{
  const F={on:false,q:null},next=now=>{const Q=F.q;if(++Q.i>=Q.L.length){const t=Q.then;F.stop();if(t)t();return}Q.s=now+(Q.L[Q.i].wait||0);Q.go=Q.end=false};
  F.stop=()=>{F.q=null;F.on=false};
  F.run=(L,then)=>{F.stop();if(!S||NV.RM){L.forEach(q=>{if(q.on)q.on();if(q.f)q.f(1);if(q.off)q.off()});if(then)then();return}F.q={L,i:-1,then};F.on=true;next(NV.clock())};
  if(S)S.onFrame(now=>{
    const Q=F.q;if(!Q||now<Q.s)return;const q=Q.L[Q.i];if(!Q.go){Q.go=true;if(q.on)q.on();if(F.q!==Q)return}
    const v=q.d?clamp((now-Q.s)/q.d,0,1):1;if(!Q.end){if(q.f)q.f(v<.5?2*v*v:1-(-2*v+2)**2/2);if(v>=1){Q.end=true;if(q.off)q.off()}}
    if(F.q===Q&&now>=Q.s+(q.d||0)+(q.gap||0))next(now);
  });
  return F;
};

/* ---------- 数字墙：一格一个方块、一个数。每一格放在哪儿都行，所以能一行往下减、两行对调、整块翻个面 ---------- */
// o：group、n 最多几格、cell 一格多大、scale 多大的数算亮到头、cap 再大也只按这么大上色、depth:[最薄, 最厚]、cls 数字的样子、text 数怎么写（默认 VV.frac；false 就不写）
// G.set(i, 放哪儿, 数, {k 亮度, lift 往前凸多少, hot 镶一圈绿边, t 换成别的字})；G.end(用了几格)
VV.grid=(S,o)=>{
  const n=o.n,c=o.cell||1,w=c*(o.fill||.9),sc=o.scale||5,[d0,d1]=o.depth||[.16,.62],id=o.group,gp=S.group(id),tx=o.text===undefined?VV.frac:o.text,cas=o.cascade===undefined?.03:o.cascade;
  const g=new THREE.BoxGeometry(1,1,1);g.translate(0,0,.5);const m=new THREE.InstancedMesh(g,NV.litMat(),n),rg=new THREE.Shape(),ho=new THREE.Path();[[rg,.5],[ho,.44]].forEach(([q,a])=>{q.moveTo(-a,-a);q.lineTo(a,-a);q.lineTo(a,a);q.lineTo(-a,a);q.closePath()});rg.holes.push(ho);const h=new THREE.InstancedMesh(new THREE.ShapeGeometry(rg),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),o.hot||9),cap=o.cap||1e300;
  [m,h].forEach(q=>{q.frustumCulled=false;for(let i=0;i<q.count;i++)q.setColorAt(i,S.C.zero)});m.count=h.count=0;S.add(id,m,h);
  const L=tx?[...Array(n)].map(()=>S.label('',[0,-99,0],{group:id,cls:o.cls||'mid'})):[],q=[...Array(n)].map(()=>({p:V3(0,-99,0),v:0,k:1,K:1,z:0,Z:0,hot:0,t:undefined}));
  const M=new THREE.Matrix4(),tc=new THREE.Color(),mint=new THREE.Color(0x00F2A9);
  const deep=v=>d0+(d1-d0)*Math.min(1,Math.abs(clamp(v,-cap,cap))/sc),G={mesh:m,n,cell:c,q,used:0,dirty:true,live:true,deep,
    set(i,p,v,e={}){const a=q[i];a.p.copy(p);a.v=v;a.K=e.k===undefined?1:e.k;a.Z=e.lift||0;a.hot=e.hot||0;a.t=e.t;if(e.now||NV.RM){a.k=a.K;a.z=a.Z}return G},
    end(k=n){if(k<G.used)for(let i=k;i<G.used;i++)if(L[i])L[i].p.set(0,-99,0);G.used=k;G.dirty=true;return G}};
  gp.anim.push(()=>{G.live=true;G.dirty=true});
  S.onFrame((now,dt)=>{
    if(!gp.vis||!G.dirty&&!G.live)return;const e=Math.min(1,dt*9);let live=false,b=0;
    for(let i=0;i<G.used;i++){
      const a=q[i],u=NV.RM?1:clamp((now-gp.at-i*cas)/.35,0,1),s=Math.max(1e-4,1-(1-u)**3);if(u<1)live=true;
      if(Math.abs(a.K-a.k)>.004||Math.abs(a.Z-a.z)>.002){a.k+=(a.K-a.k)*e;a.z+=(a.Z-a.z)*e;live=true}else{a.k=a.K;a.z=a.Z}
      const v=clamp(a.v,-cap,cap),d=deep(a.v),z=a.p.z+a.z;
      m.setMatrixAt(i,M.makeScale(s*w,s*w,s*d).setPosition(a.p.x,a.p.y,z));NV.signColor(Math.abs(v)<1e-9?0:v,sc,tc);if(a.k<1)tc.lerp(S.C.bg,.8*(1-a.k));m.setColorAt(i,tc);
      if(a.hot&&b<h.instanceMatrix.count){h.setMatrixAt(b,M.makeScale(s*w*1.02,s*w*1.02,1).setPosition(a.p.x,a.p.y,z+s*d+.012));h.setColorAt(b++,a.hot===1?mint:tc.set(a.hot))}
      const l=L[i];if(l){l.p.set(a.p.x,a.p.y,z+d+.08);const t=a.t===undefined?tx(a.v):a.t;if(l.t!==t){l.t=t;l.el.textContent=t}const f=(.24+.76*a.k).toFixed(2);if(l.f!==f){l.f=f;l.el.style.opacity=f}}
    }
    m.count=G.used;h.count=b;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=h.instanceMatrix.needsUpdate=h.instanceColor.needsUpdate=true;G.live=live;G.dirty=false;
  });
  return G;
};

/* ---------- 贴着星星的墙：左边 n 列是箭头，隔一条缝，右边是星星。一刀一刀消用它 ---------- */
// o：group、x y z 正中间、cell、rows、n、rhs 右边几列、heads 每列的名字、names 每行的名字、colors 每行的颜色、gap 缝有几格宽、eps 多小算 0
// W.paint(M, {op:{k,t,s,f} 正在做的这一刀, u 做到几成, id 每一行用第几种颜色（对调以后，颜色跟着内容走，名字跟着位置走）, dim(r, c) 亮度, plain 不标台阶, bad 左边全是 0、右边不是 0 的那一行})；W.hit(e) 鼠标在哪一格
VV.wall=(S,o)=>{
  const id=o.group,c=o.cell,R=o.rows,n=o.n,m=n+o.rhs,ep=o.eps===undefined?1e-9:o.eps,gp=(o.gap===undefined?.34:o.gap)*c,z0=o.z||0,x0=o.x-((m-1)*c+gp)/2,y0=o.y+(R-1)/2*c,co=o.colors||VV.ROW,X=j=>x0+j*c+(j>=n?gp:0),Y=r=>y0-r*c,P=(r,j,z=0)=>V3(X(j),Y(r),z0+z);
  const G=VV.grid(S,{group:id,n:R*m,cell:c,scale:o.scale,cap:o.cap,cls:o.cls,hot:R+1,text:o.text}),B=PG.bars(S,{group:id,n:2*R+3,size:.05}),K=PG.bars(S,{group:id,n:4,size:.045});
  const nm=(o.names||[...Array(R)].map((_,i)=>`第${i+1}行`)).map((t,i)=>S.label(`<b style="color:${VV.hex(co[i])}">${t}</b>`,P(i,0,.3),{group:id})),hd=(o.heads||[]).map((t,j)=>S.label(t,[X(j),Y(0)+c*.88,z0+.3],{group:id})),nt=S.label('',[0,-99,0],{group:id,cls:'eq'});
  const W={G,X,Y,P,R,n,m,cell:c,heads:hd,names:nm,box:PG.b3(X(0)-c*(o.left===undefined?1.35:o.left),X(m-1)+c*(o.right===undefined?1.05:o.right),Y(R-1)-c*1.25,Y(0)+c*1.12,z0,z0+.7)};
  W.paint=(M,w={})=>{
    const op=w.op,u=w.u||0,T=VV.stair(M,n,ep),id0=w.id||nm.map((_,i)=>i),sw=op&&op.k==='swap',lead=op&&op.k==='sub'?M[op.s].findIndex((v,j)=>j<n&&Math.abs(v)>ep):-1;
    const dy=r=>!sw||r!==op.t&&r!==op.s?0:(r===op.t?-1:1)*(op.s-op.t)*c*u,dz=r=>sw&&(r===op.t||r===op.s)?(r===op.t?1:-.6)*Math.sin(Math.PI*u)*.7:0;
    M.forEach((row,r)=>{const act=!op||r===op.t||r===op.s,q=op&&op.k!=='swap'?(r===op.s&&op.s!==op.t?.42:r===op.t?.2:0):0;
      row.forEach((v,j)=>{const at=P(r,j);at.y+=dy(r);at.z+=dz(r);const h=!w.plain&&(T.P.some(a=>a[0]===r&&a[1]===j)||op&&r===op.s&&j===lead);G.set(r*m+j,at,v,{k:(act?1:.5)*(w.dim?w.dim(r,j):1),lift:q,hot:w.bad===r&&j===n?0xFB7185:h?1:0})});
      const l=nm[r],k=VV.hex(co[id0[r]]);if(l.k!==k){l.k=k;l.el.firstChild.style.color=k}l.p.set(X(0)-c*.98,Y(r),z0+.3+q)});G.end(R*m);
    // 台阶：每一级从打头的数左边走到下一级，再往下。贴着这一级方块的正面画，才不会压到下面的数
    let k=0;const p=T.P,z=z0+.02,e=c*.5,line=(a,b,d,f,v)=>{const h=z0+G.deep(v)+.03;B.set(k++,V3(a,b,h),V3(d,f,h),0xF0F9FF,.045)};
    if(!w.plain&&!sw)p.forEach(([r,j],i)=>{const y=Y(r)-e,x1=i+1<p.length?X(p[i+1][1])-e:T.done?X(n-1)+e:X(j)+e;line(X(j)-e,y,x1,y,M[r][j]);if(i+1<p.length)line(x1,y,x1,Y(p[i+1][0])-e,M[p[i+1][0]][p[i+1][1]])});
    if(o.rhs)B.set(k++,V3(X(n)-e-gp/2,Y(0)+e,z),V3(X(n)-e-gp/2,Y(R-1)-e,z),0x64748B,.03);B.end(k);
    // 这一刀：从哪一行出来，减到哪一行上；墙下面写一遍
    const tag=r=>`<span style="color:${VV.hex(co[id0[r]])}">第${r+1}行</span>`,put=t=>{nt.el.innerHTML=t;nt.p.set((X(0)+X(m-1))/2,Y(R-1)-c*.98,z0+.5)};K.end(0);
    if(!op&&w.bad>=0)put(`<span style="color:#FB7185">0 = ${VV.frac(M[w.bad][n])}，凑不出来</span>`);
    else if(!op)nt.p.set(0,-99,0);
    else if(sw)put(`${tag(op.t)} 和 ${tag(op.s)} 对调`);
    else if(op.k==='div')put(`${tag(op.t)} 除以 ${VV.frac(op.f)}`);
    else if(Math.abs(op.f)<1e-9)nt.p.set(0,-99,0);
    else{const a=X(m-1)+c*.6,b=a+c*.3,s=co[id0[op.s]],ys=Y(op.s),yt=Y(op.t),zz=z0+.5,h=c*.13;K.set(0,V3(a,ys,zz),V3(b,ys,zz),s);K.set(1,V3(b,ys,zz),V3(b,yt,zz),s);K.set(2,V3(b,yt,zz),V3(a,yt,zz),s);K.set(3,V3(a,yt-h,zz),V3(a,yt+h,zz),s,.06);K.end(4);
      put(`${tag(op.t)} ${op.f>0?'减掉':'加上'} ${(o.text||VV.frac)(Math.abs(op.f))} 份 ${tag(op.s)}`)}
    return W;
  };
  W.hit=e=>{const h=S.pick(e,[G.mesh]);return h&&h.instanceId<R*m?[Math.floor(h.instanceId/m),h.instanceId%m]:null};
  return W;
};

/* ---------- 天上，整套的：格子、刻度、往上那根轴、几支箭头接起来的路、垂线、停在哪 ---------- */
// o：group、u、lo、hi、mid、n 几支箭头、ship（VV.ship，几片天可以共用一艘）、r 箭头粗细、bare 不写名字和刻度。K.paint(几支箭头, 各开几份, {ok 停上去了})：返回停在哪
VV.sky=(S,o)=>{
  const id=o.group,F=VV.space(S,o),n=o.n||3,DY=.07;VV.floor(S,F,{more:o.more===undefined?2:o.more});if(!o.bare)VV.axes(S,F,{minPPU:o.minPPU}).side(1);else{const q=PG.bars(S,{group:id,n:2,size:.028});q.set(0,F.at([0,0,0]),F.at([o.hi[0]+.45,0,0]),VV.ROW[0]);q.set(1,F.at([0,0,0]),F.at([0,o.hi[1]+.45,0]),VV.ROW[1]);q.end(2)}
  const h=o.hi[2]+.3,up=PG.bars(S,{group:id,n:1,size:.028});up.set(0,F.at([0,0,0]),F.at([0,0,h]),VV.ROW[2]);up.end(1);if(!o.bare)S.label(`<b style="color:${VV.hex(VV.ROW[2])}">往上</b>`,F.at([0,0,h+.36/F.u]),{group:id});if(!o.bare)for(let q=1;q<=o.hi[2];q++)S.label(String(q),F.at([-.26/F.u,0,q]),{group:id,cls:'sm',minPPU:o.minPPU===undefined?26:o.minPPU});
  const path=VV.arrows(S,{group:id,n,r:o.r}),drop=PG.bars(S,{group:id,n:n+12,size:.016,color:0x5F7FA8,opacity:.7}),pt=S.label('',[0,-99,0],{group:id,cls:'pt'}),rt=V3(),K={F,path,p:[0,0,0],box:F.box(o.lo,o.hi),pt};let at=null;
  K.paint=(M,x,w={})=>{
    const P=[[0,0,0]];M.forEach((v,j)=>{const a=P[j],b=VV.add(a,v,x[j]);P.push(b);path.set(j,F.at(a,DY),F.at(b,DY),VV.COL[j],{units:x[j]})});path.end(M.length);
    let k=0;const foot=v=>{if(Math.abs(v[2])<.03)return;drop.set(k++,F.at(v,DY),F.at([v[0],v[1],0]));for(let i=0;i<2;i++)drop.set(k++,F.at([v[0]-(i?0:.14),v[1]-(i?.14:0),0],.01),F.at([v[0]+(i?0:.14),v[1]+(i?.14:0),0],.01))};P.slice(1).forEach(foot);(w.also||[]).forEach(foot);drop.end(k);
    K.p=P[P.length-1];at=F.at(K.p,DY);if(o.ship)o.ship.set(at);pt.el.textContent=w.quiet?'':VV.vec(K.p,1);return K.p;
  };
  S.onFrame(()=>{if(!at)return;rt.setFromMatrixColumn(S.camera.matrixWorld,0);pt.p.copy(at).addScaledVector(rt,o.side||1.02);pt.p.y+=.2});
  return K;
};

/* ---------- 四周的星点：一大片小点，到得了的亮，到不了的暗 ---------- */
// o：group、n 最多几颗、r 多大、lit 亮了什么颜色、dim 暗着什么颜色、halo 光晕多大
// D.put([位置, ...]) 摆好；D.move([位置, ...]) 挪个地方，亮的还亮着；D.light(i => 亮几成, i => 过几秒再变)；D.skip = 第几颗先不画；D.near(e, 几个像素以内, i => 往后排几个像素) 鼠标边上是哪一颗
VV.dots=(S,o)=>{
  const n=o.n,id=o.group,r=o.r||.05,gp=S.group(id),m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0xffffff}),n),lit=new THREE.Color(o.lit===undefined?0xFFE9A8:o.lit),dim=new THREE.Color(o.dim===undefined?0x4A6890:o.dim),glow=new THREE.Color(0xFFD877);
  const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const h=new THREE.Points(g,new THREE.PointsMaterial({size:(o.halo||.7)/Math.tan(S.camera.fov*Math.PI/360),map:NV.softTex(.3,64),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.frustumCulled=h.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,dim);m.count=0;S.add(id,m,h);
  const Q=[],M=new THREE.Matrix4(),c=new THREE.Color(),v=V3(),D={mesh:m,Q,skip:-1,k:1,glow:1,live:true};let last=-2;
  D.put=P=>{Q.length=0;P.forEach((p,i)=>{Q.push({p:p.clone(),a:0,b:0,w:0});pos.set([p.x,p.y,p.z],i*3)});g.setDrawRange(0,P.length);g.attributes.position.needsUpdate=true;D.live=true;return D};
  D.move=P=>{P.forEach((p,i)=>{Q[i].p.copy(p);pos.set([p.x,p.y,p.z],i*3)});g.attributes.position.needsUpdate=true;D.live=true;return D};
  D.light=(f,wait)=>{const now=NV.clock();Q.forEach((q,i)=>{const b=f(i);if(b!==q.b){q.b=b;q.w=NV.RM||!wait?0:now+wait(i)}});D.live=true;return D};
  D.near=(e,px=16,bias)=>{const b=S.wrap.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let k=-1,s=px;Q.forEach((q,i)=>{if(i===D.skip)return;v.copy(q.p).project(S.camera);if(v.z>1)return;const d=Math.hypot((v.x+1)/2*b.width-x,(1-v.y)/2*b.height-y)-(q.b>.5?3:0)+(bias?bias(i):0);if(d<s){s=d;k=i}});return k};
  gp.anim.push(()=>{D.live=true});
  S.onFrame((now,dt)=>{
    if(!gp.vis||!D.live&&last===D.skip)return;last=D.skip;let live=false;const e=NV.RM?1:Math.min(1,dt*7);
    Q.forEach((q,i)=>{if(q.a!==q.b){if(now>=q.w)q.a=Math.abs(q.b-q.a)<.01?q.b:q.a+(q.b-q.a)*e;live=true}const z=i===D.skip?1e-4:r*(1+1.15*q.a);m.setMatrixAt(i,M.makeScale(z,z,z).setPosition(q.p.x,q.p.y,q.p.z));m.setColorAt(i,c.copy(S.C.bg).lerp(dim,D.k).lerp(lit,Math.min(1,q.a*1.7)));c.copy(glow).multiplyScalar(i===D.skip?0:q.a*q.a*.62*D.glow);col.set([c.r,c.g,c.b],i*3)});
    m.count=Q.length;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=g.attributes.color.needsUpdate=true;D.live=live;
  });
  return D;
};
// 一个多边形，只留 w·v ≤ d 的那一半
VV.trim=(P,w,d)=>{const R=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],s=VV.dot(w,a)-d,t=VV.dot(w,b)-d;if(s<=1e-9)R.push(a);if(s*t<-1e-18)R.push(VV.lerp(a,b,s/(s-t)))});return R};
// 一批半透明的片。o：group、n 最多几个三角形、color、opacity、order 先后。Q.put([[画面里的点, ...], ...], 亮度)
VV.sheet=(S,o)=>{
  const g=new THREE.BufferGeometry(),a=o.opacity===undefined?.13:o.opacity;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(o.n*9),3));g.setDrawRange(0,0);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:o.color===undefined?0x7DD3FC:o.color,transparent:true,opacity:a,side:THREE.DoubleSide,depthWrite:false}));m.frustumCulled=false;m.renderOrder=o.order||2;S.add(o.group,m);
  return {m,put(L,k=1){let i=0;const p=g.attributes.position;L.forEach(P=>{for(let j=1;j+1<P.length&&i<o.n*3;j++)[P[0],P[j],P[j+1]].forEach(v=>p.setXYZ(i++,v.x,v.y,v.z))});g.setDrawRange(0,i);p.needsUpdate=true;m.material.opacity=a*k}};
};
/* ---------- 几支箭头撑起来的地方：一支是一条线；线顺着第二支推出去，扫出一张平面；平面再顺着第三支推出去，扫满 ---------- */
// o：group、frame（VV.space，画到它的 lo、hi 为止）、opacity
// G.set([箭头, ...], {out 最后那支推出去了几份, col 每支的颜色, k 亮度, hide})：先挑出有用的那几支再画。G.r 是几维，G.piv 是哪几支有用，G.top() 一共要推几份才扫满
// G.has(s) 到不到得了；G.when(s) 最后那支推出去几份的时候扫到它
VV.span=(S,o)=>{
  const id=o.group,F=o.frame,lo=F.lo,hi=F.hi,op=o.opacity===undefined?.13:o.opacity,B=PG.bars(S,{group:id,n:o.n||170,size:.02,opacity:.85}),EL=1e-9,sc=(v,k)=>v.map(q=>q*k);
  const base=VV.sheet(S,{group:id,n:12,opacity:op,order:2}),rest=VV.sheet(S,{group:id,n:56,opacity:op*.3,order:1}),G={r:0,piv:[],B:[],n:null,w:null,bars:B};
  G.pick=V=>{                                    // w·s 正好是“到 s 去，最后那一支要开几份”
    G.piv=V.length?VV.rref(VV.cols(V)).piv:[];G.r=G.piv.length;G.B=G.piv.map(j=>V[j]);const [a,b,c]=G.B,n=G.n=G.r>1?VV.cross(a,b):null;
    G.w=G.r===1?sc(a,1/VV.dot(a,a)):G.r===2?sc(VV.cross(n,a),1/VV.dot(n,n)):G.r===3?sc(n,1/VV.dot(n,c)):null;return G};
  G.has=s=>G.r===3||(G.r===2?Math.abs(VV.dot(G.n,s))<EL:G.r===1?VV.norm(VV.cross(G.B[0],s))<EL:VV.norm(s)<EL);
  G.when=s=>G.r?Math.abs(VV.dot(G.w,s)):0;
  G.top=()=>G.r===1?Math.min(...G.B[0].map((v,i)=>Math.abs(v)<EL?1e9:hi[i]/Math.abs(v))):G.r===2?Math.max(...VV.clip(G.n,0,lo,hi).map(v=>Math.abs(VV.dot(G.w,v)))):G.r===3?hi.reduce((s,h,i)=>s+Math.abs(G.w[i])*h,0):0;
  G.set=(V,w={})=>{
    G.pick(V);const top=G.top(),up=Math.min(w.out===undefined?1e9:w.out,top),part=up<top-EL,C=G.piv.map(j=>(w.col||VV.COL)[j]),k=w.k===undefined?1:w.k;let e=0;const put=(p,q,c,z)=>{if(e<B.n)B.set(e++,F.at(p),F.at(q),c,z)};B.mesh.material.opacity=.85*k;
    if(!G.r||w.hide){B.end(0);base.put([]);rest.put([]);return G}
    const [a,b,c]=G.B;if(G.r===1){if(up>1e-3)put(sc(a,-up),sc(a,up),C[0],.05);B.end(e);base.put([]);rest.put([]);return G}
    const n=G.n,L=G.r===2?up:1e9,w2=sc(VV.cross(n,a),1/VV.dot(n,n)),at=q=>q.map(v=>F.at(v)),line=(p,v,col,z)=>{const q=VV.slab(p,v,lo,hi);if(q)put(q[0],q[1],col,z);return q};
    for(const s of [1,-1])for(let i=s>0?0:-1;Math.abs(i)<40&&Math.abs(i)<=L+EL;i+=s)if(!line(sc(b,i),a,C[0],i?undefined:.036))break;      // 顺着第一支的线，隔一份第二支画一条
    for(const s of [1,-1])for(let i=s>0?0:-1;Math.abs(i)<40;i+=s){const p=sc(a,i),q=VV.slab(p,b,lo,hi);if(!q)break;const [t0,t1]=q.map(v=>clamp(VV.dot(w2,v),-L,L));if(t1-t0>1e-3)put(VV.add(p,b,t0),VV.add(p,b,t1),C[1],i?undefined:.036)}
    let P=VV.clip(n,0,lo,hi);if(G.r===2&&part){P=VV.trim(VV.trim(P,w2,L),sc(w2,-1),L);if(up>1e-3)for(const s of [1,-1])line(sc(b,s*L),a,C[1],.045)}
    const R=[],now=P.length>2?[at(P)]:[];
    if(G.r===3&&up>1e-3){const d=VV.dot(n,c),st=Math.max(1,Math.ceil(top/6)),cut=i=>VV.clip(n,d*i,lo,hi);for(let i=st;i<=up+EL;i+=st)for(const s of [1,-1]){const q=cut(i*s);if(q.length)R.push(at(q))}
      if(part)for(const s of [1,-1]){const q=cut(up*s);if(q.length){now.push(at(q));q.forEach((p,j)=>put(p,q[(j+1)%q.length],C[2],.028))}}}
    B.end(e);base.put(now,k);rest.put(R,k);return G;
  };
  return G;
};
/* ---------- 飞船在正中间的一片天：三根轴、四周的星点、几支从原点出发的箭头、它们撑起来的地方、接起来的路 ---------- */
// o：group、u 一格多大、mid 正中间放哪儿、yaw 转多少、r 往每个方向画几格、stars 要不要星点、names colors 三根轴叫什么、axis 三根轴各画多长、n 最多几支
// R.paint({V 几支箭头, use 用哪几支（默认全用）, base 照哪几支铺（默认和 use 一样）, col 颜色, tag 名字, len 画出几成长, x 各开几份, out 推出去几份, hide 不铺, k 铺的亮度, lit(i, s) 自己定这颗亮几成})：返回停在哪
// R.dots 是星点（VV.dots），R.pts 是它们的坐标，R.index(s) 是第几颗；R.name(k, 文字) 换轴的名字；R.pin 取景用的八个角
VV.room=(S,o)=>{
  const id=o.group,q=o.r||3,n=o.n||5,F=VV.space(S,Object.assign({},o,{lo:[-q,-q,-q],hi:[q,q,q]})),co=o.colors||VV.ROW,nm=o.names||VV.DIR,ax=PG.bars(S,{group:id,n:6,size:.024}),dk=c=>new THREE.Color(c).lerp(S.C.bg,.62).getHex();
  const E3=[[1,0,0],[0,1,0],[0,0,1]],far=V3(0,-99,0),al=o.axis||[q+.35,q+.35,q+.35];E3.forEach((v,i)=>{ax.set(i*2,F.at([0,0,0]),F.at(v.map(k=>k*al[i])),co[i]);ax.set(i*2+1,F.at([0,0,0]),F.at(v.map(k=>-k*(q+.1))),dk(co[i]))});ax.end(6);
  const names=E3.map((v,i)=>S.label(`<b style="color:${VV.hex(co[i])}">${nm[i]}</b>`,F.at(v.map(k=>k*(al[i]+(i===2?.36:.62)/F.u))),{group:id}));
  const pts=[];if(o.stars)for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(let k=-q;k<=q;k++)pts.push([i,j,k]);const dots=o.stars?VV.dots(S,{group:id,n:pts.length,r:.042*F.u,halo:.62*F.u}).put(pts.map(v=>F.at(v))):null;
  const span=VV.span(S,{group:id,frame:F,opacity:o.opacity}),home=VV.arrows(S,{group:id,n,r:o.thin||.042}),path=VV.arrows(S,{group:id,n,r:o.thick||.06,rings:8}),tags=[...Array(n)].map(()=>S.label('',far,{group:id,cls:'eq'}));VV.beyond(S,tags,names);
  const pin=[];for(let i=0;i<8;i++){const p=F.at([i&1?q:-q,i&2?q:-q,i&4?q+.5/F.u:-q]);pin.push(PG.b3(p.x,p.x,p.y,p.y,p.z,p.z))}
  const K={F,dots,pts,span,home,path,names,tags,ax,pin,p:[0,0,0],box:F.box(),index:s=>s.every(v=>Math.abs(v-Math.round(v))<1e-9&&Math.abs(v)<q+.5)?((Math.round(s[0])+q)*(2*q+1)+Math.round(s[1])+q)*(2*q+1)+Math.round(s[2])+q:-1};
  K.name=(i,t)=>{if(names[i].h!==t){names[i].h=t;names[i].el.innerHTML=`<b style="color:${VV.hex(co[i])}">${t}</b>`}};
  K.paint=(w={})=>{
    const V=w.V||[],use=w.use||V.map((_,i)=>i),by=w.base||use,col=w.col||VV.COL,O=F.at([0,0,0]);span.set(by.map(i=>V[i]),{out:w.out,col:by.map(i=>col[i]),k:w.k,hide:w.hide});
    V.forEach((v,i)=>{const z=VV.norm(v),g=w.len?w.len[i]:1,on=use.includes(i)&&z>1e-6&&g>1e-3,t=on&&w.tag&&w.tag[i]||'',l=tags[i],tip=v.map(k=>k*g);home.set(i,O,on?F.at(tip):O,col[i]);if(l.h!==t){l.h=t;l.el.innerHTML=t?`<span style="color:${VV.hex(col[i])}">${t}</span>`:''}l.p.copy(t?F.at(tip):far);l.a=O;l.b=l.p});home.end(V.length);for(let i=V.length;i<n;i++)tags[i].p.copy(far);
    let a=[0,0,0];if(w.x){V.forEach((v,i)=>{const b=VV.add(a,v,w.x[i]||0);path.set(i,F.at(a),F.at(b),col[i],{units:w.x[i]});a=b});path.end(V.length)}else path.end(0);K.p=a;
    if(dots){const u=w.out===undefined?1e9:w.out;dots.light(i=>w.lit?w.lit(i,pts[i]):w.hide||!span.has(pts[i])||span.when(pts[i])>u+1e-9?0:span.r===3&&span.when(pts[i])>1e-9?.55:1)}
    return a;
  };
  return K;
};
// 轻点一下（没有拖）才算：fn(e)
VV.tap=(S,fn)=>{let d=null;const el=S.renderer.domElement;S.wrap.addEventListener('pointerdown',e=>{d=e.target===el&&!(e.button>0)?[e.clientX,e.clientY,NV.clock()]:null});addEventListener('pointerup',e=>{if(!d)return;const q=d;d=null;if(Math.hypot(e.clientX-q[0],e.clientY-q[1])<6&&NV.clock()-q[2]<.6)fn(e)})};

/* ---------- 立着的石板：画曲线用，横着是 x，竖着是多高 ---------- */
// o：group、x y z 正中间、w h、ax ay:{name, lo, hi, step, text 刻度怎么写}、n 最多几条、m 一条分几段、top 下面还叠着一块（不写横着的刻度，不要底座）
// D.at(a, b, 往前凸多少)；D.line(i, f, 颜色, 粗细) 画第 i 条，冲出石板的剪掉；D.end(k) 一共用了几条；D.box
VV.board=(S,o)=>{
  const id=o.group,{x,y}=o,z=o.z||0,w=o.w,h=o.h,A=o.ax,C=o.ay,m=o.m||80,X=v=>x-w/2+(v-A.lo)/(A.hi-A.lo)*w,Y=v=>y-h/2+(v-C.lo)/(C.hi-C.lo)*h,seq=q=>{const t=[];for(let v=q.lo;v<=q.hi+1e-9;v+=q.step)t.push(v);return t},a=seq(A),c=seq(C),tx=(v,q)=>q.text?q.text(v):String(v).replace('-','−');
  const back=MV.boxMesh(w+.34,h+.34,.24,MV.mat('body'),x,y,z-.19),foot=o.top?null:MV.boxMesh(w*.72,.3,.7,MV.mat('foot'),x,y-h/2-.46,z-.2);S.add(id,back);if(foot)S.add(id,foot);
  const n=(a.length-1)*(c.length-1),tl=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff}),n),M=new THREE.Matrix4(),c1=new THREE.Color(MV.palette.top),c2=new THREE.Color(MV.palette.top2);tl.frustumCulled=false;let k=0;
  for(let i=0;i+1<a.length;i++)for(let j=0;j+1<c.length;j++){const x0=X(a[i]),x1=X(a[i+1]),y0=Y(c[j]),y1=Y(c[j+1]);tl.setColorAt(k,(i+j)%2?c2:c1);tl.setMatrixAt(k++,M.makeScale(x1-x0-.035,y1-y0-.035,.07).setPosition((x0+x1)/2,(y0+y1)/2,z-.035))}S.add(id,tl);
  const ln=PG.bars(S,{group:id,n:2,size:.022,color:0xCBD5E1}),B=PG.bars(S,{group:id,n:(o.n||4)*m,size:.05});let e=0;if(C.lo<0&&C.hi>0)ln.set(e++,V3(X(A.lo),Y(0),z+.02),V3(X(A.hi),Y(0),z+.02));if(A.lo<0&&A.hi>0)ln.set(e++,V3(X(0),Y(C.lo),z+.02),V3(X(0),Y(C.hi),z+.02));ln.end(e);
  if(!o.top)a.forEach(v=>S.label(tx(v,A),[X(v),y-h/2-.36,z+.1],{group:id,cls:'sm'}));c.forEach(v=>S.label(tx(v,C),[x-w/2-.4,Y(v),z+.1],{group:id,cls:'sm'}));if(!o.top)S.label(`<b>${A.name} →</b>`,[X(A.hi)-.1,y-h/2-.78,z+.1],{group:id});S.label(`<b>${C.name}</b>`,[x-w/2-.25,y+h/2+.42,z+.1],{group:id});
  const D={X,Y,ax:A,ay:C,at:(p,q,d=0)=>V3(X(p),Y(q),z+d),box:PG.b3(x-w/2-.75,x+w/2+.35,y-h/2-(o.top?.3:1.05),y+h/2+.62,z-.3,z+.3)};let u=0;
  D.line=(i,f,col,sz)=>{
    if(i===0)u=0;const dz=.05+.018*i;for(let j=0;j<m;j++){let p=A.lo+(A.hi-A.lo)*j/m,q=A.lo+(A.hi-A.lo)*(j+1)/m,v=f(p),t=f(q);if(Math.max(v,t)<C.lo||Math.min(v,t)>C.hi)continue;const cut=(p,v,q,t)=>{const g=v>C.hi?C.hi:v<C.lo?C.lo:null;return g===null?[p,v]:[p+(q-p)*(g-v)/(t-v),g]},a0=cut(p,v,q,t),a1=cut(q,t,p,v);if(u<B.n)B.set(u++,D.at(a0[0],a0[1],dz),D.at(a1[0],a1[1],dz),col,sz)}return D};
  D.end=()=>{B.end(u);return D};
  return D;
};

/* ---------- 石台上的立体配方图，整只的：石台、方盒子、几张平面和交线、绿球、转盘 ---------- */
// o：group、u 一格多大、mid 正中间、lo hi、yaw、n 最多几张、opacity、crate 传给 VV.crate 的、with 一起搁上转盘的分组、side 平面的名字多不愿意往右放（右边挨着别的东西时用）。Q.el：镜头从多高看，排名字的时候用
// Q.set([{n 法线, d, col, name, k 亮度}, ...], {seams:[[i, j, 颜色, 粗细], ...]})：全是 0 的那一张不画；Q.dot([三个份数] 或 null, 旁边写什么)
VV.cube=(S,o)=>{
  const id=o.group,u=o.u,lo=o.lo||[-1,-1,-1],hi=o.hi||[3,3,3],C=VV.space(S,{group:id,u,lo,hi,yaw:o.yaw||0,mid:o.mid}),w=u*(hi[0]-lo[0]),mid=lo.map((v,k)=>(v+hi[k])/2),c=C.at(mid),n=o.n||3;
  const bs=new THREE.Group();[['top',w*1.04,.12,-.08],['body',w*.98,.42,-.34],['foot',w*.8,.3,-.7]].forEach(([m,a,h,y])=>bs.add(MV.boxMesh(a,h,a,MV.mat(m),0,y,0)));bs.position.set(c.x,C.at(lo).y,c.z);bs.rotation.y=C.yaw;S.add(id,bs);
  const crate=VV.crate(S,C,Object.assign({names:['一号几份','二号几份','三号几份'],minPPU:20,edge:[[null,lo[1],lo[2]],[hi[0],null,lo[2]],[lo[0],hi[1],null]],off:[[0,-.3,0],[.3,0,0],[0,.28,0]],far:2.9,at:[null,null,[lo[2]-.55,2.1]]},o.crate));
  const P=VV.planes(S,{group:id,frame:C,n,opacity:o.opacity||.22}),nm=[...Array(n)].map(()=>S.label('',[0,-99,0],{group:id,cls:'eq'})),T=VV.turn(S,c),to=nm.map(()=>null),cur=nm.map(()=>null),far=V3(0,-99,0);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(o.ball||.15,22,16),new THREE.MeshLambertMaterial({color:0x00F2A9,emissive:0x00F2A9,emissiveIntensity:.5}));ball.renderOrder=9;S.add(id,ball);const bl=S.label('',[0,-99,0],{group:id,cls:'pt'});
  const Q={C,P,crate,el:27,turn:T,ball,c,w,box:PG.b3(c.x-w*.66,c.x+w*.66+.2,c.y-w*.5-.75,c.y+w*.5+.2,c.z-w*.5,c.z+w*.5)};
  T.adopt(id,...(o.with||[]));
  // 名字放哪个角：按镜头里的样子排，别压着轴的名字，也别互相压着；离别的平面远一点、高一点。v 是配方里的位置
  const eye=v=>{const p=C.at(v).sub(c),a=T.b,e=Q.el*Math.PI/180,co=Math.cos(a),si=Math.sin(a);return [(p.x*co+p.z*si)/u,(p.y*Math.cos(e)-(p.z*co-p.x*si)*Math.sin(e))/u]},out=v=>VV.add(v,VV.add(v,mid,-1),.09);
  const wide=t=>[...String(t).replace(/<[^>]+>/g,'')].reduce((s,c)=>s+(c.charCodeAt(0)>255?.27:.14),0),corner=(i,used,now,w)=>{let b=-1e9,k=null;P.L[i].q[4].forEach(v=>{let m=9;P.L.forEach((l,j)=>{if(j!==i&&l.q)m=Math.min(m,Math.abs(VV.dot(l.q[0],v)-l.q[1])/VV.norm(l.q[0]))});const p=eye(out(v)),free=Math.min(1,...used.map(q=>Math.max(Math.abs(p[0]-q[0])/((q[2]+w)/2+.25),Math.abs(p[1]-q[1])/.45)));
    const s=.6*Math.min(m,1)+.14*p[1]+1.6*free-(o.side||0)*Math.max(0,p[0]-.6)+(now&&now.distanceTo(C.at(out(v),.12))<.05*u?.22:0);if(s>b){b=s;k=v}});return k};
  Q.set=(L,e={})=>{
    let k=0;const ix=L.map(r=>VV.norm(r.n)<1e-6||!VV.clip(r.n,r.d,lo,hi).length?-1:k++);L.forEach((r,i)=>{if(ix[i]>=0)P.set(ix[i],r.n,r.d,r.col,{k:r.k})});P.end(k);
    Q.seams=P.seams((e.seams||L.flatMap((_,i)=>L.slice(i+1).map((_,j)=>[i,i+1+j]))).filter(q=>ix[q[0]]>=0&&ix[q[1]]>=0).map(([a,b,...r])=>[ix[a],ix[b],...r]));
    const used=crate.spots.map((v,k)=>[...eye(v),k===2?.6:1.1]);const by=nm.map((_,i)=>i).sort((a,b)=>wide(L[b]&&L[b].name||'')-wide(L[a]&&L[a].name||''));by.forEach(i=>{const l=nm[i],r=L[i],v=r&&r.name&&ix[i]>=0&&corner(ix[i],used,to[i],wide(r.name));if(!v){to[i]=cur[i]=null;T.put(l,far);return}used.push([...eye(out(v)),wide(r.name)]);to[i]=C.at(out(v),.12);l.el.innerHTML=`<span style="color:${VV.hex(r.col)}">${r.name||''}</span>`;if(!cur[i]||NV.RM){cur[i]=to[i].clone();T.put(l,cur[i])}});
    return Q;
  };
  Q.dot=(x,t)=>{if(!x){ball.position.copy(far);T.put(bl,far);return Q}const p=C.at(x);ball.position.copy(p).sub(T.c);T.put(bl,p.clone().add(V3(0,.36,0)));bl.el.textContent=t===undefined?VV.fvec(x):t;return Q};
  S.onFrame((now,dt)=>{nm.forEach((l,i)=>{if(!to[i]||!cur[i])return;if(cur[i].distanceToSquared(to[i])<1e-5)return;cur[i].lerp(to[i],Math.min(1,dt*6));T.put(l,cur[i])})});
  return Q;
};

/* ---------- 平地，整套的：斜着摆，暗格子不动，两根轴，几支箭头和它们的名字 ---------- */
// o：group、u、mid、w h 往右、往前各画几格、tilt、more、r 箭头粗细、n 最多几支箭头、tags 几个名字、bare 不写轴的名字、net 会变形的那张网画到几格（不给就没有）
// K.F 是空间，K.A 是箭头，K.tags 是名字（K.say(第几个, 从哪, 到哪, 写什么)），K.net 是网（VV.lattice），K.nm 是轴的名字，往里加标签，别的名字就会让开它；K.reach(a, b) 往右、往前那两根轴各画到几格，名字跟着挪
VV.field=(S,o)=>{
  const id=o.group,F=VV.space(S,{group:id,u:o.u,mid:o.mid,tilt:o.tilt===undefined?38*Math.PI/180:o.tilt,lo:[-o.w,-o.h,0],hi:[o.w,o.h,0]}),dk=c=>new THREE.Color(c).lerp(S.C.bg,.6).getHex(),far=V3(0,-99,0),O=[0,0];VV.floor(S,F,{more:o.more,color:0x3F6796});
  const ax=PG.bars(S,{group:id,n:4,size:.022});ax.set(2,F.at(O),F.at([-o.w,0]),dk(VV.ROW[0]));ax.set(3,F.at(O),F.at([0,-o.h]),dk(VV.ROW[1]));
  const nm=o.bare?[]:[0,1].map(i=>S.label(`<b style="color:${VV.hex(VV.ROW[i])}">${VV.DIR[i]}</b>`,far,{group:id})),reach=(a,b)=>{ax.set(0,F.at(O),F.at([a,0]),VV.ROW[0]);ax.set(1,F.at(O),F.at([0,b]),VV.ROW[1]);ax.end(4);nm.forEach((l,i)=>l.p.copy(F.at(i?[0,b+.42/o.u]:[a+.62/o.u,0])))};reach(o.w+.3,o.h+.3);
  const net=o.net?VV.lattice(S,{group:o.netGroup||id,frame:F,lo:[-o.net,-o.net],hi:[o.net,o.net]}):null,A=VV.arrows(S,{group:id,n:o.n||9,r:o.r||.048,rings:8}),tags=[...Array(o.tags||4)].map(()=>S.label('',far,{group:id,cls:'eq'}));VV.beyond(S,tags,nm);
  return {F,net,A,tags,nm,ax,reach,say(i,a,b,t){const l=tags[i],h=t||'';if(l.h!==h){l.h=h;l.el.innerHTML=h}l.a=a;l.b=b;l.p.copy(h?b:far)}};
};
/* ---------- 几步远的地方：从原点出发，往哪边走都正好量出 r 步，连成一圈。尺子是什么，圈就是什么样 ---------- */
// o：group、frame、n 最多几圈、m 一圈分几段、size、color 暗的圈、hot 亮的圈、fill 亮圈里面铺的颜色、opacity、lift 离地多高
// R.set(len, {r:[1, 2, ...] 各是几步, at 亮的那一圈是几步, map v => 挪到哪, k 粗细几倍, dim 暗的圈多亮, col 亮的圈换个颜色, no 不铺})：len(v) 是这把尺子量 v 有几步；量不出来的方向空着
// R.on(v) 亮的那一圈在 v 这个方向上的位置（挪过以后的）
VV.rings=(S,o)=>{
  const F=o.frame,m=o.m||96,n=o.n||9,id=o.group,B=PG.bars(S,{group:id,n:(n+1)*m,size:o.size||.018}),Q=VV.sheet(S,{group:id,n:m,color:o.fill===undefined?0x38BDF8:o.fill,opacity:o.opacity===undefined?.1:o.opacity,order:1}),dim=new THREE.Color(o.color===undefined?0x7DD3FC:o.color),c=new THREE.Color(),h=o.lift===undefined?.025:o.lift;
  const D=[...Array(m)].map((_,j)=>{const a=Math.PI*2*j/m;return [Math.cos(a),Math.sin(a)]}),R={B,at:0,len:null,map:v=>v};
  R.set=(len,w={})=>{
    const map=R.map=w.map||(v=>v),k=w.k||1,hot=w.at||0;R.len=len;R.at=hot;let e=0;const one=(r,col,z,lift)=>{const P=D.map(d=>{const L=len(d);return L>1e-9&&isFinite(L)?F.at(map([d[0]*r/L,d[1]*r/L]),lift):null});P.forEach((p,j)=>{const q=P[(j+1)%m];if(p&&q&&e<B.n)B.set(e++,p,q,col,z)});return P};
    c.copy(S.C.bg).lerp(dim,w.dim===undefined?.5:w.dim);(w.r||[]).forEach(r=>{if(Math.abs(r-hot)>1e-6)one(r,c,(o.size||.018)*k,h)});const P=hot>1e-6?one(hot,w.col===undefined?(o.hot===undefined?0xE0F2FE:o.hot):w.col,(o.size||.018)*2.3*k,h*1.6):[];B.end(e);Q.put(w.no||P.length<3||P.some(p=>!p)?[]:[P]);return R};
  R.on=v=>{const L=R.len(v);return L>1e-9?R.map(v.map(q=>q*R.at/L)):R.map([0,0])};
  return R;
};
/* ---------- 夹角：一段弧，或者一个直角的小方框。照着尺子画，尺子说垂直才是方框 ---------- */
// o：group、frame、m 弧分几段、size、color、lift。A.set(x, y, {pull 这把尺子对应的拉法（VV.pull，不给就是普通尺子）, map v => 挪到哪, r 弧离原点几步, k 粗细几倍, col})：返回尺子量出来几度；A.mid 是写度数的地方
VV.arc=(S,o)=>{
  const F=o.frame,m=o.m||40,B=PG.bars(S,{group:o.group,n:m+2,size:o.size||.03,color:o.color===undefined?0xFFE9A8:o.color}),h=o.lift===undefined?.04:o.lift,A={B,deg:0,mid:V3(0,-99,0),
    set(x,y,w={}){
      const P=w.pull||[[1,0],[0,1]],a=VV.combine(P,x),b=VV.combine(P,y),map=w.map||(v=>v),r=w.r||1,z=(o.size||.03)*(w.k||1),t0=Math.atan2(a[1],a[0]);let d=Math.atan2(b[1],b[0])-t0;d=Math.atan2(Math.sin(d),Math.cos(d));
      const at=(u,v)=>F.at(map(VV.sols(P,[u,v]).x),h),po=(t,q=r)=>at(q*Math.cos(t0+t),q*Math.sin(t0+t)),sq=Math.abs(Math.abs(d)-Math.PI/2)<1e-3;let e=0;A.deg=Math.abs(d)*180/Math.PI;
      if(sq){const c=po(d/2,r*Math.SQRT2);B.set(e++,po(0),c,w.col,z);B.set(e++,c,po(d),w.col,z)}else for(let j=0;j<m;j++)B.set(e++,po(d*j/m),po(d*(j+1)/m),w.col,z);
      B.end(e);A.mid.copy(po(d/2,r*(w.far||1.75)));return A.deg},
    off(){B.end(0);A.mid.set(0,-99,0)}};
  return A;
};
/* ---------- 系着数的绳子：两点之间拉一根，正中间写着多远 ---------- */
// o：group、n 几根、size、cls。R.set(第几根, 从哪, 到哪, 写什么, {hot 亮不亮, up 数写高多少, col})；R.end(用了几根)
VV.ropes=(S,o)=>{
  const n=o.n||3,B=PG.bars(S,{group:o.group,n,size:o.size||.03}),L=[...Array(n)].map(()=>S.label('',V3(0,-99,0),{group:o.group,cls:o.cls||'eq'})),R={B,L,
    set(i,a,b,t,w={}){const col=w.col===undefined?(w.hot?0x00F2A9:0x7C93B8):w.col;B.set(i,a,b,col,(o.size||.03)*(w.hot?2:1));const l=L[i],h=t===''||t===undefined?'':`<span style="color:${VV.hex(col)}">${t}</span>`;if(l.h!==h){l.h=h;l.el.innerHTML=h}l.p.copy(a).lerp(b,w.at===undefined?.5:w.at);l.p.y+=w.up===undefined?.3:w.up;if(!h)l.p.set(0,-99,0);return R},
    end(k=n){B.end(k);for(let i=k;i<n;i++)L[i].p.set(0,-99,0);return R}};
  return R;
};

/* ---------- 一束光、光照出来的影子、空间里的直角 ---------- */
// VV.beam：o：group、color、r 多粗、opacity。B.set(从哪, 到哪, 亮度)：光从 a 照到 b，越往下越亮；B.off()
VV.beam=(S,o)=>{
  const g=new THREE.CylinderGeometry(1,1,1,28,1,true),n=g.attributes.position.count,c=new Float32Array(n*3),a=o.opacity===undefined?.3:o.opacity;for(let i=0;i<n;i++)c.fill(g.attributes.position.getY(i)>0?1:.25,i*3,i*3+3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:o.color===undefined?0xFFE9A8:o.color,vertexColors:true,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=5;S.add(o.group,m);const d=V3(),up=V3(0,1,0);
  return {m,set(p,q,k=1){d.copy(q).sub(p);const L=d.length();if(L<1e-4){m.scale.setScalar(1e-4);return}m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(up,d.multiplyScalar(1/L));m.scale.set(o.r||.3,L,o.r||.3);m.material.opacity=a*k},off(){m.scale.setScalar(1e-4)}};
};
// VV.shade：把 o.mesh 沿着光的方向压到一张平面上，压出来的就是影子，跟着它一起动。o：group、mesh、color、opacity。D.set(平面上一点, 平面的法线, 光往哪边走)；D.off()
VV.shade=(S,o)=>{
  const m=new THREE.Mesh(o.mesh.geometry,new THREE.MeshBasicMaterial({color:o.color===undefined?0xF6C453:o.color,transparent:true,opacity:o.opacity===undefined?.92:o.opacity,side:THREE.DoubleSide,depthWrite:false}));m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=4;S.add(o.group,m);const P=new THREE.Matrix4();let on=false;
  S.onFrame(()=>{if(!on){m.matrix.makeScale(1e-6,1e-6,1e-6);return}o.mesh.updateMatrixWorld();m.matrix.multiplyMatrices(P,o.mesh.matrixWorld);m.matrixWorldNeedsUpdate=true});
  return {m,set(p,n,d){const k=n.dot(d),h=n.dot(p),a=i=>[d.x,d.y,d.z][i]/k,N=[n.x,n.y,n.z],g=(i,j)=>+(i===j)-a(i)*N[j];on=Math.abs(k)>1e-6;P.set(g(0,0),g(0,1),g(0,2),a(0)*h,g(1,0),g(1,1),g(1,2),a(1)*h,g(2,0),g(2,1),g(2,2),a(2)*h,0,0,0,1);return this},off(){on=false}};
};
// VV.corner：直角记号。K.set(第几个, 角在哪, 往哪边, 另一边往哪, 多大)；K.end(几个)
VV.corner=(S,o)=>{
  const B=PG.bars(S,{group:o.group,n:2*(o.n||2),size:o.size||.022,color:o.color===undefined?0xF0F9FF:o.color});
  return {B,set(i,p,u,v,z=.28){const a=u.clone().setLength(z),b=v.clone().setLength(z),c=p.clone().add(a).add(b);B.set(i*2,p.clone().add(a),c);B.set(i*2+1,c,p.clone().add(b));return this},end(n){B.end(n*2);return this}};
};
// VV.pegs：石板上一条一条的柱子，从 0 那条线往上往下长，往上的蓝，往下的橙。o：group、board（VV.board）、n 最多几条、depth。G.set([[从哪, 到哪, 多高, 颜色], ...], {k 粗细占几成, col 都用这个颜色})
VV.pegs=(S,o)=>{
  const D=o.board,m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),VV.mat(),o.n),M=new THREE.Matrix4(),c=new THREE.Color();m.frustumCulled=false;for(let i=0;i<o.n;i++)m.setColorAt(i,NV.colors().ice);m.count=0;S.add(o.group,m);
  return {mesh:m,set(L,w={}){let n=0;L.forEach(([a,b,h,q=w.col])=>{if(n>=o.n)return;const t=clamp(h,D.ay.lo,D.ay.hi),x0=D.X(a),x1=D.X(b),y0=D.Y(0),y1=D.Y(t);m.setMatrixAt(n,M.makeScale(Math.max(.004,(x1-x0)*(w.k||.86)),Math.max(.004,Math.abs(y1-y0)),o.depth||.22).setPosition((x0+x1)/2,(y0+y1)/2,D.box.z1+(o.depth||.22)/2-.26));m.setColorAt(n++,c.set(q===undefined?(h<0?0xF08A3C:0x3FA9F5):q))});m.count=n;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;return this}};
};

/* ---------- 讲解面板里的东西 ---------- */
// 推导板：o = {title, rows:[{t 式子（TeX）, s 一句话, l 左边, r 右边, ne 本来就不该相等, le 该是左边不超过右边}]}。左右两边各自算，对得上才打勾
VV.proof=(el,o)=>{
  el.hidden=!o;if(!o)return;const d=el.querySelector('details'),open=d?d.open:false,key=JSON.stringify(o);if(el.dataset.k===key)return;el.dataset.k=key;
  const sh=v=>Array.isArray(v)?Array.isArray(v[0])?v.map(sh).join(' '):VV.fvec(v):VV.frac(v),df=(a,b)=>Array.isArray(a)?Math.max(...a.map((v,i)=>df(v,b[i]))):Math.abs(a-b);      // 数、一列数、一面墙都行
  const li=o.rows.map(q=>{const eq=df(q.l,q.r)<1e-9,ok=q.le?q.l<=q.r+1e-9:eq;return `<li><div class="tx">${NV.tex(q.t)}</div>${q.s?`<p>${q.s}</p>`:''}<p class="lr"><span>左边 <b>${sh(q.l)}</b></span><span>右边 <b>${sh(q.r)}</b></span><em class="${ok!==!!q.ne?'ok':'no'}">${q.le?eq?'正好相等':ok?'左边小':'左边大':ok?'相等':'不相等'}</em></p></li>`}).join('');
  if(d&&d.dataset.t===o.title){d.querySelector('ol').innerHTML=li;return}
  el.innerHTML=`<details${open?' open':''} data-t="${NV.esc(o.title)}"><summary><b>推导板</b><span>${NV.esc(o.title)}</span></summary><ol>${li}</ol></details>`;
};
// 去硬币课的链接：list = [[页面加第几步, 一句话], ...]
VV.COIN='https://wuliubao.github.io/coin-to-graph/';
VV.coin=(el,list)=>{el.hidden=!list||!list.length;if(!el.hidden)el.innerHTML='<b><i class="cn"></i>硬币课里看得见它</b>'+list.map(([h,t])=>`<a href="${VV.COIN+h}" target="_blank" rel="noopener">${NV.esc(t)}</a>`).join('')};
// 工具箱条：一层一格。o = {n 这一层, used 用到哪几层的旧工具}
VV.TOOLS=[['combine','每支箭头走几份，接起来'],['solve、rref、inv','解方程，看有几个解，倒回去'],['rank、null','留几维，哪些开法等于没开'],['change','换一组基，看同一次动手'],['dot、norm、angle','长短、远近、夹角'],['qr、project','扶正，影子'],['det','放大几倍'],['power','一直乘，倒向最强的方向'],['cholesky、eigh','开平方，换到不转弯的方向'],['svd','拆成转、拉、再转'],['jacobian','每个旋钮拧一点点，看各动多少'],['check','公式写的坡，和拧出来的对一对'],['grad','从结果往回分责任'],['hessian、bowl','弯多少，拿一只碗贴上来'],['mean、cov','中心，怎么一起变'],['gauss、condition','一片云，切一刀'],['push','摊开几倍，就稀几倍'],['lower','报一个价钱，托出一个下界'],['qp','碗和墙：停在哪儿，墙值多少']];
VV.bar=(el,o)=>{
  const u=o.used||[],t=VV.TOOLS[o.n],cell=VV.TOOLS.map((q,i)=>`<i class="${i===o.n?'cur':u.includes(i)?'use':i<o.n?'on':''}" title="第${i}层：${q[0]}，${q[1]}">${i}</i>`).join('');
  el.innerHTML=`<div class="tb"><span>工具箱</span><div>${cell}</div></div><p>${t?`这一层拆开 <code>${t[0]}</code>：${t[1]}。`:'这一层只用工具箱里现成的。'}${u.length?`用到旧的：${u.map(i=>`<code>${VV.TOOLS[i][0]}</code>`).join('、')}。`:''}</p>`;
};
// 路线：按书的章排，去硬币课看的节也在里面。内容在 vecviz/route.js
VV.route=(el,here)=>{
  const e=NV.esc;
  el.innerHTML=(root.ROUTE||[]).map(g=>`<h3>${e(g.h)}</h3>`+g.items.map(i=>{
    if(i.coin)return `<div class="cl"><b><i class="cn"></i></b><span><i>${e(i.t)}</i><em>书 ${e(i.l)}，硬币课讲过：${i.coin.map(([h,t])=>`<a href="${VV.COIN+h}" target="_blank" rel="noopener">${e(t)}</a>`).join('、')}</em></span></div>`;
    const at=i.n===here,b=`<b>第${i.n}层</b><span><i>${e(i.t)}</i>：${e(i.q)}<em>书 ${e(i.l)}${at?'（这一页）':i.href?'':'，还没做'}</em></span>`;return at?`<p class="here">${b}</p>`:i.href?`<a href="${i.href}">${b}</a>`:`<p class="soon">${b}</p>`}).join('')).join('');
};
if(root.PG){root.PG.two=VV.bar;root.PG.route=VV.route}

root.VV=VV;
})(typeof window!=='undefined'?window:this);
