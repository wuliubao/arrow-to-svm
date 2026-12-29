/* vecviz.js v0.1 — 「从一支箭头到支持向量机」这套课的公共零件
 * 空间（有格子有刻度，把一列数换成画面里的位置）、一份一个环的箭头、一堆平面和它们的交线、飞船、星星、推导板、工具箱条、去硬币课的链接、按章排的路线。
 * 依赖：three.js r128、nnviz.js、mvworld.js、pgviz.js；飞船用动画画法，要再加 pleintoon.js，没加载也照样能用。
 * 一页课的骨架用 PG.lesson；本文件把它的两行代码条换成工具箱条，把它的路线换成按章排的。
 *
 *   const F = VV.space(S, {group:'sky', at:[-4,0,0], u:.8, lo:[-3,-2,0], hi:[6,6,4]});   // 往右、往前、往上
 *   const A = VV.arrows(S, {group:'path', n:3});  A.set(0, F.at([0,0,0]), F.at([4,2,0]), VV.COL[0], {units:2}).end();
 *   const P = VV.planes(S, {group:'cube', frame:F, n:3});  P.set(0, [2,-1,0], 3, VV.ROW[0]).end();   // 2 x₁ − x₂ = 3
 */
(function(root){
'use strict';
const VV={version:'0.1.0'};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- 约定：第一、二、三支箭头，第一、二、三行 ---------- */
VV.COL=[0x00F2A9,0xA78BFA,0xFBBF24];            // 一号薄荷绿、二号紫、三号淡金
VV.ROW=[0x60A5FA,0xF472B6,0xA3E635];            // 往右蓝、往前粉、往上青柠
VV.DIR=['往右','往前','往上'];VV.NTH=['一号','二号','三号'];
VV.hex=c=>'#'+c.toString(16).padStart(6,'0');
VV.num=(v,d=2)=>{const s=(Math.abs(v)<5e-10?0:v).toFixed(d).replace(/\.?0+$/,'');return (s==='-0'?'0':s||'0').replace('-','−')};   // 3、2.5、−1：去掉末尾的 0
VV.vec=(a,d=2)=>`(${a.map(v=>VV.num(v,d)).join(', ')})`;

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
VV.sols=(A,b)=>{                                 // 有几个解：one 正好一个、none 没有、many 解不完；x 是其中一个，N 是等于没开的开法
  const n=A[0].length,{R,piv}=VV.rref(A.map((r,i)=>[...r,b[i]]));if(piv.includes(n))return {k:'none',x:null,N:VV.null(A)};
  const x=new Array(n).fill(0);piv.forEach((c,r)=>{x[c]=R[r][n]});return {k:piv.length===n?'one':'many',x,N:VV.null(A)};
};
VV.dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);VV.norm=a=>Math.sqrt(VV.dot(a,a));
VV.cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
VV.add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);VV.lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);

/* ---------- 空间：一列数 [往右, 往前, 往上] 换成画面里的位置。往前是往屏幕里，往上是 y ---------- */
// o：group、at 原点放在画面哪儿（或者 mid：正中间放在哪儿）、u 一格多大、lo hi 画到哪儿、yaw 整个转多少
VV.space=(S,o)=>{
  const u=o.u||1,yaw=o.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);let [x,y,z]=o.at||[0,0,0];
  if(o.mid){const m=o.lo.map((v,k)=>(v+o.hi[k])/2*u);[x,y,z]=[o.mid[0]-m[0]*c+m[1]*s,o.mid[1]-m[2],o.mid[2]+m[0]*s+m[1]*c]}
  const F={id:o.group,u,lo:o.lo,hi:o.hi,yaw,O:V3(x,y,z)};
  F.at=(v,dy=0)=>{const a=v[0]*u,b=-(v[1]||0)*u;return V3(x+a*c+b*s,y+(v[2]||0)*u+dy,z-a*s+b*c)};
  F.inv=p=>{const X=p.x-x,Z=p.z-z;return [(X*c-Z*s)/u,-(X*s+Z*c)/u,(p.y-y)/u]};
  F.dir=(a,b,k)=>F.at([a,b,k]).sub(F.O);
  F.box=(lo=o.lo,hi=o.hi)=>{const q={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};for(let i=0;i<8;i++){const p=F.at([i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]]);for(const a of 'xyz'){q[a+'0']=Math.min(q[a+'0'],p[a]);q[a+'1']=Math.max(q[a+'1'],p[a])}}return q};
  return F;
};
// 地上的格子：越远越淡，没有边。g.set(f) 可以把每个格点挪到别处（第3层用）
VV.floor=(S,F,o={})=>{
  const id=o.group||F.id,m=o.more===undefined?3:o.more,a0=F.lo[0]-m,a1=F.hi[0]+m,b0=F.lo[1]-m,b1=F.hi[1]+m,seg=[];
  for(let i=a0;i<=a1;i++)for(let j=b0;j<b1;j++)seg.push([i,j,i,j+1]);for(let j=b0;j<=b1;j++)for(let i=a0;i<a1;i++)seg.push([i,j,i+1,j]);
  const pos=new Float32Array(seg.length*6),col=new Float32Array(seg.length*6),g=new THREE.BufferGeometry(),K=new THREE.Color(o.color===undefined?0x4E7FB5:o.color);
  const fade=(a,b)=>{const p=Math.max(0,F.lo[0]-a,a-F.hi[0]),q=Math.max(0,F.lo[1]-b,b-F.hi[1]);return clamp(1-Math.hypot(p,q)/(m+.01),0,1)**1.6};
  seg.forEach((q,k)=>{const ax=(q[0]===q[2]&&q[0]===0)||(q[1]===q[3]&&q[1]===0);[[q[0],q[1]],[q[2],q[3]]].forEach(([a,b],e)=>{const p=F.at([a,b,0]),f=fade(a,b)*(ax?1.5:.62);pos.set([p.x,p.y,p.z],k*6+e*3);col.set([K.r*f,K.g*f,K.b*f],k*6+e*3)})});
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const L=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));L.frustumCulled=false;S.add(id,L);return L;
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
    end(k=n){sh.count=hd.count=k;rg.count=nr;[sh,hd,rg].forEach(m=>{m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true});return A}};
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
    seams(pairs,col=0xF0F9FF){let e=0;const R=[];pairs.forEach(([i,j])=>{const a=L[i].q,b=L[j].q;if(!a||!b)return;const s=VV.seam(a[0],a[1],b[0],b[1],lo,hi);if(s){R.push(s);sm.set(e++,F.at(s[0]),F.at(s[1]),col)}});sm.end(e);return R}};
  // 名字放哪个角上：离别的平面最远的那个角。up 是多偏向上面
  P.spot=(i,up=.25)=>{const q=L[i].q;if(!q||!q[4].length)return null;let b=-1e9,k=0;q[4].forEach((v,j)=>{let m=1e9;L.forEach((l,c)=>{if(c!==i&&l.q)m=Math.min(m,Math.abs(VV.dot(l.q[0],v)-l.q[1])/VV.norm(l.q[0]))});const w=(m>1e8?0:m)+up*v[2];if(w>b){b=w;k=j}});return q[4][k]};
  return P;
};
// 盒子的十二条棱，和三条带刻度的边。o：names、colors、edge 刻度放在哪几条棱上（默认挨着镜头的那几条）、at 名字放在 [刻度几, 往外几份]
VV.crate=(S,F,o={})=>{
  const id=o.group||F.id,{lo,hi}=F,C=i=>[i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]],B=PG.bars(S,{group:id,n:12,size:o.size||.018,color:0x3B5478});
  EDGE.forEach(([i,j],k)=>B.set(k,F.at(C(i)),F.at(C(j))));B.end(12);
  const nm=o.names,co=o.colors||VV.COL,g=o.gap||.34/F.u,num=(v,t)=>S.label(String(t).replace('-','−'),F.at(v),{group:id,cls:'sm',minPPU:o.minPPU||0}),nam=(v,i)=>S.label(`<b style="color:${VV.hex(co[i])}">${nm[i]}</b>`,F.at(v),{group:id});
  const R=o.edge||[[null,lo[1],lo[2]],[lo[0],null,lo[2]],[hi[0],lo[1],null]],off=o.off||[[0,-g,0],[-g,0,0],[g*.8,-g*.4,0]];
  R.forEach((e,k)=>{for(let i=lo[k];i<=hi[k];i++){const v=e.slice();v[k]=i;num(VV.add(v,off[k]),i)}const v=e.slice(),h=o.at&&o.at[k];v[k]=h?h[0]:(lo[k]+hi[k])/2;nam(VV.add(v,off[k],h?h[1]:o.far||2.5),k)});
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

/* ---------- 讲解面板里的东西 ---------- */
// 推导板：o = {title, rows:[{t 式子（TeX）, s 一句话, l 左边, r 右边, ne 本来就不该相等}]}。左右两边各自算，相等才打勾
VV.proof=(el,o)=>{
  el.hidden=!o;if(!o)return;const d=el.querySelector('details'),open=d?d.open:false,key=JSON.stringify(o);if(el.dataset.k===key)return;el.dataset.k=key;
  const sh=v=>Array.isArray(v)?VV.vec(v):VV.num(v),df=(a,b)=>Array.isArray(a)?Math.max(...a.map((v,i)=>Math.abs(v-b[i]))):Math.abs(a-b);
  const li=o.rows.map(q=>{const ok=df(q.l,q.r)<1e-9;return `<li><div class="tx">${NV.tex(q.t)}</div>${q.s?`<p>${q.s}</p>`:''}<p class="lr"><span>左边 <b>${sh(q.l)}</b></span><span>右边 <b>${sh(q.r)}</b></span><em class="${ok!==!!q.ne?'ok':'no'}">${ok?'相等':'不相等'}</em></p></li>`}).join('');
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
