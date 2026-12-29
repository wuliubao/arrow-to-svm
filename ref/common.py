"""几层都用的小工具。随机数和 nnviz.js 的 NV.rng、NV.gauss 一模一样（mulberry32 加 Box-Muller），
所以页面上抽到的，和这里抽到的是同一批。"""
import csv, io, math, os, urllib.request

M = 0xffffffff
def imul(a, b): return (a * b) & M

def rng(seed):                      # NV.rng：给一个种子，返回一个每次吐出 0 到 1 之间小数的函数
    s = [int(seed) & M]
    def f():
        s[0] = (s[0] + 0x6D2B79F5) & M
        t = s[0]
        t = imul(t ^ (t >> 15), 1 | t)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & M) ^ t
        return ((t ^ (t >> 14)) & M) / 4294967296
    return f

def gauss(r):                       # NV.gauss：标准正态
    u = 0
    while not u: u = r()
    return math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * r())

def pick(r, n, k):                  # PG.pick：n 个里不放回地抽 k 个
    a = list(range(n))
    for i in range(k):
        j = i + int(r() * (n - i))
        a[i], a[j] = a[j], a[i]
    return a[:k]

# 四个尺寸都量到的 342 只企鹅：嘴长、嘴厚、鳍长（毫米），体重（克）。数据在硬币课的仓库里，旁边有一份就读旁边的，没有就上网取
def penguins():
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'coin-to-graph', 'data', 'penguins.csv')
    t = open(f, encoding='utf-8').read() if os.path.exists(f) else urllib.request.urlopen('https://wuliubao.github.io/coin-to-graph/data/penguins.csv').read().decode()
    k = ['bill_length_mm', 'bill_depth_mm', 'flipper_length_mm', 'body_mass_g']
    return [[float(r[q]) for q in k] for r in csv.DictReader(io.StringIO(t)) if r[k[3]] != 'NA']
