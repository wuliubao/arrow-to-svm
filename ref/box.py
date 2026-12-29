"""工具箱：一层拆开一件，后面的用前面的做。只用加减乘除、开方、三角函数和 @，不碰 np.linalg。"""
import math
import numpy as np

# 第0层 V 的每一列是一支箭头，x 是各走几份，首尾接起来
def combine(V, x):
    return sum(k * v for k, v in zip(x, V.T))

# 第1层 消元，再往回代
def solve(A, b):
    A, x = np.array(A, float), np.array(b, float)
    n = len(A)
    for i in range(n):
        p = i + abs(A[i:, i]).argmax()                 # 挑最大的当主元
        A[[i, p]], x[[i, p]] = A[[p, i]], x[[p, i]]
        for j in range(i + 1, n):
            k = A[j, i] / A[i, i]
            A[j] -= k * A[i];  x[j] -= k * x[i]
    for i in reversed(range(n)):
        x[i] = (x[i] - A[i, i+1:] @ x[i+1:]) / A[i, i]
    return x

def rref(A, tol=1e-9):                                 # 推到底：看得出有几个解
    A, r, piv = np.array(A, float), 0, []
    for c in range(A.shape[1]):
        if r == len(A): break
        p = r + abs(A[r:, c]).argmax()
        if abs(A[p, c]) < tol: continue
        A[[r, p]] = A[[p, r]];  A[r] /= A[r, c]
        for j in range(len(A)):
            if j != r: A[j] -= A[j, c] * A[r]
        piv.append(c);  r += 1
    return A, piv

def inv(A): return solve(A, np.eye(len(A)))            # 一次问好几颗星，星星正好是 1 0 0、0 1 0、0 0 1

# 第2层 留几维；哪些开法等于没开
def rank(A): return len(rref(A)[1])

def null(A):
    R, piv = rref(A);  n = R.shape[1];  out = []
    for f in [c for c in range(n) if c not in piv]:
        v = np.zeros(n);  v[f] = 1
        for r, c in enumerate(piv): v[c] = -R[r, f]
        out.append(v)
    return np.array(out).T.reshape(n, -1)

# 第3层 同一次动手，换到 B 这组基里怎么写
def change(A, B): return solve(B, A @ B)

# 第4层 量：M 是尺子，不给就是普通点积
def dot(x, y, M=None): return x @ y if M is None else x @ M @ y
def norm(x, M=None): return math.sqrt(dot(x, x, M))
def angle(x, y, M=None): return math.degrees(math.acos(max(-1, min(1, dot(x, y, M) / norm(x, M) / norm(y, M)))))

# 第5层 一支一支扶正；影子
def qr(A):
    Q, R = np.array(A, float), np.zeros((A.shape[1],) * 2)
    for i in range(A.shape[1]):
        for j in range(i):                             # 减掉落在前面几支上的影子
            R[j, i] += (k := dot(Q[:, j], Q[:, i]));  Q[:, i] -= k * Q[:, j]
        R[i, i] = norm(Q[:, i]);  Q[:, i] /= R[i, i]
    return Q, R

def project(A, b):
    Q, _ = qr(A)
    return Q @ (Q.T @ b)

# 第6层 体积放大几倍：消成台阶，打头的数连乘
def det(A):
    A, d = np.array(A, float), 1.0
    for i in range(len(A)):
        p = i + abs(A[i:, i]).argmax()
        if A[p, i] == 0: return 0.0
        if p != i: A[[i, p]] = A[[p, i]];  d = -d      # 换一次行，翻一次面
        d *= A[i, i]
        for j in range(i + 1, len(A)): A[j] -= A[j, i] / A[i, i] * A[i]
    return d

# 第7层 一直乘，倒向最强的那个方向
def power(A, x, steps=100):
    for _ in range(steps): x = A @ x;  x = x / norm(x)
    return x @ A @ x, x                                # 变长几倍、哪个方向

# 第8层 开平方；每次挑两根轴，转一个角度，把它俩之间那一格转成 0（只管对称的）
def cholesky(S):
    L = np.zeros_like(S, float)
    for i in range(len(S)):
        for j in range(i + 1):
            k = S[i, j] - L[i, :j] @ L[j, :j]
            if i == j and k <= 0: raise ValueError(f'第 {i + 1} 个数开不了平方：{k:.4g}')
            L[i, j] = math.sqrt(k) if i == j else k / L[j, j]
    return L

def eigh(S, tol=1e-15):
    A = np.array(S, float);  n = len(A);  V = np.eye(n);  big = abs(A).max() or 1
    for sweep in range(60):
        if abs(A - np.diag(np.diag(A))).max() <= tol * big: break
        for p in range(n - 1):
            for q in range(p + 1, n):
                if abs(A[p, q]) <= tol * big: continue
                t = math.atan2(2 * A[p, q], A[q, q] - A[p, p]) / 2
                J = np.array([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]])
                A[:, [p, q]] = A[:, [p, q]] @ J
                A[[p, q]] = J.T @ A[[p, q]]
                V[:, [p, q]] = V[:, [p, q]] @ J
    w = np.diag(A).copy();  k = np.argsort(-w, kind='stable')
    return w[k], V[:, k]

# 第9层 转、拉、再转
def svd(A, tol=1e-7):
    A = np.array(A, float)
    if A.shape[0] < A.shape[1]:                        # 躺着的，先立起来
        U, s, V = svd(A.T, tol);  return V, s, U
    w, V = eigh(A.T @ A)
    s = np.sqrt(np.maximum(w, 0));  k = s > tol * s[0]
    return A @ V[:, k] / s[k], s[k], V[:, k]

# 第10层 每个旋钮拧一点点，看出来的一排数各动多少
def jacobian(f, x, h=1e-5):
    x = np.array(x, float);  J = []
    for i in range(len(x)):
        d = np.zeros(len(x));  d[i] = h
        J.append((np.asarray(f(x + d)) - np.asarray(f(x - d))) / (2 * h))
    return np.array(J).T

# 第11层 公式写的坡，和拧出来的对一对
def check(f, df, x): return abs(jacobian(f, x) - df(np.asarray(x, float))).max()

# 第12层 倒着记账：算的时候把每一步记下来，再从结果往回分责任
class Var:
    def __init__(self, v, back=()): self.v, self.back, self.g = v, back, 0.0
    def __add__(a, b): b = wrap(b); return Var(a.v + b.v, ((a, 1.0), (b, 1.0)))
    def __mul__(a, b): b = wrap(b); return Var(a.v * b.v, ((a, b.v), (b, a.v)))
    def __neg__(a): return a * -1
    def __sub__(a, b): return a + -wrap(b)
    __radd__, __rmul__ = __add__, __mul__
    def __rsub__(a, b): return wrap(b) - a
def wrap(x): return x if isinstance(x, Var) else Var(float(x))
def sin(a): return Var(math.sin(a.v), ((a, math.cos(a.v)),)) if isinstance(a, Var) else math.sin(a)
def cos(a): return Var(math.cos(a.v), ((a, -math.sin(a.v)),)) if isinstance(a, Var) else math.cos(a)
def exp(a): return Var(math.exp(a.v), ((a, math.exp(a.v)),)) if isinstance(a, Var) else math.exp(a)
def log(a): return Var(math.log(a.v), ((a, 1 / a.v),)) if isinstance(a, Var) else math.log(a)

def tape(y):                                           # 排好队：用到谁，谁排在前面
    seen, out, todo = set(), [], [(y, False)]
    while todo:
        n, done = todo.pop()
        if done: out.append(n);  continue
        if id(n) in seen: continue
        seen.add(id(n));  todo.append((n, True));  todo += [(p, False) for p, _ in n.back]
    return out

def grad(f):
    def g(x):
        xs = [Var(float(v)) for v in x]
        y = f(xs);  y.g = 1.0
        for n in reversed(tape(y)):
            for p, k in n.back: p.g += k * n.g         # 用了几次，就加几次
        return np.array([a.g for a in xs])
    return g

# 第13层 坡再求一次坡，就是弯；拿一只碗贴上来
def hessian(f, x):
    H = jacobian(grad(f), x);  return (H + H.T) / 2

def bowl(f, x):
    x = np.array(x, float);  f0, g, H = f(x), grad(f)(x), hessian(f, x)
    return lambda d: f0 + g @ d + d @ H @ d / 2        # d：离脚下多远

# 第14层 中心；怎么一起变
def mean(X): return sum(X) / len(X)
def cov(X):  d = X - mean(X);  return d.T @ d / len(X)

# 第15层 一片云有多高；切一刀
def gauss(x, mu, S):
    d = np.asarray(x, float) - mu
    return math.exp(-d @ solve(S, d) / 2) / math.sqrt(det(2 * math.pi * np.asarray(S, float)))
def condition(mu, S, know, val):                       # 知道了 know 这几个，剩下的在哪
    k = list(know);  u = [i for i in range(len(mu)) if i not in k]
    G = solve(S[np.ix_(k, k)], S[np.ix_(k, u)]).T
    return mu[u] + G @ (np.asarray(val) - mu[k]), S[np.ix_(u, u)] - G @ S[np.ix_(k, u)]

# 第16层 摊开几倍，密度就稀几倍
def push(p, f, x): return p(x) / abs(det(jacobian(f, x)))

# 第17层 墙拆掉，改成越界一份罚 λ：随便报一个价钱，托出一个下界
def lower(H, g, A, b, lam):
    x = -solve(H, g + A.T @ lam)
    return x @ H @ x / 2 + g @ x + lam @ (A @ x - b)

# 第18层 碗和几堵墙：min ½xᵀHx + gᵀx，Ax ≤ b。每次只跟一堵墙谈价钱
def qp(H, g, A, b, rounds=20000, tol=1e-14):
    HA = solve(H, A.T);  P = A @ HA;  d = b + A @ solve(H, g);  lam = np.zeros(len(b))
    for t in range(rounds):
        old = lam.copy()
        for i in range(len(b)): lam[i] = max(0, lam[i] - (P[i] @ lam + d[i]) / P[i, i])
        if abs(lam - old).max() <= tol * (1 + abs(lam).max()): break
    return -solve(H, g + A.T @ lam), lam
