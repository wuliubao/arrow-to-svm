"""第3层 拉歪的格子：页面上的数都从这儿对（tools/parity.js 拿页面里的 JS 逐个比）。"""
import itertools, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from box import change, combine, norm, null, rank, rref, solve
from common import rng

O = {}
col = lambda *v: np.column_stack([np.array(q, float) for q in v])
a, b = np.array([2., 1, 0]), np.array([-1., 1, 1])           # 第0层那两支
c, d = np.array([1., 2, 1]), np.array([0., 1, 2])            # 三号：白给的，和翘出去的
D, P = col(a, b, c), col(a, b, d)
n = np.array([1., -2, 3])                                    # 平面 x − 2y + 3z = 0
G = np.array(list(itertools.product(range(-2, 3), repeat=3)), float)      # 一整块格子，125 个格点
places = lambda M: len({tuple(np.round(M @ g, 9) + 0.) for g in G})       # 落在几处

# 1 列就是落脚点：平地上动一下手
M = np.array([[2., -1], [1, 1]]);  x = np.array([2., 1])
O['落脚点'] = [(M @ v).tolist() for v in ([1, 0], [0, 1], x)];  assert np.allclose(M @ x, 2 * M[:, 0] + M[:, 1])
O['半路上'] = [((1 - t) * x + t * M @ x).tolist() for t in (.25, .5, .75)]
u, v, k = np.array([1., 1]), np.array([1., 0]), -1.5
O['线性'] = [[(M @ (u + v)).tolist(), (M @ u + M @ v).tolist()], [(M @ (k * u)).tolist(), (k * (M @ u)).tolist()]]
f = rng(3)
for _ in range(200):                                         # 随便抽两处、随便放大几倍，都守规矩
    p, q, s = np.array([f() * 6 - 3, f() * 6 - 3]), np.array([f() * 6 - 3, f() * 6 - 3]), f() * 6 - 3
    assert np.allclose(M @ (p + s * q), M @ p + s * (M @ q))
BAD = {'弯了': lambda v: np.array([v[0], v[1] + v[0] ** 2 / 4]), '近大远小': lambda v: np.array(v) / (1 + v[1] / 6), '挪走了': lambda v: np.array([v[0] + 2, v[1] + 1])}
O['不算'] = [[g(u + v).tolist(), (g(u) + g(v)).tolist(), (g(np.zeros(2)) + 0.).tolist()] for g in BAD.values()]
assert all(not np.allclose(l, r) for l, r, _ in O['不算'])
mid = lambda g, p, q: float(norm(g((p + q) / 2) - (g(p) + g(q)) / 2))      # 一条线段的正中间，还落在正中间吗
O['正中间'] = [mid(g, np.array([-2., 1]), np.array([2., 1])) for g in BAD.values()] + [mid(g, np.array([1., -2]), np.array([1., 2])) for g in BAD.values()]
# 2 连着动两次：后动手的写在左边
rot = lambda t: np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]])
MOVE = {'拉长': np.array([[2., 0], [0, 1]]), '转': np.array([[0., -1], [1, 0]]), '斜推': np.array([[1., 1], [0, 1]]), '翻面': np.array([[1., 0], [0, -1]])}
O['两次'] = [[(B @ A).tolist(), int(np.allclose(A @ B, B @ A))] for A in MOVE.values() for B in MOVE.values()]
A, B = MOVE['拉长'], MOVE['转'];  assert np.allclose(B @ A, [[0, -1], [2, 0]]) and np.allclose(A @ B, [[0, -2], [1, 0]])
O['落点'] = [(B @ A @ [2, 1]).tolist(), (A @ B @ [2, 1]).tolist()]
O['平地上转两次'] = [(rot(.7) @ rot(1.1)).tolist(), (rot(1.1) @ rot(.7)).tolist()];  assert np.allclose(*O['平地上转两次'])
# 3 换一组基看：绕着 (2, 1) 翻个面
F, B1, B2, s = np.array([[.6, .8], [.8, -.6]]), col([2, 1], [-1, 2]), col([1, 1], [-1, 0]), np.array([3., -1])
O['换基'] = [change(F, W).tolist() for W in (np.eye(2), B1, B2)];  assert np.allclose(change(F, B1), np.diag([1, -1]))
O['同一颗星'] = [[solve(W, s).tolist(), solve(W, F @ s).tolist()] for W in (np.eye(2), B1, B2)]
for W in (B1, B2): assert np.allclose(change(F, W) @ solve(W, s), solve(W, F @ s))
O['各用各的基'] = solve(F @ B1, F @ B1).tolist()                # 出去的那组基取成落脚点，写出来就是对角线全 1
tr = lambda W: float(np.trace(W));  O['换来换去不变的'] = [[rank(change(F, W)), round(tr(change(F, W)), 12) + 0.] for W in (np.eye(2), B1, B2)]
# 4 压扁：125 个格点落在几处，和三号离平面多远
O['落在几处'] = [places(D), places(P)];  assert O['落在几处'] == [61, 125]
O['都在平面上'] = float(abs(G @ D.T @ n).max());  assert O['都在平面上'] == 0
O['三号躺下来'] = [[t, float(n @ ((1 - t) * d + t * c) / norm(n)), places(col(a, b, (1 - t) * d + t * c))] for t in (0, .25, .5, .75, 1)]
# 5 丢了什么：沿着 (1, 1, −1) 的全压到原点；差一截核的，落在一起
z = -null(D)[:, 0] + 0.;  O['核'] = z.tolist();  assert np.allclose(z, [1, 1, -1]) and np.allclose(D @ z, 0) and null(P).shape == (3, 0)
g, h = np.array([2., 1, 0]), np.array([1., 0, 1]);  O['掉在一起'] = [(D @ g).tolist(), (D @ h).tolist(), (g - h).tolist()];  assert np.allclose(g - h, z)
line = lambda q: tuple((q + min((2 - q[0]), (2 - q[1]), (q[2] + 2)) * z).tolist())      # 沿着核走到头，同一根线上的都走到同一处
cnt = {}
for q in G: cnt[line(q)] = cnt.get(line(q), 0) + 1
O['一根一根'] = [[m, sum(w == m for w in cnt.values())] for m in (5, 4, 3, 2, 1)];  assert len(cnt) == 61 and sum(m * w for m, w in O['一根一根']) == 125
# 6 进来几维 = 留下几维 + 丢掉几维
BOX = {'翘出去的': P, '白给的': D, '压到平地上': np.array([[1., 0, 1], [0, 1, 1]]), '平地铺到天上': col(a, b), '压成一条线': col(a, -a, 0 * a)}
O['留下和丢掉'] = [[W.shape[1], rank(W), null(W).shape[1], int(null(W).shape[1] == 0), int(rank(W) == W.shape[0])] for W in BOX.values()]
assert all(i == r + l for i, r, l, _, _ in O['留下和丢掉'])
O['各落在几处'] = [len({tuple(np.round(W @ np.array(v, float), 9) + 0.) for v in itertools.product(range(-2, 3), repeat=W.shape[1])}) for W in BOX.values()]
O['各丢了哪个方向'] = [(null(W).T + 0.).tolist() for W in BOX.values()]
f = rng(4)
for _ in range(300):                                         # 随便多宽多高、里面有没有白给的，都是这个数
    m_, n_, r_ = 1 + int(f() * 5), 1 + int(f() * 5), 1 + int(f() * 3)
    W = np.array([[f() * 4 - 2 for _ in range(r_)] for _ in range(m_)]) @ np.array([[f() * 4 - 2 for _ in range(n_)] for _ in range(r_)])
    assert rank(W) + null(W).shape[1] == n_ and np.allclose(W @ null(W), 0)
# 7 平面不过原点：从 (0, 0, 2) 出发，再按一号、二号走
p0, y = np.array([0., 0, 2]), lambda l: np.array([0., 0, 2]) + l[0] * a + l[1] * b
q1, q2 = y([1, 1]), y([-1, .5]);  O['搬高的平面'] = [q1.tolist(), q2.tolist(), [float(n @ w) for w in (p0, q1, q2, q1 + q2, q1 - q2, (q1 + q2) / 2)]]
assert O['搬高的平面'][2] == [6, 6, 6, 12, 0, 6]
p1 = np.array([3., 0, 1]);  O['换个落脚点'] = [float(n @ p1), rref(col(a, b, q1 - p1))[0][:2, 2].tolist()];  assert np.allclose(p1 + col(a, b) @ O['换个落脚点'][1], q1)
O['方程的解'] = [(g + t * z).tolist() for t in (-1, 0, 1, 2)];  assert all(np.allclose(D @ w, D @ g) for w in np.array(O['方程的解']))      # 一个解加上核：一条不过原点的直线
# 8 搬家得另外加一支箭头
t = np.array([2., -1]);  move = lambda W, w: (lambda v: W @ v + w)
O['搬家'] = [(move(M, t)(np.array(v, float)) + 0.).tolist() for v in ([0, 0], [1, 0], [0, 1], [2, 1])]
O['先搬再拉'] = [(M @ t).tolist(), (M @ (x + t)).tolist(), (M @ x + M @ t).tolist()]
M2, t2 = MOVE['转'], np.array([0., 1]);  O['两次搬家'] = [(M2 @ M).tolist(), (M2 @ t + t2).tolist(), move(M2, t2)(move(M, t)(x)).tolist()]
assert np.allclose(O['两次搬家'][2], move(M2 @ M, M2 @ t + t2)(x))
# 小实验一：绕往前那根轴转，再绕往上那根轴转；换个先后
ry = lambda t: np.array([[math.cos(t), 0, math.sin(t)], [0, 1, 0], [-math.sin(t), 0, math.cos(t)]])      # 低头：往右的去了往下
rz = lambda t: np.array([[math.cos(t), math.sin(t), 0], [-math.sin(t), math.cos(t), 0], [0, 0, 1]])      # 往右拐：往右的去了往后
nose = lambda t: [rz(t) @ ry(t) @ [1, 0, 0], ry(t) @ rz(t) @ [1, 0, 0]]
O['船头'] = [(w.round(12) + 0.).tolist() for w in nose(math.pi / 2)];  assert O['船头'] == [[0, 0, -1], [0, -1, 0]]
def apart(g):                                                 # 两艘船摆的样子差几度：从一艘转到另一艘，最少转多少
    t = math.radians(g);  W = (rz(t) @ ry(t)).T @ (ry(t) @ rz(t))
    return math.degrees(math.atan2(norm(np.array([W[2, 1] - W[1, 2], W[0, 2] - W[2, 0], W[1, 0] - W[0, 1]])) / 2, (np.trace(W) - 1) / 2))
O['差几度'] = [[g, apart(g)] for g in (1, 5, 10, 20, 30, 45, 60, 90)]
# 小实验二：先压到地上，再沿着斜的方向压一次。斜的方向正好躺在地里，就只剩一条线
flat, ex = np.diag([1., 1, 0]), lambda g: np.array([math.cos(math.radians(g)), 0, math.sin(math.radians(g))])
press = lambda g: np.eye(3) - np.outer(ex(g), ex(g))
O['两次半扁'] = [[g, rank(press(g)), rank(press(g) @ flat), norm(press(g) @ flat @ [1., 0, 0])] for g in (90, 60, 45, 30, 10, 1, 0)]
assert [q[2] for q in O['两次半扁']] == [2, 2, 2, 2, 2, 2, 1] and all(q[1] == 2 for q in O['两次半扁'])
for g in (60, 30, 10): assert np.isclose(norm(press(g) @ flat @ [1., 0, 0]), math.sin(math.radians(g)))      # 还剩多宽
# 小实验三：多记一个永远是 1 的数，搬家就成了一块矩阵
big = lambda W, w: np.vstack([col(W, w), [0, 0, 1]])
H = big(np.eye(2), [2, 1]);  O['写成一块'] = [(H @ v).tolist() for v in ([0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 1, 1])]
O['两块一乘'] = (big(M2, t2) @ big(M, t)).tolist();  assert np.allclose(O['两块一乘'], big(M2 @ M, M2 @ t + t2))

if __name__ == '__main__':
    for k, v in O.items(): print(k, v)
