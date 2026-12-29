# 从一支箭头到支持向量机

一套用 three.js 做的机器学习数学交互课，照着 Deisenroth、Faisal、Ong 的《机器学习的数学基础》（*Mathematics for Machine Learning*）一章一章往下走。做给想弄懂机器学习、一看公式就卡住的人看。每一层对着书里的几节，只回答一个问题；画面能转、能拖、能拉，数、公式和代码跟着一起变。

在线看：https://wuliubao.github.io/arrow-to-svm/

一头一尾是同一样东西：第0层只有一支箭头，第21层从 274 只企鹅里剩下 3 支撑着路的箭头，它们的名字就叫支持向量。

每一层还拆开一件工具：`solve`、`det`、`eigh`、`svd` 这些平时直接调用的函数，自己写一遍，放进工具箱，后面的层拿前面写好的用。

## 目录

| 层 | 页面 | 书里的节 | 这一层讲什么 |
| --- | --- | --- | --- |
| 第0层 | [一支箭头](https://wuliubao.github.io/arrow-to-svm/layer0-arrow.html) | 1.1、2.1 | 开一艘小飞船，用两三支箭头去够一颗星，各开几份才停得上去。一列一列看是接箭头，一行一行看是找交点；有的正好一个解，有的没有，有的数不完，不会有正好两个的 |
| 第1层 | [倒着找](https://wuliubao.github.io/arrow-to-svm/layer1-solve.html) | 2.2、2.3 | 拿一行减掉几份另一行，墙上消一个数，平面就绕着答案转一下，七刀下来，答案自己站在墙上。没有解的，消到底剩一行 0 = 4/3；数不完的，有一个旋钮随便拧；右边贴三颗星一起消，留下来的就是逆矩阵。20 个未知数，消元 3,060 次乘除，一项一项展开要算 2,782 年 |

全书 70 节，51 节做成 22 层；另外 19 节[《从一枚硬币到概率图》](https://wuliubao.github.io/coin-to-graph/)讲过，不重做，链接直接落到那一层、那一步。完整的路线和每一层的设计在 [docs/plan.md](docs/plan.md)。

只参照这本书讲的范围和先后。文字、画面、例子、推导和代码是重新写的，没有用书里的图、例子和习题。书可以在 [mml-book.github.io](https://mml-book.github.io/) 看。

## 风格和组件库

四个库都在 [wuliubao/skills](https://github.com/wuliubao/skills) 仓库，页面直接引用那边的文件，版本写在地址里，这个仓库里不放拷贝：

- `nnviz`：正在算。星空、方块墙、标签、分步讲解、公式和代码面板。
- `mvworld`：摆上台面。石台、石板图。
- `pleintoon`：主角的动画画法。飞船和开船的企鹅。
- `wireframe`：空间的格子，被拉成了什么样。第3层开始用。

换版本的办法见 [skills 仓库的说明](https://github.com/wuliubao/skills#组件库的地址)。

一页课的骨架是 `pgviz`，在[《从一枚硬币到概率图》的仓库](https://github.com/wuliubao/coin-to-graph)里，也是直接引用，地址固定在一次提交上，那边再怎么改，这里的页面都不会变。

`vecviz/` 是这套课新做的零件：有格子有刻度的空间、一份一个环的箭头、一堆平面和它们的交线、转盘、飞船、星星、能一刀一刀消的数字墙、推导板、工具箱条。`vecviz/route.js` 是整条路线，每页和首页共用。

## 本地运行

不需要构建。双击 HTML 文件就能看，也可以在仓库目录里起一个静态服务器：

```bash
python3 -m http.server 8000
```

然后打开 http://localhost:8000 。页面会从 CDN 加载 three.js r128、KaTeX 0.16.9、上面几个库和 Google 字体，需要联网。

## 参考实现

`ref/` 里是每一层的 Python 参考实现。随机数和页面里的 `NV.rng` 一模一样（mulberry32），页面的 JS 逐行照着写，逐个对数：第0层比了 85 个，第1层 669 个，最大差 2 × 10⁻¹⁴。代码面板里的 Python 也一段段抄出来真的跑过。`ref/box.py` 是工具箱，一层拆开一件，不碰 `np.linalg`。

```bash
cd ref
python layer0.py     # 第0层：接箭头，找交点，没有解差多少，数不完的解，随便编一万个方程组，差一点点就平行
python layer1.py     # 第1层：两面墙相乘，一刀一刀消，没有解，数不完的解，逆矩阵，打头的数太小，各要乘除几次，一趟一趟凑
python test_box.py   # 拿随机数把工具箱里的每一件和 NumPy、SciPy 对一遍
```

需要 NumPy，`test_box.py` 还要 SciPy。检查页面用的脚本在 [tools/](tools/README.md)。
