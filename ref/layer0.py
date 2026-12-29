"""第0层 一支箭头：页面上的数都从这儿对（tools/parity.js 拿页面里的 JS 逐个比）。"""
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from box import combine, rref, solve, null, norm
from common import rng

O = {}
a1, a2, a3, a4 = (np.array(v, float) for v in ([2, 1, 0], [-1, 1, 1], [0, 1, 2], [1, 2, 1]))      # 一号、二号、有用的三号、白给的三号

def sols(A, b):                                    # 正好一个 one，没有 none，数不完 many
    A = np.asarray(A, float);  R, piv = rref(np.column_stack([A, b]));  n = A.shape[1]
    if n in piv: return 'none', None
    x = np.zeros(n)
    for r, c in enumerate(piv): x[c] = R[r, n]
    return ('one' if len(piv) == n else 'many'), x

# 1 一支箭头，三种看法：2 份低音加 1 份高音
t = np.arange(9) * math.pi / 4
O['wave'] = (2 * np.sin(t) + np.sin(2 * t)).tolist()
# 2 接起来，先后不要紧
V = np.array([a1, a2]).T
O['chain'] = [combine(V, x).tolist() for x in ([1, 2], [2, 1], [3, 0], [1, -1])]
assert np.allclose(a1 + 2 * a2, 2 * a2 + a1)
# 3、4 平地上，星星在 (3, 3)
V2 = V[:2]
O['flat'] = sols(V2, [3, 3])[1].tolist()
O['blue'] = [combine(V2, x).tolist() for x in ([1, -1], [2, 1], [3, 3])]          # 沿着蓝线走，往右一直是 3
O['pink'] = [combine(V2, x).tolist() for x in ([3, 0], [2, 1], [1, 2])]           # 沿着粉线走，往前一直是 3
# 5 飞起来
G = np.array([a1, a2, a3]).T;  b = np.array([3., 4, 3])
k, x = sols(G, b);  assert k == 'one';  O['three'] = x.tolist()
# 6 没有解：三号白给
D = np.array([a1, a2, a4]).T
assert sols(D, b)[0] == 'none' and np.allclose(a1 + a2, a4)
n = np.array([1., -2, 3]);  O['normal'] = [float(n @ v) for v in (a1, a2, a4, b)]       # 三支箭头都是 0，星星是 4
O['gap'] = abs(n @ b) / norm(n)                                                          # 星星离那张平面多远
near = b - (n @ b) / (n @ n) * n;  y = solve(V[[0, 2]], near[[0, 2]]);  O['near'] = [*y.tolist(), 0.0]
assert np.allclose(combine(D, O['near']), near);  O['nearpos'] = near.tolist()
# 7 数不完的解：星星挪进平面
c = np.array([3., 3, 1]);  k, x = sols(D, c);  assert k == 'many';  O['many'] = x.tolist()
z = null(D)[:, 0];  O['null'] = (z / z[2]).tolist()                                     # 三号多开 1 份，一号二号各少开 1 份
assert all(np.allclose(combine(D, x + s * z), c) for s in np.linspace(-3, 3, 13))
# 小实验一：随便编一万个两行两列的方程组，系数和右边都是 -3 到 3 的整数
def census(seed, m=10000):
    r, C = rng(seed), {'one': 0, 'none': 0, 'many': 0}
    for _ in range(m):
        q = [math.floor(r() * 7) - 3 for _ in range(6)]
        C[sols([[q[0], q[1]], [q[2], q[3]]], [q[4], q[5]])[0]] += 1
    return [C['one'], C['none'], C['many']]
O['census'] = [census(s) for s in (1, 2, 3)]
# 小实验二：方程多一个（天上的星，两个推进器），少一个（贴着地，三个推进器）
O['more'] = [sols(V, [3, 3, h])[0] for h in (0, 1, 2, 3)]
F = np.array([[2., -1, 0], [1, 1, 1]]);  k, x = sols(F, [3, 4]);  z = null(F)[:, 0];  O['less'] = [k, x.tolist(), (z / z[2]).tolist()]
# 小实验三：差一点点就平行
P = np.array([[1, 1], [1, 1.01]]);  O['almost'] = [sols(P, [2, h])[1].round(9).tolist() for h in (2.0, 2.005, 2.01, 2.015, 2.02)]

if __name__ == '__main__':
    for k, v in O.items(): print(k, v)
