"""拿随机数把工具箱里每一件和 NumPy、SciPy，或者手推的公式对一遍，打印最大的相对差。"""
import math
import numpy as np
from scipy.optimize import minimize
from scipy.stats import multivariate_normal as mvn
import box
from box import *

g = np.random.default_rng(0);  worst = {}
def cmp(k, a, b):
    a, b = np.asarray(a, float), np.asarray(b, float)
    e = float(np.max(np.abs(a - b))) / max(1e-12, float(np.max(np.abs(b))))
    assert e == e, k
    worst[k] = max(worst.get(k, 0), e)

for t in range(300):
    n=int(g.integers(2,7)); A=g.normal(size=(n,n)); b=g.normal(size=n)
    cmp('solve',solve(A,b),np.linalg.solve(A,b)); cmp('inv',inv(A),np.linalg.inv(A)); cmp('det',det(A),np.linalg.det(A))
    B=g.normal(size=(n+3,n)); Q,R=qr(B); cmp('qr',Q@R,B); cmp('project',project(B,np.ones(n+3)),B@np.linalg.lstsq(B,np.ones(n+3),rcond=None)[0])
    C=g.normal(size=(n,2))@g.normal(size=(2,n)); assert rank(C)==np.linalg.matrix_rank(C); N=null(C); assert N.shape[1]==n-rank(C) and (N.size==0 or abs(C@N).max()<1e-9)
    S=A@A.T; w,V=eigh(S); cmp('eigh',w,np.linalg.eigvalsh(S)[::-1]); cmp('eigh 拼回去',V@np.diag(w)@V.T,S)
    for M in (B,B.T,C): U,s,V=svd(M); cmp('svd',s,np.linalg.svd(M)[1][:len(s)]); cmp('svd 拼回去',U@np.diag(s)@V.T,M)
    cmp('cholesky',cholesky(S+np.eye(n)),np.linalg.cholesky(S+np.eye(n))); mu=g.normal(size=n); x=g.normal(size=n); T=S+np.eye(n); cmp('gauss',gauss(x,mu,T),mvn(mu,T).pdf(x))
    f=lambda v:(box.sin(v[0]*v[1])+box.exp(v[0]*.3)*v[1]-box.cos(v[0]))*(v[0]+2.0)
    x=g.normal(size=2); a,c=x; F=lambda a,c:(math.sin(a*c)+math.exp(.3*a)*c-math.cos(a))*(a+2)
    ga=(math.cos(a*c)*c+.3*math.exp(.3*a)*c+math.sin(a))*(a+2)+(math.sin(a*c)+math.exp(.3*a)*c-math.cos(a)); gc=(math.cos(a*c)*a+math.exp(.3*a))*(a+2)
    cmp('grad',grad(f)(x),[ga,gc])
for t in range(60):
    n=int(g.integers(2,5)); m=int(g.integers(1,6)); A=g.normal(size=(n,n)); H=A@A.T+np.eye(n); q=g.normal(size=n)*3; W=g.normal(size=(m,n)); b=np.abs(g.normal(size=m))
    x,l=qp(H,q,W,b); r=minimize(lambda x:.5*x@H@x+q@x,np.zeros(n),jac=lambda x:H@x+q,constraints=[dict(type='ineq',fun=lambda x:b-W@x,jac=lambda x:-W)],method='SLSQP',options=dict(ftol=1e-15,maxiter=500))
    cmp('qp',.5*x@H@x+q@x,r.fun)
for t in range(200):
    n=int(g.integers(2,5)); M=g.normal(size=(n,n)); S=M@M.T+np.eye(n); mu=g.normal(size=n); q=int(g.integers(1,n)); k=sorted(g.choice(n,q,replace=False)); u=[i for i in range(n) if i not in k]; v=g.normal(size=q)
    m,C=condition(mu,S,k,v); Kk=np.linalg.inv(S[np.ix_(k,k)]); cmp('condition 中心',m,mu[u]+S[np.ix_(u,k)]@Kk@(v-mu[k])); cmp('condition 散开',C,S[np.ix_(u,u)]-S[np.ix_(u,k)]@Kk@S[np.ix_(k,u)])
    W=g.normal(size=(3,n)); f=lambda x:np.tanh(W@x); x=g.normal(size=n); cmp('jacobian',jacobian(f,x),(1-np.tanh(W@x)**2)[:,None]*W)
    Q=M+M.T; F=lambda x:sum(box.sin(x[i])*float(Q[i,j])*x[j] for i in range(n) for j in range(n)); H=np.array([[Q[i,j]*math.cos(x[i])+Q[j,i]*math.cos(x[j])-(math.sin(x[i])*(Q[i]@x) if i==j else 0) for j in range(n)] for i in range(n)]); cmp('hessian',hessian(F,x),H)
    B=g.normal(size=(n,n)); z=g.normal(size=n); y=B@z; cmp('push',push(lambda z:float(mvn(np.zeros(n),np.eye(n)).pdf(z)),lambda z:B@z,z),mvn(np.zeros(n),B@B.T).pdf(y))
    c=g.normal(size=n); cmp('combine',combine(B,c),B@c)
    a,b=g.normal(size=n),g.normal(size=n); cmp('angle',angle(a,b),np.degrees(np.arccos(a@b/np.linalg.norm(a)/np.linalg.norm(b))))
    cc=g.normal(size=n); G=lambda x:sum((x[i]-float(cc[i]))*(x[i]-float(cc[i]))*(1.0+i) for i in range(n))
for t in range(400):
    n=int(g.integers(2,6)); A=g.normal(size=(n,n)); B=g.normal(size=(n,n)); x=g.normal(size=n)
    cmp('combine',combine(A,x),A@x)
    if abs(np.linalg.det(B))>.05: C=change(A,B); cmp('change',C,np.linalg.inv(B)@A@B); cmp('change 迹不变',np.trace(C),np.trace(A)); cmp('change 行列式不变',det(C),det(A))
    Q=np.linalg.qr(g.normal(size=(n,n)))[0]; w=np.sort(g.uniform(.1,1,size=n))[::-1]; w[0]=1.5; S=Q@np.diag(w)@Q.T; k,v=power(S,x,200); cmp('power',k,1.5); cmp('power 方向',abs(v@Q[:,0]),1)
    X=g.normal(size=(n+5,3))@g.normal(size=(3,3))+g.normal(size=3); cmp('mean',mean(X),X.mean(0)); cmp('cov',cov(X),np.cov(X.T,bias=True))
    c=g.normal(size=2); f=lambda v:box.sin(v[0])*v[1]+box.exp(v[0]*.5)*v[0]
    a,b=c; H=np.array([[-math.sin(a)*b+math.exp(.5*a)*(1+.25*a),math.cos(a)],[math.cos(a),0]]); G=np.array([math.cos(a)*b+math.exp(.5*a)*(1+.5*a),math.sin(a)]); d=g.normal(size=2)*.2
    cmp('bowl',bowl(f,c)(d),f(c)+G@d+d@H@d/2)
    B=g.normal(size=(n,n)); x=g.normal(size=n); assert check(lambda v:v@B@v,lambda v:(B+B.T)@v,x)<1e-6 and check(lambda v:v@B@v,lambda v:2*B@v,x)>1e-3
    m=int(g.integers(1,5)); H=A@A.T+np.eye(n); q=g.normal(size=n)*3; W=g.normal(size=(m,n)); bb=np.abs(g.normal(size=m)); xs,l=qp(H,q,W,bb); best=.5*xs@H@xs+q@xs
    assert lower(H,q,W,bb,np.abs(g.normal(size=m)))<=best+1e-9; cmp('lower 最高处',lower(H,q,W,bb,l),best)
for k, v in worst.items(): print(f'{k:16s}{v:.1e}')
assert max(worst.values()) < 1e-7
print('都对得上，一共', len(worst), '样')
