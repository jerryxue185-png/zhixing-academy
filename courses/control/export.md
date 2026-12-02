# 自动驾驶控制算法 · 12 讲

> Course 03 · 控制算法 — 11 / 12 🎉 完结

> 本文件由学习站自动导出（node build-exports.mjs），公式为 LaTeX 源码（$...$），建议用 Typora / Obsidian 阅读；交互动图为静态截图，完整动画请访问网页版。

---

## 目录

1. [01 · 第一讲：课程概览与研究态度](#第一讲-课程概览与研究态度)
2. [02 · 第二讲：控制的前提与运动学方程](#第二讲-控制的前提与运动学方程)
3. [03 · 第三讲：轮胎侧偏与二自由度动力学方程](#第三讲-轮胎侧偏与二自由度动力学方程)
4. [04 · 第四讲：横向误差模型](#第四讲-横向误差模型)
5. [05 · 第五讲：离散化与 LQR 求解](#第五讲-离散化与-lqr-求解)
6. [06 · 第六讲：前馈控制](#第六讲-前馈控制)
7. [07 · 第七讲：匹配点与误差计算](#第七讲-匹配点与误差计算)
8. [08 · 第八讲：完整算法综合](#第八讲-完整算法综合)
9. [09 · 第九讲：纵向控制开篇](#第九讲-纵向控制开篇)
10. [10 · 第十讲：油门标定表](#第十讲-油门标定表)
11. [12 · 第十二讲（完结）：规划接口](#第十二讲-完结-规划接口)

---


---

# 课程概览：控制在自动驾驶中的位置

*开篇第一讲只有一页板书，却是整门课的"总纲"：控制在感知 → 决策 → 规划 → 控制链条中的位置、与其他模块的难度对比、课程会用到的工具与资料，以及老王反复强调的研究态度——**谨慎、批判、怀疑，不迷信任何权威**。*

`课程地图` · `研究态度` · `工具与资料`

## 控制在自动驾驶链路中的位置

自动驾驶技术链按顺序分四段：**感知 → 决策 → 路径规划 → 控制**。这条链的难度分布并不均匀：

- **感知（难）**：三条技术路线——基于视觉（代表：特斯拉）、基于激光雷达、以及**激光 + 高精地图融合**。路线之争至今没有定论，是链路上第一个"难"。
- **决策（难）**：行为决策面对的是不确定环境与交互博弈，是链路上第二个"难"（这两讲内容详见学习站 Course 01 / 02）。
- **路径规划**：承上启下，把决策意图变成几何上可执行的轨迹。
- **控制（难：相对较成熟）**：链条的最后一环，也是本课程的主角——方法体系已经相当成熟，**PID、LQR、MPC** 三大类算法构成了工业界的主流工具箱。

一个容易被忽略的工程现实：**芯片计算速度**。控制算法跑在车端，车载芯片不能像台式机那样堆算力——工作环境（温度、振动、供电）极为恶劣，算力、功耗、可靠性三者互相牵制，算法的实时性约束从第一天就要考虑。

## 研究态度与工程现实

老王在第一讲用红色板书反复强调一句话：**请用谨慎、批判、怀疑的态度去研究自动驾驶的相关资料文献**。理由很直接——

为什么要有怀疑精神

新技术往往带有模糊和争议，自动驾驶是新技术，也不能避免。教材会出错（后面列的参考书就被老王直接标注"很多错误"）、论文会夸大、大牛也会翻车——资料只是线索，不是结论。

所以这门课的学习姿态是：**不迷信大牛，不迷信权威，不迷信论文与书；要自信，要勇敢，勇于探索**。每一讲推导都自己过一遍，每一个结论都问一句"为什么"——这也是整个学习站整理笔记的基本原则。

## 工具、软件与资料

课程涉及的工具链与参考资料如下（都建议动手装一遍、翻一遍）：

- **检索工具**：Google、GitHub——找代码、找开源实现、追 issue 的基本盘。
- **软件**：MATLAB（2018a，课程推导与仿真）、Carsim 2016（车辆动力学仿真）、ROS + Linux（车端软件框架与开发环境）。
- **参考书一**：《无人驾驶车辆模型预测控制》龚建伟（第二版）——MPC 主线参考（老王批注：很多错误，阅读时要带着批判眼光）。
- **参考书二**：《车辆动力学及控制》⇒ *Vehicle Dynamics and Control*（R. Rajamani）——车辆动力学建模的权威教材。
- **开源系统**：百度 Apollo——工业界完整答案，课程多处会对照它的实现。

![第一讲板书原页](./ct01-overview/assets/ct01-board.png)

*第一讲板书原页：自动驾驶技术链（感知 → 决策 → 路径规划 → 控制）、工具软件、参考书与研究态度。*

## 本讲小结

- 自动驾驶 = 感知 → 决策 → 路径规划 → 控制；感知与决策"难"，**控制相对成熟**（PID / LQR / MPC）。
- 车载芯片算力受限、环境恶劣——**实时性**是控制算法的硬约束。
- 学习态度：谨慎、批判、怀疑；不迷信大牛 / 权威 / 论文与书，勇于探索。
- 工具链：Google / GitHub / MATLAB / Carsim / ROS / Linux；参考书：龚建伟《无人驾驶车辆模型预测控制》（多错误，批判读）与 Rajamani《Vehicle Dynamics and Control》；对照百度 Apollo。


---

# 控制的前提：路径、坐标系与运动学方程

*控制的**前提是路径规划**——本讲默认它已经存在。先看控制拿到的输入与要驱动的两条执行链（纵向 / 横向），再建立全课程的语言基础：三个坐标系、右手系约定、自行车模型与一组角度定义，最后完整推导车辆运动学方程并做低速简化。*

`纵向 / 横向执行链` · `三坐标系 + 右手系` · `自行车模型` · `运动学方程推导`

## 控制的前提与两条执行链

**控制的前提是路径规划——本讲默认已有路径规划**。规划模块吐出一条路径（几何曲线），控制模块的职责是让车沿着它走。从执行器往回倒推，控制实际上分两条链：

- **纵向控制**：油门 / 刹车 ⇒ 力 ⇒ 加速度 ⇒ 速度 ⇒ 位置。控的是"沿路走多快、走到哪"。
- **横向控制**：方向盘 ⇒ 前轮转角 ⇒ 横向位移 ⇒ 航向角。控的是"贴不贴线、朝向对不对"。

记住这个分解——后面所有算法（PID、LQR、MPC）本质上都在这两条链上做文章：纵向控 $v$ 与 $s$，横向控 $l$ 与航向。板书里"路径"是一条无时间的几何曲线；一旦叠加时间信息（每个点带到达时刻），它才成为可被纵向链跟踪的轨迹。

![第二讲板书第 1 页](./ct02-prerequisites/assets/ct02-p1.png)

*板书原页：控制的前提是路径规划；纵向（油门/刹车 → 位置）与横向（方向盘 → 航向角）两条执行链；三个坐标系一览。*

## 三个坐标系

同一辆车的位置，在三套坐标下有三种描述，控制算法会在这三套坐标之间反复横跳：

- **(X, Y) 绝对坐标系（大地坐标系）**：固定于大地，描述车"在地球上的哪里"。规划输出的路径通常在这套坐标里。
- **(x, y) 车身坐标系**：固定在车身上，随车一起转动。纵向速度 / 侧向速度、前轮转角等车辆状态天然在这套坐标里定义。
- **(τ, η) 自然坐标系（Frenet 坐标系）**：贴着参考路径建立——τ 沿路径方向（纵向偏差 $s$）、η 垂直路径（横向偏差 $l$）。"偏离参考线多少"只有在这套坐标里才说得清。

![第二讲板书第 2 页](./ct02-prerequisites/assets/ct02-p2.png)

*板书原页：右手系 / 左手系的多组对比（数学物理用右手系、计算机图形/视觉常用左手系）；车 ⇒ 一个轮子的自行车模型；横摆角 / 侧偏角 / 航向角 / 前后轮转角定义与速度分解；运动学模型 vs 动力学模型的建模分野与运动学模型几何图。*

## 右手系约定

坐标系的手性决定叉乘、旋转矩阵的符号，混用会出幽灵 bug。**本教程一律采用右手系**：

- **右手系判据**：右手拇指指向 Z 轴正方向时，食指指向 X 轴、中指指向 Y 轴——等价地，$\mathbf{x}\times\mathbf{y}=\mathbf{z}$。
- **数学、物理学：都是右手系**。课程所有推导（旋转矩阵、叉乘、横摆角方向）沿用此约定。
- **计算机图形 / 视觉：常用左手系**（屏幕坐标系 y 轴向下等历史原因）。对接视觉 / 图形输出的数据时要先确认手性，必要时翻一次符号。

## 自行车模型与角度定义

四轮车辆被简化成**自行车模型（bicycle model）**：左右两轮合并，只剩一个前轮和一个后轮，前轮转角 $\delta_f$、后轮转角 $\delta_r$，前后轴到质心的距离分别为 $a$、$b$，轴距 $L=a+b$。所有角度先分清"绝对还是车身"：

- **$\varphi$ 横摆角**：车的轴线与 X 轴的夹角（**绝对**坐标系）。
- **$\beta$ 质心侧偏角**：质心速度方向与车轴线的夹角（**车身**坐标系）——车"斜着走"的程度。
- **$\varphi+\beta$ 航向角**：质心速度方向与 X 轴的夹角（**绝对**坐标系）。
- **$\delta_f$ 前轮转角、$\delta_r$ 后轮转角**（**车身**坐标系）。
- **质心速度分解**：$v_x$ 纵向速度、$v_y$ 侧向速度；对应 $a_x$ 纵向加速度、$a_y$ 侧向加速度（车身坐标系）。
- **建模分野**：用**几何关系 + 微分方程**建出**运动学模型**；用**牛顿力学 + 微分方程**建出**动力学模型**。低速用运动学就够，高速必须上动力学（轮胎侧偏特性）。

## 运动学方程推导与低速简化

设转弯半径 $R$、瞬心为 O，对前后轴几何分别用**正弦定理**：

$$\frac{a}{\sin(\delta_f-\beta)}=\frac{R}{\sin\!\left(\tfrac{\pi}{2}-\delta_f\right)},\qquad\quad\frac{b}{\sin(\delta_r+\beta)}=\frac{R}{\sin\!\left(\tfrac{\pi}{2}-\delta_r\right)}$$

*板书推导起点：前轴 / 后轴三角形各对速度瞬心 O 张开，用正弦定理联系边长与转角。*

分别展开（用 $\sin\!\left(\tfrac{\pi}{2}-x\right)=\cos x$ 与两角和差公式），两式相加后 $\cos\beta$ 恰好消去（这就是自行车模型的美妙之处）：

$$\frac{a}{R}=\tan\delta_f\cos\beta-\sin\beta,\qquad\quad\frac{b}{R}=\tan\delta_r\cos\beta+\sin\beta$$

$$\frac{a+b}{R}=(\tan\delta_f+\tan\delta_r)\cos\beta\quad\Longrightarrow\quad\boxed{\ \frac{1}{R}=\frac{\tan\delta_f+\tan\delta_r}{L}\ },\qquad L=a+b$$

*分子按 $\sin(A-B)=\sin A\cos B-\cos A\sin B$ 展开，分母 $\cos\delta_f$、$\cos\delta_r$ 约去；L 为轴距。与后轮转向角无关的对称结构——后轮不转向时自然退化为常见形式。*

质心速度 $V$ 沿航向分解到大地坐标，得到**完整运动学方程**；再做两条**低速假设**——低速不飘移 $v_y\approx 0$ ⇒ $\beta=\arctan(v_y/v_x)=0$、后轮一般不转向 $\delta_r\approx 0$——代回后得到全课程反复使用的**标准运动学方程**：

$$\begin{cases}\dot{X}=V\cos(\varphi+\beta)\\[2pt]\dot{Y}=V\sin(\varphi+\beta)\\[2pt]\dot{\varphi}=\dfrac{V}{R}=\dfrac{V\,(\tan\delta_f+\tan\delta_r)}{L}\end{cases}\qquad\Longrightarrow\qquad\begin{cases}\dot{X}=V\cos\varphi\\[2pt]\dot{Y}=V\sin\varphi\\[2pt]\dot{\varphi}=\dfrac{V\tan\delta_f}{L}\end{cases}$$

*左：完整形式（保留 β 与后轮转角 δr，高速或后轮转向 4WS 场景需要）；右：低速简化。∵ β = 0，∴ 横摆角 ≈ 航向角（车身朝向 = 实际行驶方向）。其中 φ 为横摆角、V 为质心速度。这套方程是第三讲开始一切控制器设计的被控对象。*

## 本讲小结

- 控制的前提是路径规划；控制分两条链：**纵向**（油门/刹车 → 加速度 → 速度 → 位置）与**横向**（方向盘 → 前轮转角 → 横向位移 → 航向角）。
- 三个坐标系：**大地 (X,Y)**、**车身 (x,y)**、**Frenet (τ,η)**；本课程一律用**右手系**，数学/物理是右手系，计算机图形/视觉常是左手系。
- 四轮车简化为**自行车模型**；五个角度分清坐标系归属：$\varphi$ 横摆角（绝对）、$\beta$ 侧偏角（车身）、$\varphi+\beta$ 航向角（绝对）、$\delta_f$/$\delta_r$ 前后轮转角（车身）。
- 几何关系建**运动学模型**，牛顿力学建**动力学模型**。
- 核心推导：$\dfrac{1}{R}=\dfrac{\tan\delta_f+\tan\delta_r}{L}$；低速 + 后轮不转向 ⇒ $\dot{X}=V\cos\varphi,\ \dot{Y}=V\sin\varphi,\ \dot{\varphi}=\dfrac{V\tan\delta_f}{L}$，且横摆角 ≈ 航向角。


---

# 从运动学到动力学：轮胎侧偏与二自由度模型

*运动学模型不管轮胎——高速时轮胎会侧偏，车不再"指哪打哪"。本讲先讲清**为什么选 Frenet 坐标系能把纵向与横向解耦**，再补上轮胎侧偏特性（侧偏角与侧偏刚度），最后在自行车模型上完整推出**二自由度车辆动力学方程**，并写成状态空间形式 $\dot{x}=Ax+Bu$——它是后续 LQR / MPC 的被控对象。*

`Frenet 解耦` · `轮胎侧偏特性` · `二自由度动力学` · `状态空间方程`

## 回顾运动学方程，为什么需要动力学

上一讲的低速运动学方程（横摆角 ≈ 航向角）：

$$\begin{cases}\dot{X}=V\cos\varphi\\[2pt]\dot{Y}=V\sin\varphi\\[2pt]\dot{\varphi}=\dfrac{V\tan\delta}{L}\end{cases}\qquad\Longrightarrow\qquad \frac{1}{R}=\frac{\tan\delta}{L}$$

*第二讲结论回顾：转弯半径只由前轮转角与轴距决定，与速度无关。*

但它的前提是"低速、轮胎不侧滑"。**车速一高，轮胎的侧偏特性就藏不住了**——车不再严格沿车轮方向走。动力学方程**考虑轮胎特性**，把"轮胎会变形"这件事写进方程，这才是高速控制的被控对象。

## 为什么 Frenet 坐标系能解耦纵向与横向

沿路径建立 Frenet 坐标后，把质心加速度拆成切向与法向：

$$\vec{v}=\frac{dS}{dt},\qquad \vec{a}_t=\frac{d^2S}{dt^2},\qquad a_n=\frac{V^2}{R}=\frac{V^2\tan\delta}{L}$$

*a_t 沿路径方向（纵向），a_n 垂直路径指向瞬心（横向）。*

关键观察（板书红字）：

- **$S$ 与 $a_t$ 直接相关**——切向加速度管"沿路走多快"，是纵向的事。
- **$a_n$ 与 $v$、$\delta$ 有关；当纵向控制稳定以后，$V$ 变化不大**——此时 $a_n$ 主要随 $\delta$ 变，是横向的事。

所以**动力学 + Frenet 坐标系 ⇒ $a_t\Rightarrow s$、$\delta\Rightarrow d$ 解耦**。对应的坐标量替换：$x\leftrightarrow s$、$y\leftrightarrow d$、$\dot{x}\leftrightarrow\dot{s}$、$\dot{y}\leftrightarrow\dot{d}$。推导路线（板书）：先建立动力学方程 $y=f(v,\delta)$，再做坐标变换 $y=g(d)$，合成 $d=h(v,\delta)$。为简化，本讲做两个假设：**前轮转角 $\delta$ 较小**、**$v_x=C$**（纵向车速近似恒定）。

![第三讲板书第 1 页](./ct03-kinematics/assets/ct03-p1.png)

*板书原页：运动学方程回顾；动力学方程考虑轮胎特性；Frenet 坐标系的纵横解耦（a_t 管 S、a_n 管 δ）；坐标量对应与推导路线。*

## 轮胎的侧偏特性

轮胎受侧向力时会`发生弹性变形`：轮胎接地部位相对轮面"扭"出一个角度——行驶方向与轮面朝向不再一致。这个偏差角就是**侧偏角 $\alpha$**：

$$F=C\,\alpha$$

*C 为侧偏刚度：侧偏刚度 × 侧偏角 = 侧向力。小角度线性化——这是动力学模型的核心假设之一。*

**符号约定（板书强调）：侧偏刚度一定是负数**——在本讲坐标系（x 向前、y 向左）下，**负的侧向力对应正的侧偏角**：轮胎被"甩"向负 y 侧（产生负 $F_y$）时，轮胎实际指向相对速度方向偏向正侧（$\alpha>0$）。记住这个符号关系，后面代入侧偏角时不要翻车。

![第三讲板书第 2 页](./ct03-kinematics/assets/ct03-p2.png)

*板书原页：vₓ=C 假设；轮胎正/左/俯视图与受力变形等效；侧偏角 α 与侧偏刚度 C 的定义；"侧偏刚度一定是负数"的符号约定；自行车模型开始。*

## 自行车模型受力分析

二自由度模型关心两个广义坐标：**侧向位置 $y$** 与**横摆角 $\varphi$**。对质心取侧向力平衡与绕质心的力矩平衡（$f$: front 前轴、$r$: rear 后轴；$a$、$b$ 为质心到前后轴距离），代入侧偏力 $F_{yf}=C_{\alpha f}\alpha_f$、$F_{yr}=C_{\alpha r}\alpha_r$，并按假设 $\delta$ 较小取 $\cos\delta\approx 1$：

$$\sum F_y=m\,a_y\ \ \Longrightarrow\ \ m\,a_y=F_{yf}\cos\delta+F_{yr}=C_{\alpha f}\,\alpha_f+C_{\alpha r}\,\alpha_r$$

$$\sum M=I\,\ddot{\varphi}\ \ \Longrightarrow\ \ F_{yf}\cos\delta\cdot a-F_{yr}\cdot b=I\,\ddot{\varphi}\ \ \Longrightarrow\ \ I\,\ddot{\varphi}=a\,C_{\alpha f}\,\alpha_f-b\,C_{\alpha r}\,\alpha_r$$

*前轮侧偏力 F_yf 对质心的力臂是 a，后轮 F_yr 的力臂是 b，方向相反（一个让车头向左转、一个向右）。该工况下 αr 与 δf 都是负的——与第 03 节符号约定一致。*

## 侧偏角表达式：车身系是非惯性系

先把 $a_y$ 和 $y$ 的关系说清。质心速度在车身系分解为 $\vec{v}=v_x\vec{e}_x+v_y\vec{e}_y$，求导：

$$\vec{a}=\frac{d\vec{v}}{dt}=\frac{d\,(v_x\vec{e}_x+v_y\vec{e}_y)}{dt}=\frac{dv_x}{dt}\vec{e}_x+\Big(v_x\frac{d\vec{e}_x}{dt}+\frac{dv_y}{dt}\vec{e}_y+v_y\frac{d\vec{e}_y}{dt}\Big)$$

*多出来的 v_x·de_x/dt 与 v_y·de_y/dt 两项来自单位矢量本身在旋转。*

- **在直角坐标系中**：$\vec{e}_x$、$\vec{e}_y$ 是常矢量，$d\vec{e}_x/dt=d\vec{e}_y/dt=0$ ⇒ $a_y=\ddot{y}$（牛顿第二定律直接可用）。
- **在车身坐标系中**：$\vec{e}_x$、$\vec{e}_y$ 随车旋转，**不是常矢量**（非惯性系）——求导多出旋转耦合项，整理后 $a_y=\ddot{y}+v_x\dot{\varphi}$：侧向加速度 = 沿 y 的平动加速度 + 随横摆旋转带来的向心分量 $v_x\dot{\varphi}$。

再求前后轮的侧偏角（前轴 / 后轴处的速度方向与轮面朝向之差）：

$$\tan\alpha_r=\frac{\dot{\varphi}\,b-v_y}{v_x}\quad\Longrightarrow\quad \alpha_r=\frac{v_y-\dot{\varphi}\,b}{v_x}\qquad(\alpha_r\lt 0)$$

$$\alpha_f=\theta-\delta,\qquad \tan\theta=\frac{\dot{\varphi}\,a+v_y}{v_x}\quad\Longrightarrow\quad \alpha_f=\frac{\dot{\varphi}\,a+v_y}{v_x}-\delta$$

*后轴：B 点侧向速度 = φ̇·b（旋转贡献）− v_y；前轴：先算前轴速度方向角 θ，再减去前轮转角 δ。*

## 二自由度动力学方程与状态空间形式

把 $a_y=\dot{y}+v_x\dot{\varphi}$ 与两个侧偏角代回受力方程，整理成矩阵形式（取状态 $x=\begin{pmatrix}\dot{y} & \dot{\varphi}\end{pmatrix}^{\mathsf T}$、输入 $u=\delta$）：

$$m\big(\dot{y}+v_x\dot{\varphi}\big)=C_{\alpha f}\left(\frac{\dot{\varphi}\,a+\dot{y}}{v_x}-\delta\right)+C_{\alpha r}\left(\frac{\dot{y}-\dot{\varphi}\,b}{v_x}\right)$$

$$I\,\ddot{\varphi}=a\,C_{\alpha f}\left(\frac{\dot{\varphi}\,a+\dot{y}}{v_x}-\delta\right)-b\,C_{\alpha r}\left(\frac{\dot{y}-\dot{\varphi}\,b}{v_x}\right)$$

$$\begin{bmatrix}\dot{y}\\[2pt]\ddot{\varphi}\end{bmatrix}=\begin{bmatrix}\dfrac{C_{\alpha f}+C_{\alpha r}}{m\,v_x} & \dfrac{a\,C_{\alpha f}-b\,C_{\alpha r}}{m\,v_x}-v_x\\[10pt]\dfrac{a\,C_{\alpha f}-b\,C_{\alpha r}}{I\,v_x} & \dfrac{a^2\,C_{\alpha f}+b^2\,C_{\alpha r}}{I\,v_x}\end{bmatrix}\begin{bmatrix}\dot{y}\\[2pt]\dot{\varphi}\end{bmatrix}+\begin{bmatrix}-\dfrac{C_{\alpha f}}{m}\\[8pt]-\dfrac{a\,C_{\alpha f}}{I}\end{bmatrix}\delta$$

*两个方程、两个未知函数（y(t) 与 φ(t)），联立整理即得标准状态空间 ẋ = Ax + Bu：A 描述状态自身演化（含 vₓ 时变项），B 描述前轮转角输入。通过控制 δ 实现对侧向 y 与横摆角 φ 的控制——这就是"方向盘怎么打，车怎么走"的数学描述。后续 LQR / MPC 都在这对 (A, B) 上做文章。*

## 本讲小结

- 运动学不管轮胎；高速必须上**动力学方程（考虑轮胎特性）**。
- **Frenet 坐标系解耦**：$a_t\Rightarrow s$（纵向）、$\delta\Rightarrow d$（横向，$V$ 稳定后 $a_n$ 主要随 $\delta$ 变）；坐标量 $x\leftrightarrow s$、$y\leftrightarrow d$。
- 轮胎侧偏特性：$F=C\alpha$（侧偏刚度 × 侧偏角 = 侧向力），本讲坐标系下**侧偏刚度一定是负数**。
- 受力方程：$m\,a_y=C_{\alpha f}\alpha_f+C_{\alpha r}\alpha_r$、$I\ddot{\varphi}=aC_{\alpha f}\alpha_f-bC_{\alpha r}\alpha_r$（$\cos\delta\approx1$）。
- **车身系是非惯性系**：$a_y=\ddot{y}+v_x\dot{\varphi}$；侧偏角 $\alpha_r=(v_y-\dot{\varphi}b)/v_x$、$\alpha_f=(\dot{\varphi}a+v_y)/v_x-\delta$。
- 最终得到**二自由度状态空间方程** $\dot{x}=Ax+Bu$（状态 $x=(\dot{y},\dot{\varphi})^{\mathsf T}$，输入 $u=\delta$）——后续控制器设计的被控对象。


---

# 把车辆动力学翻译成"误差的语言"：横向误差模型

*第三讲得到的 $\dot{x}=Ax+Bu$ 是"车身语言"（$v_y$、$\dot\varphi$）。控制器真正想管的却不是它们——是**车离参考线多远、航向偏了多少**。本讲把动力学方程改写进 Frenet 误差坐标：定义横向误差 $e_d$ 与航向偏差 $e_\varphi$，经 Frenet 投影与小角度线性化，推出**线性误差状态空间** $\dot{e}_{rr}=Ae_{rr}+Bu+C\dot\theta_r$——它就是第五讲 LQR 的被控对象。*

`误差状态空间` · `Frenet 投影` · `小角度线性化` · `LQR 预备`

## 回顾：手里有什么，缺什么

第三讲的成果——二自由度动力学方程的状态空间形式（$x=(v_y,\ \dot\varphi)^{\mathsf T}$，输入 $u=\delta$）：

$$\frac{d}{dt}\begin{pmatrix}v_y\\ \dot{\varphi}\end{pmatrix}=\begin{pmatrix}\dfrac{C_{af}+C_{ar}}{mV_x} & \dfrac{aC_{af}-bC_{ar}}{mV_x}\\[8pt]\dfrac{aC_{af}-bC_{ar}}{IV_x} & \dfrac{a^2C_{af}+b^2C_{ar}}{IV_x}\end{pmatrix}\begin{pmatrix}v_y\\ \dot{\varphi}\end{pmatrix}+\begin{pmatrix}-\dfrac{C_{af}}{m}\\[8pt]-\dfrac{aC_{af}}{I}\end{pmatrix}\delta \qquad\Longrightarrow\qquad \dot{x}=Ax+Bu$$

*第三讲结论回顾：侧偏刚度 Caf、Car 为负；状态是车身坐标系的侧向速度与横摆角速度。本讲所有代换都从这对 (A, B) 出发。*

控制的另一半是**参考轨迹**：规划模块给出的 $(x_r,\ y_r,\ v_r,\ \theta_r,\ a_r)$ 全部**已知**。于是车与参考线之间可以定义**五种误差**：纵向误差、横向误差、航向误差、速度误差、加速度误差。本讲聚焦**横向**（纵向的误差控制是后续讲次的主题）；本讲的最终产出，就是给横向误差写一个**线性状态空间方程**。

![第四讲板书第 1 页](./ct04-errmodel/assets/ct04-p-1.png)

*板书原页：二自由度模型回顾；规划轨迹已知与五种误差；误差向量 e_rr 与 ė_rr = Āe_rr + B̄u；控制目标与代价函数演化（LQR 引出）；横向误差 d 与航向误差 θ−θr 的几何定义。*

## 误差向量与控制目标：LQR 的名字从哪来

把"车相对参考线的状态"记为一个误差向量 $\vec{e}_{rr}=\vec{x}-\vec{x}_r$（$\vec{x}_r$ 已知）。真实车辆满足物理规律 $\dot{x}=Ax+Bu$，参考线满足它自己的演化——两者相减，得到**误差自己的动力学**：

$$\dot{e}_{rr}=\bar{A}e_{rr}+\bar{B}u$$

*误差不是凭空变化的——它被同样的物理规律支配。这是"物理规律"红字的含义：误差动力学不是人为定义，是从车辆方程里减出来的。*

**控制目标**：选择合适的 $u$，使 $\vec{x}$ 与 $\vec{x}_r$ 尽可能接近——即让 $|\vec{e}_{rr}|$ 尽可能小。把这句话写成代价函数（板书的四步演化，从最朴素到最标准）：

- ① 最朴素：$J=e_{rr}^{\mathsf T}e_{rr}$ 取最小——误差平方和。
- ② 但只罚误差，$u$ 可能疯打（方向盘猛甩也算"误差小"）——加上控制量的代价：$J=e_{rr}^{\mathsf T}e_{rr}+u^{\mathsf T}u$ 最小。
- ③ 标量版一目了然：$J=a\,e_{rr}^2+b\,u^2$ 最小——$a$ 管"误差压多紧"，$b$ 管"动作花多狠"，两个旋钮。
- ④ 推广成矩阵版（$\ Q,R$ 为对角矩阵，$e_{rr}$、$u$ 为列向量）：

$$\min_{u}\quad J=e_{rr}^{\mathsf T}Q\,e_{rr}+u^{\mathsf T}R\,u \qquad \text{s.t.}\ \ \dot{e}_{rr}=\bar{A}e_{rr}+\bar{B}u$$

*"线性二次型调节器"（Linear-Quadratic Regulator, LQR）名字的由来：被控对象是线性的（约束）、代价是二次型的。第五讲专门解它。*

📐 深入理解：为什么误差的"语言"比车身语言更适合控制

$(v_y,\dot\varphi)$ 是车身语言：方向盘打多少、车体怎么响应，控制器说得清；但"车现在贴不贴路"它说不清。$(e_d,e_\varphi)$ 是道路语言：直接回答"离参考线多远、航向偏多少"。把被控对象翻译到道路语言后，代价函数里的每一项都有了物理含义——$Q$ 对角元大 = 横向偏差压得紧，$R$ 大 = 方向盘动作温柔。工程调参调的就是这两个对角矩阵，语义直白，这是误差模型在工业界成为标配的根本原因（Apollo 等横向控制器正是采用 $[e_y,\ \dot{e}_y,\ e_\theta,\ \dot{e}_\theta]^{\mathsf T}$ 的四状态误差模型，并把参考线航向变化率 $\dot\theta_{des}$ 作为第二个输入项）。

## Frenet 投影：横向误差 d 与投影速度 ṡ

先给"横向误差"一个精确的几何定义。在参考线上取车辆当前位置的投影点（位矢 $\vec{x}_r$、弧长 $s$），从投影点沿参考线法向 $\vec{n}_r$ 到车辆位置的距离就是**横向误差 $d$**：

$$\vec{x}_r+d\,\vec{n}_r=\vec{x}\qquad\Longrightarrow\qquad d=(\vec{x}-\vec{x}_r)\cdot\vec{n}_r$$

*投影关系本身是恒等式：车 = 投影点 + 法向偏移。d 是"有符号的横向距离"，n_r 指向参考线左侧（曲率中心一侧）时 d 正负号才有约定意义。*

对 $d$ 求导（乘积法则，两项都要求导）：

$$\dot{d}=(\dot{\vec{x}}-\dot{\vec{x}}_r)\cdot\vec{n}_r+(\vec{x}-\vec{x}_r)\cdot\dot{\vec{n}}_r$$

逐项处理。车辆真实速度沿自身航向：$\dot{\vec{x}}=|\vec{v}|\vec{\tau}$；投影点速度沿参考线切向：$\dot{\vec{x}}_r=\dot{s}\,\vec{\tau}_r$。而法向单位矢量的导数用 **Frenet 公式**（$d\vec{\tau}/ds=k\vec{n}$、$d\vec{n}/ds=-k\vec{\tau}$，$k$ 为参考线曲率）：

$$\dot{\vec{n}}_r=\frac{d\vec{n}_r}{ds}\cdot\frac{ds}{dt}=\dot{s}\,(-k\,\vec{\tau}_r)$$

代回 $\dot{d}$（注意第二项 $d\vec{n}_r\cdot(-k\dot{s}\vec{\tau}_r)=0$，因为 $\vec{n}_r\perp\vec{\tau}_r$；第一项是 $|\vec{v}|\vec{\tau}\cdot\vec{n}_r$，夹角 $\langle\vec{\tau},\vec{n}_r\rangle=\frac{\pi}{2}-(\theta-\theta_r)$）：

$$\dot{d}=|\vec{v}|\cos\!\left(\tfrac{\pi}{2}-(\theta-\theta_r)\right)=|\vec{v}|\sin(\theta-\theta_r)$$

再从投影恒等式求导 $\dot{\vec{x}}_r+\dot{d}\vec{n}_r+d\dot{\vec{n}}_r=\dot{\vec{x}}$，展开 $\dot{s}\vec{\tau}_r+\dot{d}\vec{n}_r-dk\dot{s}\vec{\tau}_r=|\vec{v}|\vec{\tau}$，两边点乘 $\vec{\tau}_r$（$\vec{n}_r$ 项消掉）：

$$\dot{s}\,(1-kd)=|\vec{v}|\cos(\theta-\theta_r)\qquad\Longrightarrow\qquad \boxed{\ \dot{s}=\frac{|\vec{v}|\cos(\theta-\theta_r)}{1-kd}\ }$$

这两个公式是本讲的第一个里程碑——**横向误差的变化率与投影点速度，都只由几何量（航向偏差 $\theta-\theta_r$、曲率 $k$、偏移 $d$）决定**。下面的动图用第三讲同款二自由度模型做了真实的开环仿真（$\delta=0$，车在弯道上逐渐漂出参考线），所有读数都是仿真实时算出来的：

![动图：svg-errtrack](./ct04-errmodel/assets/demo-shots/svg-errtrack.png)

> 左：灰色虚线为圆弧参考线（R = 50 m），蓝点是参考线上的投影点（带切向 τᵣ / 法向 nᵣ 箭头），蓝色矩形是开环车辆（δ = 0，物理仿真），红段即横向误差 d，绿箭头为车速方向。右：d(t) 真值（实线）与第四讲线性误差模型积分（虚线）几乎重合——误差越大越偏离。

动图 1 · Frenet 投影与误差动力学：ḋ = |v|sin(θ−θᵣ)、ṡ = |v|cos(θ−θᵣ)/(1−kd) 的实时演化
 

 
 🧮 算一算：1−kd 分母什么时候"出事"？
 参考线曲率 k*k = 0.020 (R=50m)
 横向误差 d*d = 6.0 m
 航向偏差 θ−θᵣ*10°
 ṡ / |v| = cos(θ−θᵣ)/(1−kd)0.95
 
 

 
 ✅ 数值验证（本站补做）：线性误差模型到底多准

参数：$m=1500\ \mathrm{kg}$、$I=2500\ \mathrm{kg\,m^2}$、$a=1.1$、$b=1.4$、$C_{af}=C_{ar}=-120000\ \mathrm{N/rad}$、$V_x=15\ \mathrm{m/s}$；参考线为 $R=50\ \mathrm{m}$（$k=0.02$）圆弧，车辆 $\delta=0$ 开环漂出。用二自由度非线性仿真当"真值"，与第四讲线性误差模型积分对比：

| 仿真时长 | ≤ 0.5 s | ≤ 0.75 s | ≤ 1.0 s | ≤ 1.5 s |
| --- | --- | --- | --- | --- |
| \|e_φ\| 最大 | 8.6° | 12.9° | 17.2° | 25.8° |
| kd 最大 | 0.011 | 0.025 | 0.044 | 0.097 |
| \|Δd\| 真值−线性 | 0.09 cm | 1.2 cm | 4.4 cm | 22.7 cm |
| \|Δe_φ\| | 0.0 mrad（该工况下 e_φ 动力学线性化精确成立） |  |  |  |


结论：**小误差时线性模型几乎精确**（毫米级偏差，来自 1−kd 的高阶项与 $\sin$ 展开的截断）；误差一大（$e_\varphi$ 上到 26°、$kd\to0.1$）偏差就到 20 cm 级。**这正是闭环控制的逻辑闭环：控制器把误差压小 → 线性模型准 → 控制更准。**注意初值陷阱：$t=0$ 时车辆在参考线上，但 $\dot{e}_\varphi(0)=\dot\varphi-\dot\theta_r=-\dot\theta_r\neq0$——参考线航向本来就在转，这个初值漏掉，仿真会差出半米。

![第四讲板书第 2 页](./ct04-errmodel/assets/ct04-p-2.png)

*板书原页：ḋ 展开与 Frenet 公式 dn/ds = −kτ；ḋ = |v|sin(θ−θr) 推导；投影恒等式求导与点乘 τr 得 ṡ = |v|cos(θ−θr)/(1−kd)；与 v_y、φ 联系（θ = φ + β）及小量近似。*

## 与 v_y、φ 的联系：小角度线性化

$\dot{d}=|\vec{v}|\sin(\theta-\theta_r)$ 里的 $\theta$ 是**速度方向角（航向角）**，而二自由度模型的状态是横摆角 $\varphi$ 与侧向速度 $v_y$。两者由**侧偏角 $\beta$** 联系：$\theta=\varphi+\beta$（$\beta=\arctan(v_y/V_x)$，车速方向相对车身纵轴的偏角）。代入展开：

$$\dot{d}=|\vec{v}|\sin(\beta+\varphi-\theta_r)=|\vec{v}|\sin\beta\cos(\varphi-\theta_r)+|\vec{v}|\cos\beta\sin(\varphi-\theta_r)=v_y\cos(\varphi-\theta_r)+V_x\sin(\varphi-\theta_r)$$

认为 **$\varphi-\theta_r$ 为小量**（跟踪任务里航向偏差本来就应是小量），$\cos\approx1$、$\sin\approx$ 自身：

$$\dot{d}\approx v_y+V_x(\varphi-\theta_r)$$

*线性化的关键一跃：ḋ 从"几何量 + 三角函数"变成"状态量线性组合"。误差模型线性的源头就在这里——而不是第三讲的 A 矩阵（它本来就是线性的）。*

📐 深入理解：线性化的"账"要算在两处

整条误差模型里做了两处近似，别混：① **车身动力学是天然线性的**（小侧偏角下 $F=C\alpha$ 线性 + $\cos\delta\approx1$，第三讲的活）；② **坐标转换的线性化**（本讲：$\sin(\varphi-\theta_r)\approx\varphi-\theta_r$、$|\vec v|\approx V_x$，外加 $\dot\theta_r$ 当已知输入）。所以整个误差模型成立的条件是：轮胎工作在线性区、航向偏差小、$kd\ll1$。自动驾驶的闭环恰好让这三条都成立——误差被压小之后，模型就更准，这是个自我实现的良性循环（见第 03 节数值验证的退化规律）。

## 状态量选择与代入：奇迹般的线性

现在选状态量。横向误差 $e_d=d$；第二个状态取 $e_\varphi=\varphi-\theta_r$——注意板书红字：**$e_\varphi$ 并不是航向误差**（航向误差是 $\theta-\theta_r=\varphi+\beta-\theta_r$，两者差一个 $\beta$）。它们各自的一、二阶导：

$$\dot{e}_d=V_x e_\varphi+v_y \;\;\Longleftrightarrow\;\; v_y=\dot{e}_d-V_x e_\varphi,\qquad \dot{v}_y=\ddot{e}_d-V_x\dot{e}_\varphi$$

$$e_\varphi=\varphi-\theta_r \;\;\Longleftrightarrow\;\; \dot{e}_\varphi=\dot{\varphi}-\dot{\theta}_r,\qquad \ddot{e}_\varphi=\ddot{\varphi}-\ddot{\theta}_r\approx\ddot{\varphi}$$

*左列是"车身语言 ↔ 误差语言"的字典；ė_φ = φ̇ − θ̇ᵣ 里藏着 θ̇ᵣ，它最后会以扰动项的身份出现在方程里。ä_φ ≈ φ̈ 用了参考线曲率缓变（θ̈ᵣ ≈ 0）的假设。*

把字典代回第三讲的两个动力学方程。侧向方程 $m(\dot{v}_y+V_x\dot\varphi)=\dots$ 的标准形式为：

$$\dot{v}_y=\frac{C_{af}+C_{ar}}{mV_x}\,v_y+\Big(\frac{aC_{af}-bC_{ar}}{mV_x}-V_x\Big)\dot{\varphi}-\frac{C_{af}}{m}\,\delta$$

代入 $v_y=\dot{e}_d-V_xe_\varphi$、$\dot{\varphi}=\dot{e}_\varphi+\dot{\theta}_r$，整理（板书红线）：

$$\ddot{e}_d=\frac{C_{af}+C_{ar}}{mV_x}\,\dot{e}_d+\Big(-\frac{C_{af}+C_{ar}}{m}\Big)e_\varphi+\frac{aC_{af}-bC_{ar}}{mV_x}\,\dot{e}_\varphi+\Big(\frac{aC_{af}-bC_{ar}}{mV_x}-V_x\Big)\dot{\theta}_r+\Big(-\frac{C_{af}}{m}\Big)\delta$$

横摆方程 $\ddot{\varphi}=\frac{aC_{af}-bC_{ar}}{IV_x}v_y+\frac{a^2C_{af}+b^2C_{ar}}{IV_x}\dot{\varphi}-\frac{aC_{af}}{I}\delta$ 同样代入：

$$\ddot{e}_\varphi=\frac{aC_{af}-bC_{ar}}{IV_x}\,\dot{e}_d+\Big(-\frac{aC_{af}-bC_{ar}}{I}\Big)e_\varphi+\frac{a^2C_{af}+b^2C_{ar}}{IV_x}\,\dot{e}_\varphi+\frac{a^2C_{af}+b^2C_{ar}}{IV_x}\,\dot{\theta}_r+\Big(-\frac{aC_{af}}{I}\Big)\delta$$

两个方程里**没有任何三角函数、没有乘积项**——误差 $e_d,e_\varphi$ 及其导数全部以线性组合出现。**"奇迹般的线性"其实不奇迹**：第三讲的动力学本来就是线性的，而第 04 节的坐标字典也是线性的——线性系统的线性变换仍是线性系统。

![第四讲板书第 3 页](./ct04-errmodel/assets/ct04-p-3.png)

*板书原页：e_d、e_φ 定义（"e_φ 并不是航向误差"红字）与四条代换字典；v̇y 方程代入整理出 ë_d（红线）；φ̈ 方程代入整理出 ë_φ（红线）。*

## 误差状态空间：ė_rr = Ae_rr + Bu + C·θ̇ᵣ

取状态 $e_{rr}=\begin{pmatrix}e_d & \dot{e}_d & e_\varphi & \dot{e}_\varphi\end{pmatrix}^{\mathsf T}$（把两个二阶方程拆成四个一阶），补上两个恒等行 $\dot{e}_d$、$\dot{e}_\varphi$，写成矩阵：

$$\begin{bmatrix}\dot{e}_d\\ \ddot{e}_d\\ \dot{e}_\varphi\\ \ddot{e}_\varphi\end{bmatrix}=\begin{bmatrix}0 & 1 & 0 & 0\\ 0 & \tfrac{C_{af}+C_{ar}}{mV_x} & -\tfrac{C_{af}+C_{ar}}{m} & \tfrac{aC_{af}-bC_{ar}}{mV_x}\\ 0 & 0 & 0 & 1\\ 0 & \tfrac{aC_{af}-bC_{ar}}{IV_x} & -\tfrac{aC_{af}-bC_{ar}}{I} & \tfrac{a^2C_{af}+b^2C_{ar}}{IV_x}\end{bmatrix}\begin{bmatrix}e_d\\ \dot{e}_d\\ e_\varphi\\ \dot{e}_\varphi\end{bmatrix}+\begin{bmatrix}0\\ -\tfrac{C_{af}}{m}\\ 0\\ -\tfrac{aC_{af}}{I}\end{bmatrix}\delta+\begin{bmatrix}0\\ \tfrac{aC_{af}-bC_{ar}}{mV_x}-V_x\\ 0\\ \tfrac{a^2C_{af}+b^2C_{ar}}{IV_x}\end{bmatrix}\dot{\theta}_r$$

$$\boxed{\ \dot{e}_{rr}=A\,e_{rr}+B\,u+C\,\dot{\theta}_r\ }\qquad\checkmark$$

*本讲最终结论。与第 02 节的 ė = Āe + B̄u 相比多出了 C·θ̇ᵣ——参考线曲率带来的"已知扰动"。A、B 与第三讲的二自由度矩阵同源，只是换到了误差坐标。*

📐 深入理解：C·θ̇ᵣ 这一列是什么、怎么办

$\dot{\theta}_r=V\cdot k(s)$——参考线航向变化率，本质是**曲率扰动**：路在拐弯，即使 $\delta=0$、误差初值为零，误差也会被"甩"出来（第 03 节数值验证里 $d(t)$ 的增长正是这一项的功劳）。工程上它被当作**可测扰动**处理，两条路：① 仍按 LQR 反馈硬抗（误差收敛但弯道上有**稳态偏差**）；② 既然 $k(s)$ 可由规划轨迹直接算出，就按它**前馈补偿**方向盘转角（$\delta_{ff}\propto kV_x^2$ 的量级）——这就是"LQR 反馈 + 曲率前馈"的标准横向控制结构，Apollo 即采用此法。前馈把可预期的部分提前打够方向盘，反馈只收拾剩下的意外。第五讲解 LQR 后会把这整套拼完整。

⚠️ 板书留下的两个问号（也是下一讲的入口）

① **$e_\varphi=\varphi-\theta_r$ 并不是航向误差**：真正的航向误差是 $\theta-\theta_r$，差了侧偏角 $\beta$——低速时 $\beta\approx0$ 两者一致，动态时 $\beta\neq0$，用 $e_\varphi$ 建模实际隐含了"忽略 $\beta$ 对航向误差的贡献"。② **$\dot{\theta}_r$ 该如何计算**？离散参考线上 $\dot\theta_r\approx\Delta\theta_r/\Delta s\cdot V$，噪声与离散误差怎么处理，都是实现时要面对的细节。

![第四讲板书第 4 页](./ct04-errmodel/assets/ct04-p-4.png)

*板书原页：四个状态方程拼成 4×4 线性系统（"⇒ 线性"）；完整矩阵形式与 θ̇r 扰动列；最终结论 ė_rr = Ae_rr + Bu + C·θ̇r（红勾）；遗留问号：e_φ 不是航向误差、θ̇r 如何计算、下一步 LQR。*

## 一图分清 e_φ 与航向误差 · 本讲小结

板书反复强调"e_φ 并不是航向误差"，值得单独一张图：航向角 $\theta=\varphi+\beta$，横摆角 $\varphi$ 是车身朝向、航向角 $\theta$ 是速度方向，两者差一个侧偏角 $\beta$。误差模型选了 $\varphi-\theta_r$，是因为二自由度模型的自然状态是 $\varphi$（以及 $v_y$ 里已经"藏"了 $\beta$ 的信息）：

![动图：svg-ephi](./ct04-errmodel/assets/demo-shots/svg-ephi.png)

> 车身纵轴（实线）与速度方向（绿箭头）差侧偏角 β；参考线切向（虚线）角为 θᵣ。横摆偏差 e_φ = φ−θᵣ 用橙色弧、航向误差 θ−θᵣ 用蓝色弧——β ≠ 0 时两者不相等，误差模型里 β 的贡献被并进了状态 v_y（ḋ ≈ v_y + Vₓe_φ）。

示意图 · e_φ = φ−θᵣ（板书选择的状态）与航向误差 θ−θᵣ 差一个侧偏角 β

- 误差向量 $\vec{e}_{rr}=\vec{x}-\vec{x}_r$ 满足同样的物理规律，$\dot{e}_{rr}=\bar{A}e_{rr}+\bar{B}u$；控制目标写成 $\min J=e_{rr}^{\mathsf T}Qe_{rr}+u^{\mathsf T}Ru$ 在该约束下成立——**LQR 问题的完整表述**（第五讲求解）。
- Frenet 投影给出本讲两个几何公式：$\dot{d}=|\vec{v}|\sin(\theta-\theta_r)$、$\dot{s}=\dfrac{|\vec{v}|\cos(\theta-\theta_r)}{1-kd}$（$1-kd$ 来自曲率对投影速度的修正，$d\to1/k$ 时投影失效）。
- 小角度线性化 + $\theta=\varphi+\beta$：$\dot{d}\approx v_y+V_x(\varphi-\theta_r)$——误差动力学的线性之源。
- 状态 $e_{rr}=(e_d,\dot{e}_d,e_\varphi,\dot{e}_\varphi)^{\mathsf T}$，其中 $e_\varphi=\varphi-\theta_r$**不是航向误差**（差侧偏角 $\beta$）。
- 最终线性误差模型 $\dot{e}_{rr}=Ae_{rr}+Bu+C\dot{\theta}_r$：$C\dot{\theta}_r$ 是参考线曲率扰动，工程上用"反馈 LQR + 曲率前馈"处理。
- 数值验证（本站补做）：小误差时线性模型与非线性真值偏差在毫米级（$e_\varphi\lt9^\circ$、$kd\lt0.011$ 时 $|\Delta d|\lt1\ \mathrm{mm}$）；误差增大后按预期退化——闭环把误差压小正是为了让模型保持准。

> 误差模型里为什么看不到"纵向"的影子？
>  本讲的横向误差模型在 $V_x$ 近似恒定的假设下成立（$V_x$ 只作为参数出现在 A、B、C 里）。纵向误差（$\dot{s}$ 的跟踪）单独成一套误差动力学，在后续纵向控制讲次处理——Frenet 解耦（第三讲）保证了横向模型可以单独成立。</

> 如果路很急、车又偏得远（kd 接近 1）会怎样？
>  投影点公式 $\dot{s}=|\vec{v}|\cos(\theta-\theta_r)/(1-kd)$ 的分母趋于零——投影速度发散，几何上表示"车离参考线的法向偏移已接近曲率半径，投影点被甩到弯道对面"。这不是模型错误，而是投影定义失效的信号：误差已经大到"参考线语言"描述不了了。实际控制器里误差根本到不了这个量级（早被闭环拉回来了），但仿真器做极限测试时要留意。</


---

# 从误差模型到 LQR：离散化、拉格朗日乘子与 Riccati 方程

*第四讲把问题写成了 $\min J=e^{\mathsf T}Qe+u^{\mathsf T}R u\ \ \text{s.t.}\ \dot{e}=Ae+Bu$——本讲把它解出来。连续 LQR 的求解要动用**泛函与变分法**，而老王选了一条轻得多的路：**先离散化，再用高等数学的拉格朗日乘子法**。全流程四步：中点欧拉离散化 → 乘子法列驻点方程 → 反向递推出 Riccati 方程 → 迭代收敛求增益 $u=-ke$。附完整数值验证（手写 Riccati 与 scipy 权威解吻合到 $10^{-13}$）与 Q/R 调参动图。*

`拉格朗日乘子法` · `中点欧拉离散化` · `Riccati 方程` · `闭环仿真验证`

## 承接：手里的方程与两条问题线

第四讲最终结论（完整回忆一遍，本讲的起点）：

$$\begin{bmatrix}\dot{e}_d\\ \ddot{e}_d\\ \dot{e}_\varphi\\ \ddot{e}_\varphi\end{bmatrix}=\begin{bmatrix}0 & 1 & 0 & 0\\ 0 & \tfrac{C_{af}+C_{ar}}{mV_x} & -\tfrac{C_{af}+C_{ar}}{m} & \tfrac{aC_{af}-bC_{ar}}{mV_x}\\ 0 & 0 & 0 & 1\\ 0 & \tfrac{aC_{af}-bC_{ar}}{IV_x} & -\tfrac{aC_{af}-bC_{ar}}{I} & \tfrac{a^2C_{af}+b^2C_{ar}}{IV_x}\end{bmatrix}\begin{bmatrix}e_d\\ \dot{e}_d\\ e_\varphi\\ \dot{e}_\varphi\end{bmatrix}+\begin{bmatrix}0\\ -\tfrac{C_{af}}{m}\\ 0\\ -\tfrac{aC_{af}}{I}\end{bmatrix}\delta+\begin{bmatrix}0\\ \tfrac{aC_{af}-bC_{ar}}{mV_x}-V_x\\ 0\\ \tfrac{a^2C_{af}+b^2C_{ar}}{IV_x}\end{bmatrix}\dot{\theta}_r$$

$$e_{rr}=Ae_{rr}+Bu+\textcolor{#dc2626}{C\dot{\theta}_r}\qquad\xrightarrow{\ \text{暂时先忽略 } C\dot{\theta}_r\ }\qquad \dot{e}_{rr}=Ae_{rr}+Bu$$

*扰动项 C·θ̇ᵣ 先搁置——它对应"前馈"的活，LQR 只负责反馈回路。留一个悬念：第 06 节的闭环仿真会看到忽略它的代价（稳态误差）。*

工程实现直接给答案：Matlab 里 `lqr(A,B,Q,R)` 解连续、`dlqr(A,B,Q,R)` 解离散。但连续 LQR 的原理涉及**泛函与变分法**（力学系里相当高级的知识）；而 **dlqr 原理只涉及拉格朗日乘子法**——高等数学里"求 $f(x,y)$ 在约束 $g(x,y)=0$ 下极值"的那一套：

$$L(x,y)=f(x,y)+\lambda\,g(x,y)\qquad \frac{\partial L}{\partial x}=0,\quad \frac{\partial L}{\partial y}=0,\quad \frac{\partial L}{\partial\lambda}=0$$

所以本讲拆成两条问题线（板书原话）：

- **问题一（离散化）**：$\dot{x}=Ax+Bu\ \Longrightarrow\ x_{k+1}=\bar{A}x_k+\bar{B}u_k$——连续系统变成"上一拍 → 下一拍"的差分方程。
- **问题二（求极小）**：求解使 $J=\sum_{k=0}^{\infty}(x_k^{\mathsf T}Qx_k+u_k^{\mathsf T}Ru_k)$ 在约束 $x_{k+1}=\bar{A}x_k+\bar{B}u_k$ 下取极小值的 $u_k$。

![第五讲板书第 1 页](./ct05-lqr/assets/ct05-p-1.png)

*板书原页：第四讲误差模型完整回忆（暂时忽略 C·θ̇ᵣ）；matlab lqr/dlqr 与"dlqr 原理只涉及拉格朗日乘子法"红字；dlqr 问题定义与两条问题线；离散化开头（积分中值定理）。*

## 问题一：离散化——三种欧拉与 Apollo 的混合方案

对 $\dot{x}=Ax$ 两边从 $t$ 积分到 $t+dt$，由**积分中值定理**存在 $\xi\in(t,\ t+dt)$：

$$x(t+dt)=x(t)+A\,x(\xi)\,dt$$

*这是"精确离散化"——差就差在 x(ξ) 取哪一点。三种取法对应三种欧拉法：*

- **向前欧拉**（$x(\xi)=x(t)$）：$x(t+dt)=(I+Adt)\,x(t)$——用"上一拍"近似，一阶精度 $O(dt)$。
- **向后欧拉**（$x(\xi)=x(t+dt)$）：$x(t+dt)=(I-Adt)^{-1}x(t)$——隐式，要解矩阵。
- **中点欧拉**（$x(\xi)=\frac{x(t)+x(t+dt)}{2}$）：$x(t+dt)=(I-\frac{Adt}{2})^{-1}(I+\frac{Adt}{2})\,x(t)$——二阶精度 $O(dt^2)$。

加上了控制量之后有个**不对称**：状态 $x(t+dt)$ 可以在方程两侧挪动，但 $u(t+dt)$ **没人知道**（控制量是"现在算、未来用"的）——所以控制项只能用向前欧拉。板书的混合方案（**Apollo 就是两者的混合**）：

$$x(t+dt)=A\,dt\cdot\underbrace{\frac{x(t+dt)+x(t)}{2}}_{\text{状态：中点}}+\ x(t)+\underbrace{B\,dt\,u(t)}_{\text{控制：向前}}$$

$$\Longrightarrow\ \Big(I-\frac{Adt}{2}\Big)x(t+dt)=\Big(I+\frac{Adt}{2}\Big)x(t)+Bdt\,u(t)$$

$$\Longrightarrow\ \boxed{\ x(t+dt)=\underbrace{\Big(I-\tfrac{Adt}{2}\Big)^{-1}\Big(I+\tfrac{Adt}{2}\Big)}_{\bar{A}}\,x(t)+\underbrace{B\,dt}_{\bar{B}}\,u(t)\ }$$

*取 dt = 0.01 s，连续方程变成 x(k+1) = Āx(k) + B̄u(k)。板书把 (I−Adt/2)⁻¹Bdt ≈ Bdt 略了一下（B̄=Bdt），本站验证见第 06 节——两者差 3.6×10⁻²，对 4×1 的 B̄ 并不算不可忽略，实现时建议保留求逆。*

✅ 数值验证（本站补做）：三种离散化的精度差距

以第四讲误差模型 (A, B)、dt = 0.01 s 为例，与精确离散（矩阵指数 $e^{Adt}$、$ \int_0^{dt}e^{A\tau}B\,d\tau $ 数值积分）对比：

| 方案 | 向前欧拉 $I+Adt$ | 中点欧拉 $(I-\frac{Adt}{2})^{-1}(I+\frac{Adt}{2})$ |
| --- | --- | --- |
| Ā 最大误差 | $8.4\times10^{-2}$ | $1.3\times10^{-3}$ |


**中点欧拉比向前欧拉准 65 倍**（$O(dt^2)$ vs $O(dt)$）——这就是 Apollo 混合方案里"状态用中点"的理由；控制项的向前欧拉误差 $3.6\times10^{-2}$ 藏不住，实现时 $\bar{B}=(I-\frac{Adt}{2})^{-1}Bdt$ 更准。

## 问题二：拉格朗日乘子法列驻点方程

先取有限时域（$\infty$ 的留到最后）：$J=\sum_{k=0}^{n-1}(x_k^{\mathsf T}Qx_k+u_k^{\mathsf T}Ru_k)+x_n^{\mathsf T}Qx_n$。$n+1$ 个状态 $x_0\!\sim\!x_n$、$n$ 个控制 $u_0\!\sim\!u_{n-1}$，约束恰好 $n$ 条：$Ax_k+Bu_k-x_{k+1}=0$。每条约束配一个乘子 $\lambda_{k+1}$，全部塞进 $J$：

$$J=\sum_{k=0}^{n-1}\Big[\underbrace{x_k^{\mathsf T}Qx_k+u_k^{\mathsf T}Ru_k+\lambda_{k+1}^{\mathsf T}(Ax_k+Bu_k)}_{H_k}-\lambda_{k+1}^{\mathsf T}x_{k+1}\Big]+x_n^{\mathsf T}Qx_n$$

展开求和时 $-\lambda_{k+1}^{\mathsf T}x_{k+1}$ 的下标错开一位（$k=0\!\sim\!n-1$ 对 $x_1\!\sim\!x_n$），板书用"减一下、加回来"的技巧凑齐下标（$-\lambda_0^{\mathsf T}x_0)-(-\lambda_0^{\mathsf T}x_0$）：

$$J=\sum_{k=0}^{n-1}\Big(H_k-\lambda_k^{\mathsf T}x_k\Big)+x_n^{\mathsf T}Qx_n-\lambda_n^{\mathsf T}x_n+\lambda_0^{\mathsf T}x_0$$

需要的**向量导数**公式（三条，红色板书；$A$ 对称时 $\frac{\partial(x^{\mathsf T}Ax)}{\partial x}=2Ax$）：$\frac{\partial(x^{\mathsf T}A)}{\partial x}=A$、$\frac{\partial(Ax)}{\partial x}=A^{\mathsf T}$。对 $J$ 的所有自变量（$x_0\!\sim\!x_n$、$u_0\!\sim\!u_{n-1}$、$\lambda_1\!\sim\!\lambda_n$）令偏导为零，得到五个驻点条件：

$$\frac{\partial J}{\partial x_0}=0\ \Rightarrow\ \lambda_0=0\qquad\quad \frac{\partial J}{\partial x_n}=0\ \Rightarrow\ 2Qx_n-\lambda_n=0$$

$$\frac{\partial J}{\partial x_k}=0\ \Rightarrow\ \lambda_k=\frac{\partial H_k}{\partial x_k}\qquad\quad \frac{\partial J}{\partial u_k}=0\ \Rightarrow\ \frac{\partial H_k}{\partial u_k}=0\qquad\quad \frac{\partial J}{\partial\lambda_k}=0\ \Rightarrow\ x_{k+1}=Ax_k+Bu_k$$

其中（代入 $H_k=x_k^{\mathsf T}Qx_k+u_k^{\mathsf T}Ru_k+\lambda_{k+1}^{\mathsf T}(Ax_k+Bu_k)$，注意 $Q$、$R$ 对称）：

$$\frac{\partial H_k}{\partial x_k}=2Qx_k+A^{\mathsf T}\lambda_{k+1}\qquad\quad \frac{\partial H_k}{\partial u_k}=2Ru_k+B^{\mathsf T}\lambda_{k+1}$$

![第五讲板书第 2 页](./ct05-lqr/assets/ct05-p-2.png)

*板书原页：三种欧拉法与"精确离散化"；混合方案的完整推导（u(t+dt) 不知道→控制用向前）；dt=0.01 的 Ā、B̄；dlqr 解法开头：有限时域 J 与约束堆叠"覆盖 x₀~xₙ、u₀~uₙ₋₁"。*

![第五讲板书第 3 页](./ct05-lqr/assets/ct05-p-3.png)

*板书原页：J 加乘子项与 H_k 记号；下标错位的合并技巧；向量导数三公式（红字）；五个驻点条件与 ∂H_k/∂x_k、∂H_k/∂u_k。*

## 反向递推：从终点倒推，撞出 Riccati 方程

把驻点条件整理成方程组（编号①~④）：

$$\begin{cases}\lambda_k=2Qx_k+A^{\mathsf T}\lambda_{k+1} & \text{①}\\[2pt] u_k=-\tfrac{1}{2}R^{-1}B^{\mathsf T}\lambda_{k+1} & \text{②}\\[2pt] x_{k+1}=Ax_k+Bu_k & \text{③}\\[2pt] \lambda_n=2Qx_n & \text{④}\end{cases}\qquad(k=1,2,\cdots,n-1)$$

**从终点 k = n 开始倒推**（板书递推链，每一步都只是代入）：④ 带入②得 $u_{n-1}=-R^{-1}B^{\mathsf T}Qx_n$；带入③解出 $x_n=(I+BR^{-1}B^{\mathsf T}Q)^{-1}Ax_{n-1}$；④ 带入①得 $\lambda_{n-1}=2Qx_{n-1}+A^{\mathsf T}2Qx_n$；再带入 $x_n$ 的表达式：

$$\lambda_{n-1}=2\Big[Q+A^{\mathsf T}Q\big(I+BR^{-1}B^{\mathsf T}Q\big)^{-1}A\Big]x_{n-1}$$

与 $\lambda_n=2Qx_n$ 对照——**结构一模一样**！于是设 $\lambda_k=2P_kx_k$（则由④ $P_n=Q$），全部递推式用 $P$ 重写：

$$u_{n-1}=-R^{-1}B^{\mathsf T}P_nx_n,\qquad x_n=\big(I+BR^{-1}B^{\mathsf T}P_n\big)^{-1}Ax_{n-1}$$

$$\lambda_{n-1}=2\Big[Q+A^{\mathsf T}P_n\big(I+BR^{-1}B^{\mathsf T}P_n\big)^{-1}A\Big]x_{n-1}=2P_{n-1}x_{n-1}$$

$$\boxed{\ P_{k-1}=Q+A^{\mathsf T}P_k\big(I+BR^{-1}B^{\mathsf T}P_k\big)^{-1}A\ }\qquad\text{⑨ Riccati 递推方程}$$

*从 P_n=Q 出发反向迭代：P_n ⟹ P_{n-1} ⟹ P_{n-2} ⟹ ⋯。控制律随之确定：u_k = −½R⁻¹Bᵀλ_{k+1} = −R⁻¹BᵀP_{k+1}(Ax_k+Bu_k)，解出 u_k：*

$$u_k=-\big(R+B^{\mathsf T}P_{k+1}B\big)^{-1}B^{\mathsf T}P_{k+1}A\,x_k$$

📐 深入理解：为什么"从终点倒推"会撞出结构相同的方程

递推的核心戏法是第 ⑧ 步：**$\lambda_{n-1}$ 的表达式与 $\lambda_n=2Qx_n$ 结构完全相同**——都是"常数矩阵 × 状态"。这不是巧合：LQR 问题的每一步结构相同（同样的 A、B、Q、R），从终点倒推一层，只是把"离终点还有 0 步"换成"还有 1 步"，问题的形状不变，变化的只有那个"等效终端代价矩阵"——它就是 $P$。这也是动态规划"最优性原理"的影子：最后一步的最优控制只依赖倒数第二步的状态与终端代价。无限时域 $n\to\infty$ 时 $P_n=Q$ 要迭代无数次，但板书经验是**⑨迭代几十次就会收敛**（$P_k=P_{k+1}=P_{k-1}=\cdots$）——本站实测：到工程精度（$\|\Delta P\|\lt10^{-4}$）约 280 次、到 $10^{-9}$ 需 458 次（本系统有一对接近单位圆的开环极点，收敛偏慢，速率由闭环极点决定），详见第 06 节。

![第五讲板书第 4 页](./ct05-lqr/assets/ct05-p-4.png)

*板书原页：驻点条件①~④；④②③①⑧的完整反向递推链（编号⑤~⑨）；λ_k=2P_kx_k 设定（蓝字）；Riccati 递推方程⑨（红圈）；u_k 闭式解（红线）；"迭代几十次就会收敛"。*

## 稳态 Riccati 与矩阵求逆引理：dlqr 的最终形态

递推式⑨里的 $(I+BR^{-1}B^{\mathsf T}P)^{-1}$ 形状不好（每次迭代都要求逆），用**矩阵求逆引理**（Sherman-Morrison-Woodbury）化简：

$$(A+BCD)^{-1}=A^{-1}-A^{-1}B\big(C^{-1}+DA^{-1}B\big)^{-1}DA^{-1}$$

令 $A=I$、$B=B$、$C=R^{-1}$、$D=B^{\mathsf T}P$：

$$\big(I+BR^{-1}B^{\mathsf T}P\big)^{-1}=I-B\big(R+B^{\mathsf T}PB\big)^{-1}B^{\mathsf T}P$$

代回⑨并取稳态（$P_{k-1}=P_k=P$），得到紫圈的标准形（也是 `dlqr` 文档里的那一条）：

$$\boxed{\ P=Q+A^{\mathsf T}PA-A^{\mathsf T}PB\big(R+B^{\mathsf T}PB\big)^{-1}B^{\mathsf T}PA\ }\qquad\text{Riccati 方程（稳态 / DARE）}$$

**LQR 的最终答案**——P 取初值 Q 迭代至收敛，然后：

$$u=-\big(R+B^{\mathsf T}PB\big)^{-1}B^{\mathsf T}PA\;x_k=-k\,x_k,\qquad k=\big(R+B^{\mathsf T}PB\big)^{-1}B^{\mathsf T}PA$$

Matlab 的 `[K, S, E] = dlqr(A,B,Q,R)`：K 就是这个 $k$，S 即 $P$，E 为闭环特征值。本讲维度备忘：$u=\delta$、$B$ 为 $4\times1$、$R$ 为 $1\times1$、$P$ 为 $4\times4$。

📐 深入理解：u 是标量时求逆引理在做什么

本讲 $R$ 是 $1\times1$、$B$ 是 $4\times1$——$R+B^{\mathsf T}PB$ 只是个数，"求逆"就是除一下。引理真正节省的是 $4\times4$ 求逆：递推式⑨里 $(I+BR^{-1}B^{\mathsf T}P_k)^{-1}$ 是 $4\times4$ 的逆（每步迭代都要算），而化简后只剩 $(R+B^{\mathsf T}PB)^{-1}$ 这个标量倒数。对多输入系统（如前后轮同时转向，$u\in\mathbb{R}^2$）它同样是 $2\times2$ 对 $4\times4$ 的降维。另外注意对称性：P 迭代过程中始终保持对称正定，数值实现时可以只算上三角——这是工程代码里常见的加速点。

## LQR 四步总结 · 全链路数值验证 · Q/R 调参

- **① 离散化**：$\dot{e}_{rr}=Ae_{rr}+Bu\ \Rightarrow\ e_{rr}(k\Delta t)=\bar{A}e_{rr}(k)+\bar{B}u(k)$（中点欧拉 + dt=0.01s）
- **② 迭代 Riccati 方程**：$P=Q+\bar{A}^{\mathsf T}P\bar{A}-\bar{A}^{\mathsf T}P\bar{B}(R+\bar{B}^{\mathsf T}P\bar{B})^{-1}\bar{B}^{\mathsf T}P\bar{A}$（P 取初值 Q，迭代至收敛）
- **③ 求增益**：$k=(R+\bar{B}^{\mathsf T}P\bar{B})^{-1}\bar{B}^{\mathsf T}P\bar{A}$
- **④ 反馈控制**：$u_k=-k\,e_{rr}(k)$——每拍量一次误差、乘一个增益、打一次方向盘。

✅ 数值验证（本站补做）：板书算法 vs scipy 权威解 + 闭环仿真

参数沿用第四讲（$m=1500$、$I=2500$、$a=1.1$、$b=1.4$、$C_{af}=C_{ar}=-120000$、$V_x=15$、dt=0.01s），取 $Q=\mathrm{diag}(100,1,10,0.1)$、$R=1000$：

- **① 离散化**：中点欧拉 Ā 误差 $1.3\times10^{-3}$，向前欧拉 $8.4\times10^{-2}$——中点方案准 65 倍。
- **② 板书 Riccati 迭代**（P 从 Q 起步，$\bar{B}=B\,dt$）：458 次收敛到 $\|\Delta P\|\lt10^{-9}$，与 scipy solve_discrete_are
- **③ 闭环稳定性**：增益 $k=[0.305,\ 0.034,\ 1.114,\ 0.080]$，闭环特征值最大模 0.968（单位圆内，稳定）。
- **④ 弯道仿真**（R=50m，初值 $e_d=0.3$m、$\dot{e}_\varphi(0)=-\dot\theta_r$）：仅反馈稳态 $e_d=-17$cm——LQR 把代价压到最小，但不承诺"归零"；加曲率前馈 $\delta_{ff}=2.88^\circ$ 后稳态 $e_d=-0.9$cm（改善 95%）——反馈收拾偏差、前馈喂饱已知扰动，分工清晰。
- **⑤ 两个实测收获**：LQR 对 (Q,R) **整体缩放不变**（Q、R 同乘 5，k 一位不变——调参只看相对比例）；且朴素离散代价 $\sum x^{\mathsf T}Qx+u^{\mathsf T}Ru$ 的最优增益**随 dt 变化**（同一组权重，dt=0.1 时 $k_1=0.77$、dt=0.005 时 $k_1=8.09$）——**Q/R 绑定在实现的 dt 上，改 dt 必须重新调参**。本站初版验证曾把连续 B 误传入 DARE、得出小 56 倍的增益，靠 scipy 交叉验证才抓出来——这趟弯路本身就是"数值验证为什么必须做"的活教材。

关于"前馈后仍有 −0.9cm"：$\delta_{ff}=-C_2\dot\theta_r/B_2$ 只平衡了 $\ddot e_d$ 行的曲率扰动，$\ddot e_\varphi$ 行仍被同一扰动顶出 $e_\varphi$ 稳态、进而耦合出厘米级残余——单控制量对 4 行扰动方程，前馈只能管一行。更完整的前馈公式（含曲率、速度的稳态几何项）正是后续讲次的内容。

下面这张动图是第四讲动图的"续集"：同一个 R=50m 弯道、同一辆开环会漂出去的车，这次装上 $u=\delta_{ff}-ke_{rr}$。左图是闭环车辆回正过程，右图把**开环（第四讲）与闭环（本讲）的 $e_d(t)$** 画在一起——LQR 在 0.7 秒内把 0.3m 的初始横向误差压到厘米级（残差由前馈精度决定）：

![动图：svg-lqrsim](./ct05-lqr/assets/demo-shots/svg-lqrsim.png)

> 左：蓝车以 u=−ke 闭环跟踪圆弧参考线（初始横向偏 0.3m、航向偏 2.9°），红/紫箭头仍是 d 与 nᵣ；右侧上图 e_d(t)：红线为第四讲开环漂出（δ=0），蓝线为本讲闭环；下图方向盘转角 δ(t)——先反向打一把再回正，稳态停在曲率前馈量附近。

动图 1 · LQR 闭环 vs 开环：u=δff−ke 如何把误差压回去（Q=diag(100,1,10,0.1)、R=1000、dt=0.01s）
 

 
 🎛️ 算一算：Q / R 怎么影响闭环？（实时解 Riccati）
 e_d 权重 Q₁（压误差多狠）*Q₁ = 100
 控制权重 R（方向盘多温柔）*R = 1000
 闭环谱半径 max|λ|（越小收敛越快）0.946
 增益 k = [0.305, 0.034, 1.114, 0.080] · Riccati 迭代 458 次 · 闭环谱半径 0.968
 

 
 🌐 网上补充：调参的社区经验（与上面的实测对上了）

横向 LQR 调参的通行口诀：**Q 越大跟踪越紧、动作越猛；R 越大方向盘越温柔、跟踪越松**（Apollo 社区与多篇论文同款结论）。结合本讲验证还有两条进阶：① **Q、R 整体缩放不影响增益**——调参只看相对比例；② 权重起码要"单位对齐"：$e_d$ 以米计、$e_\varphi$ 以弧度计，1m 的误差和 1rad 的误差罚同一个数毫无道理，所以工程上常按量纲缩放后（如 Q₁ 管米级、Q₃ 管弧度级再放大几十倍）再细调。上面交互卡拖 Q₁ 时可以直观看到：Q₁ 拉大 → 谱半径变小（收敛快）→ k₁ 显著变大（方向盘对横向误差更敏感）。

![第五讲板书第 5 页](./ct05-lqr/assets/ct05-p-5.png)

*板书原页：稳态 Riccati 与 dlqr 三返回值（K、S=P、E 特征值）；紫圈 DARE 标准形；矩阵求逆引理及其代入验证；u=δ、B 4×1、R 1×1、P 4×4；总结 lqr 四步。*

## 本讲小结

- 连续 LQR 要变分法；**dlqr 只需拉格朗日乘子法**——所以工程实现都走离散路线（dt=0.01s）。
- 离散化：精确式 $x(t+dt)=x(t)+Ax(\xi)dt$；状态用**中点欧拉**（$O(dt^2)$，比向前欧拉准 65 倍）、控制用向前（$u(t+dt)$ 未知）；$\bar{A}=(I-\frac{Adt}{2})^{-1}(I+\frac{Adt}{2})$、$\bar{B}=Bdt$。
- 乘子法五驻点条件 → **从终点反向递推**：设 $\lambda_k=2P_kx_k$（$P_n=Q$）撞出 Riccati 递推 $P_{k-1}=Q+A^{\mathsf T}P_k(I+BR^{-1}B^{\mathsf T}P_k)^{-1}A$。
- 矩阵求逆引理把递推式化成稳态 DARE：$P=Q+A^{\mathsf T}PA-A^{\mathsf T}PB(R+B^{\mathsf T}PB)^{-1}B^{\mathsf T}PA$；增益 $k=(R+B^{\mathsf T}PB)^{-1}B^{\mathsf T}PA$；$u=-ke_{rr}$。
- 验证：板书迭代与 scipy 吻合 $10^{-13}$；闭环谱半径 0.968 稳定；弯道仿真中"仅反馈有稳态误差（−17cm）+ 前馈基本消除（−0.9cm）"——LQR 只管反馈回路，曲率扰动要靠前馈（后续讲次）。
- 调参三律：整体缩放不变；Q 大紧 R 大松；权重必须先对齐量纲（米 vs 弧度）。

> 为什么先离散再求解，而不是直接解连续 LQR？
>  两条路最终增益几乎一致，但数学工具的门槛完全不同：连续版要在泛函空间里做变分（Hamiltonian、协态方程），离散版把 $J$ 变成有限个变量的二次函数——乘子法 + 矩阵导数就够。工程实现（Apollo、Matlab dlqr）也全在离散域上跑，学离散版"原理与实践零距离"。</

> Riccati 迭代不收敛会是什么问题？
>  迭代收敛速率 ≈ 闭环极点位置：本站实测 Q=I 时 1111 次才到 1e-9（谱半径 0.990），Q₁=100 时 216 次（0.946）。若发散，通常三个原因：离散 dt 太大（$\bar A$ 有特征值跑出单位圆外）、(A,B) 不可镇定、或 Q/R 病态（如 R 接近 0）。诊断顺序：先看 $\bar A$ 极点，再查 Q≥0、R>0。</


---

# 前馈控制：给 LQR 配一个"提前打够"的曲率补偿

*第五讲末尾留下伏笔：纯 LQR 反馈在弯道上有稳态误差——因为 $\dot e_{rr}=0,\ e_{rr}=0$ 根本不是闭环方程的解。本讲补上第二只手：**前馈 $\delta_f$**。从稳态方程反解出 $\delta_f$ 的解析式（让 $e_d$ 稳态归零），发现 $e_\varphi$ 的稳态 $=-\beta$ 消不掉——但它**恰好意味着航向误差 $\theta-\theta_r=0$**：车身歪着、速度贴线，这正是我们唯一真正关心的。附跨速度仿真验证。*

`稳态误差` · `前馈 + 反馈结构` · `后轮侧偏角 αᵣ` · `几何与动力学互通`

## 为什么只有反馈不够：0 = C·θ̇ᵣ 不可能

第五讲的成果：$k=\mathrm{dlqr}(\bar A,\bar B,Q,R)$，反馈控制 $u=-ke_{rr}$。带上第四讲误差模型里被暂时忽略的扰动项（结构：$B\cdot u_f$ 前馈入点 + $-k$ 反馈回路）：

$$e_{rr}=Ae_{rr}+Bu+\textcolor{#dc2626}{C\dot{\theta}_r}\qquad\xrightarrow{\ u=-ke_{rr}\ }\qquad \dot{e}_{rr}=(A-Bk)\,e_{rr}+C\dot{\theta}_r$$

一个"微分方程的解"要想让 $e_{rr}\equiv 0$，必须同时满足 $e_{rr}=0$ 且 $\dot e_{rr}=0$——代进方程：

$$0=0+C\dot{\theta}_r\qquad\textcolor{#dc2626}{\text{不可能！}}$$

*只要参考线在拐弯（θ̇ᵣ ≠ 0），闭环方程就不存在"误差恒为零"的解——这不是调参能解决的，是结构性的。*

所以纯反馈必有**稳态误差**（令 $\dot e_{rr}=0$）：

$$0=(A-Bk)\,e_{ss}+C\dot{\theta}_r\qquad\Longrightarrow\qquad e_{ss}=-(A-Bk)^{-1}C\dot{\theta}_r$$

*第五讲仿真实测：R=50m 弯道仅反馈稳态 e_d = −17cm——路在拐，车不提前打轮，就只能"追着误差跑"，永远慢半拍。*

📐 深入理解：反馈与前馈是两种本质不同的活

**反馈**（$u=-ke_{rr}$）：拿"已经发生的偏差"算控制——误差发生了才动手，天然滞后，但能收拾一切未建模的意外（风、胎压、质量误差）。**前馈**（$\delta_f$）：拿"即将发生的已知扰动"（曲率 $\kappa(s)$ 由规划轨迹直接给出）提前打够方向盘——不动手就已经对了，但它只对模型内的扰动有效。结构上：$u=\delta_f-k\,e_{rr}$，前馈管"预料之中的弯"，反馈管"预料之外的偏"。这正是"基于误差的前馈-反馈复合控制"在横向控制里的落地——Apollo 等工业实现同款结构。

![第六讲板书第 1 页](./ct06-ffw/assets/ct06-p-1.png)

*板书原页：lqr/dlqr 与反馈控制回顾；前馈入点的结构框图（δ_f → B → u_f，−k 反馈）；第四讲误差模型带回 C·θ̇ᵣ；"0 = 0 + C·θ̇ᵣ 不可能"（红字）；稳态误差公式与引入前馈后的稳态方程。*

## 选 δ_f：让稳态误差尽可能为零

引入前馈后 $u=-ke_{rr}+\delta_f$，稳态方程变成：

$$e_{ss}=-(A-Bk)^{-1}\big(B\,\delta_f+C\dot{\theta}_r\big)$$

**目的：选取合适的 $\delta_f$，使 $e_{ss}$ 尽可能为零。**这是个 4 行方程配 1 个未知数——不可能全零，但可以让关键分量归零。板书用 Mathematica 解出稳态误差的解析式：

$$e_{rr}=\begin{pmatrix}\dfrac{1}{k_1}\Big\{\delta_f-\dfrac{\dot{\theta}_r}{v_{rx}}\Big[a+b-b\,k_3-\dfrac{mv_x^2}{a+b}\Big(\dfrac{b}{C_{af}}+\dfrac{a\,k_3}{C_{ar}}-\dfrac{a}{C_{ar}}\Big)\Big]\Big\}\\[6pt] 0\\[2pt] -\dfrac{\dot{\theta}_r}{v_{rx}}\Big(b+\dfrac{a}{a+b}\cdot\dfrac{mv_x^2}{C_{ar}}\Big)\\[6pt] 0\end{pmatrix}$$

*第 2、4 行本来就是 0（ė_d、ė_φ 稳态为零）。剩下两行：e_d 可由 δ_f 消掉，e_φ 消不掉——下一节专门处理它。k₁、k₃ 是反馈增益 k 的第 1、3 个分量。*

令第一行为零，得到**前馈转角的解析公式**（板书红圈，$k_3$ 是反馈增益分量——**先算反馈、再算前馈**）：

$$\delta_f=\frac{\dot{\theta}_r}{v_{rx}}\Big[a+b-b\,k_3-\frac{mv_x^2}{a+b}\Big(\frac{b}{C_{af}}+\frac{a\,k_3}{C_{ar}}-\frac{a}{C_{ar}}\Big)\Big]\qquad\Longrightarrow\qquad e_d^{ss}=0$$

📐 深入理解：这条公式里藏着两层物理

把方括号拆开看：$a+b=\ L$ 是轴距，$\kappa\cdot L$ 恰是**阿克曼转向几何**（低速纯几何的路 -> 前轮转角关系）；而 $\kappa\cdot\frac{mv_x^2}{L}\big(\frac{b}{C_{af}}+\frac{ak_3}{C_{ar}}-\frac{a}{C_{ar}}\big)$ 是**随速度平方增长的动力学补偿**——轮胎侧偏让"几何转角"不够用，弯越急、车速越快，要多打的量越多（这正是不足转向特性在 LQR 前馈里的化身）。中间的 $-b\,k_3$ 则是"给反馈留的账"：$e_\varphi$ 有稳态 $-\beta$，反馈会在稳态持续输出 $-k_3e_\varphi$，前馈把这份账提前算掉。所以前馈 = 几何 + 动力学 + 反馈耦合，三件事一条公式。

## 消不掉的 e_φ：与 δ_f、k 都无关

解析式的第三行 $e_\varphi^{ss}=-\dfrac{\dot{\theta}_r}{v_{rx}}\Big(b+\dfrac{a}{a+b}\cdot\dfrac{mv_x^2}{C_{ar}}\Big)$ 里**既没有 $\delta_f$ 也没有 $k$**——无论前馈、反馈取何值，$e_\varphi\neq0$（板书红字）。它看起来是个坏消息，先别急，第 05 节会证明这恰好是好事。这里先做两件事把它化简到能看懂。

**第一步：把 $\dot\theta_r/v_{rx}$ 化成曲率。**从第四讲的投影速度公式出发：

$$\dot{s}=\frac{|\vec{v}|\cos(\theta-\theta_r)}{1-ke_d}=\frac{|\vec{v}|\cos(\beta+\varphi-\theta_r)}{1-ke_d}=\frac{|\vec{v}|\left(\cos\beta\cos(\varphi-\theta_r)-\sin\beta\sin(\varphi-\theta_r)\right)}{1-ke_d}=\frac{v_x\cos e_\varphi-v_y\sin e_\varphi}{1-ke_d}$$

曲率的定义式 $k=\frac{d\theta}{ds}=\frac{d\theta/dt}{ds/dt}=\frac{\dot{\theta}}{\dot{s}}$ 给出 $\dot{\theta}=k\dot{s}$，于是 $\dot{\theta}_r=k\dot{s}$。取近似（$|e_d|\ll1$、$|e_\varphi|\ll1$、$|v_y|\ll1$，无侧移）：

- $\dfrac{1}{1-ke_d}\approx1$（$kd\ll1$）
- $v_x\cos e_\varphi\approx v_x$、$v_y\sin e_\varphi\approx0$
- $\therefore\ \dot{s}\approx v_x$
- $\therefore\ \dot{\theta}_r=k\dot{s}\approx k\,v_x$——**参考线航向率 ≈ 曲率 × 纵向速度**（这就是第五讲扰动项 $\dot\theta_r$ 的实用算法）

![第六讲板书第 2 页](./ct06-ffw/assets/ct06-p-2.png)

*板书原页：前馈设计目的与 Mathematica 解出的 e_rr 解析式；令第一行为零得 δ_f 公式（k₃ 来自反馈增益）；e_φ 稳态不受 δ_f、k 影响（红字）；ṡ 化简与 θ̇ᵣ = kṡ ≈ k·v_x。*

## 继续化简：等效质量、后轮侧偏角与一个三角形

代入 $k=1/R$、$\dot\theta_r\approx k\,v_x$，$e_\varphi^{ss}=-\kappa\big(b+\frac{a}{a+b}\cdot\frac{mv_x^2}{C_{ar}}\big)$。再把 $v_x^2/R$ 认出来——它是向心加速度：

$$a_y=\dot{v}_y+v_x\dot{\varphi}\ \xrightarrow{\ \text{无侧风}\ }\ \approx v_x\dot{\varphi}=\ v_x\cdot\frac{|\vec v|}{R}\ \approx\ \frac{v_x^2}{R}$$

$$e_\varphi^{ss}=-\Big(\frac{b}{R}+\frac{a}{a+b}\cdot\frac{m\,a_y}{C_{ar}}\Big)$$

**等效质量**：把整车质量 $m$ 等效成质心前后轴上的两个质点 $m_f+m_r=m$（对质心力矩平衡 $m_f\cdot a=m_r\cdot b$）：

$$m_f=\frac{b}{a+b}\,m\qquad\quad m_r=\frac{a}{a+b}\,m$$

于是第二项 $m_r\,a_y$ 就是**后轴分担的离心力 = 后轮侧向力之和 $F_{yr}$**，而 $F_{yr}/C_{ar}$ 正是**后轮侧偏角 $\alpha_r$**（小侧偏角下 $F=C\alpha$）：

$$e_\varphi^{ss}=-\Big(\frac{b}{R}+\alpha_r\Big)\qquad\text{其中}\quad \alpha_r=\frac{m_r\,a_y}{C_{ar}}=\frac{F_{yr}}{C_{ar}}$$

**最后一步：一个三角形。**后轴中心 P、曲率中心 O 与前轴中心构成三角形（$R\gg b$），由弧度制定义 $\theta=S/R$（$R\gg S$ 时弦 $S\approx b$），三角形内角和给出：

$$\gamma+\Big(\frac{\pi}{2}-\beta\Big)+\Big(\frac{\pi}{2}-(-\alpha_r)\Big)=\pi\qquad\Longrightarrow\qquad -\beta=-\Big(\gamma+\alpha_r\Big)=-\Big(\frac{b}{R}+\alpha_r\Big)$$

![动图：svg-triageo](./ct06-ffw/assets/demo-shots/svg-triageo.png)

> 左：弯道上的车（后轴中心 P、曲率中心 O），γ = b/R 是后轴到前轴连线的圆心角；右：弧长-圆心角关系 θ = S/R（R≫S 时弦 ≈ 弧）。三角形内角和把 β 拆成"几何项 b/R + 动力学项 αᵣ"——纯运动学侧偏与轮胎侧偏各占一份。

示意图 · 三角形内角和推出 −β = −(b/R + αᵣ)：稳态时车速方向相对车身偏 β，恰好等于几何角与后轮侧偏角之和

![第六讲板书第 3 页](./ct06-ffw/assets/ct06-p-3.png)

*板书原页：e_φ 稳态代入 k=1/R；a_y = v_x²/R（无侧风）；等效质量分解 m_f = b/(a+b)·m、m_r = a/(a+b)·m；m_r·a_y = F_yr（后轮侧向力之和）⟹ α_r；三角形几何 γ ≈ b/R 与弧长定义 θ = S/R。*

## 微妙之处：e_φ 稳态 = −β，航向误差恰好为零

几何推导的结果 $e_\varphi^{ss}=-\beta$ 与解析式完全一致——两条路汇合。现在是板书最精彩的三行（红字）：

- **虽然 $e_\varphi$ 不可能通过 $\delta_f$、$k$ 去调节，但是我们不用去理会。**
- ∵ 最终目的是**航向误差 $\theta-\theta_r=0$**（车贴着路走，速度方向对齐道路切向）；而 $\theta=\varphi+\beta$。
- ∴ $e_\varphi=\varphi-\theta_r=-\beta\ \Longrightarrow\ \varphi+\beta=\theta_r\ \Longrightarrow\ \theta-\theta_r=0$ **✓**——$e_\varphi$ 的稳态误差恰好是 $-\beta$，而 $-\beta$ 正是"航向对齐"所需要的横摆偏移。

📐 深入理解：为什么说"e_φ 不是航向误差"在这里兑现

第四讲反复强调 $e_\varphi=\varphi-\theta_r$ 不是航向误差（差一个侧偏角 $\beta$）。当时看是"建模的将就"，本讲看是"埋好的伏笔"：**稳态时车身朝向故意歪着 $\beta$ 角**——因为轮胎必须先产生侧偏角 $\alpha_r$ 才能提供过弯的侧向力，整车速度方向才能贴着道路；横摆角相对道路切向偏 $-\beta$，速度方向偏 $+\beta-\beta=0$。控制器保的从来不是"车头正"，而是"轨迹正"。这也是第四讲数值验证里"$\dot e_\varphi(0)=-\dot\theta_r$ 初值陷阱"的另一面：误差语言的每个分量都有明确的几何身份，用错身份，稳态读数就会"看着不对、其实正确"。

![第六讲板书第 4 页](./ct06-ffw/assets/ct06-p-4.png)

*板书原页：三角形内角和得 −β = −(b/R + αᵣ)；e_φ = −β 与"不是航向误差"红字论证（φ+β = θᵣ ✓）；"虽然 e_φ 调不了但不用理会"（红字）；最终 δ_f 公式、u = −k·e_rr + δ_f（前馈/反馈分工标注）、稳态 e_rr = (0,0,−β,0)ᵀ。*

## 最终控制律 · 跨速度仿真验证 · 前馈计算器

$$u=\underbrace{-k\,e_{rr}}_{\text{反馈（LQR）}}+\underbrace{\delta_f}_{\text{前馈}}\qquad\quad \delta_f=\kappa\Big[a+b-b\,k_3-\frac{mv_x^2}{a+b}\Big(\frac{b}{C_{af}}+\frac{a\,k_3}{C_{ar}}-\frac{a}{C_{ar}}\Big)\Big],\quad \dot{\theta}_r=\kappa\,v_x$$

$$\text{稳态：}\quad e_{rr}^{ss}=\begin{pmatrix}0\\ 0\\ -\beta\\ 0\end{pmatrix}\qquad\Longrightarrow\qquad \text{航向误差}=0\ \checkmark$$

✅ 数值验证（本站补做）：前馈公式 vs 非线性仿真（跨速度）

参数与第五讲一致（$m=1500$、$I=2500$、$a=1.1$、$b=1.4$、$C_{af}=C_{ar}=-120000$），$k=\mathrm{dlqr}$ 得 $k_3=1.114$，弯道 $R=50$m，非线性二自由度仿真（控制器用真值误差 + 本讲前馈公式）：

| Vx (m/s) | 5 | 10 | 15 | 20 | 25 |
| --- | --- | --- | --- | --- | --- |
| δ_f 公式 | 1.30° | 1.95° | 3.04° | 4.57° | 6.54° |
| 仿真稳态总转角 | 2.91° | 3.04° | 3.25° | 3.55° | 3.94° |
| e_d 稳态 (cm) | 0.07 | 0.23 | 0.46 | 0.46 | −0.37 |
| β 稳态 | +1.46° | +1.01° | +0.19° | −0.84° | −2.39° |
| 航向误差 θ−θᵣ | −0.012° | −0.037° | −0.072° | −0.073° | 0.055° |


- **前馈公式达标**：e_d 稳态全程 |e_d| ≤ 0.5cm（公式设计目标就是让它归零）。
- **"不用理会"跨速度成立**：航向误差全程 |θ−θᵣ| ≤ 0.08°——e_φ 稳态虽随 β 从 +1.46° 摆到 −2.39°（速度平方的轮胎效应），但航向误差始终≈0，与板书论证一致。
- **β 公式验证**：$\beta^{ss}=\kappa\big(b+\frac{a}{a+b}\cdot\frac{mv_x^2}{C_{ar}}\big)$ 在 Vx=15 时给 0.19°，仿真同值（0.19°）——几何与动力学两条推导路在数值上汇合。
- **总转角 ≠ δ_f 是正常的**：稳态总转角 = 前馈 + 反馈的稳态贡献（$-k_3e_\varphi^{ss}$ 等项），二者本来就不相等；Vx=15 时 3.25° = 3.04°（前馈）+ 0.21°（反馈账）。
- **对照**：关掉前馈（仅 LQR），e_d 稳态 −14.1cm——与第五讲的 −17cm 量级一致（差异来自非线性与误差取法）。

下面这张动图把第 05 节的"微妙"可视化：弯道稳态时，注意看三个角度的分工——**横摆偏差 $e_\varphi$ 稳定在 $-\beta$（车身歪着），速度方向贴着道路切向（航向误差≈0），横向误差 $e_d$ 贴着零**：

![动图：svg-ffwsim](./ct06-ffw/assets/demo-shots/svg-ffwsim.png)

> 左：蓝车在 R=50m 弯道上以前馈+反馈闭环行驶（δ = δf − k·e），墨绿箭头是车速方向、车头短线是车身朝向——稳态时两者差 β 角（车身歪、速度贴线）。右上：e_d(t) 与 e_φ(t)（后者稳态停在 −β）；右下：转角 δ(t) 稳态停在前馈+反馈账之和。

动图 1 · 前馈+反馈闭环：稳态三读数 e_d≈0、e_φ=−β、θ−θᵣ≈0（Vx=15、R=50m）
 

 
 🧮 算一算：前馈转角随速度与弯急程度怎么变？
 车速 Vx*Vx = 15 m/s (54 km/h)
 弯道半径 R*R = 50 m
 
 阿克曼几何角 κ·L``
 动力学补偿 κ·(m·V²/L)·(b/Caf + a·k₃/Car − a/Car)``
 反馈耦合 −κ·b·k₃``
 **前馈 δ_f（三项之和）**``
 β 稳态 = κ·(b + a/(a+b)·m·V²/Cᵣ)``
 后轮侧偏角 αᵣ = mᵣ·V²/(R·Cᵣ)``
 航向误差预测`≈ 0 ✓`
 
 

 
 🌐 网上补充：这条推导的独立印证与工程落地

① 西北工业大学学报《改进的 LQR 横向路径跟踪控制器》给出了与板书几乎逐字相同的推导链（$e_\varphi=-\beta$ ⟹"航向误差的稳态值就不需要前馈部分消除"），并给出同款 $\delta_f$ 公式——独立文献印证这条"很微妙"的结论是学界共识。② 老王课程的工程笔记（CSDN）显示实现时"拿整车参数、$v_x$、投影点曲率 $\kappa$ 直接带公式"——前馈公式在实际代码里就是一个每拍计算的多项式，无迭代、无搜索，开销可忽略。③ 工程细节：$\dot\theta_r=\kappa v_x$ 里的 $\kappa$ 来自规划轨迹离散点（差分或样条求曲率），噪声大时需平滑——这正是板书遗留问号"θ̇ᵣ 如何计算"的实践答案。

## 本讲小结

- 纯反馈必有稳态误差：$e_{rr}\equiv0$ 不是闭环方程的解（$0=C\dot\theta_r$ 不可能）；稳态 $e_{ss}=-(A-Bk)^{-1}C\dot\theta_r$。
- 前馈 $u=\delta_f-ke_{rr}$：$\delta_f=\kappa\big[a+b-bk_3-\frac{mv_x^2}{a+b}\big(\frac{b}{C_{af}}+\frac{ak_3}{C_{ar}}-\frac{a}{C_{ar}}\big)\big]$ 使 $e_d^{ss}=0$；公式 = 阿克曼几何 + 速度平方动力学补偿 + 反馈耦合（$-bk_3$）三层合一。
- $\dot\theta_r=\kappa\dot s\approx\kappa v_x$（近似链：$kd\ll1$、$e_\varphi$ 小、$v_y$ 小）——扰动项的实用算法。
- $e_\varphi^{ss}$ 与 $\delta_f$、$k$ 无关：$e_\varphi^{ss}=-\kappa\big(b+\frac{a}{a+b}\frac{mv_x^2}{C_{ar}}\big)=-\big(\frac{b}{R}+\alpha_r\big)=-\beta$——解析式、等效质量+后轮侧偏角、三角形内角和三条路汇合。
- $e_\varphi^{ss}=-\beta$ 恰好使航向误差 $\theta-\theta_r=0$：车身歪着 $\beta$ 角、速度方向贴线——"虽然调不了，但不用去理会"。
- 验证：跨速度扫描 e_d 全程 ≤0.5cm、航向误差全程 ≤0.08°、β 公式与仿真同值；关前馈对照 −14.1cm。

> 为什么前馈公式里会出现反馈增益 k₃？前馈不是应该独立于反馈吗？
>  因为稳态误差方程 $e_{ss}=-(A-Bk)^{-1}(B\delta_f+C\dot\theta_r)$ 里反馈本来就参与稳态平衡：$e_\varphi^{ss}=-\beta\neq0$ 会被反馈持续响应 $-k_3e_\varphi^{ss}$，这份"反馈的账"要由前馈提前算掉，否则 e_d 行就抵不干净。所以"先算反馈、再算前馈"是顺序要求而非可选——换一组 Q/R，前馈也要跟着重算。</

> e_φ 稳态 = −β 会一直成立吗？什么时候失效？
>  它依赖三个近似：$kd\ll1$、$e_\varphi$ 小、$v_y$ 小（外加轮胎线性区）。弯极急、车速极高时 $\alpha_r$ 增大、$\beta$ 变大，几何近似（$R\gg b$、弦≈弧）也开始退化；侧偏刚度进入非线性段后 $F=C\alpha$ 不再成立。此时前馈公式偏差增大，但反馈仍在兜底——只是稳态误差不再严格为零。这也是高速急弯工况需要更精细模型（或 MPC）的原因。</


---

# 从"车在哪"到"误差多少"：匹配点法与误差状态的计算

*前六讲把控制律备齐了：$u=-ke_{rr}+\delta_f$。但它吃的 $e_{rr}$ 从哪来？传感器给的是车的位姿 $(\vec x,\vec v,\varphi)$，参考线给的是一串离散点——本讲解决"误差状态的计算"：Apollo 的**匹配点法**（最近点 + 圆弧近似），以及老王的改进 $\theta_r=\theta_m+k_m e_s$。数值验证显示这一改把航向估计误差从 1.15° 压到 0.007°（170 倍）。顺带补齐参考线的**弧长预处理**（$\int\sqrt{1+y'^2}\,\mathrm{d}x$ 查找表）。*

`匹配点 match-point` · `圆弧近似` · `弧长查找表` · `误差状态可计算`

## 控制律齐了，但它的"粮食"从哪来

$$u=-k\,e_{rr}+\delta_f\qquad\quad k=\mathrm{lqr}(A,B,Q,R)\ \text{或}\ \mathrm{dlqr}(\bar A,\bar B,Q,R)\qquad\quad \delta_f\ \text{（第六讲）}$$

*A、B 出自第三、四讲，k 的算法在第五讲，δ_f 在第六讲——本讲补上最后一块拼图：e_rr 怎么算。*

第四讲定义的误差状态需要一批几何量：$e_d=(\vec x-\vec x_r)\cdot\vec n_r$、$\dot e_d=|\vec v|\sin(\theta-\theta_r)$、$e_\varphi=\varphi-\theta_r$、$\dot e_\varphi=\dot\varphi-\kappa_r\dot s$（$\dot\theta_r=\kappa_r\dot s$ 由曲率定义式推来）、$\dot s=\frac{|\vec v|\cos(\theta-\theta_r)}{1-\kappa_r e_d}$。盘点输入：

- 车上直接可得（红圈，视为已知）：$(\vec x,\ \vec v,\ \varphi)$——位置、速度、横摆角与角速度（定位 + IMU/轮速）。
- 参考线一侧必须提供：**$x_r,\ y_r,\ \theta_r,\ \kappa$** 四个几何量（红字）——投影点坐标、切向角、曲率（外加弧长 $s$ 做索引）。

问题来了：规划给的不是一条连续曲线，而是**一串离散点** $(x_i,y_i,\theta_i,\kappa_i)$；"投影点"在离散世界里并不存在，只能近似。本讲就是这套近似的方法论。

## 投影的麻烦：不唯一、难求解

连续曲线上的投影定义很清楚（板书红字）：**若 A 与 A′ 的连线与 A′ 的切线垂直，则 A′ 为 A 的投影**。但真要去找它，麻烦有两个：

![动图：svg-proj](./ct07-obs/assets/demo-shots/svg-proj.png)

> 左：直线上投影唯一；中：圆上一点到圆的"垂线足"有无穷多（到圆心的射线交圆处处垂直）；右：椭圆上一点可有多条法线通过（多值区域）。这就是为什么工程上不在连续曲线上解投影，而在离散点上找最近点。

示意图 · 投影的多值问题：直线唯一、圆处处"垂直"、椭圆多个法线足

- **求解麻烦**：投影点满足"连线 ⊥ 切线"，对一般曲线是一个非线性方程求根。
- **多值麻烦**：圆上一点、椭圆内侧一点，垂线足不止一个——必须加"在车前方附近"之类的约束才能挑出对的那个。
- **工程出路**：规划轨迹本来就是离散点列——直接在离散点上找**最近点**，再用几何近似把它"修"成投影点。

![第七讲板书第 1 页](./ct07-obs/assets/ct07-p-1.png)

*板书原页：控制律回顾（k、δ_f 的出处）；第四讲误差量与所需几何量清单；车上已知量 (x⃗, v⃗, φ)（红圈）与参考线需提供的 4 个几何量（红字）。*

![第七讲板书第 2 页](./ct07-obs/assets/ct07-p-2.png)

*板书原页：投影定义（连线⊥切线，红字）与多值问题（直线/曲线/圆/椭圆四小图）；离散轨迹点误差计算四步：①匹配点（Apollo: match-point）②匹配点≠投影点（红字）但可圆弧近似 ③ e_d ≈ (x⃗−x⃗ₘ)·n⃗ₘ ④ e_s ≈ (x⃗−x⃗ₘ)·τ⃗ₘ。*

## 匹配点法：最近点 + 圆弧近似

- **① 找匹配点**：离散轨迹点中与真实位置 $(x,y)$ **欧氏距离最近**的点——Apollo 称为 **match-point（匹配点）**$(x_m,y_m,\theta_m,\kappa_m)$。
- **② 匹配点 ≠ 投影点**（板书红字）：但两者的差距可以被"修"出来——假设匹配点 → 投影点这一小段曲率不变（$\kappa_m$），轨迹可用**圆弧代替**。
- 在该假设下写出匹配点处的单位切向/法向：$\vec\tau_m=(\cos\theta_m,\ \sin\theta_m)$、$\vec n_m=(-\sin\theta_m,\ \cos\theta_m)$，以及车相对匹配点的位矢 $\vec x-\vec x_m=(x-x_m,\ y-y_m)$。

$$\text{③}\quad e_d\approx(\vec x-\vec x_m)\cdot\vec n_m\qquad\text{（有正负：左为正，右为负）}$$

$$\text{④}\quad e_s\approx(\vec x-\vec x_m)\cdot\vec\tau_m\qquad\text{（匹配点与投影点的弧长差：正=投影在前，负=在后）}$$

*两个点积把"车相对匹配点的位矢"分解成横向（e_d）与纵向（e_s）两个修正量——e_s 就是"投影点应该沿路往前/往后挪多少"。*

## 老王的改进：θᵣ = θₘ + κₘ·e_s

有了 $e_s$，最关键的几何量 $\theta_r$ 有两种取法（板书红字）：

$$\text{⑤}\quad \theta_r=\theta_m\qquad\text{（Apollo 做法）}\qquad\qquad \theta_r=\theta_m+\kappa_m\,e_s\qquad\text{（老王改进）}$$

改进的道理在圆弧上一目了然：圆弧上转角 = 弧长 × 曲率，$\theta_2-\theta_1=\frac{s}{R}=\kappa s$——投影点比匹配点前进 $e_s$ 的弧长，切向角就该多转 $\kappa_m e_s$。Apollo 直接用 $\theta_m$，等于把这一段角度差全丢了（规划点越稀、弯越急，丢得越多）。其余量的代换汇总（板书 ⑥，下划线标出被近似替换的量）：

$$\begin{aligned}e_d&\approx(\vec x-\vec x_m)\cdot\vec n_m & e_s&\approx(\vec x-\vec x_m)\cdot\vec\tau_m\\ \theta_r&\approx\theta_m+\kappa_m e_s & \kappa_r&\approx\kappa_m\\ \dot{s}&\approx\frac{|\vec v|\cos(\theta-\theta_r)}{1-\kappa_r e_d} & e_\varphi&\approx\varphi-\theta_r\\ \dot{e}_\varphi&\approx\dot{\varphi}-\kappa_r\dot s & \dot{e}_d&\approx|\vec v|\sin(\theta-\theta_r)\end{aligned}$$

至此误差状态 $e_{rr}=(e_d,\dot e_d,e_\varphi,\dot e_\varphi)$ **全部可由"车状态 + 离散参考线"计算**，控制律闭环：

$$u=-\textcolor{#dc2626}{k}\,e_{rr}+\textcolor{#dc2626}{\delta_f}\qquad\text{（k：第五讲；}\delta_f\text{：第六讲，其中 }\dot\theta_r=\kappa_r\dot s\text{ 同样用匹配点近似）}$$

📐 深入理解：这套近似的适用边界

三个近似各有前提：①**最近点 ≈ 匹配点**——要求规划点足够密（Apollo 轨迹点间距约 0.5~2m），点太稀时"最近点"可能跳变；②**圆弧近似**——要求匹配点到投影点这一小段内曲率缓变（直道上精确成立，缓和曲线上是二阶小量）；③**小角近似**（$\dot s$、$e_\varphi$ 式里的 $\cos,\sin$）——闭环把误差压小后自然成立。另外注意工程细节：匹配点搜索通常只在**上一帧匹配点附近**的窗口里找（车不会瞬间跳走），既省算力又避免"绕圆找到对面"的多值陷阱——这正是第 02 节多值问题的工程解法。

![第七讲板书第 3 页](./ct07-obs/assets/ct07-p-3.png)

*板书原页：⑤ θᵣ = θₘ（apollo）vs θᵣ = θₘ + κₘ·e_s（我，红字）与圆弧上 θ₂−θ₁ = s/R = κ·s（绿字）；⑥ 误差量代换汇总（紫圈）；控制律 u = −k·e_rr + δ_f；弧长积分开头（s = ∫√(1+y′²)dx、圆弧 ds = R·dθ）。*

## 数值验证（本站补做）：老王法 vs Apollo 法

✅ 数值验证：匹配点近似的误差到底多大

设定：$R=50$m 圆弧参考线、离散采样步长 $\Delta s=2$m（60 点、120m 弧）、车横向偏移 0.3m、在匹配点区间内扫描 6 个相位。真值由圆弧解析投影给出：

| 相位 (m) | 0.0 | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 |
| --- | --- | --- | --- | --- | --- | --- |
| e_d 近似 (cm) | −30.00 | −29.96 | −29.84 | −29.64 | −29.36 | −28.99 |
| e_d 真值 (cm) | −30.00（恒定） |  |  |  |  |  |
| θᵣ 误差·老王法 | 0.000° | 0.001° | 0.003° | 0.004° | 0.006° | 0.007° |
| θᵣ 误差·Apollo 法 | 0.000° | 0.229° | 0.458° | 0.688° | 0.917° | 1.146° |
| e_s 弦−弧差 (cm) | 0.00 | 0.12 | 0.24 | 0.36 | 0.48 | 0.59 |


- **老王改进的量化价值**：θᵣ 估计误差 0.007° vs Apollo 法 1.146°——**约 170 倍**。且 Apollo 法的偏差恰好等于理论值 $\kappa\cdot e_s$（实测 1.146° = 理论 1.146°，圆弧上精确成立）——这 1°+ 的航向误差会直接进入 $e_\varphi$、$u=-k_3e_\varphi$，白白打偏方向盘。
- **e_d 点积法**：区间内最大偏差 1.0cm（横向偏移 0.3m 的 3%）——圆弧近似的二阶小量，可忽略。
- **e_s 弦近似弧**：最大 0.59cm——弦比弧短，高阶小量。
- **弧长表**：整条 120m 圆弧用弦长累加 $\sum\sqrt{\Delta x^2+\Delta y^2}$ 建表，总误差 −0.0079m（−0.0067%）——查表法完全够用。
- **外推**：Apollo 法的 θᵣ 误差上限 ≈ $\kappa\cdot\Delta s/2$——采样越密、弯越缓误差越小；老王法与 $\Delta s$ 几乎无关（只剩 e_s 的弦弧二阶量）。

下面的动图把匹配点法跑起来：车沿弯道前进，红点是每帧重找的匹配点，绿点是解析投影点，紫色段是 $e_d$、墨色段是 $e_s$；投影点处画出三个航向箭头——灰（Apollo $\theta_r=\theta_m$）、蓝（老王 $\theta_m+\kappa_m e_s$）、绿（真值）：

![动图：svg-match](./ct07-obs/assets/demo-shots/svg-match.png)

> 灰点列为离散参考线（Δs=2m）；车（蓝矩形）沿弧前进、横偏 0.3m。每帧：找最近点=匹配点（红），圆弧近似得投影点（绿），紫段=e_d、墨段=e_s；投影点处三支箭头：灰=Apollo θᵣ=θₘ、蓝=老王 θₘ+κₘe_s、绿=真值。右图实时对比两种方法的 θᵣ 误差（Apollo≈κ·e_s 锯齿、老王贴零）。

动图 1 · 匹配点法误差计算：e_d、e_s 与两种 θᵣ 估计的实时对比（R=50m、Δs=2m）
 

 
 🧮 算一算：采样步长 Δs 对两种方法误差的影响
 采样步长 Δs（规划点间距）*Δs = 2.0 m
 弯道半径 R*R = 50 m
 
 Apollo 法 θᵣ 最大误差 ≈ κ·Δs/2``
 老王法 θᵣ 最大误差（弦弧差）``
 误差比（Apollo / 老王）``
 弦长累加建表误差（120m 弧）``

## 参考线的弧长预处理：查找表怎么建

匹配点搜索和 $e_s$ 计算都需要"弧长坐标"。对参考线 $y(x)$，弧长有解析定义：

$$s=\int\sqrt{1+y'^2}\,\mathrm{d}x\qquad\qquad \frac{\mathrm{d}s}{\mathrm{d}t}=\frac{\mathrm{d}s}{\mathrm{d}x}\cdot\frac{\mathrm{d}x}{\mathrm{d}t}=\sqrt{1+y'^2}\;\dot{x}$$

圆弧段上有干净的换算（板书绿字）：$\mathrm{d}s=R\,\mathrm{d}\theta$，即 $\frac{\mathrm{d}s}{\mathrm{d}\theta}=\frac{1}{\kappa}$。工程上不解析积分，而是**弦长累加建表**：沿离散点算 $\sum\sqrt{\Delta x^2+\Delta y^2}$，每张表存 $(s,\ x,\ y,\ \theta,\ \kappa)$ 五元组——上面的验证显示 120m 弧总误差只有 −0.0067%。

板书还给出一个"由 $s(t)$ 反推 $x(t)$"的积分式：假设车沿线的弧长匀加速（$s=s_0+v_0t+\frac12at^2$）、航向二次变化（$\theta=\theta_0+\dot\theta_0t+\frac12pt^2$），由 $\dot{s}=\sqrt{1+y'^2}\,\dot x$ 解出：

$$\dot{x}=\frac{v_0+at}{\big[1+\tan^2(\theta_0+\dot{\theta}_0t+\tfrac12pt^2)\big]^{1/2}}\qquad\Longrightarrow\qquad x=\int_{t_0}^{t}\frac{v_0+at}{\big[1+\tan^2(\theta_0+\dot{\theta}_0t+\tfrac12pt^2)\big]^{1/2}}\,\mathrm{d}t$$

*用途：由弧长历程预估车沿参考线的笛卡尔位置——匹配点可以只在"预测位置附近"的小窗口里找，省算力且天然避开多值陷阱（与第 03 节的工程细节呼应）。*

![第七讲板书第 4 页](./ct07-obs/assets/ct07-p-4.png)

*板书原页：弧长积分 s = ∫√(1+y′²)dx 与泰勒展开；匀加速假设 s = s₀+v₀t+½at²、θ = θ₀+θ̇₀t+½pt²；由 ṡ = √(1+y′²)·ẋ 反推 ẋ 与 x(t) 的积分式。*

## 本讲小结

- 控制律 $u=-ke_{rr}+\delta_f$ 的最后一块拼图：误差状态 $e_{rr}$ 由"车状态 $(\vec x,\vec v,\varphi)$ + 参考线离散点"计算，不需要额外的"误差传感器"。
- 连续曲线投影有求解麻烦与多值麻烦（直线唯一、圆处处垂直、椭圆多法线足）——工程上用**离散最近点（match-point）+ 几何近似**替代。
- 匹配点法四步：①最近点；②圆弧近似（$\vec\tau_m,\vec n_m$）；③ $e_d\approx(\vec x-\vec x_m)\cdot\vec n_m$；④ $e_s\approx(\vec x-\vec x_m)\cdot\vec\tau_m$。
- 老王改进：$\theta_r=\theta_m+\kappa_m e_s$（圆弧上 $\Delta\theta=\kappa s$ 精确），比 Apollo 的 $\theta_r=\theta_m$ 好 **约 170 倍**（本站实测 0.007° vs 1.15°，偏差恰为理论值 $\kappa e_s$）。
- 全链路代换：$\kappa_r\approx\kappa_m$、$\dot s\approx\frac{|\vec v|\cos(\theta-\theta_r)}{1-\kappa_re_d}$、$e_\varphi\approx\varphi-\theta_r$、$\dot e_\varphi\approx\dot\varphi-\kappa_r\dot s$、$\dot e_d\approx|\vec v|\sin(\theta-\theta_r)$。
- 弧长预处理：$s=\int\sqrt{1+y'^2}\mathrm{d}x$ 解析定义，工程用弦长累加建表（−0.0067%）；圆弧 $\mathrm{d}s=R\,\mathrm{d}\theta$；可由 $s(t)$ 反推 $x(t)$ 预测匹配点窗口。

> 匹配点搜索为什么只在上一帧附近的小窗口找，而不是全表搜？
>  三个理由：① 省算力（全表搜是 O(N)，窗口搜是 O(窗口)）；② 避开多值陷阱——第 02 节说过圆/椭圆上"最近点"可能跳到对面去，窗口约束天然排除；③ 匹配点序列必须连续（$e_s$、$\dot s$ 才连续），全局搜索可能一帧跳几十米，误差状态瞬间跳变，控制器跟着抖。</

> 这一讲和第四讲的"解析投影"是什么关系？
>  第四讲假设投影点已知，推导误差动力学；本讲解决"投影点从哪来"：连续解析投影在离散点列上不存在，用匹配点+圆弧近似替代。近似的误差（e_d 约 1cm、θᵣ 老王法约 0.007°）远小于闭环控制精度要求，所以第四~六讲的一切结论在离散实现里依然成立。</


---

# 三讲合一：横向控制完整算法的工程形态

*第三讲到第七讲把零件造齐了——本讲组装成**可跑在车上的完整算法**：整车参数与轨迹点表怎么进、$k$ 与 $\delta_f$ 与 $e_{rr}$ 六大计算模块怎么排、LQR 增益怎么**按速度查表**（空间换时间）、预测模块怎么补"算法不会提前打轮"的滞后性。附带的补充篇回答一个真实困扰：**过弯时方向盘为什么抖**——匹配点切换是根源，老王改进实测把转角抖动压掉 **57 倍**。本站还发现板书预测外推在弯道上有 $v^2t_s^2/2R$ 的虚假误差，并给出"预测曲率提前馈"的修正（进弯峰值改善 38%）。*

`算法综合` · `K 查表` · `预测模块` · `抖动根源与治理`

## 算法输入、输出与四步过程

- **输入**：① 整车参数 $a,\ b,\ C_{af},\ C_{ar},\ m,\ I_z$；② 车辆位置与状态 $x,\ y,\ \varphi,\ v_x,\ v_y,\ \dot\varphi$；③ 规划轨迹点表 $(x_r,\ y_r,\ \theta_r,\ \kappa_r)$ 序列。
- **输出**：$u=-k\,e_{rr}+\delta_f$——每拍一个前轮转角。
- **过程**：① 整车参数 + $v_x$ ⟹ $A,B$ $\xrightarrow{\ Q,R\ }$ $k$（dlqr）；② 车辆位置状态 + 轨迹点表 ⟹ $e_{rr}$；③ $k$ 的第 3 分量 + 整车参数 + $v_x$ ⟹ $\delta_f$；④ $k$ + $e_{rr}$ + $\delta_f$ ⟹ $u=-kx+\delta_f$。

这四步映射成**六个计算模块**：① A,B 计算 → ② LQR（出 $k$）→ ③ $e_{rr},\kappa$ 计算（含匹配点）→ ④ 前馈计算（出 $\delta_f$）→ ⑤ 最终控制 $u$；外加 ⑥ **预测模块**（见第 06 节，解决"算法不提前打轮"）。

![第八讲板书第 1 页](./ct08-full/assets/ct08-p-1.png)

*板书原页：算法输入/输出/四步过程（k 出自三四五讲、e_rr 出自四七讲、δ_f 出自六讲——"综合起来八讲 = 完整算法"红字）；流程图（模块①~⑤ 与 v_x 分发）。*

![第八讲板书第 4 页](./ct08-full/assets/ct08-p-4.png)

*板书原页：完整流程图重绘（含⑥预测模块）；预测动机大段红字——"人开车知道未来路径，弯前就打轮；算法 e_rr=0 就不打轮，控制具有滞后性 ∴ 加上预测模块"。*

## 模块① A,B 计算 · 模块② LQR 与 K 查表

**模块①**按当前 $v_x$ 代出第四讲的 $A,\ B$（下式为本站核对的正确版本；板书总结页有两处笔误，见下方勘误注）：

$$A=\begin{pmatrix}0 & 1 & 0 & 0\\ 0 & \tfrac{C_{af}+C_{ar}}{mv_x} & -\tfrac{C_{af}+C_{ar}}{m} & \tfrac{aC_{af}-bC_{ar}}{mv_x}\\ 0 & 0 & 0 & 1\\ 0 & \tfrac{aC_{af}-bC_{ar}}{I_zv_x} & -\tfrac{aC_{af}-bC_{ar}}{I_z} & \tfrac{a^2C_{af}+b^2C_{ar}}{I_zv_x}\end{pmatrix}\qquad B=\begin{pmatrix}0\\ -\tfrac{C_{af}}{m}\\ 0\\ -\tfrac{aC_{af}}{I_z}\end{pmatrix}$$

*板书红字警告一：A、B 里到处是 1/v_x，要考虑 v_x=0 的奇异性（工程上限幅 v_x ≥ v_min 或低速切运动学模型）。板书红字警告二：倒车过弯时自行车模型不适用（前轴载荷转移只是侧偏刚度变化，仍可用自行车模型）。*

⚠️ 板书勘误（本站比对发现）

第八讲总结页的 A 矩阵有两处与第四讲推导不一致：第 2 行第 4 列写成 $aC_{af}+bC_{ar}$（应为 $aC_{af}-bC_{ar}$）、第 4 行第 3 列写成 $-\frac{C_{af}+C_{ar}}{I_z}$（应为 $-\frac{aC_{af}-bC_{ar}}{I_z}$）。数值上差别巨大（如 $aC_{af}-bC_{ar}=+3.6\times10^4$ 而 $aC_{af}+bC_{ar}=-3.0\times10^5$，符号都反了）——应是总结页凭记忆默写的笔误，以第四讲推导为准（第四讲版本已经过非线性仿真交叉验证）。

**模块②**：$A,B$ 与整车参数和 $v_x$ 有关，而整车参数近似不变——所以**每一个 $v_x$ 都有唯一一个 $k$** 与之对应。离线把 $v_x$ 从 0.01 到 50 m/s（180 km/h）逐点解 dlqr，存成**增益表**；实际运行按 $v_x$ 查表插值，不再在线解 Riccati——**空间换时间**。优点：速度大大加快；缺点：耗费存储空间。

🎛️ 算一算：K 查表——拖速度看增益（本站预计算 + 线性插值）
 车速 v_x*v_x = 15.0 m/s (54 km/h)
 
 k₁（e_d 权重）``
 k₂（ė_d 权重）``
 k₃（e_φ 权重）``
 k₄（ė_φ 权重）``

![第八讲板书第 2 页](./ct08-full/assets/ct08-p-2.png)

*板书原页：模块① A,B 计算矩阵（含两处笔误，见勘误注）与 v_x=0 奇异性、倒车不适用红字；模块② LQR——"每个 v_x 都有一个 k 与之对应"、增益表（0.01~50 m/s）与查表流程、优缺点。*

## 模块③ e_rr 计算（13 步）· 模块④⑤ 前馈与最终控制

**模块③**就是第七讲匹配点法的落地伪码（每控制拍执行一次）：

- 1. 读轨迹点表 $(x_r,y_r,\theta_r,\kappa_r)$；2. 遍历找与 $(x,y)$ 最近点，序号记 $d_{\min}$；3. $\vec\tau=(\cos\theta_{d_{\min}},\sin\theta_{d_{\min}})$、$\vec n=(-\sin\theta_{d_{\min}},\cos\theta_{d_{\min}})$；4. 位矢差 $(x-x_{d_{\min}},\ y-y_{d_{\min}})$；
- 5. $e_d=\vec n^{\mathsf T}\cdot\Delta\vec e$；6. $e_s=\vec\tau^{\mathsf T}\cdot\Delta\vec e$；7. $\theta_r=\theta_{d_{\min}}+\kappa_{d_{\min}}e_s$（老王；Apollo 为 $\theta_{d_{\min}}$）；
- 8. $\dot e_d=|\vec v|\sin(\theta-\theta_r)=v_y\cos(\varphi-\theta_r)+v_x\sin(\varphi-\theta_r)$；9. $e_\varphi=\varphi-\theta_r$；10. $\dot s=\frac{v_x\cos(\varphi-\theta_r)-v_y\sin(\varphi-\theta_r)}{1-\kappa_{d_{\min}}e_d}$；11. $\dot e_\varphi=\dot\varphi-\kappa_{d_{\min}}\dot s$；12. $\kappa_r=\kappa_{d_{\min}}$；13. 输出 $e_d,\dot e_d,e_\varphi,\dot e_\varphi,\kappa_r$。

$$\text{模块④：}\quad k_3=K(3)\qquad \delta_f=\kappa\Big[a+b-b\,k_3-\frac{mv_x^2}{a+b}\Big(\frac{b}{C_{af}}+\frac{a\,k_3}{C_{ar}}-\frac{a}{C_{ar}}\Big)\Big]$$

$$\text{模块⑤：}\quad \delta=-k\,e_{rr}+\delta_f$$

*注意 k₃ = K(3)：前馈的 κ·(−b·k₃) 耦合项用的是"当前速度查出的增益表第 3 分量"——换速度，前馈跟着变。δ_f 里的 κ 就是模块③输出的 κᵣ。*

![第八讲板书第 3 页](./ct08-full/assets/ct08-p-3.png)

*板书原页：模块③ 的 13 步伪码（θᵣ 两种取法红字标注）；模块④ 前馈（k₃ = K(3)）；模块⑤ 最终控制 δ = −k·e_rr + δ_f。*

## 模块⑥ 预测：治"算法不会提前打轮"

板书用三张小图讲清动机：**直线段上车的 $e_{rr}=0$、切向对齐，算法不打方向盘——但人知道"前面要拐弯"，会提前打轮。算法控制具有滞后性，∴ 加预测模块**：把车辆位姿沿速度方向外推 $t_s$，拿预测位姿去算 $e_{rr}$：

$$x_{pre}=x+v\,t_s\cos\theta=x+v_x t_s\cos\varphi-v_y t_s\sin\varphi\qquad y_{pre}=y+v_y t_s\cos\varphi+v_x t_s\sin\varphi$$

$$\varphi_{pre}=\varphi+\dot\varphi\,t_s\qquad v_{x,pre}=v_x\qquad v_{y,pre}=v_y\qquad \dot\varphi_{pre}=\dot\varphi$$

*匀速直线外推：位置沿速度方向走 v·t_s（θ = φ + β 展开成 v_x、v_y 的分量），航向线性外推，速度保持。*

✅ 数值验证（本站补做）：预测外推在弯道上的陷阱与修正

场景：直线 30m → 圆弧 R=50m 衔接，$V_x=15$m/s，完整算法闭环（匹配点法 + dlqr 增益 + 第六讲前馈）：

| 方案 | 进弯后 \\|e_d\\| 峰值 | 末端稳态 |
| --- | --- | --- |
| 无预测（当前位姿） | 2.1 cm | 0.46 cm |
| 板书线性外推 t_s=0.2s | 11.2 cm | 9.84 cm |
| 预测曲率提前馈 t_s=0.2s（本站修正） | 1.3 cm | 0.46 cm |


- **板书外推的陷阱**：弯道稳态时，沿速度方向的直线外推会"切出"弯道——虚假横向误差 $\approx\frac{v^2t_s^2}{2R}$（t_s=0.2s、R=50 时恰为 9cm），控制器把它当真误差去修，峰值恶化 5 倍、稳态抬到 9.8cm。直道上它是对的，弯道上它错。
- **修正方案（本站提出并验证）**：预测的对象不该是"位姿"，而是"前方曲率"——$\delta_f$ 里的 $\kappa$ 取前方 $\kappa(s+v_xt_s)$（提前馈），$e_{rr}$ 仍用当前位姿投影。峰值 2.1→1.3cm（改善 38%），稳态不变。动机保留（提前打轮），陷阱避开。
- **启示**：把"预测"加进误差回路要格外小心——它改变的是"参考系"；加进前馈回路则只改变"已知的未来"。后者安全得多。

![第八讲板书第 5 页](./ct08-full/assets/ct08-p-5.png)

*板书原页：模块⑥ 预测公式——x_pre/y_pre 的速度方向外推（θ=φ+β 展开）、φ_pre 线性外推、速度保持。*

## 番外：过弯方向盘抖的根源（补充篇）

$u=-ke_{rr}+\delta_f$ 会突变，抖动来源有三（板书红字）：① $\theta_r$ 发生了突变；② 规划曲线 $\kappa$ 发生了突变；③ **侧偏刚度 $C_f, C_r$ 发生了突变（真实）**。①②是离散化的假象，③是真实物理（载荷变化改变轮胎刚度）。其中**匹配点切换时 $\theta_r$ 会发生突变，这就是转弯时抖动的根源**——每次最近点切换，$\theta_r=\theta_m$ 跳变 $\kappa\Delta s$，经 $k_3$ 放大直接进方向盘。

老王的改进（第七讲）此时给出了推导：$e_s=(\vec x-\vec x_m)\cdot\vec\tau_m$，圆弧上 $\kappa\cdot e_s=\frac{\Delta S}{R}$（$R$ 为曲率半径）——真实的角度差是 $\theta_r=\theta_m+\frac{\Delta S}{R}\approx\theta_m+\kappa e_s$。且 $e_s$ 会随运动不断变化（$(\vec x-\vec x_m)\cdot\vec\tau<0$ 时为负），$\theta_r$ 随之连续变化，而不是一跳一跳。

✅ 数值验证（本站补做）：抖动治理 57 倍

同一"直线→圆弧"仿真（Vx=15、R=50、Δs=2m），稳态弧段内（剔除进弯曲率阶跃）统计：

| 方案 | δ 帧间最大跳变 | e_φ 波动 std |
| --- | --- | --- |
| θᵣ=θₘ（Apollo） | 3.58° | 0.680° |
| θᵣ=θₘ+κₘ·e_s（老王） | 0.06° | 0.005° |


理论核对：每次匹配点切换 $\Delta\theta_r=\kappa\Delta s=2.29°$，经 $k_3=1.11$ 放大 ≈ 2.55°，与实测 3.58° 同量级（还叠加 $k_2\dot e_d$ 的跳变）。**转角抖动压掉约 57 倍**——第七讲那行红字"θᵣ = θₘ + κₘ·e_s（我）"的工程价值，在这里兑现。

![补充篇第 1 页](./ct08-full/assets/ct08x-p1-1.png)

*板书原页（第八讲补充）：u 突变抖动三原因（θᵣ 突变 / κ 突变 / 侧偏刚度突变-真实）；e_rr 各分量与 δ_f=f(κappa, v_x, a, b, Cf, Cr)；匹配点切换时 θᵣ 突变导致 e_φ 突变——"转弯时抖动的根源"（红字）；解决办法：①规划密一点 × ② θᵣ = θₘ + κ·e_s ✓。*

![补充篇第 2 页](./ct08-full/assets/ct08x-p2-2.png)

*板书原页（第八讲补充）：e_s 与 κ·e_s = ΔS/R 的几何；真实 θᵣ = θₘ + ΔS/R ≈ θₘ + κ·e_s；e_s 随运动不断变化（(x⃗−x⃗ₘ)·τ⃗ < 0 时为负）、θᵣ 连续变化。*

## 动图：完整算法跑一遍"直线进弯"，三方案对比

完整算法闭环（直线 30m → 圆弧 R=50m）：左图车与路径；右上 **e_d(t) 三方案对比**——无预测（红）、板书外推（橙，弯道上虚高）、预测曲率提前馈（蓝，最低）；右下 **δ(t) 抖动对比**——Apollo θᵣ（灰，锯齿）vs 老王 θᵣ（蓝，平滑）：

![动图：svg-fullalgo](./ct08-full/assets/demo-shots/svg-fullalgo.png)

> 左：蓝车沿直线 30m 进入 R=50m 圆弧（灰虚线为离散参考线）。右上：e_d(t)——板书外推（橙）在弯道上被 v²t_s²/2R 虚假误差顶高；预测曲率提前馈（蓝）峰值最低。右下：δ(t)——θᵣ=θₘ（灰）每次匹配点切换跳 κ·Δs≈2.3°（经 k₃ 放大）；θᵣ=θₘ+κₘ·e_s（蓝）平滑。

动图 1 · 完整算法综合：预测方案对比 + 抖动治理（Vx=15、R=50、Δs=2m）

## 本讲小结

- 三讲合一：$u=-ke_{rr}+\delta_f$ 的完整算法 = 六模块流水线（① A,B → ② LQR → ③ e_rr/κ 匹配点计算 → ④ 前馈 → ⑤ 最终控制 + ⑥ 预测）。
- K 查表：$A,B$ 只随 $v_x$ 变——离线解出 0.01~50 m/s 的增益表，在线查表插值（空间换时间）；本站实测 $k_1$ 全速度段几乎不变（≈0.30）、$k_3$ 随速度 0.89→1.59，闭环极点全部稳定。
- 工程警告：$v_x=0$ 时 A、B 奇异（限幅或切运动学模型）；倒车过弯自行车模型不适用。
- 板书勘误：总结页 A 矩阵两处笔误（$aC_{af}+bC_{ar}$、$-\frac{C_{af}+C_{ar}}{I_z}$），以第四讲推导为准。
- 预测模块：动机是控制滞后性；板书线性外推在弯道引入 $\frac{v^2t_s^2}{2R}$ 虚假横向误差（实测峰值 2.1→11.2cm）——修正为"预测曲率提前馈"（κ 取前方，e 用当前），峰值 1.3cm（改善 38%）。
- 抖动治理：匹配点切换 $\Delta\theta_r=\kappa\Delta s$ 经 $k_3$ 放大是转弯抖动根源（实测 δ 跳变 3.58°）；$\theta_r=\theta_m+\kappa_m e_s$ 压掉 57 倍（0.06°）。侧偏刚度突变是真实抖动源，只能靠悬架与轮胎改进。

> 为什么 K 查表不会失准？车速连续变化而表是离散的。
>  k(v_x) 对 v_x 连续且变化平缓（本站实测 k₁ 在 0.5~50 m/s 全程只从 0.316 变到 0.297），线性插值误差可忽略。真正要小心的是低速端：v_x→0 时 A 中 1/v_x 项爆炸，表在低速端要么加密采样、要么直接切换到运动学模型（无 1/v_x 项）。</

> 预测时间 t_s 该取多大？
>  用"预测曲率提前馈"时，t_s 决定提前量：理想值 ≈ 转向系统的等效滞后（传感器到轮胎的执行延迟）。本站验证 t_s=0.2s 已能把进弯峰值压掉 38%；再大会过度提前（弯还没到就把方向盘打满）。板书线性外推则相反——t_s 越大弯道上假误差越大（v²t_s²/2R），不建议进误差回路。</


---

# 踩下油门时，你到底在控制什么？

*横向控制管"车往哪拐"，纵向控制管"车跑多快"。开篇先纠正一个直觉错误：踩油门改变的不是发动机转速，也不是扭矩——是**功率**。链条是：油门 → 功率 → （转速 / 扭矩）→ 车速 / 加速度。顺着这条链，本讲讲清 $P=M\omega$、发动机为什么需要变速器而电机不需要，并给出后续纵向控制使用的**电机分段模型**（恒扭矩 + 恒功率，节流阀 $thr$ 缩放）。*

`纵向控制开篇` · `P = M·ω` · `发动机 vs 电机` · `恒扭矩 / 恒功率模型`

## 踩下油门/刹车时，你到底在控制什么？

- **横向控制**：方向盘 → 前轮转角 → 车的航向——链条直观。
- **纵向控制**：油门/刹车 → **?** → 车加速/减速——这个"?"是什么？
- 直觉答案一：? 指"发动机转速"——✗；直觉答案二：? 指"发动机扭矩"——✗（扭矩与车加速直接相关，但踩油门并没有"直接"改变扭矩）。
- **正确答案**：油门 → **发动机功率被改变** → ? → 车加速；刹车 → 制动压力增大 → 制动盘摩擦增大 → 阻力增大 → 车减速。
- 功率与车加速不直观——那么什么与车加速直接相关？$v\uparrow$、$a\uparrow$、车轮上的驱动力 $F$ → 发动机扭矩。把链条接起来：

$$\text{油门}\ \to\ \text{功率}\ \to\ \frac{\text{转速}}{\text{扭矩}}\ \to\ \frac{\text{车速}}{\text{加速度}}\ \to\ \text{车加速}\qquad\checkmark$$

*油门是"功率旋钮"：它设定功率，功率在当前转速下换算成扭矩，扭矩经传动系变成轮上驱动力，力才直接产生加速度。*

**$P$ 与 $M$、$\omega$ 的关系**（初中物理 $P=Fv$）：轮缘力 $F$ 作用在半径 $r$ 上，线速度 $v=\omega r$：

$$P=Fv=F\cdot r\cdot\frac{v}{r}=M\cdot\omega$$

*功率 = 扭矩 × 角速度。这是纵向控制全程都在用的换算：知道功率与转速，扭矩就定了；知道扭矩与轮半径，驱动力就定了。*

## 发动机为什么需要变速器

发动机的扭矩-转速曲线（不同油门/功率下的曲线族）显示：它**最好只在高效/高扭矩区运行**，才能发挥最大优势——但这个高效区很窄（本讲例：(2900, 3200) rpm，红线区外扭矩骤降）。**变速器应运而生**：通过切换齿轮把发动机"钉"在高效区，却输出不同轮端转速。

$$\omega_1 r_1=\omega_2 r_2\qquad\text{（齿轮啮合线速度相等）}$$

*3000rpm 的小轮（r₁）带动 3 倍半径的大轮 → 1000rpm（减速增扭，启动/爬坡）；反之 3000rpm 变 7000rpm（增速，高速）。本站验算见下方验证框。*

齿轮切换术语叫**换挡**：一挡（最慢、扭矩最大、启动/爬坡）→ 二三挡（城市）→ 五挡（最快、扭矩最小、高速）。发动机靠换挡拓宽高效区；而**电机根本不需要变速器**——对比：

|  | 发动机 | 电机（永磁同步） |
| --- | --- | --- |
| 最高转速 | 6500 rpm | 16000 rpm |
| 高效区间 | (2900, 3200) rpm——很窄 | (300 ~ 11000) rpm——极宽 |
| 低速 | 差（扭矩不足） | 极强（恒扭矩平台，起步即最大扭矩） |
| 高速 | 较弱 | 差（恒功率段扭矩按 1/ω 下降） |
| 变速器 | **需要**（5~8 挡） | **不需要**（单级减速器即可） |


典型对照：法拉利/兰博基尼 V12 发动机 vs Tesla Model S（1.9s 百公里加速、永磁同步电机）——电机的低速扭矩就是那 1.9s 的来源。**我们的例子基于电动汽车**。

![第九讲板书第 1 页](./ct09-pathspeed/assets/ct09-p-1.png)

*板书原页：横向 vs 纵向控制链条；"? = 发动机转速 ✗ / 扭矩 ✗ / 功率 ✓"的推理（红字）；P = Fv → P = M·ω；发动机扭矩-转速曲线族开头。*

![第九讲板书第 2 页](./ct09-pathspeed/assets/ct09-p-2.png)

*板书原页：发动机高效区窄 → 变速器应运而生；齿轮原理 ω₁r₁ = ω₂r₂ 与换挡语义（一挡~五挡）；发动机（最高 6500、高效区窄、需变速器）vs 电机（最高 16000、高效区宽、不需变速器）转速扭矩图对比。*

## 本讲电机模型：恒扭矩 + 恒功率两段式

电机特性天然分两段：**恒扭矩段**（0 到转折转速，扭矩平台）与**恒功率段**（转折转速以上，扭矩按 $1/\omega$ 下降、功率保持）。本讲用的电机参数：最大扭矩 $M_{\max}=380$ N·m，最大功率 $P_{\max}=180$ kW。转折点由两段曲线的交点决定：

$$\omega_c=\frac{P_{\max}}{M_{\max}}=\frac{180000}{380}=473.68\ \mathrm{rad/s}=4523\ \mathrm{rpm}$$

*板书笔误：分母写成了 300——应为最大扭矩 380（180000/380=473.68 才能得出 4523rpm；180000/300=600 对不上）。本站验算见下方验证框。*

引入**节流阀 $thr\in[0,1]$**（油门开度）后，扭矩-转速关系为分段线性/双曲模型：

$$M(\omega,\ thr)=\begin{cases}380\cdot thr & 0\le\omega\le 4523\ \mathrm{rpm}\\[4pt] \dfrac{380\cdot 4523\cdot thr}{\omega} & \omega>4523\ \mathrm{rpm}\end{cases}$$

*恒扭矩段：扭矩与油门成正比；恒功率段：$M\omega=P_{\max}\cdot thr$，扭矩随转速反比下降。thr=1（全油门）= 图中包络线；thr=0.3 时恒扭矩平台为 114 N·m、恒功率为 54 kW。*

✅ 数值验证（本站补做）

- **转折点**：$\omega_c=180000/380=473.68$ rad/s $=4523.4$ rpm——与板书一致（分母 380 为正解）。
- **恒功率检验**：$\omega=16000$ rpm 处 $M=380\times4523/16000=107.4$ N·m，$P=M\omega=179986$ W ≈ 180 kW ✓。
- **thr 缩放**：thr=0.3 时恒扭矩平台 114 N·m、恒功率 54 kW（=180×0.3）✓；thr=0.1 → 38 N·m、18 kW ✓——整个曲线族是全油门包络的等比缩放。
- **齿轮**：3000rpm 小轮带 3 倍大轮 → 1000 rpm ✓；带 r₂=r₁/2.33 的小轮 → 6990 rpm ✓（板书 7000）。

拖动下面的滑块，看油门开度与转速如何共同决定工作点——恒扭矩平台、恒功率双曲线与 $P=M\omega$ 的关系一目了然：

![动图：svg-motor](./ct09-pathspeed/assets/demo-shots/svg-motor.png)

> 横轴转速 ω（rpm）、纵轴扭矩 M（N·m）。蓝色曲线为当前 thr 的 M-ω 特性：平台（恒扭矩段）+ 双曲线下降（恒功率段，虚线标注转折点 4523rpm）；紫色虚线为 P=M·ω 等功率双曲线参考（180kW 全油门）。红点是当前工作点。灰色细线族为其他 thr 的特性（thr=0.3/0.6）。

交互图 · 电机分段模型：恒扭矩 + 恒功率，节流阀 thr 缩放（380 N·m / 180 kW）

![第九讲板书第 3 页](./ct09-pathspeed/assets/ct09-p-3.png)

*板书原页：电机特性两段式（恒扭矩→恒功率，转折 5500 附近示意）；电机参数 380 N·m / 180 kW；thr=1/0.3/0.1 曲线族；ω_c 计算（分母笔误 300）与 M(ω, thr) 分段公式。*

## 本讲小结

- 纵向控制的"?"是**功率**：油门 → 功率 → （转速/扭矩）→ 车速/加速度。转速、扭矩都不是油门的直接控制量。
- $P=M\omega$：功率、扭矩、角速度的铁三角，纵向控制全程的换算基础。
- 发动机高效区窄（(2900,3200) rpm）→ 需要变速器（$\omega_1r_1=\omega_2r_2$，换挡拓宽高效区）；电机高效区宽（300~11000 rpm）+ 恒扭矩起步 → 不需要变速器。
- 电机分段模型：转折 4523 rpm（$=P_{\max}/M_{\max}=180000/380$，板书分母笔误 300）；$M=380\cdot thr$（恒扭矩）、$M=380\cdot4523\cdot thr/\omega$（恒功率）——后续纵向控制的被控对象。

> 为什么电机低速扭矩反而最强、发动机却不行？
>  发动机靠进气-喷油-点火做功，低转速时每循环做功次数少、进气管气流惯性建立不起来，扭矩上不去还要克服自身摩擦；电机则是磁场与电流直接产生电磁转矩，零转速即可输出最大扭矩（恒扭矩平台从 0 rpm 开始）。这就是电动车 1.9s 百公里加速而超跑要靠 V12 高转轰鸣的物理根源。</

> 恒功率段扭矩为什么必须按 1/ω 下降？
>  $P=M\omega$ 是功率守恒：电机电学上能输出的功率有上限（180 kW），转速升高后 $M=P/\omega$ 必须反比下降，否则功率超限。物理上由电机绕组的电压/电流限制决定：反电动势随转速升高，可用电流减小，扭矩随之下降。</


---

# 油门标定表：把整台车变成一张可查的函数表

*第九讲说清了油门是"功率旋钮"——但控制器的需求输出是**加速度**，中间还隔着转速、传动系与阻力。本讲讲工程上怎么把这条链一次性"标定"成一张二维查表 $thr=f(v,a)$：恒油门做实验 → $v$-$a$ 曲线族 → 三维点云 → 建表。这就是 Apollo 真实在用的 **calibration table**；顺便回答：为什么刹车一维就够？*

`标定表 calibration table` · `thr = f(v, a)` · `刹车一维 a = f(brake)` · `Apollo 纵向控制实践`

## 缺的那块拼图：油门踩多少，才有想要的加速度？

- **第九讲给的是正向链路**：油门 $thr$ → 功率 → 扭矩 $M(\omega,thr)$ → 轮上驱动力 → 加速度。物理上，给定车速 $v$ 和油门，车的加速度**唯一确定**。
- **但控制要的是反着解**：上层纵向控制器（后面讲的串级 PID）输出的需求量是"加速度 $a$"，执行层必须回答——**当前车速 $v$ 下，油门踩多少才能产生这个 $a$？**
- 写成函数：正向是 $a=g(v,\ thr)$（物理确定）；控制需要的是**反函数** $thr=f(v,\ a)$。
- 为什么 $f$ 没有解析式？——真实车的扭矩 map、传动效率、滚阻系数、风阻系数全部因车而异、只能实测；燃油车甚至连电机公式都没有。**答案只有一个字：标定。**

$$\underbrace{a=g(v,\ thr)}_{\text{正向：物理决定}}\qquad\xrightarrow{\ \text{标定}\ }\qquad\underbrace{thr=f(v,\ a)}_{\text{反向：控制需要}}$$

*板书框图：油门 → 车 → 输出 $v$ 与 $a$。"做实验，踩不同的油门，得到不同的 $v$、$a$ 曲线"——用大量实测点把反函数填出来。*

## 标定实验：恒油门阶梯 → 曲线族 → 点云

**实验设计**：油门保持恒定（如 $thr=0.3$），从静止起步，记录车速与加速度。两条曲线的形状都有明确物理含义：

- **$v(t)$ 渐饱和**：速度升高 → 恒功率段驱动力 $F\propto 1/v$ 下降、空气阻力 $\propto v^2$ 上升 → 加速度趋零 → 车速收敛到"驱动力 = 阻力"的平衡速度。
- **$a(t)$ 先升后降**：起步瞬间动力系统建立扭矩需要时间（执行器滞后，曲线上升段）；扭矩建立后随 $v$ 增大驱动力衰减、阻力增大（下降段）。
- **合并 $v$、$a$**：把 $t$ 消掉，画 $a$ 对 $v$ 的曲线——恒油门下车速与加速度**一一对应**。这就是板书的 $v$-$a$ 曲线。
- **换油门重做**：$thr=0,\ 0.1,\ 0.2\cdots$ 各得一条曲线，组成曲线族；在 $(v,\ a,\ thr)$ 三维空间里是一张曲面、一批三维点。

$$\text{大量实验点}\ (v,\ a,\ thr)\ \xrightarrow{\ \text{拟合/建表}\ }\ thr=f(v,\ a)$$

*老王点题：$f(v,a)$ 叫做"模型"（深度学习术语）——用监督学习的话说：训练数据 = 标定实验点云，输入 $(v,a)$，输出 $thr$，这就是一个回归问题。*

拖动滑块改变恒定油门，重跑一次标定实验（执行器取一阶滞后 $\tau=0.25$ s，车辆参数衔接第九讲电机）——右下角 $v$-$a$ 平面上，一条恒油门曲线就是未来标定表的一行"等油门线"：

![动图：svg-calib](./ct10-longitudinal/assets/demo-shots/svg-calib.png)

> 四个面板：thr(t) 阶跃（标定输入）、v(t)（渐饱和）、a(t)（先升后降）、a-v 相平面（消去 t 的恒油门曲线）。曲线随动画逐点描绘；红点为 a(t) 峰值与相平面上的对应位置。换 thr 即换一条等油门线——所有 thr 的曲线族铺满 (v, a) 平面，就是标定表的全部原料。

交互图 · 标定实验仿真：恒油门 → v(t) / a(t) / v-a 相平面（电机 380 N·m / 180 kW，m=1500 kg，执行器滞后 τ=0.25 s）

![第十讲板书第 1 页](./ct10-longitudinal/assets/ct10-p-1.png)

*板书原页：油门→车→(v, a) 框图；恒 thr=0.3 实验得 thr(t) / v(t) / a(t) 三条曲线；v、a 合并成 v-a 曲线；不同 thr 的曲线族与 (a, v, thr) 三维曲面；"通过做实验得到大量 (v, a, thr) 三维点，从而拟合出 thr = f(v,a)"；f(v,a) 叫做模型（深度学习术语）。*

## 标定表的制作：一行车速、一列加速度，格子存油门

有了点云，工程上最直接的存法是**二维查表**：行按车速 $v$ 划分、列按加速度 $a$ 划分，每个格子里存标定得到的油门值。板书给的规格：

$$v:\ 0\to 50\ \mathrm{m/s},\ \text{步长}\ 0.01\ \Rightarrow\ 5001\ \text{行}\qquad a:\ 0\to 5\ \mathrm{m/s^2},\ \text{步长}\ 0.01\ \Rightarrow\ 501\ \text{列}$$

*表格尺寸 $5001\times501=2{,}505{,}501$ 格；float32 存储约 9.6 MB——一张表完全放得下，这正是 Apollo 控制配置文件里 calibration_table 字段的真实形态。*

**使用**：规划/控制器给出需求 $(v,\ a)$ → 在表上取 4 个邻格做**双线性插值** → 输出 $thr$。查表 + 插值是微秒级运算，且不假设任何函数形式——标定数据原样可用。**为什么必须二维？**因为同样油门在不同车速下加速度完全不同（恒功率段 $F\propto 1/v$、阻力 $\propto v^2$）：本站合成车辆上 $v=40$ m/s 时 $thr=1$ 仅得 $a=2.33$ m/s²、$thr=0.5$ 得 $a=0.90$；而 $v=10$ m/s 时 $thr=1$ 可得 $a\approx 6$——油门表的"地形"随 $v$ 剧烈起伏，一张二维网才能铺住。

下面这张热力图就是一张标定表（颜色 = 油门值），用本站合成车辆（第九讲电机 + 滚阻 + 风阻）反解生成。把鼠标放上去——每个格子就是一次查表：

![动图：svg-brake](./ct10-longitudinal/assets/demo-shots/svg-brake.png)

> 横轴车速 v（0~50 m/s）、纵轴需求加速度 a（0~5 m/s²）、颜色 = 查表油门 thr（蓝→红 = 0→1）。灰色区域 = 该车速下电机做不到的加速度（超出可达包络）。白色竖虚线 = 恒扭矩/恒功率分界车速 15.8 m/s（电机转折 4523 rpm 换算到轮端）。同一 v 下越想要大 a → 油门越大；同一 a 下 v 越大 → 油门越大（恒功率段驱动力衰减 + 阻力增大）。

交互图 · 油门标定表热力图：thr = f(v, a)，hover 查表（演示网格 101×51；板书全尺寸 5001×501）

![第十讲板书第 2 页](./ct10-longitudinal/assets/ct10-p-2.png)

*板书原页：标定表制作——行为 v（0→50）、列为 a（0→5）、步长均 0.01、格内存 f(v,a)（上半）；"刹车不像油门：油门 thr = f(v,a)，刹车 a = f(brake)"与刹车曲线（先陡后缓，下半）。*

## 刹车为什么一维就够

板书一句话："刹车不像油门"。油门要二维 $thr=f(v,a)$，刹车只需一维 $a=f(brake)$。物理原因：制动是**摩擦力矩**——卡钳压紧制动盘，力矩大小取决于液压压力（踏板开度），**与转速基本无关**；而电机的驱动能力受功率上限约束，才不得不依赖转速。唯一残留的速度依赖是空气阻力在帮忙减速：

$$\text{油门：}\ thr=f(v,\ a)\quad\text{二维}\qquad\Longleftrightarrow\qquad\text{刹车：}\ a=f(brake)\quad\text{一维}$$

*本站合成车辆验证：brake=0.5 时 v=10 得 a=−3.95、v=40 得 a=−4.35 m/s²——随速度只漂移 0.4，近似一维成立；对比油门端同 v 范围内 thr=1 的可达 a 从 6 掉到 2.33 m/s²，必须二维。*

刹车曲线形状"先陡后缓"：踏板开度小时制动力矩增长快（城市微调工况分辨率高），开度大时逐渐饱和（ABS 介入前的极限）。两条几乎重合的曲线（v=10 与 v=40）直观展示"与车速基本无关"：

![动图：svg-brake](./ct10-longitudinal/assets/demo-shots/svg-brake.png)

> 横轴制动踏板开度 brake（0~1）、纵轴加速度 a（负 = 减速）。深色曲线为 v=10 m/s、绿色曲线为 v=40 m/s——几乎重叠，说明制动加速度只由踏板开度决定（微小的纵向错位来自空气阻力）。曲线形状：先陡后缓（幂律 + 饱和），板书手绘同款。

交互图 · 刹车标定曲线：a = f(brake) 一维，与车速基本无关
 

 
 🔍 工程对照：Apollo 就是用这张表

- Apollo 官方文档对纵向控制的定义：串级 PID（位置环 → 速度环）产出**需求加速度**，再经"标定表：速度、加速度和油门、刹车的对应关系表，通过输入速度、加速度可以查出对应的油门、刹车"。
- 标定表通过"车辆动力学云标定"流程生成（采集踏板数据 → 云端优化 → 生成 车型_calibration_table.pb.txt
- apollo/modules/control/conf/control_conf.pb.txt
- 开环/闭环的分工：Apollo 调参文档写明——**开环靠标定表生成**（把车本身的非线性一次吃掉），**闭环靠 PID 调参**（修正残差）。这与第八讲"前馈吃已知、反馈吃残差"的思想完全同构。
- 油门/刹车的仲裁：查表输出一对 (油门, 刹车) 值——"如果刹车值不为 0，表示刹车值有效，否则表示油门值有效"（工程上避免两者同时输出）。

## 数值验证与小结

✅ 数值验证（本站补做）：合成车辆全流程标定

- **被控对象**：第九讲电机（380 N·m / 180 kW，转折 473.68 rad/s = 4523 rpm）+ 减速比 $i_0=9$、轮径 0.3 m、滚阻 0.010、风阻 $C_dA=0.65$——最高车速 201 km/h，标定表覆盖 0~50 m/s 合理。
- **恒 thr=0.3 实验**（执行器滞后 $\tau=0.25$ s）：$a(t)$ 峰值 2.06 m/s² @ t=1.9 s（先升后降 ✓），$v(t)$ 平衡车速 161 km/h（渐饱和 ✓）。
- **点云 → 建表**：thr ∈ {0.1…1.0} 生成 473 个 $(v,a,thr)$ 点；固定 $v$ 时 $a(v,thr)$ 关于 $thr$ 单调 → 二分反解填表。
- **闭环查表验证**：6 个目标点（v=5,a*=3.0 … v=45,a*=0.3）查表得 thr → 前向模型复现 a，**误差全部 0.0 mm/s²**——标定表精确invertible（单调可逆）。
- **刹车一维验证**：brake=0.5 时 |a| 随 v（10→40 m/s）仅漂移 0.4 m/s²；油门端同跨度可达 a 从 ~6 掉到 2.33 m/s²——二维 vs 一维对比鲜明 ✓。

- 控制需要的是**反函数** $thr=f(v,a)$：正向物理 $a=g(v,thr)$ 没法解析求逆——只能标定。
- 标定流程：恒油门实验 → $v(t)/a(t)$ → $v$-$a$ 曲线 → 曲线族 → $(v,a,thr)$ 点云 → 拟合/建表。老王点题：这就是深度学习说的"模型"（监督回归）。
- 标定表：v 0→50 @0.01（5001 行）× a 0→5 @0.01（501 列）≈ 250 万格 ≈ 9.6 MB；使用时双线性插值，微秒级。
- 油门二维（驱动能力受功率/转速约束）、刹车一维（摩擦力矩与转速无关）—— Apollo calibration table 是这套方法的工业标准落地。

> 为什么不直接用电机公式 $M(\omega,thr)$ 算油门，非要标定？
>  公式里全是"未知数"：真实电机的扭矩 map 与效率 map、减速器效率、滚阻系数、风阻面积都因车而异，出厂参数给不准；燃油车更没有干净的功率公式（进气、点火、变矩器全是非线性）。标定表把这一整条功率链的非线性**一次性实测封装**——这正是 Apollo 对每款车型单独做云标定的原因。公式适合教学建模，查表适合上车。</

> 需求点 (v, a) 落在标定表外（灰色区）怎么办？
>  三层兜底：① 查表前把 v、a clamp 到表边界；② 灰色区（该车速物理上达不到的加速度，如 v=50 m/s 时要 a=4）双线性插值会外推出 thr>1，需截断到 1——"地板油也做不到"；③ 真正的残差由上层 PID 闭环消化：这一拍没跟上，下一拍速度误差更大、需求 a 自动修正。表的职责是"吃掉已知的非线性"，跟踪残差不是它的活。</


---

# 规划接口：让车照着规划的轨迹走

*控制模块的功能一句话：**接收一条规划的轨迹，让车按照规划的轨迹运动**。本讲补上最后一块拼图——规划输出笛卡尔轨迹 $x(t),\,y(t)$，怎么变成横向 LQR 与纵向 PID 能吃的参考量（$\theta_r,\ k_r,\ \dot s,\ v_p,\ a_p$）。番外再补一堂车辆动力学的收官课：**转向不足 / 过度转向**——为什么民用车都调校成不足转向。至此全套 12 讲闭环。*

`规划接口` · `五次多项式轨迹` · `θ_r / k_r / ṡ / v_p` · `番外 · 转向不足/过度`

## 课程全景：12 讲的地图

完结讲先回看整张地图。老王在板书第一页把 12 讲分成了四段，各自的数学工具与适用域一目了然：

| 讲次 | 主题 | 关键工具 | 适用域 / 前提 |
| --- | --- | --- | --- |
| 1–2 | 开篇 · 运动学方程 | $\tan\delta = \dfrac{L}{R}$、自行车模型 | 低速（大小转角均可） |
| 3–8 | 横向控制 | 二自由度 + LQR + 前馈 + 匹配点 | 小转角（低速高速均可） |
| 9–11 | 纵向控制 | $P=M\omega$ · 双 PID · 标定表 | 油门/刹车执行链 |
| 12 | 横纵向控制 · 规划接口 | 五次多项式 + 曲线论 | 衔接规划输出 |


三条主线在最后一讲汇合：**横向**（第 3–8 讲的 LQR + 前馈需要参考线提供 $\theta_r,\ k_r$）、**纵向**（第 9–11 讲的双 PID 需要 $\dot s,\ v_p,\ a_p$）、**规划**（提供轨迹本身）。本讲就是把规划给的 $x(t),\,y(t)$ 加工成这些量。

![第十二讲板书第 1 页](./ct12-final/assets/ct12-p-1.png)

*板书原页：12 讲分段总览（1–2 运动学 · 3–8 横向 LQR · 9–11 纵向双 PID · 12 规划接口）；控制模块功能定义；轨迹规划 x(t), y(t)；停车例（0→100m 用时 20s，起终点全零速度边界）与换道例（起点 x=0, ẋ=10 → 终点 x=40, ẋ=20, 横移 y=10，驶入）。*

## 规划的轨迹长什么样

板书在轨迹表示上做了一个耐人寻味的取舍：**$s(t)$、$d(t)$（Frenet 表示）被划掉，留下 $x(t),\,y(t)$（笛卡尔表示）**。这不是否定 Frenet——第七讲的匹配点法正是在笛卡尔轨迹上现场重建 Frenet 误差（$e_{rr},\ e_\phi,\ e_s$）。划掉的含义是：**规划给控制的原始接口就是全局笛卡尔轨迹**，误差坐标系是控制自己算的，不该指望规划给。

- **停车例**：$x$: $0\to100$ m、用时 20 s，起终点位姿速度加速度全零——泊车/靠边停车的典型边界。
- **换道例（本讲主例）**：起点 $x=0,\ \dot x=10$ m/s，终点 $x=40$ m、$\dot x=20$ m/s、横移 $y=10$ m，起终横向速度/加速度全零——"驶入"：一边加速一边并入邻车道。
- **任务**：设计一条合适的 $x(t),\,y(t)$，满足起终的**边界条件**——每条曲线 6 个（位置/速度/加速度 × 起终点），两条共 12 个。

$$x(0),\ \dot x(0),\ \ddot x(0),\ x(T),\ \dot x(T),\ \ddot x(T)\qquad y(0),\ y'(0),\ y''(0),\ y(x_{end}),\ y'(x_{end}),\ y''(x_{end})$$

*板书边界条件：x 用时间域记号（ẋ、ẍ），y 用空间域记号（y′ = dy/dx，在 Frenet 中 ′ ≡ d/ds）。注意 y 的边界挂在 x_end 上——这就是 y 用空间多项式的伏笔。*

## 五次多项式：x 归时间，y 归空间

6 个边界条件 → 6 个系数 → **五次多项式**正好。但两条曲线的多项式变量不同：

$$x(t)=a_0+a_1t+a_2t^2+a_3t^3+a_4t^4+a_5t^5\qquad y(x)=b_0+b_1x+b_2x^2+b_3x^3+b_4x^4+b_5x^5$$

*x(t) 是时间域多项式（纵向速度/加速度直接由它给出）；y(x) 是空间域多项式（横向几何曲线）。系数 $a_0\cdots a_5$、$b_0\cdots b_5$ 由边界条件联立解出。*

**为什么 y 归空间？**板书红字一语中的：**"车不能单独做横向运动，横向运动通常由纵向运动诱发"**。横向位移是"顺着纵向前进时逐渐偏出去"的结果——把 y 写成 x 的函数，几何形状（换道的"弯"长什么样）就与车速解耦：同样的 $y(x)$ 曲线，慢车快车走的是**同一条几何线**，只是时间重参数化不同。板书另一句红字同样重要：规划的轨迹有**切线、曲率、加速度、速度的限制**——五次多项式保证位置/速度/加速度全连续，这正是"限制"的数学落地。

**缝合两条曲线的是链式法则**——板书完整推导了 $y(x)$ 到 $y(t)$ 的转换：

$$y(t)=y[x(t)]\qquad \dot y(t)=\frac{dy}{dx}\cdot\frac{dx}{dt}=y'\cdot\dot x$$

$$\ddot y(t)=\frac{d}{dt}\!\left(\frac{dy}{dx}\cdot\dot x\right)=\frac{d}{dx}\!\left(\frac{dy}{dx}\right)\!\cdot\frac{dx}{dt}\cdot\dot x+y'\cdot\ddot x=y''\dot x^2+y'\ddot x$$

*链式法则两连击：ẏ = y′·ẋ（横向速度 = 路径斜率 × 纵向速度）；ÿ = y″·ẋ² + y′·ẍ（法向贡献 + 切向贡献）。这是本讲的枢纽公式——没有它，y(x) 就只是几何图片，无法进入控制。*

拖动滑块改变换道总时长 $T$——左图 $y(x)$ 几何曲线**纹丝不动**，右侧时间域曲线全部变形（这就是"几何归几何、时间归时间"）：

![动图：svg-lane](./ct12-final/assets/demo-shots/svg-lane.png)

> 左：x-y 平面内的换道几何轨迹 y(x)（五次多项式，起终点切向水平，与 T 无关），绿点为当前动画位置，箭头为航向角 θ_r。右上：ẋ(t) 与 ẍ(t)（纵向五次多项式）。右中：y(t) 与 ÿ(t)（链式法则合成）。右下：θ_r(t) = arctan y′ 与曲率 k_r(t)。动画逐点描绘；灰色虚线为上一帧 T 的对照。

交互图 · 五次多项式换道轨迹：x(t) 时间域 + y(x) 空间域 + 链式法则缝合（边界条件取板书换道例）

![第十二讲板书第 2 页](./ct12-final/assets/ct12-p-2.png)

*板书原页：边界条件（x 时间域 / y 空间域，′ ≡ d/dx，Frenet 中 ′ ≡ d/ds）；y(t) = y[x(t)] 的链式法则推导（ẏ = y′·ẋ；ÿ = y″·ẋ² + y′·ẍ）；红字"车不能单独做横向运动，横向运动通常由纵向运动诱发""规划的轨迹有切线、曲率、加速度、速度的限制"；x(t) 与 y(x) 的五次多项式及系数求解。*

## 接口量：横向要 4 个，纵向要 4 个

有了 $x(t),\ \dot x,\ \ddot x$ 与 $y(t),\ \dot y,\ \ddot y$，参考线的全部接口量都是"查公式"：**横向**需要参考线位姿与曲率（LQR + 前馈的输入），**纵向**需要弧长与速度/加速度设定值（PID 的输入）：

$$\theta_r(t)=\arctan\!\big(y'[x(t)]\big)\qquad k_r(t)=\frac{y''[x(t)]}{\left(1+y'[x(t)]^2\right)^{1.5}}$$

*轨迹切线角与曲率——曲线论的标准公式，作用在 y(x) 上再复合 x(t)。有了 θ_r 和 k_r，第八讲的 A、B 矩阵与前馈 δ_ff 全部可以算。*

$$e_s=\vec d_{err}\cdot\hat e_s\ (\text{取反输入纵向})\qquad \dot s=\frac{1}{1-k_r e_d}\left(v_p\cos e_\phi-v_y\sin e_\phi\right)$$

$$v_p=\sqrt{\dot x(t)^2+\dot y(t)^2}\qquad e_v=v_p-\dot s\qquad a_p=\sqrt{\ddot x(t)^2+\ddot y(t)^2}$$

*纵向四件套：弧长误差 e_s（横向控制已算出，符号取反——板书图示 e_s 在纵向误差语义下应为"目标−当前"）；弧长速度 ṡ（第七讲投影公式，含曲率修正 1/(1−k_r·e_d)）；轨迹速度模长 v_p；速度误差 e_v；期望加速度 a_p = |a_track|。它们正是第 9–11 讲纵向 PID 的设定值与反馈量。*

🔗 完整流水线（板书紫框）—— 与第八讲六大模块对接

- **规划** ⇒ $x(t),\ y(x)$ ⇒ $x(t),\ y(t),\ y'(x),\ \dot x,\ \dot y,\ y''(x),\ \ddot x,\ \ddot y$ ⇒
- **横向**：$x_r(t)=x(t)$、$y_r(t)=y(t)$、$\theta_r(t)=\arctan y'[x(t)]$、$k_r(t)=y''[x(t)]/(1+y'^2)^{1.5}$ → 喂给第八讲的 A/B 矩阵、LQR 增益查表、前馈 δ_ff 与匹配点误差 $e_{rr}$。
- **纵向**：$e_s$（取反）、$\dot s$、$v_p$、$e_v$、$a_p$ → 喂给串级 PID（位置环 → 速度环）→ 查第九讲标定表 → 油门/刹车。
- 至此闭环：规划给轨迹 → 接口量加工 → 横向 LQR+前馈出方向盘 → 纵向 PID+标定表出油门刹车 → 车动。全套 12 讲的算法链完整落地。

![第十二讲板书第 3 页](./ct12-final/assets/ct12-p-3.png)

*板书原页：输出 y(t), ẏ(t), ÿ(t)；横向接口量 x_r, y_r, θ_r（轨迹与 x 轴相关角/切线）, k_r（轨迹曲率）与 θ_r(t) = arctan{y′[x(t)]}、k_r(t) = y″[x(t)]/(1+y′[x(t)]²)^1.5；纵向：e_s（图示应为正，输入纵向要加负号）、速度误差 v_p − ṡ、v_p = √(ẋ²+ẏ²)、期望加速度 a_p；紫框完整流水线总结（规划 → x(t), y(x) → 接口量 → 横纵两组）。*

## 番外：转向不足与过度转向

收官番外回到车辆本体。给方向盘固定转角、让车速不断提升，稳态转弯半径的变化把车分成三类：**不足转向**（R 越来越大，弯越走越宽）、**中性转向**（R 不变，保持阿克曼几何）、**过度转向**（R 越来越小，弯越走越急）。板书用前后轴侧向力的力矩平衡给出判据：

$$F_{yf}=C_f\alpha_f\qquad F_{yr}=C_r\alpha_r\qquad(\text{侧偏刚度} C\lt 0)$$

$$\begin{cases}F_{yf}\,a=F_{yr}\,b & \text{质心无力矩}\ \to\ \text{中性转向}\\[2pt] F_{yf}\,a>F_{yr}\,b & \text{质心正力矩}\ \to\ \text{过度转向}\\[2pt] F_{yf}\,a\lt F_{yr}\,b & \text{质心负力矩}\ \to\ \text{不足转向}\end{cases}$$

*板书三行判据：前后轴侧向力对质心的力矩失衡决定转向特性。直觉：前轴力矩贡献强，车头被"推"进弯里、转得比预期急（过度）；后轴力矩贡献强，车头被"拉直"、转得比预期缓（不足）。板书红字："一般汽车都有转向不足，为了安全；赛车一般为中性转向。"*

稳态转向特性有一个更硬的刻画——**稳态横摆角速度增益** $\omega_r/\delta$（每度方向盘产生多少横摆角速度）：

$$\frac{\omega_r}{\delta}=\frac{v/L}{1+K\,v^2}\qquad K=\frac{m\,(b\,C_f-a\,C_r)}{L^2\,C_f\,C_r}\ \ \text{（稳定性因数）}$$

*K>0 不足转向：增益先随 v 升、后饱和衰减——响应随车速自然"变钝"，且不存在失稳车速。K<0 过度转向：增益随 v 发散，存在临界车速 $u_{cr}=\sqrt{-1/K}$，越过即"激转"失稳。中性 K=0：增益严格线性 v/L。*

✅ 数值验证（本站补做）：用第 3–8 讲的二自由度模型仿真稳态增益

- **本课程参数车**（m=1500, a=1.1<b=1.4 前重 56%, $C_f=C_r=-120000$）：$K=+6.0\times10^{-4}$ s²/m²（拟合相对误差 0.000%）→ **不足转向**。R(v)：126.9 → 132.5 → 155.0 → 192.5 → 233.3 m（v = 5→38 m/s，弯越走越宽 ✓）；增益 1.97 → 6.45 → 8.14（先增后衰、有界 ✓）。
- **质心扫描**（等刚度）：前重 a=0.9 → K=+1.4e-3 强不足；后重 a=1.3 → K=−2.0e-4 过度转向（后重甩尾，早期保时捷 911 的著名脾性）。**刚度扫描**：前轴软 kf=100000 → K=+1.16e-3 不足（推头）；后轴软 kr=100000 → K=−1.6e-4 过度（甩尾）。
- **极限检验**：前轴刚化（kf→∞，前轮永不滑）→ K=−2.2e-3 过度；后轴刚化（kr→∞，后轮永不滑）→ K=+2.8e-3 不足——"哪根轴出全力哪根轴滑得多：前滑多推头（不足）、后滑多甩尾（过度）"。
- **稳态侧偏角关系**（力矩平衡强制）：$|\alpha_f|/|\alpha_r| = b\,C_r/(a\,C_f)$，本车 = 1.273——前轴侧偏更大，正是"前滑多→不足"的量化。
- **板书判据方向校验**：本车 $a\,C_f=132000 < b\,C_r=168000$ → 质心负力矩趋势 → 不足转向——与稳态增益仿真一致 ✓（板书三行判据方向正确）。

拖动滑块改变质心位置与后轴刚度倍率，看增益曲线与转弯半径 R(v) 如何在三类特性之间切换：

![动图：svg-ustd](./ct12-final/assets/demo-shots/svg-ustd.png)

> 左图：稳态横摆角速度增益 ω/δ 随车速的曲线（红 = 当前配置，灰虚线 = 中性参考 v/L）。K>0 不足转向时曲线先升后饱和衰减；K<0 过度转向时曲线飙升，越过临界车速 u_cr=√(−1/K) 后失稳（曲线截止并标红）。右图：固定方向盘 δ=0.05 rad 时转弯半径 R(v) 与阿克曼参考线 L/δ 的对比——不足转向的 R 线爬升，过度转向的 R 线俯冲。

交互图 · 稳态转向特性：横摆增益与 R(v)（m=1500 kg，kf=120000 N/rad，L=2.5 m）
 

 
 🚦 为什么民用车要调校成不足转向

- **不足转向（K>0）**：增益有界、随速度衰减——车跑得越快，同样的方向盘转角换来越"钝"的响应，误差自然收敛，不会突变为失控；不存在失稳车速。
- **过度转向（K<0）**：增益随 $1/(1-|K|v^2)$ 发散，存在临界车速 $u_{cr}=\sqrt{-1/K}$——越接近越"贼"，越过即激转侧滑（教材语：很小前轮转角产生极大横摆角速度）。本课程参数若把质心挪到 a=1.3（后重），$u_{cr}\approx\sqrt{1/2\times10^{-4}}\approx 70$ m/s 量级——平时不觉，极限时突然翻脸。
- **工程实现**：让 $b\,k_f>a\,k_r$（等价 K>0）——前重布置 + 后轴更硬的轮胎/稳定杆（第 10 讲标定表前的"车"就是这么调出来的）。赛车追求中性转向（前后同时到极限，最大化综合抓地），但容错为零，所以板书说"一般汽车都有转向不足，为了安全"。

![第十二讲板书第 4 页](./ct12-final/assets/ct12-p-4.png)

*板书原页：理论 vs 实际轨迹（转向不足 = 实际弯得更缓、过度转向 = 实际弯得更急）；转向不足/过度转向的原因：F_yf = C_f·α_f、F_yr = C_r·α_r 不匹配导致质心有力矩；三行判据（= → 中性 / > → 过度 / < → 不足）；红字"一般汽车都有转向不足，为了安全；赛车一般为中性转向"。*

## 完结总结：从一条轨迹到一辆车

✅ 数值验证（本站补做）：五次多项式轨迹与接口量

- **轨迹生成**（板书换道例，T=3 s）：$x(t)$ 系数 $[0,\,10,\,0,\,-0.741,\,0.741,\,-0.123]$、$y(x)$ 系数 $[0,0,0,\,1.563\times10^{-3},\,-5.86\times10^{-5},\,5.9\times10^{-7}]$——12 个边界条件最大误差 $2.1\times10^{-14}$ ✓。
- **接口量**：$\theta_r$ 峰值 25.1°（$y'$ 峰 0.469，40m 内横移 10m 的几何必然）；$k_r$ 峰值 0.034 m⁻¹（$R_{min}\approx29$ m）；$\dot y(T)=0$、$\ddot y(T)=0$（边界自洽）；$v_p(T)=\dot x(T)=20$ m/s ✓。
- **链式法则验证**：$\ddot y=y''\dot x^2+y'\ddot x$ 峰值 ≈ 12 m/s²（板书例的换道比较激烈，40m 同时加速 10m/s）；$v_p$ 终点回到 $\dot x(T)$（因 $\dot y(T)=0$）✓。
- **T 的物理甜点**：T∈[2.7, 3.5] s 时纵向速度曲线单调平滑；T 过长（如 4s）速度曲线中段凹陷，$\ddot y$ 反而爆炸——"换道时间"不是随便选的，位移与起终速度共同约束它。

- **控制模块的功能**：接收一条规划的轨迹，让车按照规划的轨迹运动——横向（LQR+前馈）与纵向（双 PID+标定表）在规划接口处汇合。
- **轨迹表示**：规划输出笛卡尔 $x(t),\,y(t)$（Frenet 误差由控制侧匹配点法自算）；边界条件 12 个 → $x(t)$ 时间域五次多项式、$y(x)$ 空间域五次多项式。
- **链式法则缝合**：$\dot y=y'\dot x$、$\ddot y=y''\dot x^2+y'\ddot x$——几何与时间解耦：$y(x)$ 形状不随车速变，$y(t)$ 随之重参数化。
- **接口量**：横向 $x_r,y_r,\theta_r,k_r$；纵向 $e_s$（取反）、$\dot s,\ v_p,\ e_v,\ a_p$——第八讲六大模块与第 9–11 讲纵向控制的全部输入就此齐备。
- **番外收官**：转向特性由前后轴力矩失衡决定（$K=m(bC_f-aC_r)/L^2C_fC_r$）；民用车调校成不足转向（增益有界、无临界车速）是为了安全，赛车追求中性转向。

> 为什么 y 用 y(x) 空间多项式，而 x 用 x(t) 时间多项式？
>  分工由物理决定：纵向"何时到哪、多快"是控制直接诉求，天然是时间的函数；横向位移是纵向前进"诱发"的几何结果（车不能原地横移），它的边界条件里速度/加速度都是相对 x 的（y′ = dy/dx），写成 y(x) 后：① 几何形状与车速解耦——同一条换道线，慢车快车同路径；② 边界条件直接落在 x_end 上，联立方程干净；③ 链式法则 ÿ=y″ẋ²+y′ẍ 一键转回时间域给控制用。若强行用 y(t) 时间多项式，车速一变整条几何就变形，"换道形状"就无法复用。</

> 期望加速度 a_p = √(ẍ² + ÿ²) 把法向（向心）分量也算进去了，纵向 PID 拿它当设定值合适吗？
>  严格说，纵向执行器（油门/刹车）只该补切向加速度 $a_t=(\ddot x\dot x+\ddot y\dot y)/v_p$——法向分量由转向系承担，不该消耗油门。板书取模长是一个工程近似：换道场景中 ÿ 主要由 y″ẋ² 贡献，其中法向/切向混在一起，取模长得到的期望加速度略偏"保守偏多"（油门略多、刹车略足），落在安全侧，且残差由速度闭环 PID 兜底。本站观点：若追求精度可改用切向投影公式，但要注意 ÿ 里的 y″ẋ² 项本来就是"转弯需要的速度变化"（恒功率弯道加速），取模长隐含了这层补偿——工程近似有其道理，教学上明白"模长 ≠ 切向"即可。</

