"""第1层 倒着找：页面上的数都从这儿对（tools/parity.js 拿页面里的 JS 逐个比）。"""
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from box import inv, norm, null, rref, solve
from common import rng

O = {}
A = np.array([[2., -1, 0], [1, 1, 1], [0, 1, 2]])            # 第0层那三支推进器
D = np.array([[2., -1, 1], [1, 1, 2], [0, 1, 1]])            # 三号换成白给的
b, c = np.array([3., 4, 3]), np.array([3., 3, 1])            # 第0层那两颗星
I = np.eye(3)
beside = lambda A, b: np.column_stack([A, b])                # 星星贴在墙的最右边

def cuts(M, n, up=True, div=True):
    """一刀一刀消，和手算一样：打头的数是 0 才对调。返回 [(做了什么, 墙变成什么样), ...]。
    sub 是第 t 行减掉 f 份第 s 行，swap 是两行对调，div 是第 t 行除以 f"""
    M, out, piv, r = np.array(M, float), [], [], 0
    def do(op): out.append((op, M.copy()))
    for j in range(n):
        if r == len(M): break
        p = next((i for i in range(r, len(M)) if abs(M[i, j]) > 1e-9), None)
        if p is None: continue
        if p != r: M[[r, p]] = M[[p, r]];  do(('swap', r, p, 0.))
        for i in range(r + 1, len(M)):
            if abs(M[i, j]) > 1e-9: f = M[i, j] / M[r, j];  M[i] -= f * M[r];  do(('sub', i, r, f))
        piv.append(j);  r += 1
    if up:
        for r, j in reversed(list(enumerate(piv))):
            for i in reversed(range(r)):
                if abs(M[i, j]) > 1e-9: f = M[i, j] / M[r, j];  M[i] -= f * M[r];  do(('sub', i, r, f))
    if div:
        for r, j in enumerate(piv):
            if M[r, j] != 1: f = M[r, j];  M[r] /= f;  do(('div', r, r, f))
    return out, piv

def save(k, M, n, **q):
    out, piv = cuts(M, n, **q)
    O[k] = [[list(op), W.tolist()] for op, W in out];  O[k + ' 打头'] = piv
    return out[-1][1]

# 1 三颗星一起问：三份配方并排，乘出来是三颗星并排。前两颗就是第0层那两颗
X = np.array([[2., 2, 1], [1, 1, 0], [1, 0, 1]])
O['乘'] = (A @ X).tolist();  O['换个先后'] = (X @ A).tolist()
assert all(np.allclose(A @ X[:, j], (A @ X)[:, j]) for j in range(3)) and np.allclose(solve(A, A @ X), X)
# 2、3 往下消，往回代，再除以打头的数
R = save('正好一个', beside(A, b), 3);  assert np.allclose(R, beside(I, [2, 1, 1]))
x = np.array([2., 1, 1])
O['不管减几份'] = [[k, float((A[1] - k * A[0]) @ x), float(b[1] - k * b[0])] for k in (-1, .25, .5, 1.5, 2)]      # 答案那一点一直在新平面上
# 4 没有解：最后一行左边全是 0，右边剩 4/3
save('没有解', beside(D, b), 3, up=False, div=False)
assert rref(beside(D, b))[1] == [0, 1, 3]                    # 右边那一列也有打头的数
# 5 数不完的：第三列没有打头的数
R = save('数不完', beside(D, c), 3);  assert np.allclose(R, [[1, 0, 1, 2], [0, 1, 1, 1], [0, 0, 0, 0]])
O['特解'] = [2., 1, 0];  z = null(D)[:, 0];  O['等于没开'] = z.tolist()
assert np.allclose(D @ [2, 1, 0], c) and np.allclose(D @ z, 0) and np.allclose(z, [-1, -1, 1])
# 6 倒回去的那块墙
R = save('逆', beside(A, I), 3);  V = R[:, 3:];  assert np.allclose(V, inv(A)) and np.allclose(V * 4, [[1, 2, -1], [-2, 4, -2], [1, -2, 3]])
O['逆 四倍'] = (V * 4).tolist();  O['一乘就有'] = [(V @ s).tolist() for s in ([3, 4, 3], [3, 3, 1], [1, 0, 0], [0, 4, 2])]
R = save('白给的没有逆', beside(D, I), 3, up=False, div=False);  assert not R[2, :3].any()
# 7 横过来
O['横过来'] = (A @ X).T.tolist();  O['对称'] = (A.T @ A).tolist()
assert np.allclose((A @ X).T, X.T @ A.T) and np.allclose((A.T @ A).T, A.T @ A)
# 小实验一：打头的数是 10⁻ᵐ，直接消；先对调再消
def two(M):
    (a, p, u), (d, q, v) = M;  k = d / a;  y = (v - k * u) / (q - k * p)
    return [(u - p * y) / a, y]
O['打头太小'] = [[two([[10.0 ** -m, 1, 1], [1, 1, 2]]), two([[1, 1, 2], [10.0 ** -m, 1, 1]])] for m in range(1, 21)]
assert O['打头太小'][16] == [[0.0, 1.0], [1.0, 1.0]]
# 小实验二：n 个未知数，乘除各要多少次
def work(n):                                                  # 真的消一遍，一次一次数
    k = 0
    for i in range(n):
        for j in range(i + 1, n): k += 1 + (n - i - 1) + 1    # 算出减几份，这一行剩下的数，还有右边那个
    for i in reversed(range(n)): k += (n - i - 1) + 1         # 往回代
    return k
def expand(n):                                                # n × n 的行列式照第一行展开，要乘几次
    k = 0
    for m in range(2, n + 1): k = m * (k + 1)
    return k
O['消元'] = [work(n) for n in range(2, 21)];  O['展开'] = [float((n + 1) * expand(n) + n) for n in range(2, 21)]      # 展开：n + 1 个行列式，再除 n 次
assert all(work(n) == (n ** 3 + 3 * n ** 2 - n) // 3 for n in range(1, 60)) and work(20) == 3060
def by_inverse(n):                                            # 先求逆再乘：右边那块先是单位矩阵，0 和 1 不用乘
    k = 0
    for i in range(n):
        for j in range(i + 1, n): k += 1 + (n - i - 1) + i
    for i in range(n): k += n * ((n - i - 1) + 1)             # 右边 n 列，各往回代一遍
    return k + n * n                                          # 再乘星星
assert by_inverse(20) == 8400
O['年'] = O['展开'][-1] / 1e9 / (365.2425 * 86400)
# 小实验三：不消元，一趟一趟凑。每个方程只改自己管的那个数，改完马上用
def sweep(A, b, x):
    for i in range(len(b)):
        s = b[i]
        for j in range(len(b)):
            if j != i: s -= A[i][j] * x[j]
        x[i] = s / A[i][i]
    return x
def dominant(n, seed):                                        # 对角线上的数压得住同一行别的数
    r = rng(seed);  A = [[r() * 2 - 1 for _ in range(n)] for _ in range(n)]
    for i in range(n): A[i][i] = 1.5 * sum(abs(A[i][j]) for j in range(n) if j != i)
    t = [math.floor(r() * 10 - 5 + .5) for _ in range(n)]
    return A, t, [sum(A[i][j] * t[j] for j in range(n)) for i in range(n)]
G, t, g = dominant(20, 3);  x = [0.] * 20;  O['一趟一趟凑'] = []
for _ in range(12): x = sweep(G, g, x);  O['一趟一趟凑'].append(max(abs(p - q) for p, q in zip(x, t)))
assert np.allclose(solve(G, g), t)
W = np.array(beside(G, g));  out, _ = cuts(W, 20, up=False, div=False);  O['二十个'] = [len(out), float(np.abs(out[-1][1]).sum())]      # 190 刀，消成台阶
path = lambda A, b, x, n: [[*x]] + [[*(x := sweep(A, b, [*x]))] for _ in range(n)]
O['往里转'] = path([[2, -1], [1, 1]], [3, 3], [0., 0.], 6);  O['往外转'] = path([[1, 1], [2, -1]], [3, 3], [2., 1.2], 4)      # 两个方程各管一个；换个管法就越转越远

if __name__ == '__main__':
    for k, v in O.items():
        if k in ('正好一个', '没有解', '数不完', '逆', '白给的没有逆'):
            print(k)
            for (o, t, s, f), M in v: print('   ', {'sub': f'第 {t + 1} 行减掉 {f:.4g} 份第 {s + 1} 行', 'swap': f'第 {t + 1}、{s + 1} 行对调', 'div': f'第 {t + 1} 行除以 {f:.4g}'}[o], np.round(M, 4).tolist())
        else: print(k, v)
