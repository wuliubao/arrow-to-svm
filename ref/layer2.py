"""第2层 哪儿都到得了吗：页面上的数都从这儿对（tools/parity.js 拿页面里的 JS 逐个比）。"""
import itertools, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from box import combine, norm, null, rank, rref, solve
from common import rng
from layer1 import cuts

O = {}
a, b = np.array([2., 1, 0]), np.array([-1., 1, 1])           # 第0层那两支
c, d = np.array([1., 2, 1]), np.array([0., 1, 2])            # 三号：白给的，和翘出去的
col = lambda *v: np.column_stack(v)
S = np.array(list(itertools.product(range(-3, 4), repeat=3)), float)      # 四周的 343 颗星
on = lambda V, s: rank(col(V, s)) == rank(V)                 # 星星贴到墙上，台阶没多出一级，就到得了
reach = lambda V: [i for i, s in enumerate(S) if on(V, s)]

# 0 装哪几支，够得到几颗
O['几颗'] = [[rank(V := col(*v)), len(reach(V))] for v in ([a], [b], [c], [d], [a, b], [a, d], [b, d], [a, c], [c, d], [a, b, c], [a, b, d])]
assert [q[1] for q in O['几颗']] == [3, 7, 3, 3, 17, 25, 25, 17, 17, 17, 343]
# 1 规矩：先后随便排、先接哪两支都行、有一支等于没动、都能倒回去；放大缩小跟着走
p, q, r, k, m = np.array([2., -1, 0]), np.array([-1., 2, 1]), np.array([1., 1, -2]), 1.5, -.5
O['规矩'] = [[(l + 0.).tolist(), (g + 0.).tolist()] for l, g in ((p + q, q + p), ((p + q) + r, p + (q + r)), (p + 0 * p, p), (p + -p, 0 * p), (k * (p + q), k * p + k * q), ((k + m) * p, k * p + m * p), ((k * m) * p, k * (m * p)))]
assert all(np.allclose(l, g) for l, g in O['规矩'])
# 2 两支撑起来的平面：x − 2y + 3z = 0，正好是右边全是 0 的一个方程。17 颗星都在整份的格子角上
n = np.cross(a, b);  P2 = reach(col(a, b));  O['法线'] = n.tolist()
O['平面上'] = [[S[i].tolist(), (rec := np.linalg.lstsq(col(a, b), S[i], rcond=None)[0].round(9) + 0.).tolist()] for i in P2]
assert P2 == [i for i, s in enumerate(S) if n @ s == 0] and all(np.allclose(np.array(x), np.round(x)) for _, x in O['平面上'])
# 3 四个不算的：抬高一格的平面、只许往前开、一个圆盘、只有整数点
u, v = np.array([0., 0, 1]), np.array([2., 1, 1])
O['抬高'] = [float(n @ t) for t in (u, v, u + v, 0 * u)]        # 都该是 3，加起来是 6，原点是 0
O['一角'] = [np.linalg.lstsq(col(a, b), t, rcond=None)[0].round(9).tolist() for t in (a + b, -a - b)]
O['圆盘'] = [norm(t) for t in (a, c, a + c)];  assert O['圆盘'][0] < 2.5 and O['圆盘'][1] < 2.5 < O['圆盘'][2]
O['整数点'] = [(c / 2).tolist(), [float(t == round(t)) for t in c / 2]]
# 4 白给的那一支：三号正好是一号加二号；开了三份，却停在原点
D, P = col(a, b, c), col(a, b, d);  O['等于没开'] = null(D)[:, 0].tolist();  assert np.allclose(c, a + b) and np.allclose(D @ [1, 1, -1], 0) and null(P).shape == (3, 0)
O['不用三号'] = [combine(D, [.5, -1, 1.5]).tolist(), combine(col(a, b), [2, .5]).tolist()]
# 5 消一遍：有打头的数的那几列留下，没有的那列，配方就写在台阶上
e = np.array([1., 0, 1]);  F = col(a, b, c, d, e)             # 五支一起查
def save(k, M):
    out, piv = cuts(M, M.shape[1]);  O[k] = [[list(op), W.tolist()] for op, W in out];  O[k + ' 打头'] = piv
    M = np.array(M, float)                                     # 每一刀以后，白给的那几列还是那份配方
    R = out[-1][1]
    for f in [j for j in range(M.shape[1]) if j not in piv]:
        for _, W in [(0, M), *out]: assert np.allclose(W[:, f], sum(R[i, f] * W[:, j] for i, j in enumerate(piv)))
    return R
R = save('三支', D);  assert np.allclose(R, [[1, 0, 1], [0, 1, 1], [0, 0, 0]]) and np.allclose(R, rref(D)[0])
R = save('五支', F);  assert np.allclose(R, [[1, 0, 1, 0, 0], [0, 1, 1, 0, -1], [0, 0, 0, 1, 1]]) and np.allclose(e, d - b)
save('换成有用的', P)
# 6 三支正好：每颗星都有配方，而且只有一份
X = np.array([solve(P, s) for s in S]);  O['每颗的配方'] = X.sum(0).round(9).tolist() + [float(abs(X).sum()), float(abs(X).max())]
O['第四支'] = [rank(col(P, e)), (null(col(P, e))[:, 0] + 0.).tolist()]         # 再添一支，一定白给
# 7 换一组基，配方就变，星没动
Q, I, s = col([1., 1, 0], [0., 1, 1], [1., 0, 1]), np.eye(3), np.array([3., 3, 1])
O['三份配方'] = [solve(B, s).tolist() for B in (I, P, Q)]
mix = lambda A, B, t: (1 - t) * A + t * B                      # 从一组慢慢变到另一组：半路上也一直是三支有用的
O['半路上'] = [solve(mix(*w, t), s).tolist() for w in ((I, P), (P, Q)) for t in (.25, .5, .75)]
assert all(rank(mix(*w, t)) == 3 for w in ((I, P), (P, Q), (I, Q), (P, I), (Q, P), (Q, I)) for t in np.linspace(0, 1, 201))
# 8 横着数和竖着数一样多
O['秩'] = [[rank(M), rank(M.T)] for M in (D, P, F)];  assert all(x == y for x, y in O['秩'])
h = np.cross(D[0], D[1]);  O['横着的平面'] = [h.tolist(), int((S @ h == 0).sum())]
for _, W in cuts(D, 3)[0]: assert np.allclose(W @ h, 0)      # 每一刀以后，横着的三支都还在这张平面里
C, E = D[:, :2], rref(D)[0][:2];  assert np.allclose(C @ E, D);  O['拆成两块'] = (C @ E).tolist()
O['贴上星星'] = [[rank(D), rank(col(D, t))] for t in (s, d)]
# 小实验一：随便抽三支，会不会正好躺在一张平面里
flat = int(sum((np.cross(t, S) @ S.T == 0).sum() for t in S));  O['正好躺平'] = [flat, len(S) ** 3, flat / len(S) ** 3]
def draw(seed, m, whole=True):                                 # 每个数从 −3 到 3 里抽；whole：只抽整数
    f = rng(seed);  return [np.array([math.floor(f() * 7) - 3 if whole else f() * 6 - 3 for _ in range(9)], float).reshape(3, 3).T for _ in range(m)]
O['一百回'] = [sum(rank(V) < 3 for V in draw(seed, 100)) for seed in range(1, 11)]
off = lambda V: abs(np.cross(V[:, 0], V[:, 1]) @ V[:, 2]) / norm(np.cross(V[:, 0], V[:, 1]))      # 第三支离前两支的平面多远
W = [off(V) for V in draw(1, 20000, False)];  O['带小数的'] = [int(sum(w < 1e-9 for w in W)), float(min(W))]
# 小实验二：第三支离平面只有 h，到 d 要开多少份；油箱只有十份，够得到几颗
z = n / norm(n);  near = lambda h: col(a, b, c + h * z)
O['差一点点'] = [[h, solve(near(h), d).tolist(), float(abs(solve(near(h), d)).sum())] for h in (1, .5, .2, .1, .05, .02, .01)]
O['十份油'] = [int(sum(abs(solve(near(h), t)).sum() <= 10 + 1e-9 for t in S)) for h in (1, .5, .3, .2, .1, .05)]
# 小实验三：曲线也是箭头。一条曲线记成 1、x、x² 各几份
Y, y = col([1., 0, 0], [-1., 1, 0], [1., -2, 1]), np.array([1., -2, 1])      # 1、x − 1、(x − 1)²；和 (x − 1)²
O['曲线'] = [solve(Y, y).tolist(), solve(Y, [2, -1, .5]).tolist()]
for x in (-1, 0, .5, 2, 3): assert np.isclose(np.array([1, x, x * x]) @ y, (x - 1) ** 2)
O['秩和白给'] = [[M.shape[1], rank(M), null(M).shape[1]] for M in (D, P, F)];  assert all(x == y + w for x, y, w in O['秩和白给'])

if __name__ == '__main__':
    for k, v in O.items():
        if k in ('三支', '五支', '换成有用的'):
            print(k)
            for (o, t, s, f), M in v: print('   ', {'sub': f'第 {t + 1} 行减掉 {f:.4g} 份第 {s + 1} 行', 'swap': f'第 {t + 1}、{s + 1} 行对调', 'div': f'第 {t + 1} 行除以 {f:.4g}'}[o], np.round(M, 4).tolist())
        else: print(k, v)
