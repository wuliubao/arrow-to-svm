"""第5层 影子：页面上的数都从这儿对（tools/parity.js 拿页面里的 JS 逐个比）。"""
import itertools, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from box import angle, dot, inv, norm, project, qr, solve
from common import penguins, rng

O = {}
vec = lambda *v: np.array(v, float);  col = lambda *v: np.column_stack([np.array(q, float) for q in v])
a, b, n, s = vec(2, 1, 0), vec(-1, 1, 1), vec(1, -2, 3), vec(4, 1, 4)      # 第0层那两支；它们撑起来的平面 x − 2y + 3z = 0；飘在外头的星星
A = col(a, b);  f = rng(5);  ran = lambda m, k=6: np.array([f() * k - k / 2 for _ in range(m)])

# 1 互相垂直、长短是 1 的两支：要几份，点一下就知道
q1, q2, t = vec(.8, .6), vec(-.6, .8), vec(2, 4);  B1, B2 = col(q1, q2), col([2, 1], [-1, 1])
O['点一下'] = [[dot(q1, t), dot(q2, t)], solve(B1, t).tolist(), [norm(q1), norm(q2), dot(q1, q2)]];  assert np.allclose(O['点一下'][0], [4, 2]) and np.allclose(O['点一下'][1], [4, 2])
O['歪的不行'] = [(B2.T @ t).tolist(), solve(B2, t).tolist()];  assert not np.allclose(*O['歪的不行'])
O['长短的平方'] = [dot(t, t), dot(q1, t) ** 2 + dot(q2, t) ** 2]
for _ in range(200):                                         # 随便转到哪个角度，随便哪颗星，都对
    w = f() * 6;  Q = col([math.cos(w), math.sin(w)], [-math.sin(w), math.cos(w)]);  p = ran(2);  assert np.allclose(Q @ (Q.T @ p), p) and np.isclose(norm(Q.T @ p), norm(p))
# 2 拆成两半：平面里的，和平面垂直的
half = lambda p: ((k := project(A, p)), p - k);  u, v = half(s)
O['两半'] = [u.tolist(), v.tolist(), [dot(s, s), dot(u, u), dot(v, v)], [dot(v, a), dot(v, b)]];  assert np.allclose(u, [3, 3, 1]) and np.allclose(v, n) and np.allclose(O['两半'][2], [33, 19, 14])
O['别的星'] = [[w.tolist() for w in half(np.array(p, float))] for p in ([1, 2, 1], [0, 0, 4], [-2, 3, 2], [1, -2, 3])]
for _ in range(200): p = ran(3);  i, j = half(p);  assert abs(dot(n, i)) < 1e-9 and abs(dot(i, j)) < 1e-9 and np.allclose(j, dot(n, p) / 14 * n)
# 3 曲线也能点：从 −π 到 π，一条一条切开，逐点相乘再加起来
sq = lambda x: np.where(x < 0, -1., 1.)
WAVE = {'sin1': np.sin, 'sin2': lambda x: np.sin(2 * x), 'sin3': lambda x: np.sin(3 * x), 'cos1': np.cos, 'square': sq}
grid = lambda m: -math.pi + (np.arange(m) + .5) * 2 * math.pi / m
def fdot(g, h, m=2000): x = grid(m);  return float(np.cumsum(g(x) * h(x))[-1] * 2 * math.pi / m)      # 从左到右一条一条加
O['两两点一下'] = [[fdot(g, h) for h in WAVE.values()] for g in WAVE.values()]
O['切成几条'] = [[m, fdot(sq, np.sin, m), fdot(np.sin, WAVE['sin2'], m)] for m in (4, 8, 16, 32, 64)]
share = lambda k, m=2000: fdot(sq, lambda x: np.sin(k * x), m) / fdot(lambda x: np.sin(k * x), lambda x: np.sin(k * x), m)
O['方波里有几份'] = [share(k) for k in range(1, 8)];  assert all(np.isclose(share(k), 4 / math.pi / k if k % 2 else 0, atol=1e-4) for k in range(1, 12))
def signed(g, h, m=2000): x = grid(m);  w = g(x) * h(x) * 2 * math.pi / m;  return [float(np.cumsum(np.where(w > 0, w, 0))[-1]), float(np.cumsum(np.where(w < 0, w, 0))[-1])]
O['蓝的和橙的'] = [signed(np.sin, WAVE['sin2']), signed(sq, np.sin)]
# 4 离得最近的地方
at = lambda x, y: x * a + y * b
O['停在别处'] = [[*c, norm(s - at(*c)), dot(s - at(*c), a), dot(s - at(*c), b)] for c in ((0, 0), (1, 1), (2, 1), (2, 0), (3, 2), (1.5, -.5))];  assert np.isclose(O['停在别处'][2][2], math.sqrt(14)) and np.allclose(O['停在别处'][2][3:], 0)
for _ in range(500): p = at(*ran(2));  assert norm(s - p) >= math.sqrt(14) - 1e-12 and np.isclose(norm(s - p) ** 2, 14 + norm(u - p) ** 2)      # 勾股定理：别处都更远
O['球和平面碰出一圈'] = [[r, math.sqrt(r * r - 14)] for r in (4, 5)]
# 5 垂直写成方程；照影子也是一块矩阵
G, c = A.T @ A, A.T @ s;  O['方程'] = [G.tolist(), c.tolist(), solve(G, c).tolist()];  assert np.allclose(G, [[5, -1], [-1, 3]]) and np.allclose(c, [9, 1]) and np.allclose(solve(G, c), [2, 1])
P = A @ solve(G, A.T);  O['投影矩阵'] = [P.tolist(), (P @ s).tolist(), (P @ P).tolist()];  assert np.allclose(P @ P, P) and np.allclose(P, P.T) and np.allclose(P, np.eye(3) - np.outer(n, n) / 14)
O['一条线上的影子'] = [dot(a, s) / dot(a, a), (dot(a, s) / dot(a, a) * a).tolist(), (np.outer(a, a) / dot(a, a)).tolist()]
line = [vec(4, 1, 4) + k * n for k in (-1, .5, 1)];  O['同一个影子'] = [(P @ p).tolist() for p in line]      # 一整条线上的星，影子都一样
# 6 先扶正再照
each = lambda *L: sum(dot(w, s) / dot(w, w) * w for w in L)      # 各照各的，再相加
b2 = b - dot(b, a) / dot(a, a) * a;  O['各照各的'] = [each(a, b).tolist(), [dot(a, s) / 5, dot(b, s) / 3], each(a, b2).tolist(), [dot(a, s) / 5, dot(b2, s) / dot(b2, b2)]]
assert not np.allclose(each(a, b), u) and np.allclose(each(a, b2), u) and np.allclose(b2, [-.6, 1.2, 1])
Q, R = qr(A);  O['扶正'] = [b2.tolist(), Q.tolist(), R.tolist(), (Q.T @ s).tolist(), (Q @ (Q.T @ s)).tolist()];  assert np.allclose(Q.T @ Q, np.eye(2)) and np.allclose(Q @ R, A)
O['还是那张平面'] = [float(abs(n @ Q).max()), dot(b, a)];  assert O['还是那张平面'][0] < 1e-12
O['扶到一半'] = [[k, each(a, b - k * dot(b, a) / dot(a, a) * a).tolist(), dot(a, b - k * dot(b, a) / dot(a, a) * a)] for k in (0, .5, 1)]
# 7 平面不过原点：先整个搬回去，照完再搬回来
lift = lambda h: (lambda p: vec(0, 0, h) + project(A, p - vec(0, 0, h)))
O['抬高了照'] = [[h, lift(h)(s).tolist(), norm(s - lift(h)(s)), float(n @ lift(h)(s))] for h in (0, 1, 2, 3)];  assert np.allclose(O['抬高了照'][2][1], [24 / 7, 15 / 7, 16 / 7]) and np.isclose(O['抬高了照'][2][2], 8 / math.sqrt(14))
O['换个支撑点'] = [(p0 + project(A, s - p0)).tolist() for p0 in (vec(0, 0, 2), vec(3, 0, 1), vec(6, 0, 0))];  assert np.allclose(O['换个支撑点'], O['抬高了照'][2][1])
# 8 只转不拉
def spin(m, p, q, w):                                        # m 维里挑第 p、q 两根轴，转 w 度，别的不动
    Z = np.eye(m);  k = math.radians(w);  Z[p, p] = Z[q, q] = math.cos(k);  Z[p, q], Z[q, p] = -math.sin(k), math.sin(k);  return Z
Z = [spin(3, 0, 1, 60), spin(3, 1, 2, 60), spin(3, 0, 2, 60)];  x, y = vec(2, 1, 2), vec(-1, 2, 0)
O['转一下'] = [[W.tolist(), (W @ x).tolist(), norm(W @ x), angle(W @ x, W @ y)] for W in Z];  O['没转的时候'] = [norm(x), angle(x, y)]
for W in Z + [spin(5, 1, 3, 25)]: assert np.allclose(W.T @ W, np.eye(len(W)))
O['五维里转'] = [spin(5, 1, 3, 90).tolist(), (spin(5, 1, 3, 90) @ [1, 2, 3, 4, 5]).round(12).tolist()]
O['先后'] = [bool(np.allclose(spin(2, 0, 1, 30) @ spin(2, 0, 1, 50), spin(2, 0, 1, 50) @ spin(2, 0, 1, 30))), bool(np.allclose(Z[0] @ Z[1], Z[1] @ Z[0]))];  assert O['先后'] == [True, False]
F = np.diag([1., 1, -1]);  O['还会翻面'] = [(F.T @ F).tolist(), norm(F @ x), angle(F @ x, F @ y)]
# 小实验一：太阳斜着照。光偏开垂直方向几度（往正上方那边偏）
nn, up = n / norm(n), vec(0, 0, 1);  side = up - dot(up, nn) * nn;  side = side / norm(side)
sun = lambda w: math.cos(math.radians(w)) * nn + math.sin(math.radians(w)) * side;  cast = lambda p, d: p - dot(n, p) / dot(n, d) * d
top = angle(nn, up);  O['斜着照'] = [[w, cast(s, sun(w)).tolist(), norm(s - cast(s, sun(w)))] for w in (0, 15, 30, top, 60, -30)];  assert np.allclose(O['斜着照'][3][1], [4, 1, -2 / 3]) and np.isclose(O['斜着照'][3][2], 14 / 3)
S = np.eye(3) - np.outer(up, n) / dot(n, up);  O['斜着照的矩阵'] = [S.tolist(), bool(np.allclose(S @ S, S)), bool(np.allclose(S, S.T))];  assert O['斜着照的矩阵'][1:] == [True, False]
# 小实验二：几个音拼方波（只有单数的）
part = lambda x, m: sum(4 / math.pi / k * np.sin(k * x) for k in range(1, 2 * m, 2))
left = lambda m: 1 - 8 / math.pi ** 2 * sum(1 / k ** 2 for k in range(1, 2 * m, 2))      # 还有几成没拼上：长短的平方
def peak(m, g=4000): return float(max(part(math.pi / 2 * (i + .5) / g, m) for i in range(g)))
O['几个音'] = [[m, left(m), peak(m)] for m in (1, 2, 3, 5, 10, 30)]
# 小实验三：扶正也会走样。342 只企鹅的鳍长，0 次方到 6 次方，排成 7 支挨得极近的箭头
add = lambda v: float(np.cumsum(v)[-1]);  dt = lambda p, q: add(p * q)      # 从左到右一个一个加，和页面一模一样
L = np.array([p[2] for p in penguins()]);  POW = [];  z = np.ones(len(L))
for k in range(7): POW.append(z.copy());  z = z * L
unit = lambda w: w * (1 / math.sqrt(dt(w, w)))
def gs(V, way):                                              # way 0：影子一口气都从原来那支上量；1：减掉一支，再拿剩下的去量下一支
    Q = []
    for w in V:
        r = w.copy()
        for q in Q: r = r - dt(q, w if way == 0 else r) * q
        Q.append(unit(r))
    return Q
bad = lambda Q: max(abs(dt(Q[i], Q[j])) for i in range(7) for j in range(i))      # 该是 0 的里头，最大的一个
W0 = [unit(w) for w in POW];  W1, W2 = gs(POW, 0), gs(POW, 1);  W3 = gs(W2, 1)
O['走样'] = [bad(W0), min(abs(dt(W0[i], W0[j])) for i in range(7) for j in range(i)), bad(W1)];  O['走样的零头'] = [round(math.log10(bad(q)), 1) for q in (W2, W3)]
assert bad(W1) > .5 and bad(W2) < 1e-6 and bad(W3) < 1e-13

if __name__ == '__main__':
    for k, v in O.items(): print(k, v)
    print('走样', bad(W0), bad(W1), bad(W2), bad(W3))
