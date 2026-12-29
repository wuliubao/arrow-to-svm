"""第4层 换把尺子：页面上的数都从这儿对（tools/parity.js 拿页面里的 JS 逐个比）。"""
import math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from box import angle, dot, inv, norm, solve
from common import penguins, rng

O = {}
I2 = np.eye(2);  vec = lambda *v: np.array(v, float)
# 三种走法：横着竖着走，直着飞，斜着跨一格也算一步（只看最长的一边）
walk, fly, king = (lambda v: float(abs(v).sum())), (lambda v: norm(v)), (lambda v: float(abs(v).max()))
RULE = {'横竖': walk, '直飞': fly, '最长': king}

# 1 三把尺子
x = vec(3, 4)
O['到星星'] = [[r(v) for r in RULE.values()] for v in (x, vec(2, 1, 2), vec(-1.5, 2), vec(4, -4))];  assert O['到星星'][:2] == [[7, 5, 4], [5, 3, 2]]
turn = lambda t: vec(math.cos(math.radians(t)), math.sin(math.radians(t)))
O['一步远'] = [[1 / r(turn(t)) for t in (0, 30, 45, 90, 200)] for r in RULE.values()]      # 往这个方向走多远，量出来正好 1 步
def king_way(v):                                             # 先斜着跨，再直着走
    m = min(abs(v));  a = np.sign(v) * m;  return [a.tolist(), (v - a).tolist()]
O['斜着跨'] = [king_way(x), king_way(vec(-1.5, 2))]
f = rng(5);  ran = lambda n, k=6: np.array([f() * k - k / 2 for _ in range(n)])
for _ in range(300):                                         # 三条规矩：放大几倍就长几倍，绕路不会更近，除了原点都大于 0
    n = 2 + int(f() * 4);  p, q, k = ran(n), ran(n), f() * 6 - 3
    for r in RULE.values(): assert np.isclose(r(k * p), abs(k) * r(p)) and r(p + q) <= r(p) + r(q) + 1e-12 and r(p) > 0
    assert king(p) <= fly(p) + 1e-12 and fly(p) <= walk(p) + 1e-12      # 一样的地方，横竖走最远，只看最长的最近
# 2 点积
y = vec(2, -1);  O['点积'] = [dot(x, x), norm(x), dot(x, y), dot(y, x), dot(x, vec(4, -3)), dot(x + y, vec(1, 2)), dot(x, vec(1, 2)) + dot(y, vec(1, 2))]
assert O['点积'][:5] == [25, 5, 2, 2, 0]
# 3 中间塞一块矩阵
M = np.diag([3., 1]);  O['塞一块'] = [dot(x, x, M), norm(x, M), norm(vec(1, 0), M), norm(vec(0, 1), M), dot(x, y, M), dot(y, x, M)]
knob = lambda a, b, c: vec([a, c], [c, b]);  O['拧一拧'] = [[a, b, c, norm(x, knob(a, b, c)), dot(x, y, knob(a, b, c))] for a, b, c in ((1, 1, 0), (3, 1, 0), (1, 1, .5), (2, 3, -.9), (4, 1, .9))]
O['圈有多远'] = [[1 / norm(turn(t), W) for t in (0, 30, 45, 90, 135)] for W in (M, knob(2, 3, -.9))]
# 4 谁能当尺子：[[1, c], [c, 1]]
sad = lambda c: vec([1, c], [c, 1]);  u, w = vec(1, 1), vec(1, -1)
piv = lambda W: [float(W[0, 0]), float(W[1, 1] - W[1, 0] / W[0, 0] * W[0, 1])]      # 第1层往下消，打头的两个数
O['斜着的那一格'] = [[c, dot(u, u, sad(c)), dot(w, w, sad(c)), *piv(sad(c)), min(dot(turn(t), turn(t), sad(c)) for t in range(0, 180, 5))] for c in (-1.5, -1, 0, .5, 1, 1.5, 2)]
assert O['斜着的那一格'][-1][2] == -2 and all((min(q[3:5]) > 1e-9) == (q[5] > 1e-9) for q in O['斜着的那一格'])      # 打头的数全是正的，正好就是量谁都大于 0
for _ in range(300):
    c, v = f() * 4 - 2, ran(2);  assert np.isclose(dot(v, v, sad(c)), (v[0] + c * v[1]) ** 2 + (1 - c * c) * v[1] ** 2)      # 配成两个平方
W = vec([1, 1], [0, 1]);  O['不对称'] = [dot(vec(1, 0), vec(0, 1), W), dot(vec(0, 1), vec(1, 0), W)];  assert O['不对称'] == [1, 0]      # 你量我、我量你，不一样
# 5 拉歪的格子就是一把尺子：M 是 A 的几列两两点一下
GRID = {'拉歪': vec([2, -1], [1, 1]), '横着拉长': np.diag([math.sqrt(3), 1]), '转': vec([0, -1], [1, 0]), '压扁': vec([1, -1], [1, -1])};  s = vec(2, 1)
O['拉格子'] = [[(A.T @ A).tolist(), (A @ s).tolist(), norm(s, A.T @ A), norm(A @ s)] for A in GRID.values()]
assert np.allclose(O['拉格子'][0][0], [[5, -1], [-1, 2]]) and np.allclose(O['拉格子'][2][0], I2) and all(np.isclose(a, b) for *_, a, b in O['拉格子'])
O['压扁量不出'] = [float(dot(u, u, GRID['压扁'].T @ GRID['压扁'])), piv(GRID['压扁'].T @ GRID['压扁'])];  assert O['压扁量不出'] == [0, [2, 0]]
def pull(W):                                                 # 反过来：给一把尺子，找一块能把格子拉成它的（往右那根轴不拐弯）
    a = math.sqrt(W[0, 0]);  return vec([a, W[0, 1] / a], [0, math.sqrt(W[1, 1] - W[0, 1] ** 2 / W[0, 0])])
for W in (M, knob(2, 3, -.9), GRID['拉歪'].T @ GRID['拉歪']): assert np.allclose(pull(W).T @ pull(W), W)
O['找回来'] = [pull(W).tolist() for W in (M, knob(2, 3, -.9), GRID['拉歪'].T @ GRID['拉歪'])]
# 6 三只企鹅：鳍长、体重
P = np.array(penguins());  X = P[:, 2:];  N = len(X);  mu, d = X.mean(0), X - X.mean(0);  S = d.T @ d / N;  sd = np.sqrt(np.diag(S))
WHO = [251, 38, 83];  a, b, c = X[WHO];  O['企鹅'] = [N, *P[WHO].tolist()]
O['散开'] = [mu.tolist(), sd.tolist(), S.tolist(), float(S[0, 1] / sd[0] / sd[1])]
RUL = [I2, np.diag(1 / sd ** 2), inv(S)];  three = lambda W, q: [norm(q[0] - q[1], W), norm(q[0] - q[2], W), norm(q[1] - q[2], W)]
O['多远'] = [three(W, (a, b, c)) for W in RUL];  O['最像的'] = [int(np.argmin(q)) for q in O['多远']];  assert O['最像的'] == [0, 2, 1]
d4 = P - P.mean(0);  S4 = d4.T @ d4 / N;  O['四个尺寸'] = [three(W, P[WHO]) for W in (np.eye(4), np.diag(1 / np.diag(S4)), inv(S4))];  assert [int(np.argmin(q)) for q in O['四个尺寸']] == [0, 2, 1]
r = O['散开'][3];  g = math.sqrt(1 - r * r);  DRAW = [I2, np.diag(1 / sd), vec([1 / sd[0], 0], [-r / sd[0] / g, 1 / sd[1] / g])]      # 照尺子重画：画出来多长，就是量出来多远
for W, A in zip(RUL, DRAW): assert np.allclose(A.T @ A, W, rtol=1e-9) and np.allclose(three(I2, [A @ q for q in (a, b, c)]), three(W, (a, b, c)))
O['重画'] = [[(A @ (q - mu)).tolist() for q in (a, b, c)] for A in DRAW]
far = np.array([norm(q, RUL[2]) for q in d]);  O['乙怪不怪'] = [float(far[WHO[1]]), int((far > far[WHO[1]]).sum()), float(far[WHO[0]]), float(far[WHO[2]])]      # 离整群的中心多远，比它还怪的有几只
O['照鳍长该有多重'] = [float(mu[1] + S[0, 1] / S[0, 0] * (q[0] - mu[0])) for q in (a, b, c)];  O['换个距离'] = [norm(a - b, RUL[2]), norm(b - a, RUL[2]), norm(a - a, RUL[2])]
# 7 夹角
p = vec(3, 1);  O['夹角'] = [[dot(p, q), norm(q), angle(p, q)] for q in (vec(3, 1), vec(1, 3), vec(-1, 3), vec(-3, 1), vec(-3, -1), vec(2, 6))]
assert np.isclose(O['夹角'][1][2], O['夹角'][5][2]) and O['夹角'][5][0] == 2 * O['夹角'][1][0]      # 拉长一倍，点积翻倍，夹角没变
for _ in range(300):                                         # 柯西–施瓦茨：点积再大，大不过两支的长短相乘
    A, q1, q2 = np.array([ran(3) for _ in range(3)]), ran(3), ran(3);  W = A.T @ A + .1 * np.eye(3);  assert abs(dot(q1, q2, W)) <= norm(q1, W) * norm(q2, W) + 1e-9
# 8 垂直也跟着尺子走
O['变了几度'] = [[k, angle(u, w, np.diag([k, 1.]))] for k in (.25, 1, 2, 3, 4)];  assert np.isclose(O['变了几度'][3][1], 60) and np.isclose(O['变了几度'][1][1], 90)
O['这把尺子下的垂直'] = [dot(u, vec(1, -3), M), angle(u, vec(1, -3)), norm(u, M), norm(w, M), dot(u, w, M)];  assert np.isclose(angle(u, vec(1, -3), M), 90) and O['这把尺子下的垂直'][2:] == [2, 2, 2]
A = GRID['横着拉长'];  assert np.isclose(angle(A @ u, A @ w), 60)
# 小实验一：平行四边形，两条对角线的平方加起来，等不等于四条边的平方加起来
e, h = vec(3, 1), vec(1, 2);  four = lambda r, a, b: [r(a + b) ** 2, r(a - b) ** 2, r(a) ** 2, r(b) ** 2]
O['平行四边形'] = [four(r, e, h) for r in (walk, fly, king, lambda v: norm(v, M))];  same = lambda q: np.isclose(q[0] + q[1], 2 * (q[2] + q[3]))
assert [bool(same(q)) for q in O['平行四边形']] == [False, True, False, True]
O['倒推点积'] = [(q[0] - q[1]) / 4 for q in O['平行四边形']];  assert np.isclose(O['倒推点积'][1], dot(e, h)) and np.isclose(O['倒推点积'][3], dot(e, h, M))
cnt = [0, 0, 0]
for _ in range(1000):                                        # 随便抓 1,000 个平行四边形，对得上的有几个
    a1, a2 = ran(2), ran(2)
    for j, r in enumerate(RULE.values()): cnt[j] += int(abs((q := four(r, a1, a2))[0] + q[1] - 2 * q[2] - 2 * q[3]) < 1e-9)
O['随便抓一千个'] = cnt;  assert cnt[1] == 1000
# 小实验二：随便两支箭头夹几度。离一支箭头 t 度的方向排成一圈，圈的半径是 sin t，所以 t 度的有 sin(t) 的 d − 2 次方那么多
def middle(d, keep=.95, m=20000):                            # 中间 95% 落在哪两个角度之间
    t = np.linspace(0, math.pi, m + 1);  g = np.sin(t) ** (d - 2);  g[0] = g[-1] = 1. if d == 2 else 0.;  c = np.concatenate([[0], np.cumsum((g[1:] + g[:-1]) / 2)]);  c /= c[-1]
    return [float(np.degrees(np.interp(q, c, t))) for q in ((1 - keep) / 2, (1 + keep) / 2)]
O['多半几度'] = [[d, *middle(d)] for d in (2, 3, 10, 100, 1000)];  assert np.isclose(O['多半几度'][0][1], 4.5) and np.isclose(O['多半几度'][1][1], math.degrees(math.acos(.95)), atol=1e-4)
def gauss2(r):
    a = 0
    while not a: a = r()
    return math.sqrt(-2 * math.log(a)) * math.cos(2 * math.pi * r())
def fan(d, n=300, seed=8):                                   # 真抽 n 对，看夹几度
    r = rng(seed + d);  return [angle(np.array([gauss2(r) for _ in range(d)]), np.array([gauss2(r) for _ in range(d)])) for _ in range(n)]
FAN = {d: fan(d) for d in (2, 3, 10, 100, 1000)}
O['真抽三百对'] = [[d, min(v), max(v), sum(v) / 300, sum(abs(q - 90) < 10 for q in v)] for d, v in FAN.items()]
# 小实验三：抄近路不会更远。绕到哪儿都不算绕路，是哪一片
A0, B0, via = vec(-3, -1), vec(3, 2), vec(-1, 3)
O['绕过去'] = [[r(B0 - A0), r(via - A0) + r(B0 - via)] for r in RULE.values()];  assert all(b >= a for a, b in O['绕过去'])
def free(A, B):                                              # 横竖走：整个方框；直着飞：只有那条线；最长边：斜着摆的方框
    d = B - A;  g = np.sign(d) + (d == 0);  L = max(abs(d));  s = min(abs(d));  k = (L + s) / 2;  z = (L - s) / 2;  i = int(abs(d[1]) > abs(d[0]))
    m, n = (vec(g[0], 0), vec(0, g[1])) if i == 0 else (vec(0, g[1]), vec(g[0], 0));  return [A.tolist(), (A + k * (m + n)).tolist(), B.tolist(), (A + z * (m - n)).tolist()]
O['不算绕路'] = free(A0, B0)
for q in map(np.array, O['不算绕路']): assert np.isclose(king(q - A0) + king(B0 - q), king(B0 - A0))
for _ in range(2000):                                        # 方框里头的都不绕，外头的都绕
    q = ran(2, 9);  T = np.array(O['不算绕路']);  E1, E2 = T[1] - T[0], T[3] - T[0];  l = solve(np.column_stack([E1, E2]), q - A0);  inside = min(l) >= 1e-9 and max(l) <= 1 - 1e-9
    assert (king(q - A0) + king(B0 - q) <= king(B0 - A0) + 1e-9) == inside and (walk(q - A0) + walk(B0 - q) <= walk(B0 - A0) + 1e-9) == bool((q >= A0).all() and (q <= B0).all())

if __name__ == '__main__':
    for k, v in O.items(): print(k, v)
