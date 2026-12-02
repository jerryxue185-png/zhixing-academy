# 移动机器人运动规划 · 2022 新版全 14 章

> Course 06 · 运动规划·新版 — 14 / 14 🎉 完结

> 本文件由学习站自动导出（node build-exports.mjs），公式为 LaTeX 源码（$...$），建议用 Typora / Obsidian 阅读；交互动图为静态截图，完整动画请访问网页版。

---

## 目录

1. [01 · 第 1 章 · 概述和课程介绍](#第-1-章-概述和课程介绍)
2. [02 · 第 2 章 · 基于搜索的路径规划](#第-2-章-基于搜索的路径规划)
3. [03 · 第 3 章 · 基于采样的路径规划](#第-3-章-基于采样的路径规划)
4. [04 · 第 4 章 · 动力学约束下的路径规划](#第-4-章-动力学约束下的路径规划)
5. [05 · 第 5 章 · 轨迹生成（Minimum-snap）](#第-5-章-轨迹生成-minimum-snap-)
6. [06 · 第 6 章 · 软约束和硬约束下的轨迹优化](#第-6-章-软约束和硬约束下的轨迹优化)
7. [07 · 第 7 章 · 基于马尔可夫决策过程的运动规划](#第-7-章-基于马尔可夫决策过程的运动规划)
8. [08 · 第 8 章 · 模型预测控制在运动规划的应用](#第-8-章-模型预测控制在运动规划的应用)
9. [09 · 第 9 章 · 大作业解答（特邀）](#第-9-章-大作业解答-特邀-)
10. [10 · 第 10 章 · 基于采样的路径规划方法与思想（特邀）](#第-10-章-基于采样的路径规划方法与思想-特邀-)
11. [11 · 第 11 章 · 基于优化的轨迹规划（特邀）](#第-11-章-基于优化的轨迹规划-特邀-)
12. [12 · 第 12 章 · 模型预测控制 MPC（特邀）](#第-12-章-模型预测控制-mpc-特邀-)
13. [13 · 第 13 章 · 集群机器人运动规划（特邀）](#第-13-章-集群机器人运动规划-特邀-)
14. [14 · 第 14 章 · 经典局部规划框架：Fast-Planner 与 EGO-Planner（特邀）](#第-14-章-经典局部规划框架-fast-planner-与-ego-planner-特邀-)
15. [ENV · 开发环境准备（Ubuntu + ROS）](#开发环境准备-ubuntu-ros-)
16. [HW · 章节作业与大作业（Final Project）](#章节作业与大作业-final-project-)

---


---

# 概述和课程介绍：学院派管线的全景地图

*新版开篇。先用一节课立住三件事：**这门课教什么、不教什么**（老式学院派模块化管线：前端路径搜索 + 后端轨迹生成；不讲动力学建模 / 机器人设计 / 端到端导航 / 学习法 / 数学证明）；**运动规划的三要素**（安全 / 光滑 / 动力学可行）与**前端-后端分工**（低维离散找粗解 → 高维连续出精修）；以及**规划怎么跟建图对接**——六种地图表示（占据栅格 / 八叉树 / 体素哈希 / 点云 / TSDF / ESDF）的数据结构与融合方式，和"为什么规划离不开 ESDF"。最后落到动手准备：Linux / C++ / ROS / MATLAB 四件套与 Project 导向的作业制度。*

`前端找粗解 · 后端出精修` · `三要素：安全·光滑·动力学可行` · `六种地图表示` · `ESDF：规划的核心数据结构`

## 课程导引：教什么、不教什么

高飞（2015 年本科毕业于浙江大学控制学院，后赴香港科技大学师从沈劭劼教授攻读博士，研究方向为无人机复杂环境自主导航，2019 年博士答辩后回浙大任教；连续六届 IROS 发表论文、获 IROS 2016 最佳论文奖等）开篇第一句话就画清课程的边界：**这门课遵循老式学院派（old school）的规划 pipeline——先把整个移动机器人自主导航系统模块化**（控制 / 定位 / 感知 / 规划决策等），再逐个模块讲算法、讲级联。**不教端到端导航方案**——他明确说：端到端在学术界活跃，但离实际机型应用的实用性还有差距。

- **这门课教四块**：① 路径搜索 / 路径发现（前端）——在低维空间找几何上 collision-free
- **这门课不教**：动力学建模、机器人设计（硬件 / 选型）、端到端导航、基于学习（深度学习 / 神经网络）的规划算法，以及课堂上**不展开数学上的严谨证明**（最优性 / 完备性论证给论文，课堂聚焦算法流程与实现）
- **也许会加**（按学员意愿投票）：广义 autonomy 的定位感知建图控制模块、论文推荐、cutting-edge 研究方向——这是首次开网课的灵活设计
- **教学团队**：高飞（第 1、2、4、5、6 课）、王超群（第 3 课）、赖书鹏 / 朱德龙（最后两课），研究方向都是移动机器人路径规划
- **作业制度（Project 导向）**：每节课的作业分两层——MATLAB 基本算法验证（必做基础版）+ **强烈推荐**的 ROS / C++ 实现（算法真正贴近实际机型落地）；两部分都提供算法框架与测试环境，学员专注算法本身。三条准则：follow 讲师风格（实用第一）、答疑集中在每周固定时间（每周两晚、每晚 1-2 小时）、作业独立完成（不搜网上现成实现）
- **学生背景要求**：线性代数、概率（必备）、MATLAB 基础、**C++ 编程（VERY IMPORTANT）**、Linux 基本操作，以及"热爱机器人，不是凑个热闹"

## 自主机器人与运动规划

**自主机器人（autonomous robot）**的定义：在几乎没有外界干预、具备高级别自动化程度的情况下执行行为或任务的机器人。它的基本组成是一个**感知-规划-控制行动闭环**：

![感知-规划-控制行动闭环](./mpv01-overview/assets/mpv01-robot.png)

*课件原页：感知-规划-控制行动闭环——Sensing 从环境获取测量 → Localization（定位：知道自己在哪）/ Mapping（建图：知道周围环境怎么样）→ Planning 生成运动规划 → Control 执行；机器人动作改变环境，回到 Sensing 重新感知。*

![动图：svg-loop-mp](./mpv01-overview/assets/demo-shots/svg-loop-mp.png)

> 课件第 9 页的闭环动起来：**感知 → 定位 / 建图 → 规划 → 控制**依次点亮，控制量输出改变环境后回到感知——第 4、8 章的"规划永远要考虑在线重规划"伏笔就在这个环里。

动图 1 · 感知-规划-控制闭环（对应课件 What is autonomous robot 页）

讲师用一串真实应用视频演示这个闭环（这些视频都是全自主、无外界干预 / 外界计算的）：无人机水坝探测建图（视觉 SLAM 特征定位 + 单线激光雷达扫描配准出稠密地图）、黑暗隧道内的主动光源探测、高压天线塔巡检（远程控制 + 辅助避障）、精确农业（果园激光雷达建图 + 图像数成熟果实判断采摘时机）、雪地 / 高原无人机快递（人到不了的地方）、灾后搜救地面机器人（轮子机械结构能爬楼梯 + 空地协同：车带无人机到废墟边、无人机起飞侦察）、家用扫地机器人（**coverage planning 覆盖规划**）、野外越野车（复杂地形的**可通行性 / 通行代价**判断—— Terrain 分析）、新加坡国立大学行人环境中的无人车（涉及高层决策，第七章 MDP 的伏笔）。

收束到规划本身，各模块的性能要求是：

| 模块 | 要求 |
| --- | --- |
| 状态估计（定位） | 实时输出**低延迟、高精确度、高前后一致性**的位置估计 |
| 感知（建图） | 机载传感器建立周围环境 3D 地图：地图前后**信息融合** + 建出的 3D 地图如何供在线规划使用 |
| 运动规划 | 在复杂且**事先未知**的环境里生成**安全**、**动力学可行**的轨迹；通常还要考虑机器人**有限的感知与计算能力**（体积 / 功耗 / 成本约束） |
| 控制 | 把规划轨迹转化为实时控制信号，机器人能**准确执行**生成的轨迹 |


![What is motion planning：三要素与学院派管线](./mpv01-overview/assets/mpv01-motion.png)

*课件原页：运动规划的三要素（Safety 碰撞避免 / Smoothness 节能舒适 / Kinodynamic feasibility 可执行可控）与老式学院派管线——前端路径搜索（初始安全路径、低维、离散空间）vs 后端轨迹生成（可执行轨迹、高维、连续空间）。*

$$\text{Motion Planning} \;=\; \underbrace{\text{Front-end: Path Finding}}_{\text{低维·离散·初始安全粗解}} \;\longrightarrow\; \underbrace{\text{Back-end: Trajectory Generation}}_{\text{高维·连续·动力学可行精修}}$$

*全课程的总纲：前端不希望花费太多算力代价（所以把高维问题降维成低维），后端用优化技巧把 path（无时间信息）变成 trajectory（带时间信息、可执行）*

## 运动规划方法分类总览

接下来约 40 分钟，讲师把全课程要用到的方法"分门别类"过一遍，让每个算法在脑子里先有个印象——**这是新版相比老版扩出来的两节**（老版第 1 章只有方法概览一节），后面第二章到第八章每一章的种子都埋在这里。转写稿先给出了**8 个课时的完整地图**：

| 课时 | 内容 | 讲师 |
| --- | --- | --- |
| 第 1 课 | 导论（本页） | 高飞 |
| 第 2 课 | 基于搜索：图概念 → Dijkstra / A* 与**详细工程经验**（怎么让算法效率提升很多倍）→ JPS | 高飞 |
| 第 3 课 | 基于采样：PRM → RRT → RRT* → 进阶采样法 | 王超群 |
| 第 4 课 | 动力学约束：OBVP / State Lattice / Kinodynamic RRT* / Hybrid A*（**自动驾驶无人车前端用得最广**） | 高飞 |
| 第 5 课 | Minimum snap：微分平坦 → 优化形式 → **闭式解（"这两章大家可以先打上勾，比较重要"）** → 时间分配与实现 | 高飞 |
| 第 6 课 | 软硬约束轨迹优化（结合讲师博士研究，第五课的进阶） | 高飞 |
| 第 7 / 8 课 | MDP / MPC | 朱德龙 / 赖书鹏 |


- **前端 · 基于搜索**：任何搜索问题都有对应的状态空间图（节点 + 边，边可有向可无向；grid-based graph 用栅格当顶点）；BFS 遍历全图 vs A* 强目的性指向搜索 → Dijkstra（向四面八方均匀扩散、代价高）vs A*（扩展极具指向性但不赌上最优性）；**JPS 是 A* 的系统性改良**——用"跳跃"机制大幅减少扩展节点数，但转写稿强调**"它并不一定在所有环境下都比 A* 高效，有很大局限性"**，要按真实应用选方法
- **前端 · 基于采样**：PRM（批次撒点 → 邻近连边 → 碰撞检查删除无效点边 → 图上搜索）vs RRT（PRM 的 incremental 增量版本，边采样边扩展树、维护到起点最短路）；**RRT 被理论证明不具备渐进最优性**——即使无障碍空旷环境、采样无穷多，路径仍然弯弯曲曲不收敛直线；RRT* 每次 rewire 重组织树（树结构顺滑 vs RRT 杂乱无章）；Informed RRT* 以起点终点为椭圆焦点、当前最优路径长为长轴画椭圆（高维是椭球），只在椭圆内采样——**穿缝实验：RRT* 9000+ 次采样仍未找到穿缝路径，informed 版极快收敛**（环境有缝时，随机全图采样撞进缝的概率极低）
- **前端 · 动力学约束**：State Lattice——建模动力学 + 控制量离散化（自行车模型"打方向盘 + 固定油门"）→ 固定时间前向积分出曲线 → 互相连接成图；**节点不再只是 XYZ 坐标，而是含位置 / 速度等高维状态**；代价高昂（在线构建贵，稠密图在线搜索也贵）→ Hybrid A* 应运而生：维护栅格地图、按栅格暴力剪枝——**每个栅格只保留 1 个状态**（可落在格子任意位置，出现代价更小的状态则取代）；应用：无人车泊车（固定朝向到达目标）+ 高飞组最新无人机前端；Kinodynamic RRT*——遵循 RRT* 框架，采样的是**状态**（位置+速度+朝向），边 = 两点边界值最优控制问题的解；与 lattice 的本质区别：**lattice 是"先有控制量、再前向积分"得到转移曲线，OBVP 是"先有两端状态、再反算中间的最优路径"**
- **后端 · Minimum-snap**：出处是 2011 年宾大 Vijay Kumar 组的论文——给定 waypoint 路标点生成依次通过它们的曲线、最小化 snap 以节省能耗；**与前端结合的完整框架**：RRT* 粗解 → 分段点作路标点 → 生成 minimum snap 轨迹；若轨迹碰障，在两路标点之间加入新路标点、让轨迹贴近前端折线规避碰撞（第四课详讲）
- **后端 · 硬约束（第五课）**：把复杂环境的**安全可通行区域表示为互相连接的凸解空间**（一个个凸多边形/多面体），轨迹硬性约束在解空间内——三个核心问题：① 在线建图下如何把 free space 表示成凸解空间；② 硬约束 minimum snap 的数学建模；③ 怎么求解
- **后端 · 软约束（第五课后半）**：ESDF 排斥场——轨迹离障碍越近排斥力越大，把轨迹往障碍远处推；目标函数 = 轨迹光滑 + 动力学可行 + 推离障碍的**加权多项**；约束不硬性保证、靠梯度逐步推进；典型用途是 **local planning / local replan 局部重规划**——讲师实验室演示：随机摆放障碍物、研究人员用指挥棒不断改变目标点，无人机（定位感知控制规划全在机载设备上）高速顺滑地实时重规划追踪目标；最新成果发表在 ICRA 与 IROS
- **决策与在线执行**：MDP（不确定性下的规划：minimax 与期望代价、值迭代与 RTDP）→ MPC（线性 / 非线性）——常出现在移动机器人运动规划中的另外两类方法

![Search-based Method：状态空间图](./mpv01-overview/assets/mpv01-search.png)

*课件原页：Search-based Method 概览——每个搜索问题都对应一个状态空间图（右上：机器人寻径问题图），grid-based graph 用栅格当顶点（左下：栅格图上的 A* 扩展），PRM 建出的图同样可以用图搜索求解（右下）。*

![State Lattice Search：运动基元](./mpv01-overview/assets/mpv01-lattice.png)

*课件原页：Kinodynamic Path Finding——State Lattice Search 的运动基元从"单点"演化到"全姿态覆盖"（左起：初始运动基元 → 多控制输入基元 → 姿态空间基元 → 栅格地图上的一棵可行轨迹树）。*

💡 深入理解：分类背后的两条主线

前端三类方法的取舍本质是**空间维度与动力学约束的权衡**：搜索法在低维栅格上最快但与动力学脱节；采样法征服高维但解质量靠优化；动力学约束方法直接把"每一步都可执行"织进搜索——而 Hybrid A* 是三者合流的产物（搜索框架 + 动力学前向模拟 + 栅格剪枝），Kinodynamic RRT* 则是采样路线的动力学版。后端两类则围绕**约束的表达方式**：硬约束把安全放进求解器（凸解空间，构造性保证），软约束把安全放进目标函数（ESDF 梯度，迭代逼近）——前者适合全局轨迹生成，后者适合在线局部重规划。第一章先记住这张"族谱"和每条枝条的关键实验细节（informed 穿缝、每格一状态、"先打勾"的闭式解），后面遇到每个算法时回来对号入座。

## 常用地图结构

"做运动规划，首先要搞清楚怎么跟感知 / 建图环节对接——所有规划都是在地图上进行的。"这一节把规划常用的地图表示一次讲清。转写稿开篇就纠正了一个常见混淆：**地图的"数据结构（Data Structure）"与"融合方法（Fusion Method）"是相对独立的两个模块**——用什么数据结构跟用什么融合算法并不画等号，很多人把两者混为一谈。

![Map：数据结构与融合方法](./mpv01-overview/assets/mpv01-map.png)

*课件原页：Map 的两个维度——数据结构（Data Structure）与融合方法（Fusion Method）。后面六种地图都沿这两条线展开。*

- **占据栅格（Occupancy grid）**：2D / 2.5D / 3D——2.5D 是 **elevation map 海拔地图**（每个网格带高度）；2D 只有平面两维、复杂度小，可在内存允许下切得更细。最稠密（most dense）、结构化、**直接索引**：给定坐标 O(1) 复杂度直接查询有没有障碍
- **八叉树（Octo-map）**：观察是"环境里大部分是空的"——障碍物只占小部分，何必稠密切分？八叉树节点有 8 个儿子递归切分：有障碍的方块一路切到最小粒度，空的地方维持大方块不再切；**稀疏、仍结构化、但只能非直接索引**——查询要按树结构递归走（由内存存储方式决定），不能像栅格那样按坐标直达
- **体素哈希（Voxel hashing）**：只把观测到 / 受影响的格子放进内存，格子离散零星排列，用哈希表索引——"相当于一本字典，每个格子是一个书签，哈希键值是书签的特征"；实现上分**两级：block（如 5×5×5 = 125 个 voxel）+ voxel**——先算坐标属于哪个 block → 用 block 坐标算哈希键值取块 → 块内精访问 voxel；**最稀疏**；典型应用：RGBD 视觉稠密三维重建 / SLAM（InfiniTAM）
- **点云（Point cloud）**：最原始测量（raw measurement）的集合——几十上百万个无序点的堆叠，**无法坐标索引查询**（除非索引化，代价高）；直接用于规划需特殊技巧；表示稠密障碍物信息（如 Velodyne 16 线激光雷达 SLAM 地图）；标配开源库 **PCL**——文档极全、示例丰富，点云相关的数学 / 操作 / 函数基本都收录
- **TSDF（截断符号距离场）**：相机与障碍曲面之间的距离场（外正内负）；"截断"有双层含义——① 视锥外不关心 ② 按距离截断（如只保留 2 米以内的值，以外丢弃）；多角度观测有误差、距离场可以融合；OpenChisel 提供从前端深度图融合到后端 TSDF 地图的完整工程
- **ESDF（欧氏符号距离场）**：不截断的 TSDF——整个关心范围内每个格点的距离值都要有。为什么规划非它不可？看下一节的深入理解。开源：VoxBlox（ETH Helen 作品，全局增量式）/ FIESTA（高飞组开源，转写稿原话："我们的算法的精度和性能都是远超 voxblox"）/ Teach-Repeat-Replan 的 local map（局部 ESDF，基于 Felzenszwalb 距离变换论文：batch 批处理、复杂度正比于地图节点数、范围刷新后旧值遗忘）

![ESDF map：欧氏符号距离场](./mpv01-overview/assets/mpv01-esdf.png)

*课件原页：ESDF map——左侧视频框 VoxBlox、中间 FIESTA（两者都是增量式全局 ESDF，港科大 Aerial Robotics），右侧 TRR's Local Map（batch 批处理式局部 ESDF）；右图距离场可视化：颜色越深（红）离障碍越近，越绿离障碍越远。*

💡 深入理解：为什么规划离不开 ESDF

占据栅格只回答"这个格子是不是障碍"，但后端软约束轨迹优化需要的是**梯度**——"往哪个方向推、推多远才能离开障碍"。ESDF 把每个点到最近障碍的距离（含符号，障碍内为负）存成场，天然可求梯度，罚项直接从它采样。讲师的反例很直接：**如果手里只有 TSDF，截断范围之外全是未定义（NAN）值——轨迹恰好落在没有定义的区域时，你根本无法评估梯度去推它**；所以规划需要整个关心范围内每一点的距离值，这就是 ESDF。ESDF 的生成方式直接决定在线规划的实时性：增量式全局更新（VoxBlox / FIESTA）保留历史信息适合持续建图，批处理式局部更新（TRR local map，基于距离变换、复杂度正比于节点数）每帧重算当前感兴趣区域、旧值遗忘但更快。此外两种"进阶地图"值得一提：① **Free-space Roadmap**（Teach-Repeat-Replan）——把 PRM 的采样点节点升级为凸多面体表示的安全可通行区域，凸的性质在第四、五课轨迹生成时会兑现成巨大的求解便利；② **Voronoi / 拓扑地图**（ETH，基于 ESDF 提取骨架 medial skeleton）——稀疏骨架图上做大规模全局路径搜索，比在稠密栅格上搜省得多的计算资源。

## 预备知识、作业与科研观

最后 40 分钟分两块：动手环境准备 + 第一课作业布置。**"实践演示"一节是新版新增**（老版没有）：讲师录了三段小视频，手把手演示环境搭建，助教再带你走一遍作业测试环境——这也是第二课作业（"高效地用 C++ / ROS 实现路径搜索算法"）的前置要求。

- **Ubuntu 与命令行**：安装走搜索引擎查技术博客（免费镜像 + U 盘做系统盘）；命令行"真正常用的指令也就那几个"——ls / cd / mv / ll、sudo apt-get install / apt update
- **ROS 是什么（两大作用）**：① **规范化的进程间通信**——把消息收发规则封装好，不同人写的程序遵循同一接口，你的算法只需写成一个个独立节点（node）、按 ROS 规则收发消息；② **强大的可视化**——RViz 与 RQT 工具链（"虽然我们经常吐槽它 bug 很多"）
- **ROS 安装**：官网 Getting Started → 选发行版——**Ubuntu 16.04 ↔ Kinetic 严格适配（"选别的装了也没用"）**；步骤就是"把官网指令复制粘贴到终端、回车"，建议每句英文都看一遍；官网有中文目录，第三方中文资料很多；"ROS 不值得报班学，跑完官网初级 demo 就够用"
- **ROS 包编译（catkin）**：catkin_make 工具链；CMakeLists 四件事——① find_package（Eigen / PCL 等）：编译系统自动从系统里安装这些库时留下的 config 文件读出路径变量，自动赋值；② 编译选项（-O3 优化、C++11/17 标准）；③ add_executable（用哪些 .cpp 生成哪个可执行文件）；④ **link 链接**——"很多第三方库已经编译好，你不必把它的源代码一起编译，运行时直接调用已编译好的那坨可执行函数"；另需 package.xml 声明 build_depend 依赖（**message 库不写清楚会编译出错**）；照葫芦画瓢即可

🧪 作业测试环境导览（助教全伦讲解）

课程发布的 ROS 测试包含**三个功能包、三个节点**：random_complex（随机生成复杂三维点云地图）、waypoint_generator（交互式目标点）、grid_path_searcher（本次作业的主战场）。操作链：catkin_make 编译 → source devel/setup.bash → roscore → RViz 加载课程配置 → rosrun/roslaunch 启动。课程还写了 RViz 自定义插件提供 **3D waypoint**（快捷键 g：左键给 XY、按住再右键给 Z——因与 2D Nav Goal 的快捷键冲突，需先把旧插件删掉）。**开箱即有的对比实验**：点击目标点后同时运行 A*（绿色轨迹）与 JPS（红色跳点）——命令行打印"这一次运行中 A* 花了 0.6ms，JPS 花了 4 点几毫秒"，讲师 2a 的论断在这里得到实证：**有些情况 A* 比 JPS 快，有些情况 JPS 比 A* 快，哪种场合用哪个需要自己体会**（第二章作业你就亲手做这个实验）。RQT graph 看节点拓扑：demo_node 订阅 global map 与 waypoints 两个 topic、发布 map / path 等可视化消息；launch 文件一次批量启动三节点、且地图大小 / 起点位置等参数改 launch 不用重编译。**你要写的代码**：graph_path_searcher 里 graphSearch（给定起终点做三维 A* 搜索）与 getPath（取结果路径）两个函数——JPS 版本已写好（true/false 标志位切换），"参考 JPS 的写法完成 A* 部分"。

💡 深入理解：高飞的科研观（How to do robotics research）

第一课最有个人色彩的部分。**发现一个问题**：① 只在你想象中出现的问题根本不是问题——机器人研究必须解决真实系统里存在的问题；② 每个机器人学家首先必须是出色的工程师——要知道算法在机器人里怎么运转；③ 不要盲目跟热点——"热的话题仅仅是热而已"；④ 诚实。**解决一个问题**：① 不要故意把问题复杂化——简单但有效的解决方案在机器人领域永远更受欢迎；② 机器人领域只看实际效果；③ **仿真说明不了什么，请展示真实机器人**（学术界共识）；④ 解决真实的问题，并且彻底解决它（solve it 100%, or not）。**怎么做运动规划**：① 对规划领域有总体认知——不同场景选最合适的算法、为应用设计自定义策略（"优秀的研究者可以开上帝视角俯视整个领域"）；② Dirty hands——凡事动手，不要只读 paper 就去赞美或批判别人的算法，先自己实现验证；大量 coding + 大量 field test，怕辛苦不适合这个行业；③ 懂整个系统——运动规划在自主机器人里处于顶层，一个出色的运动规划研究者首先要能 take care 系统里每个部件（控制 / 定位 / 感知至少要会维护）。

最后是课题组推荐（课件两页清单，可暂停查看）：UPenn GRASP Lab（Vijay Kumar）、MIT（Jonathan How / Nicholas Roy）、CMU（RRI 研究所 / Sebastian Scherer）、UC Berkeley（Markus Mueller）、ETH ASL（Roland Siegwart / Raffaello D'Andrea）、UZH（Davide Scaramuzza）、HKUST（沈劭劼 UAV / 刘明 UGV）；与主讲研究最接近的两位年轻学者：Helen Oleynikova（ETH ASL 毕业，VoxBlox 作者，做规划与建图）与 Sikang Liu（UPenn GRASP 毕业，做规划）——两人都曾在深蓝学院做过直播公开课。

## 本章要点

### ▸作业资料：hw_1.zip 与助教思路提示（庆斌）

第 1 章作业是**环境配置开胃菜**——把 ROS 工作空间搭起来、跑通点云地图演示，为后面七章的 ROS 作业铺路。助教思路提示（6 页）给出的流程：

![第一章作业：创建工作空间](./mpv01-overview/assets/hw1-p03.png)

*作业提示原页：作业讲解（1）创建工作空间——五步：`mkdir -p ~/catkin_ws/src` → `cd ~/catkin_ws/src` → `catkin_init_workspace` → `cd ~/catkin_ws/` → `catkin_make`；并提醒用 `sudo gedit ~/.bashrc` 添加环境变量，避免每次新开终端重复操作。*

- **编译源文件**：把下载资料的 src 中三个文件夹复制到 ~/catkin_ws/src 下，再次 catkin_make 编译
- **RVIZ 配置**：`rosrun rviz rviz` 打开后添加配置文件 `~/catkin_ws/src/grid_path_searcher/launch/rviz_config/demo.rviz`（此时还没有点云地图）
- **生成点云地图**：`roslaunch grid_path_searcher demo.launch`，在 RVIZ 中查看生成的点云地图——这就是第 2 章 A* 作业的地图底板
- **作业制度提醒**：每章作业要求认真阅读、格式统一、注意提交时间节点；环境配置问题"遇到的问题不一，但都可以借助搜索引擎解决"

老式学院派模块化管线：前端路径搜索 + 后端轨迹生成 + 实时软件开发。不教动力学建模 / 机器人设计 / 端到端 / 学习法；数学证明给论文，课堂讲流程与实现。

要点 2
 三要素 + 管线

运动规划三要素：安全（碰撞避免）、光滑（节能 / 舒适）、动力学可行（可执行可控）。前端低维离散找初始粗解 → 后端高维连续出可执行轨迹（path → trajectory）。

要点 3
 方法族谱

前端三类：搜索（Dijkstra/A*/JPS）、采样（PRM/RRT*/Informed RRT*）、动力学约束（State Lattice/OBVP/Hybrid A*/Kinodynamic RRT*）；后端两类：minimum-snap 轨迹生成、软硬约束轨迹优化；决策与在线：MDP + MPC。

要点 4
 地图是规划的底座

六种地图按"数据结构 + 融合方法"展开：占据栅格（最稠密、直接索引）→ 八叉树 / 体素哈希（越来越稀疏）→ 点云（无索引）→ TSDF / ESDF（距离场）。ESDF 的梯度是后端软约束优化的直接原料。

📐 与 Course 04（老版第 1 章）对照

老版第 1 章（[mp01-overview](../motion-plan/mp01-overview/)）只有 3 节视频：学院派管线 + 地图表示 + 开篇综述。新版拆成 5 节：**方法分类扩成两节**（采样 / 搜索 / 动力学约束的概览更细）、**地图结构独立成节**（新增 TSDF / Voxel hashing / Free-space Roadmap / Voronoi 等）、**实践演示独立成节**（环境准备更具体）。核心概念（三要素、前端-后端、ESDF 重要性）两版一致——学过老版的读者可跳读 sec1-2，重点看 sec3 方法分类的细化。

### ▸思考题

1. "前端找粗解、后端出精修"的分工为什么能降低整体计算代价？如果跳过前端直接在连续高维空间做优化，会遇到什么问题？（提示：局部极小值与初值依赖，第六章会回收）
2. 占据栅格"最稠密、直接索引"与体素哈希"最稀疏、间接索引"分别适合什么场景？扫地机器人和高速穿越森林的四旋翼会怎么选？
3. 点云为什么"无索引查询"？这在在线规划的频率要求下会带来什么麻烦？
4. 高飞说"仿真说明不了什么"——结合第六章 EGO-Planner 系工作的实验视频传统，说明真机验证在运动规划研究里为什么比其他 AI 领域更重。
5. 安全、光滑、动力学可行三要素在实践中互相冲突吗？举一个"更安全 → 不光滑"的例子。


---

# 基于搜索的路径规划：从 C-space 到 JPS 的完整工具链

*前端第一课。从**配置空间**（机器人变质点、障碍物按机器人尺寸膨胀）出发，建立图搜索的统一框架（容器 + 弹出 / 扩展 / 塞回三步循环），沿"BFS/DFS → Greedy → **Dijkstra** → **A*** → Weighted A*"的演化线逐层递进；再进入工程主场：**最好的启发式是对角距离闭式解**（性能差 20~50 倍的分水岭）、Tie breaker 打破路径对称性（及其对后端轨迹优化的隐性代价）；最后是 **JPS 跳点搜索**——系统性地打破对称性，以及"JPS 并不永远更好"的碰撞查询权衡分析。全章算法共用一个伪代码框架——差别只在弹出规则与"怎么找邻居"。*

`f = a·g + b·h 谱系` · `对角启发式闭式解` · `JPS：打破对称性` · `A* 0.6ms vs JPS 4ms 实测`

## 配置空间与图搜索基础

### ▸配置空间（C-space）：机器人变一个点

**配置（configuration）**是对机器人上所有点位置的描述；**自由度（DOF）**是表示机器人配置所需实值坐标的最少数量 $n$；**配置空间 C-space** 是包含所有可能配置的 $n$ 维空间——机器人的任何一个位姿都是 C-space 里的一个点。讲师顺手埋了个第 5 章的伏笔：无人机轨迹规划通常在微分平坦的输出空间（$x, y, z, \psi$ 偏航角）中做，所以"无人机轨迹规划有 4 个自由度"。

为什么要搬家到 C-space？在**工作空间**（workspace，机器人所处的朴素物理环境）里做规划，机器人有形状和大小，碰撞检测要逐一检查机器人几何与环境是否接触——费时费力。而在 C-space 里机器人**变成了一个点**，代价是把工作空间障碍物变换成 **C-obstacle（configuration space obstacle）**——这是规划开始前一次性完成的工作（one-time work）：

$$\text{C-space} \;=\; (\text{C-obstacle}) \;\cup\; (\text{C-free}), \qquad \text{规划} = \text{在 C-free 中找 } q_{\text{start}} \to q_{\text{goal}} \text{ 的路径}$$

*C-obstacle 的精确表示可能极其复杂，实践中用更保守的近似：把机器人保守建模为半径 $\delta_r$ 的球，障碍物向所有方向膨胀 $\delta_r$ 即得 C-space*

![Configuration Space Obstacle](./mpv02-search/assets/mpv02-cspace.png)

*课件原页：Configuration Space Obstacle——workspace 中机器人有形状大小（左：2-DOF 平移机器人），C-space 中机器人变一个点（右）；把障碍物按机器人尺寸膨胀（蓝色轮廓）后，质点只要落在膨胀障碍外就不会碰撞。*

讲师给的在线例子：无人机被 model 成三维圆球，用它球体半径对感知到的障碍物（蓝色）做各向同性膨胀（白色半透明体积），之后的路径搜索与轨迹生成就在"质点在膨胀环境中"进行——C-space 处理完，**后面所有算法都不再考虑机器人尺寸**。他还对比了机械臂（十几个自由度、结构复杂）与移动机器人（自由度低、结构简单——小车是方形、扫地机器人 / 无人机是圆盘），这是移动机器人规划问题更"亲民"的原因。

### ▸图与图搜索的统一框架

**图 = 节点 + 边**：边可以无向（g↔a 互通）或有向（只能 a→g）；边可以带权重（代价是广义的——运动路径长度、能量消耗、路上的风险，按问题定义）。搜索算法的第一步是**构造状态空间图**：栅格地图天然就是图（每个格点与邻居天然连通）；基于采样的方法则需要人为构造（下一课 PRM 撒点连边）。图搜索总是从起始状态 $x_S$ 出发、产生一棵**搜索树**，到达目标后**回溯（back-tracking）**得到路径。实际机器人问题里搜索空间太大，构造完整搜索树代价很高——所以核心命题是：**如何尽可能快地到达目标节点、尽可能少地扩展节点**。

图搜索统一框架（后面每个算法都往这个框里套）
 维护一个**容器（container）**，装入所有将来打算访问的节点，初始只有 $x_S$。

 循环三步：*① 弹出*——按事先定义的评分函数从容器取出一个节点（visit）；*② 扩展*——发现它的所有邻居；*③ 塞回*——把邻居放入容器。循环直到容器空 / 到达目标 / 满足自定义终止条件。

 **三个关键问题**：① 何时结束循环？（容器空是兜底）② 图有环怎么办？——维护另一个容器装"已访问过"的节点，被弹出（expanded）的节点永不再次入容器——这个容器叫 *closed list*，"这个概念很重要，后面反复看到"（弹出的容器相应叫 *open list*）；③ **按什么规则弹出节点才能最快到达目标？**——这是后面所有算法的分水岭。

### ▸BFS / DFS / Greedy：弹出规则的三种朴素答案

**DFS（深度优先）**维护栈（LIFO 后进先出），每次弹出搜索树中**层级最深**的节点——一条道走到黑（讲师手推了完整流程：S 扩展 d/e/p → 弹最深的 d → 扩展 b/c/e → 弹第三层最左的 b → b 只有一个儿子 a……）。**BFS（广度优先）**维护队列（FIFO 先进先出），每次弹出**层级最浅**的节点——一层一层推进搜索前沿（frontier）。两者共用 Amit Patel 的交互动画（课件引用），扩展顺序的"从左到右 / 先逆时针后顺时针"都是人为定义的规则。

💡 转写稿金句：BFS vs DFS 怎么选？

"BFS 肯定是一层一层推进 frontier 到终点，回溯出来的一定是最短路径；DFS 一条道走到黑，回溯出来的路径显然不是最短的。所以后面请大家**记住 BFS，暂时忘记 DFS**——它是我们后面图搜索算法的基础。"（这句话奠定了整章的叙述线：所有后续算法都是"换一种更聪明的弹出规则"的 BFS 变体。）

**Greedy Best First Search（贪心最优搜索）**换上第三种弹出规则：不再按先进后出，而是按**启发式（heuristic）**挑"最好"的节点。启发式的定义：**对"这个节点离终点还有多近"的猜测**——搜索过程中无法得知实际最短路径（除非搜完），所以只能是猜测；它要**指引正确方向**且**易于计算**（不然每个节点算一次启发式都很贵，搜索反而变慢）。常用：欧氏距离（忽略障碍直接连线）与曼哈顿距离（$x$ 差 + $y$ 差）。

![Greedy Best First Search：无障碍时表现](./mpv02-search/assets/mpv02-greedy.png)

*课件原页：同一问题的 BFS（左）与 Greedy Best First（右）对比——无障碍环境下贪心算法用远少于 BFS 的时间找到完全相同的全局最优最短路径："Looks pretty good"。*

但**障碍物一出现贪心就露馅**：它会被障碍"骗"进局部最优的折线路径。原因正是启发式的定义缺陷——估计节点到终点的距离时**忽略了障碍物的存在**，往往把搜索往错误方向引导。转写稿在这里埋了伏笔："贪心算法不是我们想要的，但它还是具备很多我们可以借鉴的性质，后面会反复提及"（A* 的 $h$ 项与 JPS 的启发式跳跃都会回收它）。最后是引入 Dijkstra 的直接动因：BFS 成功的前提是**边权重均匀**（全为 1 时 BFS 就是最优解），而真实的机器人搜索问题里边的代价各不相同（路径长度 / 能量）——需要能处理**一般代价**的算法。

## Dijkstra 与 A*

### ▸Dijkstra：按累积代价 g(n) 弹出

**策略：弹出累积代价 $g(n)$ 最小的节点**——$g(n)$ 是从起点到节点 $n$ 的当前最优累积代价估计。两个关键性质：① 扩展节点 $n$ 时，对所有未扩展邻居 $m$ 检查 $g(m)$ 能否通过 $n$ 下降（新发现：赋值 $g(m)=g(n)+C_{nm}$ 并入队；已在队列：若 $g(m) > g(n)+C_{nm}$ 则更新，**不重复入队**）；② **最优性保证**：任何一个已被扩展过的节点，其存储的 $g$ 值一定是起点到它的最小累积代价。

Dijkstra 伪代码
 维护**优先级队列**（自动按给定指标从小到大排序的数据结构，"不用深究，当成已实现好的"）；$g(x_S)=0$，其余节点 $g=\infty$。

 循环：队列空 → return FALSE（死路：起点被围 / 迷宫不通）；弹出 $g$ 最小的 $n$ → 标记 expanded、扔入 closed list → 是目标？return TRUE → 对所有未扩展邻居 $m$：$g(m)=\infty$（新发现）则赋值并入队；否则 $g(m) > g(n)+C_{nm}$ 则更新 $g(m)$。

![Dijkstra 算法推演](./mpv02-search/assets/mpv02-dijkstra.png)

*课件原页：Dijkstra 逐步推演——上图 graph（各边带权）与搜索树对照，下图队列演化：Init queue [S:0] → 弹 S 扩展 d(3)/e(9)/p(1) → 按代价自动排序后先弹 p → 扩展 q(16) → 再弹 e(9) → 扩展 r(11)/h(17)……优先级队列永远把最小 g 排在弹出位。*

**优缺点**：完备（有解必找到）且最优（找到的解一定最优）；坏处是只看"到目前为止的累积代价"（uniform cost），向所有方向均匀扩散、**没有任何关于终点位置的信息**——讲师点破：均匀图（每条边代价都是 1）里 Dijkstra 实际上就退化成 BFS，扩展出来就是一个圆球形扩散区域。

### ▸A*：Dijkstra + 启发式

把 Greedy 的"到终点的 guess"与 Dijkstra 的最优性结合：**$f(n) = g(n) + h(n)$**，其中 $g(n)$ 是起点到 $n$ 的累积代价，$h(n)$ 是 $n$ 到目标的估计最少代价（goal cost），$f(n)$ 是"经过 $n$ 的那条从起点到终点路径"的总代价估计。**策略：弹出 $f$ 最小的节点**。伪代码与 Dijkstra 完全相同，**唯一区别就是弹出依据从 $g$ 换成 $f$**（课件用红框圈出这一行）。

![A* 伪代码：与 Dijkstra 的唯一区别](./mpv02-search/assets/mpv02-astar.png)

*课件原页：A* Algorithm 伪代码——红框标注与 Dijkstra 的唯一区别：弹出依据 $f(n)=g(n)+h(n)$。其他部分（初始化、扩展、更新、closed list）逐字相同。*

- **手推例题**（课件有向图，讲师逐节点演算）：S 弹出 → 唯一儿子 a：$g=1, h=5, f=6$ → 弹 a → 儿子 b/d/e：$g=2,h=6,f=8$ / $g=4,h=2,f=6$ / $g=5,h=1,f=7$ → 弹 d（f 最小）→ 儿子 G：$g=6,h=0,f=6$ → 弹 G = 到达目标，返回 TRUE
- **实现坑（作业会遇到）**：A* 排序依据是 $f$——更新了已入队节点的 $g$ 之后，**必须重算它的 $f$**（$h$ 不变），让优先级队列对新 $f$ 重新排序；"这很大程度取决于你代码怎么实现，写作业时会遇到到底怎么重排序的问题"
- **最优性反例**：S 直达 G 的边代价 5，G 的 $h=0$，所以 $f_G = 0+5 = 5$；而 S→a→G 真实代价 $1+3=4$，但 $f_a = 1+6 = 7 > 5$ → 算法先弹出 G 提前终止，得到次优解。**错在哪？**——对节点 a 的启发式**高估**了它的 goal cost（$h(a)=6 >$ 真实 3）

$$\text{Admissible（可采纳 / optimistic）}:\; h(n) \;\le\; h^{*}(n) \quad \forall n$$

*$h^*(n)$ 是 $n$ 到目标的真实最少代价。启发式可采纳 $\Rightarrow$ A* 最优。*

"设计可采纳的启发式是实践中使用 A* 的主要工作"。逐个检验常见启发式（假设机器人在栅格图上可对角移动）：

| 启发式 | 是否 admissible | 原因 |
| --- | --- | --- |
| 欧氏距离（L2） | **永远满足** | 估计时忽略障碍 + 假设沿任意方向直走——一定不大于真实路径代价 |
| 曼哈顿距离（L1） | **视情况而定** | 允许对角移动时：估计 h=2，实际斜走 √2 ≈ 1.414——高估，**不**可采纳；只允许横平竖移时可采纳 |
| $L_\infty$ 距离 | 永远满足 | — |
| 0 距离 | 永远满足 | $f=g$——**退化成 Dijkstra**；"从另一个侧面验证了 Dijkstra 的最优性" |


### ▸Weighted A*：用最优性换速度

如果**故意高估**启发式（$h \ge$ 真实值），A* 就向贪心方向演变——接受次优，换取速度：

$$\text{Weighted A*}:\; f(n) \;=\; g(n) + \varepsilon\, h(n), \quad \varepsilon > 1$$

*偏向离目标更近的状态；$\varepsilon$-suboptimal 保证：cost(solution) $\le \varepsilon \cdot$ cost(optimal)（学术论文有证明）；速度可比 A* 快*

![Weighted A*：次优换速度](./mpv02-search/assets/mpv02-weighted.png)

*课件原页：Sub-optimal Solution——故意过估启发式（Shallow local minima 图：路径被吸向浅局部极小）；Weighted A* 三条性质（Optimality vs. speed / ε-suboptimal / 快几个数量级）与谱系 Weighted A* → Anytime A* → ARA* → D*。*

把整章算法串成一个**可调贪心度的谱系**（课件原表 $f = a\cdot g + b\cdot h$）：

| 算法 | $a$（g 权重） | $b$（h 权重） | 行为 |
| --- | --- | --- | --- |
| Dijkstra | 1 | 0 | 最优，均匀扩散 |
| A* | 1 | 1 | 最优，向目标聚焦 |
| Weighted A* | 1 | $\varepsilon > 1$ | ε-次优，更快（可调"有多贪"） |
| Greedy Best First | 0 | 1 | 最贪心，被局部极小卡住 |


权重 $\varepsilon=1$ 退化为 A*；$\varepsilon$ 极大时 $g$ 可忽略、退化为纯贪心；这些参数可以在交互网页（qiao.github.io/PathFinding.js/visual）上自己调着玩。

### ▸工程考虑："原理大家都懂，工程马虎性能差十倍一百倍"

这一节是讲师的工程经验总结（课件 "Engineering Considerations"），第 1 章 A* 0.6ms vs JPS 4ms 的实测就出自这套框架：

- **① 栅格图 → 图**：每个 cell 是节点、相邻 cell 连边；最常见 **8 连通**（4 连通也常用；三维对应 **26 连通**）；障碍处断开连接。推荐**稠密占据栅格**——C-space 下机器人是点，碰撞检测 = 按坐标 index 直接查询有没有障碍，O(1)；连接关系不需要显式建出来，A* 扩展时现场找邻居即可
- **② C++ 优先队列**：std::priority_queue / std::make_heap（vector 直接建堆）/ std::multimap 三选一；作业用 multimap——"肯定不是性能最优，但用起来方便；栅格图上 A* 真正的时间代价是毫秒级，影响不大"
- **③ 最好的启发式（Best Heuristic）**：欧氏 / 曼哈顿（对角移动时直接擦掉）/ $L_\infty$ / 0 都能用，但**"没有一个是最好的——因为它们都不够紧（tight）"**。紧 = 估计值贴近真实最短距离；欧氏距离的 under-estimate 留下很大 gap，导致扩展大量无用节点（"没有障碍物的情况下搜索算法非常低效、目的性非常差"）
- **对角启发式闭式解**：栅格地图高度结构化——"小学生蚂蚁问题"：蚂蚁只许横 / 竖 / 斜走，理论最短路径**不需要搜索，有闭式解**：$$d_x = |x_{\text{node}} - x_{\text{goal}}|,\;\; d_y = |y_{\text{node}} - y_{\text{goal}}|,\;\; h = (d_x + d_y) + (\sqrt{2} - 2)\cdot\min(d_x, d_y)$$ 它**恰好等于**真实最短距离——是最紧的启发式（admissible 取等号）。同样长度的最优路径因对称性有很多条，但用对角启发式扩展的节点数比欧氏少很多倍；推广到 3D（"三维长方体蚂蚁爬行问题"）后差距更大——**"算法性能差距 20 倍到 50 倍完全是合理的"**。3D 版本鼓励大家在作业里自己推导
- **④ Tie breaker（打破平局）**：路径的**对称性**（长度相同形状不同的多条最优路径）使大量节点 $f$ 值相同——没有倾向性就会来回跳、扩展很多无用节点后才推进到终点。四种做法：① 微扰 $h = h\times 1.0 + p$，$p = \dfrac{\text{一步最小 cost}}{\text{期望最大路径 cost}}$（如放大十万分之一）——"轻微破坏 admissible，理论不完备，但因为障碍物环境下启发式远小于真实值，实际测试不出影响"；② 同 $f$ 时比 $h$（h 小者优先）；③ 给每个节点加确定性随机数（坐标 hash）——实现复杂不推荐；④ 直线倾向：$cross = |d_{x1} d_{y2} - d_{x2} d_{y1}|$，$h = h + cross \times 0.001$——偏好沿起点-终点直线方向的路径。核心思想一句话：**找到同代价路径之间的偏好**。tie breaker 效果图（"Both optimal, but looks wired vs looks good"）

⚠️ 深入理解：Tie breaker 的隐性代价——它可能"坑"了后端

沿直线倾向的 tie breaker 在无障碍时看着最符合直观（"looks good"），有障碍时它仍保证最优（长度不变），但找出来的 path 形状会贴着障碍边缘拐弯——**"这是最短路径，但 harm for trajectory generation (smoothing)"**：后端轨迹优化希望初始 path 是自然的形状，好被平滑成连续光滑的执行轨迹；一条七拐八绕的等长最短路径会让后端优化更难。所以 tie breaker 是纯工程技巧——"理论上可以完全不用；用了能带来很大性能提升；用哪种需要自己在工程中测试并根据需要选择"。这个"前端形状影响后端质量"的主题会在第 5、6 章反复出现。

## Jump Point Search（跳点搜索）

### ▸核心思想：找到对称性并打破它

前面 tie breaker 是"朴素的、工程上去打破对称"；**JPS 是系统性地、彻底消灭图搜索中路径对称性的方法**：同样的起点终点，A* 会探索很多 cost 完全一致的对称路径（不做好的 tie breaker 就只能无谓探索）；JPS **智能地忽略对称路径，只选唯一一条**。"JPS 之所以智能，是因为它每一步扩展都会基于规则向前看（look ahead）"。

### ▸Look Ahead 规则：邻居剪枝 + 强迫邻居

![Look Ahead Rule：邻居剪枝与强迫邻居](./mpv02-search/assets/mpv02-jpsrule.png)

*课件原页：Look Ahead Rule——左两格为直线 / 对角扩展时的邻居剪枝（灰色 inferior neighbors 丢弃，白色 natural neighbors 保留）；右侧 Forced Neighbors（障碍物挡住"从 x 的父节点更便宜到达"的路时，红色节点被强迫扩展）；底部引用原论文（Harabor & Grastien, AAAI-11）公式 1/2。*

判断准则是通用的：**如果某邻居可以经由 x 的父节点直接到达、且路径代价 $\le$ 经过 x 再过去，它就是 inferior neighbor（灰色），直接丢弃**。讲师逐个数推演（直线扩展 case，x 从父节点 4 号水平扩展而来）：1 号——从 4 直达代价 1 < 经 x 的 $1+\sqrt 2$，丢；2 号——从 4 对角直达 $\sqrt 2 \lt$ 经 x 的 $1+1=2$，丢；3 号——从 4 走"2 号再一步"代价 $\sqrt 2+1$，经 x 也是 $1+\sqrt 2$，**相等也丢**（直线规则用 $\le$）。对角扩展 case 只有 1/4/7/8 号需要考虑。方向对称性保证一个 case 代表所有方向。

- **Forced Neighbors（强迫邻居）**：x 的相邻格出现障碍物，把"从 x 的父节点更便宜地到达"的路**堵死**——原本灰色的 3 号被迫变成红色 forced neighbor，必须扩展；对角 case 的 1 号同理
- **⚠️ 直线 / 对角的修补差异（转写稿补丁）**：直线 look ahead 用 $\le$ 剪枝，**对角 look ahead 用 <（严格小于）**——"课件前面可能有些不严谨"；若对角也用 $\le$，2、5 号节点在任何情况下都不会被发现（出问题）。完整讨论见原论文公式 1/2
- **Jumping 规则**：迭代执行剪枝规则向前推进——① 遇障碍 / 地图边界 = 本次跳跃失败（边界等同障碍物处理）；② 遇到"有 forced neighbor 的节点" = **关键节点（jump point successor）**，停止跳跃；③ 顺序铁律：**先直线（水平 + 垂直），后对角**——对角每走一步，先递归执行两个方向的直线跳跃，两方向都失败才再走对角；④ 递归（recursive）进行：下层发现关键节点会返回上层，把 y 标记为特殊节点加入 open list；⑤ **不可以 piecewise 折线跳**——每次找跳跃点必须沿一个直线方向进行
- **与 A* 伪代码的关系**："我可以明确告诉大家，JPS 的伪代码跟 A* 写出来完全一样"——维护优先级队列、按 $f=g+h$ 排序弹出、closed list、更新规则全部相同；**唯一区别是"怎么找未扩展邻居"**：A* 找的是 *geometric neighbors*（几何邻居，除障碍外所有直线 / 对角连通格点），JPS 通过 look ahead + jumping 规则找**后继跳跃点**——"A* 永远在找几何上紧密连接的邻居，JPS 可以在地图空旷地区大范围跳跃"。第 1 章的所有技巧（最紧的对角启发式、tie breaker）原封不动可用于 JPS

### ▸完整走例与 3D 扩展

课件用十多页动画走完整例（起点 → 一路直线 / 对角跳跃 → 发现 forced neighbor 关键点入 open list → 弹出唯一节点继续 → **发现目标点等同发现一个 forced neighbor 关键节点**（"特殊记忆一下，其实没什么——垂直方向跳跃直接撞上终点说明探索可以结束了"）→ 最终路径由若干关键节点组成，**中间的路径是空的**——"不像 A* 是格点连格点，这就是两者的本质区别"。终点位置改变会因 $f$ 排序改变而优先扩展不同的跳跃链——"JPS 跟 A* 在算法流程上没有本质区别"）。

![3D JPS 与性能定量对比](./mpv02-search/assets/mpv02-jps3d.png)

*课件原页：3D JPS——二维规则推广到三维"只是情况更复杂，没有本质区别"；Sikang Liu et al., RAL 2017《Safe Flight Corridors》论文与 jps3d 开源库；Table 1 给出各测试地图上后继生成耗时的定量对比（JPS 显著低于 A*）。*

### ▸JPS 一定比 A* 好吗？——"要勇于怀疑，那是不一定的"

- **迷宫场景：JPS 大幅胜出**——环境复杂、障碍密集时，JPS 每次能迅速在周围找到关键跳跃点，省去"把中间节点逐个加入 open list"的过程；open list 节点少 → 插入 / 重排序 / 弹出等队列操作次数少 → 维护代价低（课件迷宫对比图：A* 全图扩散 vs JPS 几条跳跃链）
- **空旷场景：JPS 反而可能慢很多**——机器人典型工况：有限的传感器视野（FOV）+ 较大的全局 / 局部地图。空旷地图上，JPS 为确认"这条直线上没有跳跃点"需要沿直线 recursive 逐格查询（横、竖、斜交替），一条跳跃失败要查很久；而障碍密集时一次查询很快就会撞上障碍终止。**JPS 隐形增加了碰撞查询（collision query）的次数**——栅格图上单次 collision query 复杂度很低，但空旷环境里积少成多是一笔很大的开销；A* 虽然队列操作多，但配上好的启发式和 tie breaker 后目的性极强
- **三条结论**：① 大多数情况、尤其复杂环境，JPS 显著快于 A*（少得多的节点进 open list）；② 代价是隐形的 collision query 增加——特定场景（空旷 + 大地图）JPS 可能不如 A* 甚至慢很多；③ **最大局限：只能在 uniform grid map 上用**（点按几何特征排列、横竖代价 1 / 斜 $\sqrt 2$）——广义图搜索问题（任意节点 + 任意权值边）A* 可以，JPS 完全用不了。"欢迎大家课后在作业里验证"——作业不要求实现 JPS（助教已封装好），要求你实现 A*，然后构造随机 / 特殊地图对比两者

## 作业：一个框架、三种算法

动图 1 · 三种弹出规则的扩展形态对比（模拟演示，参数与课件例一致）

- **Basic（MATLAB，最低要求）**：在 MATLAB 代码框架里实现 2D A*——每次运行随机生成 2D 栅格图（障碍物、起点、终点位置给定；obstacle_map.m
- **Advance（C++ / ROS，强烈建议）**：复杂 3D 地图随机生成（障碍稀疏度可调）；JPS 实现已提供，可以在不同地图设置下做 A* vs JPS 的对比实验
- **打分规则**：C++ 完成可免写 MATLAB；MATLAB 完成得很好也能满分；最优是两个都做——先 MATLAB（相对简单）获得算法的基本理解，再做 C++（有 bonus：可以在仿真环境里测 C++ A* 与 JPS 的性能比较）
- **为什么作业让同时实现 Dijkstra 和 A*？**"它们算法流程完全一样，甚至可以按一个框架写，JPS 也是同一个框架——A* 和 Dijkstra 差的就是排序时 $f=g+h$ 里的 h 是什么：选个合适的 h 就是 A*，把 h 强行设为零就自动退化成 Dijkstra。**写一个就自动全都实现了**"

## 本章要点

### ▸作业资料：hw_2.zip 与助教思路提示（丁成科）

A* 作业给 **Matlab 与 ROS/C++ 两条线**。助教思路提示（19 页）把两边的关键数据结构与坑都摊开了：

![第二章作业：Matlab A* 的三个核心函数](./mpv02-search/assets/hw2-p05.png)

*作业提示原页：Matlab 部分——**min_fn**（在 OPEN 中所有未被扩展节点里找 f 最小者、返回行数，全扩展完返回 -1）；**expand_array**（扩展当前节点，不扩展越界 / 障碍物 / 已扩展点，返回 neighbors 的坐标与 h,g,f 构成的 n×5 矩阵：X val | Y val | h(n) | g(n) | f(n)）；**insert_open**（输入节点 x,y、父系节点坐标与 f,g,h 生成一行 OPEN 数据结构）。*

- **Matlab 版要点**：OPEN 表每行一个节点（本节点坐标 / 父系节点坐标 / Path cost / heuristic / g+h / 是否已扩展标记）；回溯只在 OPEN 中进行（CLOSEDLIST 没记录父节点）——从 target 不断查父节点直到 start；小技巧：把 OPEN 也作为输出喂给 visualize_map，直观看到 expand 的范围
- **ROS C++ 版要点**：GridNodePtr 的 id 三态（1 = 在 OPENSET、-1 = 已扩展、0 = 未扩展）+ Coord 世界坐标 / Index 栅格坐标（`gridIndex2coord()` 与 `coord2gridIndex()` 互换——resolution=0.2 时每 0.2 一个栅格）；`isOccupied()` / `isFree()` 有多态重载，注意输入类型
- **AstarGetSucc**：对 x,y,z 做 **26 连通**扩展——不扩展本体、不越界、不是障碍物、也不要 id=-1 的点；注意不要 new 新节点，否则节点状态（id）不清楚、无法判断是否在 OPENLIST 中
- **主循环与回溯**：OPENSET 用 multimap（按 fScore 自动排序，`begin()` 直接取最小，弹出后把 id 置 -1 并 erase）；neighbor 的 id=0 直接插入、id=1 比较 new/old g 值择优更新；回溯查父系节点直到空指针或 gScore=0

机器人变质点、障碍物按机器人尺寸膨胀（保守建模为球，$C$-obstacle 一次性预处理）——之后的算法不再考虑机器人尺寸；代价是 C-obstacle 的精确表示可能极其复杂，实践中用保守近似。

要点 2
 一个框架四种算法

$f = a\cdot g + b\cdot h$：Dijkstra (1,0) 最优均匀扩散 → A* (1,1) 最优聚焦 → Weighted A* (1,ε) ε-次优换几十倍速度 → Greedy (0,1) 被局部极小卡住。伪代码共用，唯一区别是弹出规则。

要点 3
 工程三板斧（20~50 倍差距所在）

稠密栅格 + 坐标索引碰撞检测；std::priority_queue/multimap；**对角启发式闭式解** $h=(d_x+d_y)+(\sqrt 2-2)\min(d_x,d_y)$（最紧、取等号）；tie breaker 打破对称（四法 + "形状不自然坑后端"的隐性代价）。

要点 4
 JPS：系统性打破对称

Look ahead 剪枝（直线 ≤ / 对角 <）+ forced neighbor + 先直线后对角的递归跳跃；伪代码与 A* 全同，唯一区别在"怎么找邻居"。迷宫大幅胜出、空旷场景可能更慢（collision query 积少成多）、只适用 uniform grid map。

📐 与 Course 04（老版第 2 章）对照

老版第 2 章（[mp02-search](../motion-plan/mp02-search/)）与新版覆盖同一批内容（C-space / BFS-DFS / Dijkstra / A* / JPS），但新版有四处增量：① C-space 部分补了无人机微分平坦 4-DoF 的具体例子与在线膨胀演示；② **启发式可采纳性的"≤ 勘误"**与对角 / 直线剪枝规则的 ≤ / < 差异都是老版没有明说的；③ 工程考虑扩充了对角闭式解的 3D 作业引导（"三维长方体蚂蚁问题"）；④ JPS 的"空旷场景反而慢"分析更细（collision query 权衡的完整因果链）。核心算法内容两版一致。

### ▸思考题

1. 把机器人保守建模为半径 $\delta_r$ 的球做障碍膨胀——为什么这是"更保守"的近似？它会损失哪些原本可行的路径？（提示：细长机器人与非凸形状）
2. 曼哈顿距离在"允许对角移动"的 8 连通栅格上为什么不可采纳？用 $h=2$ vs 真实 $\sqrt 2$ 的例子说明高估如何破坏 A* 的最优性保证。
3. 对角启发式 $h=(d_x+d_y)+(\sqrt 2-2)\min(d_x,d_y)$ 为什么恰好等于真实最短距离？仿照它推导 3D 版本（26 连通，斜向步长 $\sqrt 3$）。
4. Tie breaker 的"直线倾向"让 path 贴着障碍拐弯——为什么这对后端轨迹优化是坏消息？给出一个"前端形状决定后端难度"的具体场景。
5. JPS 在空旷大地图上变慢的根源是 collision query 积少成多——如果给 JPS 加一个"跳跃步长上限"会怎样？分别讨论它对迷宫 / 空旷场景的影响。
6. Weighted A* 的 ε-suboptimal 保证 cost ≤ ε·optimal 在机器人安全语境下意味着什么？ε 取多大你会接受？


---

# 基于采样的路径规划：PRM → RRT → RRT* 及其全家桶

*前端第二课（特邀预告里"第 3 课由王超群博士讲采样"如约而至）。两条主线：**经典三件套**——PRM 概率路线图（学习阶段 + 查询阶段两段式 + Lazy collision-checking）与 RRT 快速探索随机树（增量生长 + Kd-tree 加速 + 双向 RRT-Connect）；**最优与进阶**——RRT* 的 choose parent + rewire（讲师逐点手推）、Kinodynamic RRT*（换掉 Steer 函数让树枝变成符合运动学约束的曲线）、Anytime RRT*（机器人边走边优化）、Informed RRT*（椭圆收缩采样：同 cost 下 8.26s → 1s）、Cross-Entropy 运动规划（多高斯迭代）。最后落到实现：OMPL / MoveIt 与 ROS Navigation Stack 的 global + local planner 分工。*

`概率完备三分类` · `choose parent + rewire` · `Informed 椭圆收缩` · `OMPL · Navigation Stack`

📌 素材说明（本章必读）

本章素材文件夹中只有 1 个视频，文件名为"**2-**基于采样的最优路径规划算法 & 基于采样的路径规划算法进阶"——它从"RRT 的缺陷"直接开讲（RRT* / 进阶 / 实现），**未包含 PRM 与基础 RRT 的详细讲解**（原始课程的第 1 个视频应含这部分，未包含在素材包中）。因此本章页面：sec2-3（PRM / RRT 基础）按课件 L3.pdf 完整整理；sec4 起（RRT* / Informed / CEM / OMPL / Navigation Stack）按视频转写稿 + 课件对照整理。主线方法概览另见第 1 章 sec3 的方法分类。

## 预备：采样规划器与完备性

基于采样的规划器（Sampling-Based Planners）有几个区别于搜索法的共同设定：

- **不显式构造 C-space 及其边界**——不像栅格法那样先把整个空间离散化，而是**只判断"单个机器人配置是否在碰撞中"**（point query）；
- 利用对空间全知的**简单碰撞检测**；碰撞检测是独立模块，可以按应用定制——**"随着碰撞检测技术的进步，这些算法也跟着进步"**（解耦设计的红利，与第 1 章 C-space 的"质点 + 膨胀"一脉相承）；
- 单次查询（single-query）与多次查询（multi-query）请求有不同的方法取向。

![完备性三分类](./mpv03-sampling/assets/mpv03-completeness.png)

*课件原页：Notion of Completeness in Planning——Complete（有界时间内总正确回答查询）/ Probabilistic Complete（若解存在，用随机采样最终必能找到，如蒙特卡洛采样）/ Resolution Complete（同理，但基于确定性采样，如固定栅格）。*

## PRM 概率路线图

**PRM 是一个图结构**，把规划分成两个阶段——**学习阶段（Learning phase）**建图、**查询阶段（Query phase）**搜路。支撑它成立的两个观察：检查采样配置与样本间连接的碰撞可以高效完成；**相对少量的里程碑（milestones）与局部路径就足以捕获自由空间的连通性**。

![PRM：两阶段](./mpv03-sampling/assets/mpv03-prm.png)

*课件原页：What is PRM——图结构；Learning phase（采样 N 点、删掉碰撞点）+ Query phase；检查采样配置与连接的碰撞可以高效完成；少量 milestones 足以捕获自由空间连通性。*

- **Learning phase（两步）**：① 在 C-space 采样 N 个点，删除不在自由空间的点；② 把每个点连接到最近邻、得到 collision-free 线段，删除碰撞线段——建出一张"路线图"
- **Query phase**：在路线图上用 **Dijkstra 或 A***（第 2 章！）搜一条起点到目标的路径——**"roadmap 现在类似于栅格地图（或者说简化版栅格地图）"**：PRM 建完图，问题就变回了第 2 章的图搜索
- **优点**：概率完备（Probabilistically complete）
- **缺点**：构建图是为了覆盖状态空间、**并不专门聚焦"生成一条路径"**；效率不高

![PRM Query phase](./mpv03-sampling/assets/mpv03-prmquery.png)

*课件原页：PRM Query phase——在已建好的路线图上用 Dijkstra / A* 搜索 Start→Goal 路径（红色）；路线图相当于简化版栅格地图。*

### ▸效率改进：Lazy collision-checking

碰撞检查过程非常耗时——尤其在复杂或高维环境中。PRM 的重要改进是**惰性碰撞检查**：

![Lazy collision-checking](./mpv03-sampling/assets/mpv03-lazy.png)

*课件原页：Lazy collision-checking——先"懒惰地"撒点、连边，不管碰撞；在无碰撞检查的路线图上先找一条路径；若路径碰撞，删除对应边与节点，重启路径搜索——把昂贵的碰撞检查延迟到"真正必要"的时刻。*

流程闭环：**采样连边（不做碰撞检查）→ 在图上搜出一条候选路径 → 才对这条路径做碰撞检查 → 碰撞则删除对应边 / 节点 → 重新搜索**。这与第 2 章 JPS"增加碰撞查询次数换 open list 精简"恰好相反——PRM 的哲学是**能不做碰撞检查就不做**；两章合起来看，碰撞检查的时机与次数是采样 / 搜索两大门派的共同命门。

## RRT 快速探索随机树

**RRT（Rapidly-exploring Random Tree）**：通过执行**随机控制**生成"下一个状态"来增量式地建树——树快速向未探索空间生长（视频演示：采样不断引导树向未知区域扩散、覆盖越来越大，最后在由采样组成的图上得到质量越来越好的起终点连接）。PRM 是"一次性撒好点再连"，RRT 可理解为 **PRM 的增量式（incremental）版本**——边采样边扩展、同时维护到起点尽可能短的路径。

- **优点**：目标明确（aim to find a path from start to goal），比 PRM 更 target-oriented
- **缺点**：解不是最优的；效率不高（留有大量改进空间）；**在全空间采样**（为后面 Informed RRT* 埋伏笔）

### ▸效率改进一：Kd-tree 加速最近邻搜索

![Kd-tree 加速](./mpv03-sampling/assets/mpv03-kdtree.png)

*课件原页：Kd-tree——8 个采样点的 kd 树空间划分（左：平面划分与建树；右：树结构）。每次找"树上离新采样点最近的点"不必遍历全树，按空间划分对数级查询；其他变体还有空间栅格（Spatial grid）、hill climbing 等。*

### ▸效率改进二：Bidirectional RRT / RRT-Connect

![Bidirectional RRT](./mpv03-sampling/assets/mpv03-bidirect.png)

*课件原页：Bidirectional RRT / RRT-Connect——从起点和目标点**同时生长两棵树**，两树连通即找到路径（红色树 + 绿色目标树 + 中间 X_rand 搭桥）。*

RRT 的三把钥匙（全章"万变不离其宗"的总纲）
 *Incrementally build*（增量式构建）· *Rapidly searching*（快速探索）· **Key functions: Sampling, Nearest, Collision-checking**——采样、最近邻、碰撞检查三个函数，就是后面所有 RRT 变体的改进对象。转写稿反复强调："所有算法的改进都是基于算法的构成来进行的——你可以改 sample 函数、可以改 nearest 函数（比如 Kd-tree）、也可以改 collision checking（比如 Lazy collision-checking），**只要不改变 sampling-based 方法的大框架，你要改的东西就藏在这几个函数之中**。"

### ▸RRT 的优点、缺点与两个经典效率改进（课件补充）

课件在 RRT 一节末尾给出明确的**优劣清单**：Pros——目标是找到从起点到终点的路径、比 PRM 更 **target-oriented**（面向目标，树长在起点上自然朝未知空间"探索"）；Cons——**非最优解、效率不高（leave room for improvement）、在整个空间采样**。这三条 Cons 恰好对应三个改进方向：最优性交给下一节 RRT*、采样域收缩交给第 ⑤ 节 Informed RRT* / CEM，而"效率不高"的直接解法有两个：

![Kd-tree 加速最近邻查询](./mpv03-sampling/assets/l3-p29.png)

*课件原页：Note: towards path planning efficiency · **Kd-tree**——把已生成的树组织成 Kd-tree（左：平面按维度交替分割的绿线；右：对应的树结构 (4.5,6.4) 为根、左右子树递归），最近邻查询从"遍历所有节点"降为"只搜邻近分支"；课件页脚还列了其他变体：Spatial grid、hill climbing 等。这正是"三把钥匙"里改 nearest 函数的代表做法。*

![Bidirectional RRT / RRT Connect](./mpv03-sampling/assets/l3-p30.png)

*课件原页：Note: towards improving efficiency · **Bidirectional RRT / RRT Connect**——Grow a tree from both the start point and the goal point（从起点和终点**同时长两棵树**，图中红起点树与绿目标树相向生长）；Path finding when two trees are connected（两树连接即得路径）——采样空间利用率翻倍、收敛显著加快。*

- **改进逻辑闭环**：改 nearest → Kd-tree / 空间栅格（省查询）；改 sampling → 双向生长 / 后文的 Informed 椭圆与 CEM（省采样浪费）；改 collision-checking → PRM 的 lazy 策略（省检查次数）——三条 Cons 各有各的解药，RRT* 则是在"非最优"上动刀

## 最优采样：RRT* 与它的两个变体

视频从这里开始（"基于采样的**最优**路径规划算法"）。RRT 有两大缺陷：① 生成的路径不是最短 / 最优、不适合机器人执行——树的连接用直线段，路径不光滑；② 树一旦长到目标附近（绿色点被添加到树上）整个生长过程就截止了。**RRT* 针对性解决"不最优"问题**——伪代码分两步改：

### ▸Choose Parent：不从最近点、从邻域里挑代价最小的父节点

- **与 RRT 相同的前半段**：采样 $x_{\text{rand}}$ → Kd-tree 找最近树节点 $x_{\text{near}}$ → 从 $x_{\text{near}}$ 向 $x_{\text{rand}}$ 方向限长步进得 $x_{\text{new}}$（不同应用可能对这三个函数做改进，但大同小异）
- **差异 1**：RRT 直接把 $x_{\text{near}}$ 当父节点；**RRT* 以 $x_{\text{new}}$ 为圆心、半径 $r$ 搜一圈邻域**（Near 函数），找到 $x_{\text{near}}$、$x_1$、$x_2$ 三个候选
- **差异 2**：分别计算"从起点经过三个候选到达 $x_{\text{new}}$"的 cost（为解释方便取路径最短；换成其他 cost function 讨论方式类似）——直观上经 $x_{\text{near}}$ 最短 → **$x_{\text{near}}$ 当选父节点，完成 choose parent + add edge**，一次树扩展完成

### ▸Rewire：不断剪枝，让树持续变优

- **rewire 函数逐点检查邻域**：看 $x_1$——它原有一条到达起点的路径（红线）；若改连 $x_{\text{new}}$（经新节点回起点，淡蓝线）更短，就把 $x_1$ 的父节点从原来的节点改成 $x_{\text{new}}$；本例蓝线比红线长，**不修改**
- 再看 $x_2$——原父节点是 $x_1$（红线）；改经 $x_{\text{new}}$ 回起点的蓝线**更短** → **$x_2$ 的父节点从 $x_1$ 改成 $x_{\text{new}}$**，完成一次 rewire（讲师口中的"剪枝"）
- **rewire 不断迭代**，树被持续优化——视频演示：RRT* 找到路径后**并不停止**，持续对路径进行剪枝优化，路径越来越短。"这是有别于 RRT 的重要特点，也是 RRT* 能找到比 RRT 更优路径的关键步骤"
- RRT* 还有很多改进形式（改进 sample function、nearest function 等），"跟我们之前介绍的优化方式大同小异"

### ▸Kinodynamic RRT*：换掉 Steer 函数

![Kinodynamic RRT*](./mpv03-sampling/assets/mpv03-kinort.png)

*课件原页：Kinodynamic-RRT*——左图：直线段连接（传统 RRT*，直线段撞上障碍物即被舍弃）；右图：改用符合运动学约束的绿色曲线连接（曲线可能绕开障碍物）。Change Steer() function to fit with motion or other constraints。论文：Kinodynamic RRT*: Optimal Motion Planning for Systems with Linear Differential Constraints。*

- **动机**：RRT / RRT* 的点与点都用**直线连接**，找到的路径由一堆直线段组成——对质点模型（holonomic，能四处移动）运动学上可接受；但对**差分驱动（differential driven）双轮机器人这类 nonholonomic 系统**——"水平方向上不往前走，就没法左右移"，直线段路径会遇到运动学约束问题
- **改法**：RRT* 部分完全不变，**只改 Steer 函数**——考虑机器人的运动学约束，$x_{\text{near}}$ 运动到 $x_{\text{new}}$ 应该走一条什么轨迹才平滑？把直线段换成符合约束的曲线，树上的"树枝"从直的变成弯的
- **有趣的副作用**：直线段撞上障碍物按旧规则直接舍弃；但机器人实际沿约束曲线从 $x_{\text{near}}$ 到 $x_{\text{new}}$ 的绿色曲线**可能根本不碰障碍**——直线判碰撞会误杀可行连接
- **方向热度**："以 kinodynamic RRT* 为关键词可以搜到很多无人机与移动机器人的内容——考虑机器人约束的采样规划，目前是路径规划领域比较火的方向"

### ▸Anytime RRT*：机器人边走边优化

![Anytime RRT*](./mpv03-sampling/assets/mpv03-anytime.png)

*课件原页：Anytime-RRT*——实车演示（红色路径随行驶持续优化）；Keep optimizing the leaf RRT tree when the robot executes the current trajectory, Anytime Fashion。论文：Anytime Motion Planning using the RRT*。*

**Anytime 的要义**：传统流程是"先规划出一条固定路径 → 机器人去执行这条死路径"；Anytime RRT* 在机器人**沿路径前进的同时实时构建、更新树**，持续帮机器人寻找更优路径——而且**树的起点实时变成机器人当前位置**。相比固定死路径的规划，它能更好地适应**环境变化比较大**的情况。课件小结四个关键词：**Rewire function / RRT* / Kino-dynamic RRT* / Anytime RRT***。

## 采样进阶：Informed RRT* 与 Cross-Entropy

视频后半段（"基于采样的路径规划算法进阶"）聚焦**对采样过程的优化**——让采样"更智能、更集中于要解决的问题"。

### ▸Informed RRT*：把采样限制在一个会收缩的椭圆里

![Informed RRT* 定量对比](./mpv03-sampling/assets/mpv03-informed.png)

*课件原页：Informed RRT* 定量对比——同一环境同一最优代价 $c_{\text{best}} = 0.76$：RRT* 花了 **8.26 秒**仍在全图乱撒点；Informed RRT* **1 秒**收敛（右图采样集中在路径附近的椭圆内）。论文：Informed RRT*: Optimal sampling-based path planning via direct sampling of an admissible ellipsoidal heuristic。*

- **动机**：RRT* 找到一条路径后，仍在**整个空间**均匀撒点、choose parent、rewire——"很多过程是浪费的"；我们最想要的是优化这条路径本身
- **做法**：路径生成后（这部分与 RRT* 完全相同），把采样范围限制在一个**椭圆**里——以起点、终点为**焦点**，以当前路径长度为**到两焦点距离之和的常数**（椭圆定义：到两焦点距离之和等于常数）
- **自我收缩**：路径越优化越短 → 常数越小 → 椭圆越扁、越小 → 采样范围进一步收缩 → 优化越来越快——三个 round 后路径快速收缩成很短的一条。课件注明讨论以路径最短为目标；加动力学等其他限制同理可扩展
- 讲师评价："相对于在全空间采样，Informed RRT* 非常聪明——在受限空间采样，而且这个受限空间还能在短时间内快速收缩。这是一个非常聪明的工作，印象中发在了过去几年的 ICRA 上，引用量也很高"

![动图：svg-informed](./mpv03-sampling/assets/demo-shots/svg-informed.png)

> 椭圆收缩动画：**Round 1 初始路径建椭圆 → 采样点落在椭圆内 → 路径缩短 → 椭圆常数变小、整体收缩 → 采样进一步集中**——"优化路径"与"收缩采样域"互相强化，直到逼近理论最优。

动图 1 · Informed RRT* 的椭圆收缩采样（示意，几何对应课件 Informed RRT* 三步图）

### ▸Cross-Entropy Motion Planning：多高斯迭代

![Cross-entropy motion planning](./mpv03-sampling/assets/mpv03-cem.png)

*课件原页：Cross-entropy motion planning 三联图——左：已有路径（红色折线）；中：以路径节点为均值的高斯圈（蓝色圆），圈内采样构成新路径；右：多条采样路径（粉色虚线）。课件标注流程：Next sample round → Select elite paths（选精英路径）→ Update sample region（更新采样区域）。附 github 实现链接。*

- "大家不要被 Cross-Entropy 这个名字吓到"——论文里有复杂数学公式与推导，**本质上的流程**：① 用 RRT / RRT* / 任何方法生成一条初始路径；② 在轨迹节点周围采样——轨迹（含起终点共 6 个节点）构成一个**多高斯模型**（每个节点为均值、指定方差为方差），在每个圈内采一个点就能拼出一条新路径，多轮采样得多条路径
- ③ **更新采样域**：对多条路径的节点求均值（课件版本：先选 elite paths 精英路径再统计），得到新一轮多高斯分布——"以前的高斯分布由一条轨迹得出，现在由好几条轨迹的节点做均值"；④ 下一轮采样在新分布里进行——如此迭代，采样区域（课件用等高线图展示）不断变化，路径被大幅优化
- **定位**：Informed RRT* 与 CEM 都是对**采样过程**做优化——"让采样更智能、更集中精力于要解决的问题"；此外还有更多采样类改进方式

### ▸RRT 变体清单（课件页面）

![RRT Other variants 清单](./mpv03-sampling/assets/l3-p53.png)

*课件原页：Advanced Sampling-based Methods · Other variants——Lower Bound Tree RRT（LBTRRT）/ Sparse Stable RRT / Transition-based RRT（T-RRT）/ Vector Field RRT / Parallel RRT（pRRT）等，页脚附全部论文链接与王超群老师 github（zychaoqun）。*

Lower Bound Tree RRT（LBTRRT）、Sparse Stable RRT（SST）、Transition-based RRT（T-RRT）、Vector Field RRT、Parallel RRT（pRRT）等，课件附全部论文链接；王超群老师的 github（zychaoqun）也整理在列。"万变不离其宗——所有改进都藏在 Sampling / Nearest / Collision-checking 这几个函数里"，欢迎大家课下思考如何对 RRT* 做进一步改进，也可以自己先不看别人的资料、独立想一遍改进方案，"通过你自己的思维做同样的改进，对你自己来说大有裨益"。

## 实现：OMPL 与 Navigation Stack · 作业

### ▸OMPL + MoveIt（机械臂侧）

- **OMPL（Open Motion Planning Library）**：集成了大量路径规划算法——RRT、RRT*、Informed RRT*、Kinodynamic RRT* 等都有；配合 **MoveIt** 使用（ROS 机械臂规划框架），课件附教程链接
- 演示：在 MoveIt 里拖动 end effector（末端执行器）到目标位置、设定 target，OMPL 规划出机械臂的运动轨迹（视频中多色球表示末端执行器位置模拟）
- **应用偏向**："OMPL + MoveIt 在机械臂里用得比较多，地面移动机器人用得相对少——但地面 / 飞行机器人一定程度上可以理解为自由度较少的机械臂，方法是共通的，只是场景更偏机械臂"

### ▸ROS Navigation Stack（移动机器人侧）

![ROS Navigation Stack](./mpv03-sampling/assets/mpv03-navstack.png)

*课件原页：Navigation stack（ROS move_base）——Global planner（A*, D*, RRTs 等）+ Local planner（DWA, eband, Teb 等）；右侧 RViz 中 RRT 实现于 ROS 的演示视频截图。*

- **架构分工**：把 planning 分成两块——**global planner** 生成全局路径 + **local planner** 生成局部路径；两者分别对应 **global costmap 与 local costmap** 两张地图
- **北京-广州比喻**："从北京开车到广州走什么路"——高德规划的大路线就是 **global planner**；路上遇到迎面来车、遇到车流该加速还是减速——这些 global planner 给不了你，由 **local planner** 负责（甚至包括控制层面的问题）
- **本质区别**：global planner 并不考虑太多机器人的运动学约束；DWA（动态窗口法）等 local planner 更多考虑机器人运动过程中的实际情况——根据机器人是不是全向（holonomic / nonholonomic）来决定控制输出，**local planner 是直接和控制相关的**
- **实战组合**：设 target → RRT 快速规划全局路径（绿色线段）→ local planner 对全局路径实时优化；global planner 可换 A* / D* 等第 2 章算法；local planner 可选 DWA / eband / TEB 等。前提是先对 ROS 有基本了解——"按 ROS tutorial 学到前面十二三章基本就入门了，然后 case by case 训练"

### ▸作业

- **基础**：实现 RRT——MATLAB 或 C++ 皆可；**Hint：把 RRT 写成一个 ROS 的 global planner 插件**（这样可以得更高的分；写插件的话 MATLAB / C++ / Python 都可以）
- **Bonus**：实现 Informed-RRT*（额外分数奖励）；讲师欢迎大家在实现过程中积极交流探讨——"遇到的问题更多，同时收获也更大"

## 本章要点

### ▸作业资料：hw_3.zip、助教思路提示（庆斌）与同学讲评（Franklin）

采样章作业 = MATLAB 实现 RRT / RRT* + ROS 调 **OMPL** 框架跑 RRT*。庆斌提示给出 RRT 六步：随机采样 $\boldsymbol x_{rand}$ → 遍历树找最近邻 $\boldsymbol x_{near}$ → 扩展 $\boldsymbol x_{new}$ 并查碰撞 → 插入树 T → 检查是否到达目标附近 → 画出 $\boldsymbol x_{near}$ 与 $\boldsymbol x_{new}$ 间路径；RRT* 是在其基础上的"拓展"。Franklin 的讲评把 OMPL 的对象关系画成了一张图：

![第三章作业：OMPL 代码框架](./mpv03-sampling/assets/hw3-p04.png)

*讲评原页：ROS 作业代码框架——map 经 setObs 喂给 grid_map（RRTstarPreparatory）；OMPL 侧：space（ob::StateSpacePtr）+ ValidityChecker（ob::StateValidityCheckerPtr）组装进 si（ob::SpaceInformationPtr）→ pdef（ob::ProblemDefinitionPtr，setStartAndGoalStates / setOptimizationObjective）→ optimizingPlanner（ob::PlannerPtr，setProblemDefinition 后 solve）→ visRRTstarPath 回传 rviz；goal / start 经 pathFinding 注入。*

- **OMPL 关键步骤**：`ob::RealVectorStateSpace` 定义状态空间 → `ob::ScopedState<>` 设 start / goal → `SpaceInformation` + 碰撞检测对象 → `ProblemDefinition` → planner->solve() 取解
- **讲评的实测对比（200ms 预算）**：RRT* 平均创建 7237 个状态、final cost 6.069；**Informed RRT* 平均 5253 个状态、cost 5.254**——正是第 10 章讲的全知椭圆在数据上的体现
- **另一组对比（到达即止）**：RRT 平均 33 个状态 / 0.85s；Lazy RRT 平均 188 个状态 / 4.35s——lazy 策略省碰撞检测但回溯成本更高，"省不省要看碰撞检查的代价"

Sampling / Nearest / Collision-checking——"所有采样类算法的改进都藏在这几个函数里"：改采样 → Informed / CEM；改最近邻 → Kd-tree；改碰撞检查 → Lazy collision-checking；改 Steer → Kinodynamic RRT*。

要点 2
 PRM 与 RRT 的性格差

PRM 批次建图 + 查询搜索（multi-query 友好，但"建图不为生成路径聚焦"）；RRT 增量生长、更 target-oriented（单查询友好）但全空间采样且不最优。Lazy collision-checking 把昂贵的碰撞检查推迟到真正必要。

要点 3
 RRT* = choose parent + rewire

邻域内选代价最小父节点 + 邻域节点改父剪枝，找到路径后不停、持续优化；Kinodynamic 变体换 Steer（直线→约束曲线，还可能"救回"被直线误杀的可行连接）；Anytime 变体让树的起点实时跟随机器人。

要点 4
 进阶 = 让采样变聪明

Informed RRT* 用"路径长为常数的椭圆"把采样收缩到有价值区域（8.26s → 1s）；CEM 用多高斯分布迭代（采样 → 选精英 → 更新分布）。工程落地：OMPL / MoveIt（机械臂）与 ROS Navigation Stack 的 global + local planner 分工。

📐 与 Course 04（老版第 3 章）对照

老版第 3 章（[mp03-sampling](../motion-plan/mp03-sampling/)）与新版覆盖同一批方法（PRM / RRT / RRT* / Informed），新版的增量：① 新增 **Kinodynamic RRT* 与 Anytime RRT*** 两个变体的完整讲解（老版只有 Informed RRT*）；② CEM 多高斯迭代是老版没有的；③ 实现部分从"概念介绍"升级为 **OMPL / MoveIt / Navigation Stack 的具体工具链**（global + local planner 分工与北京-广州比喻）；④ "三把钥匙"的改进框架论（万变不离其宗）表述更系统。另：本章转写稿未含 PRM / 基础 RRT 详解（见页首素材说明）。

### ▸思考题

1. PRM 的 Lazy collision-checking 与 JPS 的"隐形碰撞查询增加"（第 2 章）方向相反——前者尽量推迟碰撞检查、后者因跳跃增加了查询次数。两种策略各自适合什么环境？
2. RRT 被证明不具备渐进最优性（第 1 章空旷环境反例）——RRT* 的 rewire 是如何从机制上修复这一点的？rewire 的遍历半径 r 过大 / 过小分别会发生什么？
3. Kinodynamic RRT* 的"直线判碰撞会误杀可行曲线连接"——这暗示碰撞检查的粒度应该与什么保持一致？对非完整约束机器人，Steer 函数的闭式解存在吗？
4. Informed RRT* 的椭圆以"当前最优路径长度"为常数——为什么这保证了椭圆外的采样点不可能改进最优解？（提示：三角不等式）
5. CEM 与 Informed RRT* 都在收缩采样域，但 CEM 用的是"精英路径统计"而非几何椭圆——两者分别适合什么样的解空间形状？
6. Navigation Stack 把 global / local planner 分开并配两张 costmap——把第 6 章将要讲的"软约束局部重规划"放到这个架构里，应该替换哪一层？


---

# 动力学约束下的路径规划：让前端长出"动力学的骨头"

*前端第三课，也是高飞预告过的"第 4 课重点"。先回答**为什么要做 Kinodynamic planning**（coarse-to-fine、轨迹只能局部优化、不可行路径对非完整系统毫无意义——核心是"拓扑锁定"：不同初始 pass 被优化出的轨迹会锁在不同拓扑上）；再给出**两种建图方向**（正向离散控制空间前向积分 vs 反向离散状态空间反算连接）；然后攻克难点 **OBVP**（Pontryagin 极小值原理完整推导：jerk² 积分最小 → 最优控制是 jerk 的一次函数 → 最优时间由多项式求根确定）；最后是两个落地算法：**Hybrid A***（栅格剪枝 lattice graph，每格一个状态 + 三种启发式组合 + analytical expansion"摸奖"）与 **Kinodynamic RRT***（全状态空间采样 + OBVP 连边 + 可达集 AABB 查询）。彩蛋：幂零矩阵如何把指数级计算砍成闭式解。*

`拓扑锁定` · `OBVP 完整推导` · `Hybrid A* 每格一状态` · `可达集 + AABB`

## 什么是 Kinodynamic · 为什么前端要管动力学

前两课（搜索 / 采样）都把机器人当质点、在欧氏空间里找 collision-free 的路径；这一课把机器人的**运动学模型**放回前端——路径规划方法仍然分基于搜索与基于采样两族（本章 sec4 与 sec5 各讲一个代表作，"这样的方法也非常新，都是近几年的方法"）。

![What is kinodynamic](./mpv04-kinodynamic/assets/mpv04-def.png)

*课件原页：What is kinodynamic——Kinodynamic = Kinematic + Dynamic（合成词）。定义引自 1980 年代经典论文（Bruce Donald, Patrick Xavier, John Canny, John Reif）：在同时受运动学约束（如避障）与动力学约束（如速度、加速度、力的模长上限）下合成机器人运动；kinodynamic 解是从时间到广义力或加速度的映射。两个要点：Differentially constrained（受微分约束）、Up to force (acceleration)（考虑到力/加速度这一层级）。讲师坦言这个词不好翻译成中文，"大概意会即可"。*

### ▸为什么要做 Kinodynamic planning？

追问：既然学院派管线里有后端轨迹优化，为什么前端 path finding 就要考虑动力学？讲师的回答是**三个理由**（课件三条 + 转写稿展开）：

- **① Coarse-to-fine 过程**：运动规划真正要遵守的是"从粗到精"，而不是死板的"前端完全不管动力学、全部扔给后端"。动力学模型复杂而前端不管它 → 所有负担压给后端、后端非常难办；前端尽可能多考虑动力学 → 后端拿到更好的初始 pass、任务减轻
- **② 轨迹只能在局部被优化（拓扑锁定）**：主流轨迹优化以初始 pass 为基础做局部变形——初始 pass 在障碍物哪一侧，优化出的轨迹大概率就在哪一侧，**"很难把轨迹从障碍物左侧优化到另一侧"**
- **③ 不可行路径对非完整系统毫无意义**：Infeasible path means nothing to nonholonomic system——不可执行的 pass 优化不出可执行轨迹

![Why kinodynamic planning](./mpv04-kinodynamic/assets/mpv04-why.png)

*课件原页：Why kinodynamic planning——三条理由；左图为无人机绕障轨迹，右图为拓扑对比：同一起终点，不同初始 pass 被优化出的轨迹绕行障碍的**两侧**（紫虚线质点最短 pass vs 绿实线动力学 pass）。*

![动图：svg-topo](./mpv04-kinodynamic/assets/demo-shots/svg-topo.png)

> 讲师的无人机例子 + "跑步被同学从另一侧招呼"比喻：你是急刹车强行从左边转过去省力，还是保持初速度顺滑地从右边转过去省力？——**初始 pass 的拓扑决定优化出的轨迹**，这就是第 2 章 tie breaker"形状不自然坑后端"的深层原因。

动图 1 · 拓扑锁定：初始 pass 决定优化轨迹的拓扑（对应课件 Why kinodynamic planning 右图）

泊车例子再补一刀：车的动力学是"不能侧移"——方向盘只能产生带转角的前后转动。自动泊车的真实可行路径是"先把车开出来 → 倒车顺滑开过来 → 到泊车位附近倒进去"；只考虑最短距离的 pass 局部优化出满足动力学的轨迹"非常困难"。**不同性能指标选出的 pass 往往处在地图中完全不同的拓扑结构上——想把它们优化成同一条好轨迹几乎不可能**。

### ▸经典运动学模型

![Unicycle 与 Differential drive 模型](./mpv04-kinodynamic/assets/mpv04-models.png)

*课件原页：Unicycle 与 Differential drive 模型——Unicycle：$\dot{x}=v\cos\theta,\ \dot{y}=v\sin\theta,\ \dot{\theta}=\omega$，约束 $|v|\le v_{\max},|\omega|\le\omega_{\max}$；差速驱动：左右轮转速 $u_l, u_r$ 为输入，$v=\frac{r}{2}(u_l+u_r)$、$\omega=\frac{r}{L}(u_r-u_l)$，约束左右轮转速上限。参考 planning.cs.uiuc.edu（LaValle 经典教材）。*

最常说的**三种车模型**的区别就在控制变量的可取范围：**simple car**——速度与转向角在一个范围内连续可取；**Reeds-Shepp 车**——速度只允许最大 / 最小两档，转向任意；**Dubins 车**——速度恒定最大，转向角可调。三者的状态方程相同、控制集不同。

## State Lattice：两种建图方向

核心动机：把第 2、3 课"直线连接的树 / 图"升级为**每两个节点之间的边都是 feasible motion connection（真正可执行的可行运动连接）**的图。建这样的图有**两个方向**（转写稿："你后面会发现我们不断回顾这两个问题，越来越明白"）：

$$\text{正向（forward direction）}:\; \text{离散}\;\textbf{控制空间}\;u \;\to\; \text{前向积分驱动系统} \;\to\; \text{feasible motion}$$

$$\text{反向（reverse direction）}:\; \text{离散}\;\textbf{状态空间}\;s \;\to\; \text{反算两状态间的连接（控制输入与时间）}$$

*$$\text{反向（reverse direction）}:\; \text{离散}\;\textbf{状态空间}\;s \;\to\; \text{反算两状态间的连接（控制输入与时间）}$$*

💡 温故知新：前两课其实就是这两个方向

第 2 课栅格 A*/JPS 的 4 连通 / 8 连通，本质上就是**对（质点）机器人控制空间的离散化**——质点的"控制量"就是上下左右（斜对角）四个（八个）方向，这是一种 deterministic 的采样（"采样不一定是随机的"）；第 3 课 PRM 在空间撒点连边，则是**对状态空间的离散化 + 反算连接**。这两课的直觉在"有真正动力学模型"时升级为 State Lattice 的两种建图方向。

### ▸正向：控制空间采样 + 前向积分

给定机器人模型（状态方程 $\dot{s} = f(s, u)$，$s$ 含位置 / 高阶导数）与初始状态 $s_0$，选取不同的控制输入 $u$、保持一段时间 $t$，对系统做**前向积分**——每个 $u$ 演化出不同的末状态，中间过程就是 feasible motion connection。

- **无人机模型 = 二阶积分器**：状态 $s = (x, y, z, \dot x, \dot y, \dot z)$（位置 + 速度，6 维），输入 $u = (\ddot x, \ddot y, \ddot z)$（加速度）——线性状态空间模型（state space model）；"控制量就是你踩的油门和打的方向盘，是你能给系统的激励"。把输入升为 jerk（加速度的导数）→ **三阶积分器**，状态加入加速度（9 维）；通用形式 A/B 分块单位矩阵不变——这是积分器模型的特性
- **控制空间采样例**：初始速度 $(1,0,0)$，选不同加速度、固定 $t=1$ 秒前向积分 → 一束 feasible motion connection（紫色曲线）；三阶系统（初速度 + 初加速度 + jerk 输入）同理。形状为什么规则？"高中物理匀加速运动 $p = p_0 + v_0 t + \frac{1}{2}at^2$，固定 t 代进去一定是这个形状"
- **优点**：实现非常简单——知道数学表达式 + 当前状态 + 输入，解析（线性系统 close-form）或数值一小步一小步积分都可以
- **缺点**：**没有任务导向**——不管规划任务要往哪走，前向积分都盲目往各方向进行（"可能一直朝偏离目标的方向积分"）；类比第 2 课 Dijkstra vs 启发式贪心，带来较低的规划效率
- **同质化（聚类）问题**：固定 $u$ 与 $t$ 前向积分，生成的 feasible motion **强烈受初始状态影响、有明显聚类现象**——一个 pass 撞上障碍物，它周围邻居也容易撞同一个障碍物；需要控制生成 motion 的离散程度，让它们尽可能散开（避免"diverge 不开、一败俱败"）

![Sample in control space：幂零矩阵与状态转移](./mpv04-kinodynamic/assets/mpv04-nilpotent.png)

*课件原页：Sample in control space——无人机状态空间模型（A/B 矩阵）与四旋翼实物；右侧状态转移方程 $s(t) = e^{A(t-t_0)}s_0 + \int_0^t e^{A(t-\tau)}B\,d\tau\, u_m$（$F(t)$ 零输入响应 + $G(t)$ 零状态响应，电路原理的同款概念）；$e^{AT}$ 级数展开 $I + AT + \frac{(AT)^2}{2!} + \cdots$；红框注释：**若 $A$ 是幂零矩阵（nilpotent，$A^n=0$），则 $e^{AT}$ 有形如 $n-1$ 次多项式的闭式解**（Sikang Liu, Nikolay Atanasov, Kartik Mohta, Vijay Kumar）。*

💡 幂零矩阵的红利（讲师埋的伏笔在此兑现）

状态转移矩阵里的 $e^{AT}$ 要展开成无穷级数、逐项算 $A$ 的高次幂——"很头疼"。但积分器模型的 $A$ 是**幂零矩阵**（$A$ 的某次幂之后全零；"具体二次还是三次，用 MATLAB 试一下就知道"）——级数在有限项后截断，$e^{AT}$ 变成固定的简单算式（如 $I + AT + \frac{1}{2}A^2T^2$）。想知道任意时刻 $t$ 的状态只需几次矩阵运算；实现到机器人里（状态只有 6 维 / 9 维）甚至可以把矩阵运算**抠成每个维度上的匀加速运动代数式**。"这就是我们有时发现 A 是幂零矩阵会带来非常大的便利。"

### ▸State Lattice Graph：搜到哪、建到哪

把"每个节点把控制输入离散成 9 份 → 9 条 feasible motion"递归下去，就得到 **lattice graph**；离散成 25 份则图更密集。**重要工程细节：lattice graph 不一定要预先完整构建！**

- 有启发式函数引导时，可以**在线"搜到哪里建到哪里"**——扩展节点时才真正把 9 个邻居积分出来、创建进内存与数据结构（回忆 A* 找邻居的那一步）；好处：省计算时间 + 省存储
- 前提是有导向性——若用 Dijkstra 式无导向搜索，最终图还是会被全部建出来（遍历所有方向时节点都被扩展创建了）
- 为什么以前作业不用操心？——栅格地图是**事先开好内存**的（方便机器人运行时实时把感知到的障碍物塞进去做融合），图"天生就存在"；而 lattice graph 的 feasible motion connection **天生不存在**，在线构建代价大
- 多层 lattice graph（讲师示例：地面机器人两层 lattice——第一层是机器人周围一圈均匀离散 12/15 份的状态反算连接，第二层再离散采样反算）**只有第一层不一样**：第一层的边界条件是机器人真实当前状态，后面的层都是"采样状态之间彼此连接"的固定规则；多层复杂度高，**在线局部规划可以只建很少几层、甚至单层**
- 小车模型（状态 $(x, y, \theta)$，输入油门 + 方向盘角度）同理：树上取一个状态 → 选定离散控制输入 + 固定时间前向积分 → 积分边撞障碍物就丢弃、不撞就加入树——搜索树这样扩展

### ▸反向：状态空间采样 + 反算连接

- **做法**：直接把想让它到达的状态离散出来（如 Reeds-Shepp 车——不能侧滑、只能前进 / 倒车等有限方式运动），再**反算**"这个边是怎么连上的"（控制输入 $u(t)$ 与时间 $t$）——"先指定想让它到达的状态"，这是与离散控制空间的本质区别
- **优点**：天然的启发式 / 贪心性质、任务导向性强 → **解质量更好**。对比实验（讲师的车在马路上的例子）：控制空间采样"不管三七二十一"把控制量离散成很多份积分，很多控制量会把车开出路面、可用部分只占很小一块；状态空间采样直接沿马路离散 → 反算连接 → "最大限度保证更多局部轨迹可用（都落在马路上）"
- **缺点**：**非常难实现（hard to implement）**——给定两个状态，怎么把中间的 feasible motion 连接算出来？这就是下一节的 **Boundary Value Problem（边值问题）**：求中间轨迹关于时间的参数 + 控制量关于时间的参数，有时甚至要求出时间区间本身

## OBVP：两点边界值最优控制

"获得一个 BVP 的解并不困难（多项式待定系数即可），**获得最好的解才是困难的**。"——先看朴素做法：一维运动用多项式参数化 $p(t) = c_0 + c_1 t + \cdots$（次数自选、提供自由度），边界条件只有零时刻与大 $T$ 时刻的位置（速度加速度简单设零），代入 + 求导 + 待定系数法解方程组即可。但条件少、自由度多 → 解很多，**无法判断哪个是最好的解**。于是引入最优控制：定义目标为**最小化 jerk 平方的积分**（"已经有点涉及下一节轨迹生成的内容了——不得而为之，算 OBVP 必然涉及轨迹生成"）。

![OBVP 建模与 Pontryagin 极小值原理](./mpv04-kinodynamic/assets/mpv04-obvp.png)

*课件原页：Optimal Boundary Value Problem (OBVP)——Modelling：$J = \frac{1}{T}\int_0^T j^2(t)\,dt$（单轴 $k$ 省略）、状态 $s_k=(p,v,a)_k$、输入 $u_k = j_k$、系统模型 $\dot s_k = (v, a, j)_k$；Solving：Pontryagin 极小值原理——Hamilton 函数 $H = \frac{1}{T}j^2 + \lambda^{\mathrm T} f(s,u) = \frac{1}{T}j^2 + \lambda_1 v + \lambda_2 a + \lambda_3 j$；协态方程 $\dot\lambda(t) = -\partial H/\partial s$；边界条件 $\lambda(T) = -\partial h/\partial s(T)$；最优输入 $u^*(t) = \arg\min_u H$。参考 Mark W. Mueller et al.（四旋翼轨迹生成）与 Bertsekas《Dynamic Programming and Optimal Control》。*

🧠 转写稿的两个"定心丸"

① "这是今天可能最难的部分，涉及数学——听不懂就反复听"；② "Pontryagin 极小值原理 / Hamilton 函数 / 还有后面 Kinodynamic RRT* 里构造 Controllability Gramian 的方法——**都是从不同角度攻击同一个问题的成熟数学方法**。我们是学机器人技术不是学最优化，把它们当定理用就可以了。"另外单轴简化：无人机三轴规划可以独立进行（后面把下标 $k$ 省略）。

OBVP 完整推导链（转写稿逐条还原）
 *① 协态方程*：$\dot\lambda_1 = 0,\ \dot\lambda_2 = -\lambda_1,\ \dot\lambda_3 = -\lambda_2$ → 解得 $\lambda_1 = \alpha,\ \lambda_2 = -\alpha t + \beta,\ \lambda_3 = \frac{1}{2}\alpha t^2 - \beta t + \gamma$（"与课件写法只差常数关系，纯粹为后面推导简洁；按课件写法推到最后结果一定一样"）。

 *② 为什么没有 λ(T) 边界条件？*——本问题**没有末状态惩罚项 $h$**：终止状态是**硬约束**（到达 $s_F$ 则 $h=0$，不到则 $h=\infty$——$h$ 在 $T$ 时刻不可导，"要对极小值原理打补丁：末状态一定指定时，这个边界条件不具备"；感兴趣查经典最优控制教材）。

 *③ 最优控制*：$H$ 中与 $j$ 相关的只有 $\frac{1}{T}j^2 + \lambda_3 j$——二次函数求极值，求导为零 → **$j^* = -\frac{T}{2}\lambda_3$**（线性于 $t$！）。

 *④ 最优状态*：$j^*$ 积三次分得最优 $p, v, a$（$p,v,a$ 分别是输入积 3/2/1 次），满足 $t=0$ 边界条件 $s_0=(p_0, v_0, a_0)$。

 *⑤ 定 α/β/γ*：把 $T$ 代入 $s(T) = s_F$，整理出关于 $T$ 的线性方程组 → $\alpha, \beta, \gamma$ **只跟 $T$ 有关**（$\delta p, \delta v, \delta a$ 都是边界条件差，已知量）。

 *⑥ 最优时间*：代价 $J$ 代入后也只跟 $T$ 一个变量相关——"变成单变量函数求极值" → $\mathrm dJ/\mathrm dT = 0$ 是一个**多项式求根问题**（"四次或五次应该还可以有解析解——记不清了；次数更高用二分法等数值方法；MATLAB 默认构造伴随矩阵求特征值来求多项式根"）。**给定 T = 5.0 秒，所有东西全部确定**。

- **末状态部分指定的推广**：只指定位置 $p_F$、速度与加速度自由——完全可以解！关键在协态边界条件：**指定的分量**（$h$ 是 0/∞ 函数、不可导）边界条件不成立；**自由分量**的边界条件成立（$\lambda(T) = -\partial h/\partial s$ 对那些分量可用）。若不利用它，$\alpha/\beta/\gamma$ 待定系数会确定不了（约束数 = 变量数的平衡被打破）。**课件 Homework 1（选做数学题）：推导"位置固定、速度加速度自由"情形的最优控制、最优状态与最优时间的表达式**
- **应用一：无人机接乒乓球 / 打羽毛球**——预测球的落点 → 从当前 state 到落点 state 算一条最优飞行轨迹（"尽可能平缓"）；整套方法最复杂的一步就是求最优 $T$ 的多项式求根，"可以做得很很快"——**整个流程可以在嵌入式设备里实时算出无人机的最优控制轨迹**
- **应用二：无人车反算（更难）**——车是 nonholonomic（不能侧滑），不像无人机三轴独立、可分开规划；思路：把方向盘角速度与油门速度两个控制量用**多项式参数化**（$\omega(t) = a + bt + ct^2 + dt^3 + \cdots$），解带系统方程约束的轨迹优化问题；不易闭式线性化 → 数值求导（梯度 / 二阶 Hessian）→ **基本 offline 离线算好 motion primitives，在线把 lattice 贴在无人车当前状态上再搜索**（课件 Howard & Kelly 论文页）

![无人车参数化与 offline BVP](./mpv04-kinodynamic/assets/mpv04-partial.png)

*课件原页：Another example（无人车）——参数化控制输入 $\omega(t) = a + bt + ct^2 + dt^3 + \cdots$、$v(t) = \cdots$；Constrained Trajectory Generation + Numerical difference evaluated Jacobian；结论两行：**Offline BVP, trajectory generation ✓ / Online search ✓**（红勾）。论文：Optimal Rough Terrain Trajectory Generation for Wheeled Mobile Robots（Howard & Kelly）。*

### ▸轨迹库（Trajectory Library）

- **定义**："轨迹库有不同叫法，通常指生成**单层的 lattice**——根据当前初始状态离散控制量，只生成一段 feasible motion，不再继续往下扩展多层的可行运动"
- **用法**：非常简单——生成单层的一系列局部轨迹，按一个指标函数**打分**（"不要求最优解，一个一个测试，取打分最小的轨迹执行"）；适合一般移动机器人的**局部避障 / 局部运动规划**（课件与转写都有无人机轨迹库例子）
- **局限**：环境特别复杂、有很多 dead-end（死胡同）时可能卡住动不了——需要 **global plan 的全局轨迹把你拉出来**（"这都是后话"）

### ▸Kinodynamic 启发式设计的两条原则

![Assume no obstacle existence](./mpv04-kinodynamic/assets/mpv04-heuristics.png)

*课件原页：Assume no obstacle existence——"对每个节点（状态），解一个到规划目标状态的 OBVP 作为启发式函数 $h$"（A* 伪代码上标注 heuristic 与 Accumulate cost 的位置）。*

- **原则一：假设不存在障碍物**——与第 2 课一致：算启发式值时假设中间是空的
- **原则二：假设不存在动力学**——比较有趣：泊车问题里车不可能直线开过去，但若只用"不考虑动力学"的启发式，估计出的 h 会把搜索往远离障碍的正确方向引导（"不考虑动力学只找两点最短路径的 pass，反而能把搜索往正确的方向引导"）；而只用"不考虑障碍"的启发式会把搜索引向障碍、低效
- **工程组合**：两个 h **相加或取 max**（"不一定数值相加，可以取 max"）——课件例子：无人车用欧氏距离启发式扩展很多节点（h 太松、离真值远、引导力弱）；改用 "nonholonomic without obstacles"（不考虑障碍解两点 OBVP）则只扩展很少节点
- **与第 2 课的唯一区别**：lattice graph 上做 A*，唯一不同的是 $g$ 的计算——从"格点间距离累积"变成"沿 feasible motion 连接的运动代价累积"；$h$ 用上述方法估计

### ▸Frenet 坐标系：自动驾驶行业的标配

![Frenet-serret frame](./mpv04-kinodynamic/assets/mpv04-frenet.png)

*课件原页：Frenet-serret frame——dynamic reference frame（动态参考系）；lateral 与 longitudinal 独立规划；for lane following problem, the problem is decoupled（车道跟随问题被解耦）；Movement/control parameterization: quintic polynomial（五次多项式）$d(t) = a_0 + a_1t + \cdots + a_5t^5$、$s(t) = \cdots$ → Solve the optimal control problem。"We only discuss the lateral planning here"（纵向参见 Werling 等两篇论文）。*

- **为什么换坐标系**：自动驾驶的道路有车道线，汽车要做的就是**车道线跟随**——把 Cartesian 坐标系换成**沿车道线切向 / 法向分解的 Frenet 活动坐标系**，问题被解耦
- **法向（lateral）规划**：运动用**五次多项式**参数化（为什么是五次——看论文）；初始条件 = 当前法向的位置 / 速度 / 加速度；**终止条件很特殊**：希望车贴着车道线走（法向无侧滑）→ 终止状态的速度与加速度直接采样为零、**只采样终止的法向位置** → 用 OBVP 解最小化 jerk 能量的最优控制
- **切向（longitudinal）为什么复杂**：自动驾驶规则多——停车任务、换道任务、速度保持，不同情况有不同的切向末状态采样策略，"分情况讨论比较杂一点点"；本课只做法向示例
- **推荐学习资料**：**Python Robotics**——python 写的机器人经典算法合集（不只运动规划，还有 SLAM、控制等）

## Hybrid A*：栅格剪枝的 lattice graph

![Hybrid A* Basic idea](./mpv04-kinodynamic/assets/mpv04-hybrid.png)

*课件原页：Hybrid A* Basic idea——Online generate a dense lattice costs too much time（在线生成稠密 lattice 太耗时）→ How about **prune** some nodes?（如何剪枝？）→ Define a rule to prune: **use the grid map**（用栅格地图定义剪枝规则）；三联图：栅格 A* 路径（左）+ 密集 lattice 运动基元（中）→ 每格保留一个状态的剪枝结果（右）。论文：Dolgov & Thrun 两篇（Practical Search Techniques in Path Planning for Autonomous Driving / Path Planning for Autonomous Vehicles in Unknown Semi-structured Environments）。*

问题回顾：栅格 A* 的 path 经过每个格子的**中心点**；而 lattice planning 要自己构建搜索图——控制空间离散（$-u_{\max} \sim u_{\max}$ 十等分 / 二十等分）+ 固定时间前向积分 → **非常稠密的 lattice graph**；且 feasible motion 聚在一起（第 1 节的同质化问题）——一条边撞障碍，邻居也撞。为保证有解希望 $u$ 离散份数更多 → 图更稠密。于是自然的想法：**对图做剪枝（pruning）——用栅格地图定义剪枝规则**。

Hybrid A* 核心思想（"很暴力，但很简单"）
 **栅格地图的路径搜索算法 + lattice graph 结合**：搜索过程中选不同 control input 前向积分，积分出来的每个 state 保存到栅格地图——*每个格子永远只记录一个机器人的可行 state*。格子空 → 记录；格子已有 state → 比较代价（*不仅是路径长度：control cost / 能量消耗 / 最优控制 cost——广义 cost，可含时间、控制量积分、末状态惩罚*），新的更小就"把之前的节点忘记、记录新的"。

 转写稿金句：**"你只需要记住一点：永远只保持每个网格里只有一个节点，这就是 Hybrid A*。"**

- **与 A* 伪代码的四处区别**：① $g / h / f$ 的计算方式全都不一样；② 启发式选择完全不同（第 2 课那些"欧氏 / 曼哈顿 / 对角闭式解"在动力学约束下"完全都不实用了"）；③ **找邻居的方式**：A* 找几何邻居、JPS 找跳点邻居、Hybrid A* 在控制输入驱动下找系统 state 前向演化出来的临近 state；④ **更新机制**：A* 只更新 $g$ 值；Hybrid A* 更新时要把格子里记录的**整个 state 换掉**——新 state 不一定落在格子中心（机器人状态是连续变量，可以落在格子任何位置）
- **启发式三件套（推荐读 Dolgov & Thrun 两篇论文，里面有详尽论述）**：① 2D 欧氏距离——可行但离真实动力学 cost 差很远，扩展节点多；② **nonholonomic without obstacles**——不考虑障碍、但考虑车辆"不能侧滑"的动力学，解一个最优控制问题当 $h$（"这条路通的话往往只需扩展很少的节点就到终点"）；缺点：有死胡同（dead end）时 h 不考虑障碍、把车往死路指引——节点全探索出去、时间已花掉；③ **组合策略：两者相加或取 max**——"holonomic with obstacles"（障碍放地图里、车当质点）的 2D 最短路径 h 会引导车绕过死胡同、扩展节点少。**实现技巧**：不必对每个节点跑 A*——**从终点反向跑一次 Dijkstra**，得到每个节点到终点的最短路径，搜索时直接拿来用
- **Analytical Expansion（讲师自称 one-shot，"我自己的工程实践觉得挺有用"）**：搜索树生长过程中，以一定概率对一个新长出的 state **直接解析解它到终点 state 的理论 optimal control path**；若恰好满足动力学限制且不撞障碍 → 直接提前结束 path search（"它就是当前 state 到终点的一条最优路径"）。Trade-off：对每个新节点都做一次代价大；工程做法：设大 $N$（如 20）——每扩展 20 个节点，前 19 个不做、第 20 个做一次"摸奖"；**$N$ 随树离终点越近越小**（树长近终点时 one-shot 成功率大增——"make sense 的合理选择"）。讲师："我自己在工程上把这套用在无人机上的运动规划里，还是挺有用的"

- **应用**：Hybrid A* 提出在无人车上（泊车仿真：给定初始位置与期望位姿、环境未知不断生成 pass 指引到达；轨迹用论文作者提出的局部优化方式平滑处理）；网上已有非常多的 Hybrid A* 应用（"现在已经非常广了"）
- **彩蛋：Fast-Planner（讲师博士工作，完全开源）**——前端 **kinodynamic path search** + 后端距离场（ESDF）梯度局部轨迹优化（第 6 章主角）；为什么用 kinodynamic 前端不用最短路径前端？——**提供更好更合理的初值，让无人机实时运行时飞得更快**；遵循 Hybrid A* 准则 + 工程优化；**幂零矩阵红利兑现**：UAV 模型 A 是 nilpotent → 状态转移可以闭式（closed-form）直接 evaluate——给 control space 采样、前向驱动生成搜索树带来便利
- 演示：改变无人机目标点，无人机实时生成避障跟踪轨迹——"改变目标点时无人机还在飞行中；不考虑当前初始状态、只用最短路径做前端，往往导致后端优化不出好解"（第 1 节拓扑锁定的工程验证）

## Kinodynamic RRT*：可达集与 AABB

有了基于搜索的 Kinodynamic planning（以 Hybrid A* 为代表），自然也有基于采样的版本——对应第 3 课的 RRT*。回顾 RRT* 流程：sample 新节点 → 球形范围内找树上已有节点 → choose parent（使新节点到起点路径最短）→ rewire（局部重连接）。**Kinodynamic RRT*（讲师简称 KRRT*）与 RRT* 的区别关键就在"怎么连"**：普通 RRT* 质点直接连直线；differentially constrained 系统**要解两点边界值问题——更好的办法是解一个 OBVP**，把边光滑连接起来。

- **采样变化**：状态空间扩展（例子：线性系统 state 含 $p$ 与 $v$）→ **不只采样 XYZ 位置空间，要在全 state space 采样——不光采位置，还要采速度**
- **cost function 变了**：论文给出的是**两项加权**——① 控制能量项 $\int_0^\tau u^{\mathrm T} R u\,\mathrm dt$（$u$ 可为 jerk，$R$ 为权重）② 时间项 $\int_0^\tau \mathrm dt$（整个路径花费的时间）——"运动过程中控制能量消耗最小 + 时间不要花太长，两项加权"（与第 3 节只 minimize jerk 积分"有点不一样"）
- **另一种解法**：论文作者用 **Controllability Gramian（可控性 Gramian）**、检查 Lyapunov 方程得到最优控制——"与 Hamilton 极小值原理不同的另一个角度，都是成熟方法"；解的形式"比较可怕"，**好在无人机 A 是幂零矩阵 → 形式非常简单**；cost 是关于 $\tau$ 的函数 → 对 $\tau$ 求导得最优 $\tau^*$——"从不同思路解出与前面 PPT 同样的结果"；这是 fixed final state 的最优控制问题
- **Choose parent 的高维化**：RRT* 用欧氏距离球（当时的代价 = distance）；现在代价是复杂函数——要在高维状态空间里找"半径使整个最优控制 cost ≤ r"的邻域

💡 可达集（Reachable Set）：KRRT* 的"球"

**前向可达集（forward reachable set）**：从当前状态出发，在 cost ≤ $r$ 的范围内可以到达的所有状态；**反向可达集（backward reachable set）**：能以 cost ≤ $r$ 到达当前状态的所有状态集合。两者都可以计算、有经典算法与完备理论（参考 KRRT* 论文）。几何形状：**很多个高维椭球包在一起的形状**（每个 state 对应一个椭球）。课件给出闭式：$c[\tau] = \tau + [x_1 - \bar x(\tau)]^{\mathrm T} G(\tau)^{-1} [x_1 - \bar x(\tau)]$ 描述"从 $x_0$ 转移到 $x_1$ 的代价如何随到达时间 $\tau$ 变化"；给定初始状态、cost tolerance $r$ 与到达时间 $\tau$，前向可达集是椭球 $\mathcal E(\bar x(\tau), G(\tau)(r - \tau))$。

![可达集与椭球](./mpv04-kinodynamic/assets/mpv04-reachable.png)

*课件原页：Problems when it comes to motion constraints——4. How to find near nodes efficiently：代价随到达时间的公式 $c[\tau]$ 与前向可达集的椭球表达式推导（$\{x_1 \mid [x_1-\bar x(\tau)]^{\mathrm T}G(\tau)^{-1}[x_1-\bar x(\tau)] \lt r\} = \mathcal E(\bar x(\tau), G(\tau)(r-\tau))$）。*

- **工程实现：AABB**——树里查询 cost 范围内邻居一般用 **Kd-tree**（axis-aligned bounding box：按 XYZ 预先规定方向切分空间的方形 bounding box 最近邻查找）；但"很多椭球并集"这种任意形状查询很麻烦 → 可行方案：**牺牲一部分空间、查到不必要空间**——计算范围内所有椭球的状态量（含导数）最大 / 最小值 → 得到高维 **AABB（axis-aligned bounding box）大方块** → 在高维 Kd 树里做邻域查询、取出范围内所有节点 → choose parent
- **完整流程**：在高维 state 定义的随机树里采样新节点 → 给定 cost tolerance → 算**反向可达集**，取出范围内所有树上节点 → 选 cost 最低的当父节点（choose parent）；**rewire** 对应算**前向可达集**（新节点在范围内能到哪些节点、把那些节点修改）——"整个过程都是类似的"
- **演示（讲师自研 KRRT*）**：效率很高——随便选一个点都能非常快地生成满足 kinodynamic 模型的安全路径；**绿色** = 不考虑任何障碍、直接解 OBVP 的最优路径；**红色** = KRRT*（采样 + choose parent + rewire）在给定时间范围内找到的最好解（**蓝色** = 首条可行轨迹；**黄色箭头** = 每个控制点的控制输入 $u$——加速度或 jerk）——解的质量非常高

## 作业与本章要点

- **Homework 1（选做数学题）**：对课件 p25-29 的 OBVP 问题，求**部分自由末状态**（位置固定、速度与加速度自由）情形的最优解（控制、状态、时间）——"照着课上教的套路，用极小值原理去解"
- **Homework 2（Local lattice planner）**：① 构建线性模型机器人的 **ego-graph**（自图）；② 选出最接近规划目标的最佳轨迹——正是"轨迹库"的落地练习
- **本项目背景论文**：Search-based Motion Planning for Quadrotors using Linear Quadratic Minimum-Time Control（Sikang Liu et al.）——第 2 节幂零矩阵页引用的正是它

### ▸作业资料：hw_4.zip、助教思路提示（丁成科）与同学讲评（tkalpha）

本章作业两道题都围绕 **OBVP**。丁成科提示给出完整推导路线：题一求**末状态 v、a 自由**（位置固定）的最优控制——由 Pontryagin 极小值原理，hamiltonian 中与末速度 / 末加速度无关的项被消掉，解出 $u^\star(t)$ 后积分、代入末位置约束解 $\alpha$，最终 $J$ 只是 $T$ 的函数，令 $\partial J/\partial T = 0$ 求根、**舍去负根与虚根后取 cost 最小的正实根**（参考文献 IEEE 7299672）。题二 ROS lattice + OBVP：前向积分用恒加速度运动公式生成轨迹库，find T* 时分子是 T 的四次多项式——求根给四种工具：

![第四章作业：OBVP 推导路线](./mpv04-kinodynamic/assets/hw4-p04.png)

*作业提示原页：第一题公式推导——使用边界条件 + Pontryagin's minimum principle；由于末状态 v、a 自由，hamiltonian 的表达式与 T 时刻的 v 和 a 并不相关，逐项化简后可解出 $\alpha$ 并积分得到只关于 $T$ 的 $J$。*

- **多项式求根四法**：① 费拉里（一元四次求根公式）——"解的结构十分复杂，不太建议使用"；② **伴随矩阵求特征值**（Eigen 定义多项式伴随矩阵 C(p) 后求特征值、正根代入比较）；③ `Eigen::PolynomialSolver`（内置 API 一行搞定）；④ **ZJU-FAST-Lab/Root-Finder**（包含 hpp 头文件即可，`RootFinder::solvePolynomial` 返回根的 std::set）
- **tkalpha 讲评补充**：复杂推导不用手算，"可以借助 MATLAB 或者 Mathematica 的数值计算功能完成"；轨迹库生成除恒加速公式外也可用数值积分（改进欧拉法 / 龙格库塔法）与状态方程推导；OBVP 求解代码三步——生成伴随矩阵 → 选择合适的根 → 求最优 T 与 cost

coarse-to-fine（前端多管一点、后端减负）+ 轨迹只能局部优化（拓扑锁定：初始 pass 的拓扑决定优化轨迹的拓扑）+ 不可行路径对非完整系统毫无意义。泊车例子：最短 pass 与可行轨迹"几乎不可调和"。

要点 2
 两种建图方向

正向离散控制空间 + 前向积分（简单、无任务导向、聚类同质化）vs 反向离散状态空间 + 反算连接（有导向、解质量好、难实现 = OBVP）。栅格 4/8 连通与 PRM 撒点正是两者的质点版。lattice graph 在线"搜到哪建到哪"。

要点 3
 OBVP 是全章的发动机

Pontryagin 极小值原理：$H = \frac{1}{T}j^2 + \lambda^{\mathrm T}f$ → $\lambda$ 线性于 $t$ → $j^*$ 线性于 $t$ → 状态三次积分 → 边界条件定系数 → $J(T)$ 单变量多项式求根得最优时间；末状态可部分指定（自由分量的协态边界条件成立）。幂零矩阵让 $e^{AT}$ 闭式化。

要点 4
 两个落地算法

Hybrid A*：栅格剪枝 lattice graph（每格一个状态）+ 三种启发式组合（欧氏 / nonholonomic without obstacles / 反向 Dijkstra）+ analytical expansion 摸奖；KRRT*：全状态空间采样 + OBVP 连边 + 能量-时间双项代价 + 可达集椭球与 AABB 查询。

📐 与 Course 04（老版第 4 章）对照

老版第 4 章（[mp04-kinodynamic](../motion-plan/mp04-kinodynamic/)）覆盖同一批内容（OBVP / State Lattice / Hybrid A* / Kinodynamic RRT*），新版增量：① **"拓扑锁定"的完整因果链**（跑步比喻 + 泊车例子）是新版开篇新增强化；② 控制空间 vs 状态空间采样的**同质化 / 聚类问题**讲得更透；③ OBVP 推导补充了**末状态部分指定的协态边界条件**与**可选做数学作业**；④ Hybrid A* 的 analytical expansion（N 摸奖、N 随距离衰减）与 KRRT* 的 **AABB 工程实现**细节更完整；⑤ 新增轨迹库（单层 lattice）作为局部避障的工程选项。核心推导两版一致。

### ▸思考题

1. "轨迹只能在局部被优化"——从梯度法的角度解释：为什么以初始 pass 为初值的轨迹优化很难跨越障碍物换到另一侧？（提示：目标函数在两侧各有吸引盆）
2. 控制空间采样的"聚类同质化"与状态空间采样的"难实现"是一对矛盾——State Lattice 用什么方式在两者之间取得平衡？单层 lattice（轨迹库）牺牲了什么？
3. OBVP 里末状态硬约束导致 $h$ 不可导、"协态边界条件缺失"——课件靠"代入 $s(T)=s_F$ 定 α/β/γ"绕过。如果末状态部分指定，自由分量为什么就能用 $\lambda(T)=-\partial h/\partial s$？（Homework 1 的第一步）
4. 幂零矩阵让 $e^{AT}$ 退化为多项式——三阶积分器的 $A^3$ 等于零还是 $A^4$？用 MATLAB 验证，并写出 $e^{AT}$ 的闭式。
5. Hybrid A* 的 nonholonomic-without-obstacles h 在死胡同场景会误导搜索，holonomic-with-obstacles h 则不会——为什么"两者取 max"能互补？（提示：admissible 的 max 仍 admissible）
6. KRRT* 的可达集是"很多高维椭球的并集"，工程上用 AABB 近似查询——这个近似会漏掉哪些本应被找到的邻居？对 choose parent 和 rewire 分别有什么影响？


---

# Minimum-snap 轨迹生成：微分平坦 + 二次规划 + 闭式解

*后端第一课，全课程理论最重的一章。**微分平坦（Differential Flatness）**先把无人机的 12 维状态空间"压扁"到 $(x, y, z, \psi)$ 四维平坦输出空间——"把俯仰角和横滚角干掉，偏航角干不掉"；**多项式轨迹**凭三大好处成为载体；**Minimum-snap 优化**把多段轨迹写成标准 QP（导数约束 + 连续性约束），顺带一整套"规范凸优化"谱系（LP → QP → QCQP → SOCP → SDP）；**闭式解**用映射矩阵 M 与选择矩阵 C 把优化变量重构成"固定 + 自由"两组，一步到位解出 $-\boldsymbol R_{PP}^{-1}\boldsymbol R_{FP}\boldsymbol d_F$；实现细节章全是工程干货（求解器选型、数值稳定性、时间分配三种做法）。*

`微分平坦 σ = (x,y,z,ψ)` · `QP 谱系 LP→QP→QCQP→SOCP→SDP` · `闭式解 d* = −R⁻¹R d` · `时间分配三法`

## 为什么需要轨迹生成

老式学院派管线的终极目标：**生成一条安全可行、光滑、动力学可行的轨迹**——"生成这条轨迹，运动规划的任务就基本完成了，至于怎么控制就是控制的事情"。

- **为什么要光滑**：物理上高阶动力学不能突变（"开车踩刹车不能立马停下来"）；沿折线走需"加速 → 最大速度巡航 → 提前减速 → 转向 → 再加速"——"显得非常愚蠢"，频繁加减速损失能量 → 光滑轨迹 smooth 地经过路标点、节省能量
- **第二个 critical 问题：已有 kinodynamic pass（第 4 章 Hybrid A* 泊车路径）为什么还要轨迹优化？**——两者都满足动力学、光滑、安全，但**优化后的轨迹质量远高于直接搜索出的 pass**；转写稿的宽宏态度："不用拘泥于流程形式（pass + 轨迹 / kinodynamic pass / kinodynamic pass + 轨迹）——都是 coarse-to-fine 的求解质量提升；计算力有限就直接执行 Hybrid A* 的 pass，没有任何问题；能用不高的代价换远优于当前解的最终轨迹，何乐而不为？根据工程实际需求灵活变通"

![Why trajectory generation](./mpv05-trajgen/assets/mpv05-why.png)

*课件原页：Why trajectory generation/optimization——两个 Ask（有前端为什么还要后端？前端 kinodynamic feasible 为什么还要后端？）；左：路径图（橙色搜索 pass vs 蓝色优化轨迹）+ 右：ESDF 场可视化；答案两条：Path quality / Time efficiency。*

轨迹生成问题的**一般框架**（讲师："我喜欢这种 general 的笼统描述"——呼应第 2 课容器三步、第 4 课两种采样方向）：

- **边界条件**：起始状态——必须满足机器人**当前的运动状态**（"你有个向这个方向的速度和加速度，生成的轨迹却直接往另一边跑，显然不合理"）；终止状态——可以是静止达标，也可以指定一个 state（"为了接下来导航有需求，到达时立马生成下一条轨迹"）
- **中间节点（waypoint 路标点）**：从起点到终点之间希望机器人依次经过的中继节点——可以**人为指定**（无人机电力巡检：到每个位置停留拍照），也可以**由前端路径搜索给出**（RRT* 的 pass 分段点串成轨迹）
- **Smoothness 准则**：需要一个评价函数评价轨迹是否光滑——不光路标点之间光滑，**经过路标点时的左右极限也要连续**（多路标点问题会拆成多段轨迹求解，所以路标点处的连续性是硬要求）

## 微分平坦：把 12 维压到 4 维

![Differential Flatness](./mpv05-trajgen/assets/mpv05-flat.png)

*课件原页：Differential Flatness——"四旋翼的状态与输入可以写成四个精心挑选的平坦输出及其导数的代数函数"；三个要点：Enables automated generation of trajectories / 任何平坦输出空间里的光滑轨迹（各阶导数合理 bounded）都能被欠驱动四旋翼跟随 / 可能的选择 $\boldsymbol\sigma = [x, y, z, \psi]^{\mathrm T}$；平坦输出空间里的轨迹 $\boldsymbol\sigma(t) = [T_0, T_M] \to \mathbb R^3 \times SO(2)$。论文：Minimum Snap Trajectory Generation and Control for Quadrotors（Mellinger & Kumar）。*

- **定义**：全维度状态空间（大 X）里的规划问题 → 转化到低维、精心挑选的**平坦输出空间（σ 空间）**；要求：状态空间的所有变量都能被平坦输出变量**及它们的各阶导数**以代数组合（algebraic function）表示
- **无人机 12 维状态**：位置 XYZ + 欧拉角（偏航 yaw / 横滚 roll / 俯仰 pitch）+ 速度（XYZ 一阶导）+ 角速度（三轴旋转速度）；动力学用**牛顿方程（平移）+ 欧拉方程（旋转）**描述——"这节课不说动力学，当成定理听即可"
- **关键物理事实**：四旋翼的合推力**永远垂直于自己的桨平面**（沿 body frame 的 z 轴）——四桨推力合力记为 $u_1$，$u_2/u_3/u_4$ 是三个方向的力矩（力臂 × 推力）；坐标系：world frame（大地近似惯性系）与 body frame（附着在机体上，x/y 沿桨平面、z 垂直）
- **直观理解（推荐记忆版本）**：四旋翼是**欠驱动系统 → 姿态与加速度紧绑定**（推力方向沿机体 z 轴，与恒定的重力合成后，合力方向完全由姿态决定）→ "规划加速度与规划姿态只能取其一"→ 选加速度空间（姿态带旋转矩阵、强非线性）；**偏航角独立**——四桨对称、无人机"没有机头的概念"，绕 z 轴旋转不影响推力方向 → "真正做到的是把俯仰角和横滚角干掉了，偏航角干不掉、还要规划"

数学推导链（转写稿还原，细节可查 Mellinger & Kumar 论文）
 *① body z 轴*：$\boldsymbol z_B = \dfrac{(\ddot\sigma_1, \ddot\sigma_2, \ddot\sigma_3 + g)^{\mathrm T}}{\|(\ddot\sigma_1, \ddot\sigma_2, \ddot\sigma_3 + g)\|}$——机体 z 轴方向 = 世界系加速度 + 重力的方向（flat output 前三个分量的代数组合）✓。

 *② 姿态*：姿态 = body frame 三个轴的方向——$z_B$ 搞定后，引入**中间坐标系 C**（与世界系只差偏航角）：$x_C = (\cos\sigma_4, \sin\sigma_4, 0)^{\mathrm T}$ 由 $\sigma_4$（偏航角）表示 → $y_B = z_B \times x_C$（叉乘）→ $x_B = y_B \times z_B$，姿态完整表示 ✓。

 *③ 角速度*：对运动方程两边求导（旋转坐标系求导引入 $\omega \times$ 项）→ $\omega_{BW} \times z_B$ 可表示为 flat output 的代数组合（记为 $h_{\omega a}$）→ 叉乘展开（$x_B \times z_B = -y_B$、$y_B \times z_B = x_B$）→ 点乘分离出 $\omega_x, \omega_y$；$\omega_z$ 特殊处理：$\omega_{BW} = \omega_{BC} + \omega_{CW}$（C 系与 body 只差 roll/pitch、无 z 旋转）→ $\omega_z = \omega_{CW} \cdot z_B = \dot\sigma_4$（偏航角导数）✓。

 **结论：12 维状态全部由 σ = (x, y, z, ψ) 及其导数表示——"接下来对无人机的运动规划，一定只需要在 XYZ 和偏航角以及它们的导数上进行"。**

- **控制接口**：我们规划的是图中红框部分——输出期望的 $p, \dot p, \ddot p$（XYZ 及一阶二阶导数）+ 期望偏航角 → **位置控制器**计算推力 $u_1$ + 期望姿态 → **姿态控制器**解算 $u_2/u_3/u_4$ 力矩 → 真实控制无人机
- 推导的直观记忆：第 4 章"无人机有初速度就顺着速度飞省力"的例子，本质就是平坦输出空间里的动力学一致性——"规划了三轴 XYZ 的轨迹，加速度自动对应了姿态：给一个很大的加速度，飞行中自动就有很大的姿态"

### ▸多项式轨迹的三大好处

![Polynomial Trajectories](./mpv05-trajgen/assets/mpv05-poly.png)

*课件原页：Polynomial Trajectories——平坦输出 σ 与 σ(t) 映射；多项式函数用于指定平坦输出空间中的轨迹的三个好处：**① Easy determination of smoothness criterion with polynomial orders（多项式阶数易定义光滑准则）② Easy and closed form calculation of derivatives（导数闭式易算）③ Decoupled trajectory generation in three dimensions（三轴解耦生成）**。*

- **光滑 vs 连续（"这是两个不同的概念"）**：光滑 = 可导；"k 阶光滑意味着 k+1 阶连续"。例子：一条加速度处处连续但部分点不可导（左右极限不同）的曲线，它的积分（速度）一定连续且可导——就是光滑的；多项式在阶数以内无穷次可导，天然光滑
- **一段轨迹 = 一个 BVP**：多项式参数化 + 首尾边界条件 → 待定系数求解（第 4 章 OBVP 已经见过它的最优形式——"最小化 jerk / snap 平方积分算出的最优轨迹实际上就是一个多项式"）
- **多段轨迹的人为指定难题**：每段一个多项式，中间 waypoint 需要位置 + 速度（加速度可设零，但速度必须给值）——"对复杂问题完全无法预测机器人以什么样的速度和加速度到达这个点最好——**往往不能人为指定，要用优化方法算出最佳的 v 和 a**"。这就是 minimum snap 优化的出发点

## Minimum-snap 优化与凸优化谱系

- **为什么最小化 snap（而不是 jerk / 加速度）**：最小化 jerk → 最小化对应的角速度 → **最小化视差变化率**（"做过 VIO / SLAM 的同学知道：摄像头原地旋转时视差变化极快、VIO 容易挂掉；最小化角速度 = 最小化视差变化 → 对视觉跟踪有好处"）；最小化 snap → 对应推力的导数 → **推力变化尽可能平缓 → 节省能量**；"指标用 minimum jerk 或 minimum snap 都可以，影响不大"
- **三个强调**：① 每段都是多项式；② 不必每段系数个数一样，但**保持同阶参数化使问题简单**（默认约定）；③ **每段时间必须已知**——不像第 4 章 OBVP 可以求出最优时间（"为什么这里时间不能求最优，感兴趣自己想一下；后面有时间分配的方法处理"）
- **阶数怎么定（三个独立概念）**："想几阶连续 / 几阶光滑 / 最小化几阶导数——彼此独立、没有一一对应"（k 阶光滑 ⇔ k+1 阶连续）。约定俗成的算法：**minimum snap → enforce 首尾 p/v/a/j 四量（首尾各 4 = 8 个约束）→ 至少七次多项式**；minimum jerk → enforce 首尾 p/v/a（6 个约束）→ 至少五次。**分段公式**：k 段、每段 n 次（n+1 个系数）→ 总自由度 $(n+1)k$ ≥ 约束数（首尾 3+3 + 中间 k−1 个点各只约束位置）→ $n = 5/k$（minimum jerk）——"段数越多、平均每段需要的阶次越低（中间点只提供 1 个约束 vs 首尾各 3 个）"。**工程习惯：按最坏情况（单段）设计阶数——因为写程序时无法预测前端会返回多少个路标点**
- **时间轴选择**：全局时间轴（0~T_N，课件推导用——"数学表达式更简洁"）vs **相对时间轴（每段从 0 到本段时长）**——转写稿推荐后者（"数值上更稳定，作业想换形式不要晕了"）

![Minimum Snap 约束](./mpv05-trajgen/assets/mpv05-constraints.png)

*课件原页：Minimum Snap Trajectory Generation——Constraints 两大类：**Derivative constraints**（红框：第 j 段首末时刻的各阶导数等于给定的起点 / 终点状态 $\boldsymbol x_{0,j}^{(k)}, \boldsymbol x_{T,j}^{(k)}$）与 **Continuity constraints**（蓝框：$f_j^{(k)}(T_j) = f_{j+1}^{(k)}(T_j)$——相邻段在分段点处各阶导数相等）；下图为 N 段多项式轨迹 $R_1 \sim R_N$ 与时间分配 $\Delta T_1 \sim \Delta T_N$。*

QP 构造（转写稿还原）
 *目标函数*：对每段多项式求 snap 四阶导 → **平方（"防止正负号相消——要最小化导数的大小，取 L2 范数"）** → 仍是多项式 → 积分（多项式积分还是多项式）→ 上下限代入 → 该段 cost = 系数向量 $\boldsymbol p_j$ 的**二次型**（中间是 Hessian 式权重矩阵，"各系数乘在一起的权重矩阵，含平方项与交叉项"）；多段合起来 → 系数向量拼接、权重矩阵变**对角矩阵**。

 *导数约束（derivative constraints）*：首尾 boundary condition（minimum snap 四个 p/v/a/j）+ 中间点位置——把多项式系数提出来写成"矩阵 × 向量 = 给定值"的**等式约束**，只跟当前段相关。

 *连续性约束（continuity constraints）*：中间点不指定速度加速度，但前后两段在同一点的导数左右极限相等——"它减它等于零"，系数**与前后两段都相关**（同时含 $\boldsymbol p_j$ 与 $\boldsymbol p_{j+1}$）。

 合成大等式约束 $\boldsymbol A\boldsymbol p = \boldsymbol b$ → **标准 QP 问题**。

![Disciplined convex optimization programs](./mpv05-trajgen/assets/mpv05-cvx.png)

*课件原页：Disciplined convex optimization programs——四种规范形式的公式与凸条件：**LP**（affine 目标 + affine 约束）；**QP**（$\frac12 x^{\mathrm T}Px + q^{\mathrm T}x + r$，$P \succeq 0$ 凸二次目标 + affine 约束——minimum snap 就是标准 QP，"课件式子里多出的线性项/不等式，认为它们是零就好"）；**QCQP**（凸二次约束 $P_i \succeq 0$）；**SOCP**（线性目标 + 二阶锥约束——"Aᵢ 为行向量退化为 LP、cᵢ=0 退化为 QCQP、比 QCQP 和 LP 更 general"）。*

💡 凸优化速成（讲师 CUHK 老师课件 + Stephen Boyd 谱系）

凸函数 = "取任意两点的函数值低于连线加权平均"（碗状）；凸的价值：**任何局部极小都是全局极小**（非凸函数坑坑洼洼、梯度法会陷入局部极小）。凸优化问题的三个条件：目标函数凸 + 不等式约束凸 + 等式约束 affine（$Ax+b$ 形式——"$Ax+By$ 的平方就不是 affine 了"）+ 定义域凸集。**凸集合**：集合内任两点连线仍在集合内（圆内凸、圆外不凸——QCQP 的二次约束必须凸的原因）。谱系包含关系：**SOCP ⊇ QCQP ⊇ QP ⊇ LP**；SDP（半定规划，线性目标 + LMI 线性矩阵不等式）覆盖前面所有。讲师引用其 CUHK 老师（课件网上免费公开，师承 Stephen Boyd——凸优化奠基人、斯坦福、公开课也免费）的名言："把一个问题变成凸的是一门艺术，没有固定的系统化方法"——工程上只需知道：**仔细 formulation 后若问题属于任何一种规范形式，就可以放心大胆说它一定可以在多项式时间复杂度内求到全局最优解**。应用案例：无人机被抛出后空中快速生成恢复悬停的省能量轨迹——"正是因为它是 QP，才能在抛起落下的短短时间内解出全局最优"。

## 闭式解：M 矩阵与选择矩阵

QP 用求解器求的是数值解；闭式解（closed-form）直接解析地把最优解一步到位算出来。第一步是**决策变量重构**：

- **为什么换变量**：优化多项式系数 $p_0 \sim p_5$ **没有实际物理含义**——十阶多项式时 $t^{10}$ 是巨大的数、$p_{10}$ 会是非常奇异的数 → **数值不稳定**。转化为优化**各端点的导数**（起点 PVA、中间点位置、终点 PVA；中间点的 v/a 是真正要优化的）——有物理含义（时间给得合适时，机器人过点的速度加速度不会奇怪）→ 数值稳定性好 + 隐含支持闭式解
- **映射矩阵 M**：把"多项式系数"映射为"端点各阶导数"——"先排第一个点的各阶导数，再排第二个点"；$t=0$ 代入只剩 $p_0$ → 位置行的 1 在 $p_0$ 列；速度 → $p_1$；加速度 → $2p_2$；末时刻 $T$ 代入得末端点各阶导数行。$J = \boldsymbol p^{\mathrm T} Q \boldsymbol p$，$\boldsymbol p = M^{-1}\boldsymbol d$ → $J = \boldsymbol d^{\mathrm T} (M^{-1})^{\mathrm T} Q M^{-1} \boldsymbol d$
- **选择矩阵 C：fixed / free 分离（闭式解的核心思想）**——把端点导数 $\boldsymbol d$ 分成**固定变量 $\boldsymbol d_F$**（约束已定：首尾 PVA、中间点位置）与**自由变量 $\boldsymbol d_P$**（真正要优化的：中间点的高阶导数 v/a 等）；C 是 0/1 排序矩阵，把原向量重排为 $[\boldsymbol d_F; \boldsymbol d_P]$。**连续性约束也在 C 里处理**："把同一个 v 或 a 映射到前一段末导数与后一段首导数两处"——隐性实现连续性 → **所有约束消失，问题变成无约束二次型**

![Fixed and free variable separation](./mpv05-trajgen/assets/mpv05-separation.png)

*课件原页：Fixed and free variable separation——选择矩阵 C 分离 $\boldsymbol d_P$（free：导数未指定、只由连续性约束 enforce）与 $\boldsymbol d_F$（constrained）；$\boldsymbol C^{\mathrm T}[\boldsymbol d_F; \boldsymbol d_P] = \boldsymbol d$ → $J = [\boldsymbol d_F; \boldsymbol d_P]^{\mathrm T} \underbrace{\boldsymbol C^{\mathrm T}\boldsymbol M^{-\mathrm T}\boldsymbol Q\boldsymbol M^{-1}\boldsymbol C}_{\boldsymbol R} [\boldsymbol d_F; \boldsymbol d_P]$，R 分块为 $\boldsymbol R_{FF}/\boldsymbol R_{FP}/\boldsymbol R_{PF}/\boldsymbol R_{PP}$；无约束 QP 闭式解：**$\boldsymbol d_P^* = -\boldsymbol R_{PP}^{-1}\boldsymbol R_{FP}\boldsymbol d_F$**。*

- **C 矩阵怎么构造**："写 closed-form minimum snap 代码的关键就是构造 C"——两段轨迹 4 端点 × 4 阶导数 = 16 个位置，真正独立变量只有 12 个（4 个重叠）；C 的某行填 1 使"该行 × 全列 = 该行 d 的值"；共享变量（第 1 段末点导数 = 第 2 段首点导数）两行都填 1。"其实就是某些零和一、谁把谁映射到谁的问题——把代码写一遍就全明白了"
- **验证**：数值优化与闭式解的结果**完全一样**（每段时间固定、阶数固定时）——课后作业可以两个都写、互相验证
- **层级式（hierarchical）方法**：这是经典学院派思路——原 paper 的做法：先用 RRT* 在复杂环境找 pass → 路标点作为 minimum snap 的中间 waypoint → 生成轨迹。路径搜索在低维（二维只考虑 XY）、轨迹天然是高阶多项式、自动隐含高阶导数信息、可表示并优化 jerk/snap

### ▸安全性问题：overshoot 与"加点"策略

![Problem: safety issue](./mpv05-trajgen/assets/mpv05-safety.png)

*课件原页：Problem: safety issue——粉色为无碰撞 pass，但 minimum snap 轨迹（红线）在弯道处产生**超调（overshoot）**碰到障碍。Ask: How to Ensure Collision-Free Trajectories?（第 6 章软硬约束轨迹优化的引子）。*

- **原论文的解决方案（直观但有效）**：轨迹某段超调碰障 → 在该段**中间新增一个路标点** → 重新生成轨迹；再碰再插——"不断根据障碍检测信息，让轨迹在局部范围内尽可能逼近前端那条绝对安全的 pass"；极端情况插满点把轨迹完全绑定在直线上（安全但不光滑）——"不一开始就插很多点，是想让它尽可能 smooth；smooth 违背安全再局部拉回来"
- **加点策略的两个问题**：① 缺乏理论论证——"没有办法证明可以通过有限次加点使轨迹完全无碰撞"；② 质量下降——原解是全轨迹全局最优，加点是局部调整（"加在正中间是比较不讲理、拍脑袋想出来的工程策略"）→ **更好的方案是下节课的软约束 / 硬约束轨迹优化**（都是 minimum snap 的拓展，讲师自己在这方面做了很多研究）
- **硬约束预告（下节课）**：给轨迹加空间 bounding box 约束（box 已排除障碍）——边界条件等式约束 + bounding box **不等式约束** + 连续性等式约束 + 动力学约束（速度加速度上限，可写成线性约束）→ 整个问题**仍然是 QP（全部线性）**。两种实施：① 连接点固定在前后 box 的重叠区（overlapping region）——"无法数学保证整条轨迹都在 box 内"→ 检查多项式极值（求导零点=极值）超界则加约束下压重解——"在线反复求解多次、无解时也要求解多次才发现压不下去"；② 沿 pass 密集插 bounding box（大切分 + 大 overlap + 控制每段时间"无人机不能移动很远"）→ 可理论证明不飞出——但"约束多求解慢 + 无人机只能以非常低的速度巡航（永远速度起不来）"；对比第一种"不停压"可以让无人机飞很快
- 室外环境例子：环境比室内显著简单、对无人机的挑战也更小

## 工程实现细节（全是干货）

### ▸求解器选型

| 求解器 | 特点 | 适合 |
| --- | --- | --- |
| **CVX** | MATLAB 的 wrapper、不提供内核（内核如 SeDuMi / Mosek）；"像写数学公式一样自然"，自动转换成求解器接口 | 验证用（慢） |
| **Mosek** | 功能健全、好用；学术免费（学校邮箱申请）；**只提供 library 不提供源代码、x86 编译**——ARM 设备（NVIDIA TX2）跑不了 | 桌面验证 |
| **OSQP** | 讲师"近几年一直用的"——只解 QP 但**比 Mosek 快很多很多、鲁棒、完全开源**（可自己编译到其他平台）；缺点"接口不现代化、不面向对象、手册不健全"，可参考讲师开源代码 | **QP 首选** |
| **GLPK** | 老牌开源线性规划库、快、鲁棒 | LP |


### ▸数值稳定性

- **时间轴**：全局时间轴累积大数（第三段花 100 秒 → 全局末时刻 105 → $105^5$ 巨大）→ **相对时间轴**（每段 0 到本段时长）解决累积；但解决不了"某段时间特别长或特别短"（0.1 秒的五次方是奇异小值）→ **归一化**（小段 normalize 到 1 秒）或干脆**每段都归一化到 [0,1]**——"每段都定义在 [0,1] 上的多项式，求出后再放缩回去——鲁棒性提升很多，自己试一下"
- **空间规模**：某段很长 / 位置 100 米 → 大数不利求解 → "解一个微缩版问题"——**沙盘比喻**："盖大楼不会一上来就盖，先在售楼中心的沙盘里解一个模型问题，真要给无人机发指令时再按比例放大回去"——"实际过程中显著提高数值稳定性"
- **三轴独立 vs 联合**：基本 minimum snap 三轴完全独立（路标点 XYZ 独立）；下节课软约束要在距离场 / 某个场里按轨迹点的 XYZ 一起评估代价 → 三轴分不开 → "把三个轴全加在一起、把 Q 写得更大"
- **闭式解一定更好吗？不一定**：论文作者在他的电脑上闭式更好；但闭式解涉及**矩阵求逆**（C 和 M 都要求逆）——大矩阵求逆算得慢；**嵌入式设备（知名无人机公司的商用产品）反而选 QP 数值解**——"计算力有限的求解设备上，数值方法鲁棒性高（可以做数值稳定操作）；频繁闭式解做矩阵求逆反而增加不稳定性"
- **多项式最优性小结论**：最小化某阶控制输入平方积分（jerk 或 snap 单独）→ 最优轨迹**一定是多项式**（可证明）；但**加权组合（jerk + snap 各带权重）→ 最优轨迹不是多项式**（多项式是它的退化子集）；"真求理论最优形式跟多项式也只差一点点，一般忽略——但要知道加权的那个不是真正的最优"

### ▸时间分配（Time Allocation）

![Time allocation Problem Definition](./mpv05-trajgen/assets/mpv05-time.png)

*课件原页：Problem Definition——分段轨迹依赖分段时间分配；**时间分配显著影响最终轨迹**（左图：同一组路标点不同时间分配的轨迹形变）；How to get a proper time allocation?（右图：Iteration 1 → 7 的迭代优化）。*

![动图：svg-timealloc](./mpv05-trajgen/assets/demo-shots/svg-timealloc.png)

> 路标点（黄）与初始 pass（虚线）固定，**只改变各段时间分配**：轨迹形状天差地别——这就是"每段时间必须已知"的代价，也是作业里"t 给得不合适轨迹就会长歪"的直观版。

动图 1 · 时间分配显著影响最终轨迹（对应课件 Problem Definition 左图）

- **方法一：梯形速度曲线（简单幼稚但挺好使）**——每段最大加速匀加速 → 最大速度匀速巡航 → 减速；按两点距离 + 最大加速度斜率 + 最大速度算出时间；"不可能得到非常好的时间分配——每段都加减速，段与段之间没有最大速度保持，永远跑不快"
- **方法二：bounding box 下连接点自由移动**——允许段间连接点在重叠区自由移动（minimum snap 的路标点是固定死的）→ 自动移到给定 t 下全局能量最低的位置——"提供更高的解自由度，一定程度上缓解时间分配不好"
- **方法三：数值迭代优化时间**——把时间加入 objective（总时间惩罚项 $\rho_T$）；含 $t$ 无法解析求导 → **数值求导**（每个变量加小扰动 $\delta p / \delta t$ → $\Delta J / \delta$ = 偏导）→ 梯度下降动态调整 $\boldsymbol p$ 与 $\boldsymbol t$；缺点：① 依赖初值、不保证全局最优 ② 数值求导耗时间 → **没法在线用**；"closed-form minimum snap 论文后半部分讲的就是这个——飞机起飞前等了很长时间，就是在调整时间分配"；课件也给了"只调整段间比例、总时间固定"的变体（Iteration 1 → 7）
- **动力学可行性（超上限怎么办）**：时间优化好飞得快，但速度 / 加速度超上限——论文方法：先不管动力学约束优化出最优轨迹 → **固定段间比例不变、拉长最优的 $t$** → 看哪些段超上限（上限 1、解出 1.5 → 拉长时间使 $v$ 缩到 1.0 以下）→ 不停拉长到可接受——"不是最优解，但保证 v/a 在限度内——使用的工程办法；核心问题：太耗时间、计算笨重"

## 作业与本章要点

- **作业四选一**：① MATLAB + QP 求解器数值解 minimum snap ② MATLAB + 闭式解 ③ C++/ROS + QP ④ C++/ROS + 闭式——"这次作业选做一个就行；有余力课后慢慢把四种都实现（不一定在课程期间）——**非常实用：讲师博一时用 C++ 写的闭式解程序，现在实验室学生还在用它生成轨迹、测试无人机飞行性能——算得快、简单、什么输入都能算出轨迹**"
- **期望效果**：MATLAB 里输入几个点按回车自动生成轨迹（QP / 闭式两种）；C++ 版在 RViz 三维选点工具里选点（不同高度、**最后一个高度为负的点作为中止符**）→ 绿色 pass + 红色生成轨迹，可交给无人机执行（不强制）

### ▸作业资料：hw_5.zip、助教思路提示（庆斌）与同学讲评（PaulX）

本章作业共四道：MATLAB 用 **quadprog** 写 minimum-snap 生成器（1.1）/ 用闭式解生成（1.2）；C++/ROS 用 **OOQP** 求解器（2.1）/ 用 Eigen 闭式解（2.2）。庆斌提示把框架代码的五个核心函数逐一拆解：

![第五章作业：getQ 分析](./mpv05-trajgen/assets/hw5-p05.png)

*作业提示原页：Minimum Snap —— getQ() 分析：$j^{(i)}(t) = p^{(4)}(t) = 0, 0, 0, 0, 24, 120, 360, 720\,t^4$；对 $j^{(i)}(t)^2$ 从 0 到 T 积分得 Q 矩阵（右上门块数值），min $\begin{bmatrix}\boldsymbol P_{r f}\end{bmatrix}^T \boldsymbol Q \begin{bmatrix}\boldsymbol P_{r f}\end{bmatrix}$ s.t. $A_{eq}\boldsymbol P_{r f} = \boldsymbol b_{eq}$；两段轨迹 $Q = \begin{bmatrix}Q_1 & 0\\ 0 & Q_2\end{bmatrix}$ 块对角示意图（下：整块数值热图）。*

- **轨迹与约束**：采用 many relative timeline 分段；约束 = derivative constraints（起末 p,v,a,j + 中间点 p）+ continuity constraints（段间 p,v,a,j 连续）；x、y 轴独立求解，封装为 `MinimumSnapQPSolver()` 与 `MinimumSnapCloseformSolver()`
- **getAbeq()**：按导数约束与连续性约束构建 $A_{eq}\boldsymbol x = \boldsymbol b_{eq}$——K=0,1,2,3 分别表示位置 / 速度 / 加速度 / 加加速度（jerk），提示页还给了各约束块的可视化
- **闭式解两件套**：`getM()` 用映射矩阵 M 把多项式系数映射为导数、**提高数值稳定性**；`getCt()` 用选择矩阵 C 分离自由变量 $d_P$ 与固定变量 $d_F$、转化为无约束二次规划闭式求解（选择矩阵 Ct 的构造规则提示页有详图）
- **PaulX 讲评补充**：QP 的难点是**确定不同约束在 Aeq 矩阵中的行位置**——导数约束共 n_seg×(n_order+1) 行，起点 / 终点 / 中间点 / 连续性各占一块（提示页给了三段 minimum snap 的分块布局图）；闭式解思想 = "把有约束 QP 转成无约束问题——将等式约束条件添加到优化的目标函数上"

12 维状态全由 σ = (x, y, z, ψ) 及导数代数表示（推力垂直桨平面 → 姿态与加速度绑定 → 干掉 roll/pitch、留下 yaw）；规划在 4 维平坦输出空间做，光滑轨迹（导数 bounded）必可被欠驱动四旋翼跟随。

要点 2
 Minimum-snap = 标准 QP

分段多项式（minimum snap → 每段至少七次；按最坏单段设计）+ 导数约束（首尾 p/v/a/j）+ 连续性约束（分段点导数相等）→ $A\boldsymbol p = \boldsymbol b$ 等式约束下的二次型目标——规范凸优化谱系 LP→QP→QCQP→SOCP→SDP 的一环，多项式时间全局最优。

要点 3
 闭式解 = 变量重构 + 两矩阵

优化变量从"无物理意义的系数"换成"端点导数"（数值稳定）；映射矩阵 M（系数↔导数）+ 选择矩阵 C（fixed/free 分离 + 隐式连续性）→ 无约束二次型 → $\boldsymbol d_P^* = -\boldsymbol R_{PP}^{-1}\boldsymbol R_{FP}\boldsymbol d_F$ 一步到位。

要点 4
 工程细节决定落地质量

OSQP 首选 / Mosek 的 ARM 局限 / CVX 验证；相对时间轴 + 归一化 + 空间沙盘缩放保数值稳定；闭式 vs 数值在嵌入式上的取舍（矩阵求逆 vs 鲁棒 QP）；时间分配三法（梯形速度 / box 自由连接点 / 数值迭代）+ 超上限拉长时间的比例保持法。

📐 与 Course 04（老版第 5 章）对照

老版第 5 章（[mp05-minsnap](../motion-plan/mp05-minsnap/)）与新版覆盖同一批内容（微分平坦 / minimum snap QP / 闭式解 / 时间分配），新版增量：① **凸优化谱系一整节**（LP→QP→QCQP→SOCP→SDP，老版只有一句"是标准 QP"）；② minimum snap 的**物理动机**（jerk↔角速度↔VIO 视差、snap↔推力导数↔省能量）；③ 闭式解的**数值稳定性动机**（系数无物理意义 → 奇异）与 C 矩阵构造细节；④ 安全性 overshoot 的两种 box 方案与"无人机速度起不来"的对比；⑤ 求解器选型（OSQP 为主力）。核心推导两版一致（都基于 Mellinger & Kumar 2011）。

### ▸思考题

1. "k 阶光滑 ⇔ k+1 阶连续"——minimum snap 里我们"最小化 snap 的同时 enforce p/v/a 连续"：如果改成"最小化 snap 且 enforce p/v/a/j 连续"，多项式阶数要升到多少？代价是什么？
2. 微分平坦把 12 维压到 4 维——为什么"规划加速度 = 隐式规划姿态"在四旋翼上成立，在固定翼飞机上就不成立？（提示：推力方向的来源）
3. 闭式解把优化变量从系数换成端点导数——除了数值稳定性，这个重构还让"连续性约束"的处理发生了什么质变？（提示：从显式约束行变成 C 矩阵的重复列）
4. Minimum snap 轨迹在弯道处 overshoot 的根源是什么？为什么"加路标点"只能缓解、不能保证无碰撞？（提示：多项式的值在端点间是"摆"出来的，没有不等式约束）
5. 时间分配的三种方法（梯形速度 / box 自由连接点 / 数值迭代）分别牺牲了什么？如果要在线重规划（第 6 章的 local replanning），你会选哪种、为什么？
6. 为什么"jerk 与 snap 加权"的目标函数最优解不是多项式，而单独的 jerk 或 snap 是？（提示：欧拉-拉格朗日方程的阶数）


---

# 软约束与硬约束轨迹优化：Minimum-snap 的两条进化路线

*后端第二课，也是高飞在新版的最后一讲（"后面换其他老师了"）。 Minimum-snap 擅长光滑曲线、天然不擅长避障（overshoot）；解决思路互为**对偶**：**硬约束**把轨迹"关进"可通行区域——Corridor 走廊 + Bezier 凸包性质（控制点约束在凸多面体 → 整条轨迹保证在走廊内，一次求解免迭代）；**软约束**用惩罚项"推"轨迹远离障碍——ESDF 距离代价 + 梯度下降族（Gauss-Newton / Levenberg-Marquardt）+ receding horizon 重规划 + 两步优化初始化。案例研究落到讲师自己的 **Fast-Planner**（kinodynamic 前端 + B-Spline 后端：凸包性质同时简化安全与动力学约束，计算时间比前人梯度法短 10 倍）。*

`对偶：推离 vs 关进` · `Bezier 凸包一次求解` · `ESDF 罚 + L-BFGS` · `Fast-Planner 案例研究`

## Introduction：从 minimum snap 到软 / 硬约束

先给 minimum snap 做个总结（"上节课的最后一页大家应该已经看到"）：

- **三大优点**：① piecewise 分段多项式天然可以控制轨迹抵达某些航点；② 任意时刻都能 close-form 求期望位置、速度、加速度乃至各阶导数——问题形式非常简单；③ minimum snap 非常高效——"甚至不需要解凸优化问题，可以通过数学变形 close-form 直接求出全局最优解"（第 5 章闭式解）
- **缺点：overshoot（超调）**——分段轨迹能控制"抵达"中间路标点，但控制不了"路标点之间"生成的轨迹的超调——光滑省能量的形状没有考虑任何障碍物环境信息，很可能撞上障碍。总结："minimum snap framework **非常有利于生成光滑连续的曲线，但天然不利于做避障**"

💡 对偶（dual problem）思想：两种修复路线

障碍物 = 不可通行区域；它的对偶 = **可通行区域**。两种思路互为对偶：① **在障碍物上加"力"把轨迹推离**——"讨论区有同学留言：老师为什么不介绍一下人工势场法？软约束方法其实就包含了人工势场法"；② **在自由空间加约束把轨迹"关进"安全区域**（加 bounding box）。前者发展出**软约束**轨迹优化，后者发展出**硬约束**轨迹优化。

![Hard/Soft constraints](./mpv06-trajopt/assets/mpv06-hardsoft.png)

*课件原页：Hard/ Soft constraints——**硬约束**：等式 $g_i(x)=c_i$ + 不等式 $h_j(x)\ge d_j$，Required to be strictly satisfied（生成的轨迹一定要满足数学表达式才是可行解）；**软约束**：$\min f(x) + \lambda_1\cdot g(x) + \lambda_2\cdot h(x)$——Penalty terms / loss functions；Constraints which are preferred but not strictly required；底部四种损失函数曲线：**L2 loss / L1 loss / Huber loss / Barrier function**。*

- **损失函数巡礼**：L2（抛物线）、L1（折线）、**Huber loss**（SLAM 常用——近极值用 L2、超过阈值换 L1：避免 L2 随偏离极速增长，且保持连续可导）、**Barrier function**（约束尽可能满足时函数值非常小、违背时爆炸式变大）
- **⚠️ 软约束函数的设计原则（转写稿强调）**："不能像 OBVP 里那样设计成 0/∞（不连续不可导）——**软约束优化全是数值求解，数值求解要把导数算出来，不可导的伤害很大**；因此 barrier function 要设计成全局连续可导的"

## 硬约束 I：Corridor 走廊轨迹生成

![Corridor-based Smooth Trajectory Generation](./mpv06-trajopt/assets/mpv06-corridor.png)

*课件原页：Corridor-based Smooth Trajectory Generation 四步（左上角实验：Trajectory regeneration: 15 frames、Average computing time: 1 ms）——**Step 1 detect obstacles（八叉树表示障碍物）→ Step 2 search a flight corridor（搜初始路径）→ Step 3 inflate flight corridor（膨胀走廊）→ Step 4 generate trajectories in corridor（走廊内生成分段多项式轨迹）**；微分平坦性质 $(x,y,\dot x,\dot y,\dot z,\dot\psi,\theta,\phi,p,q,r)\to(x,y,z,\phi)$；分段多项式 + cost function（minimum jerk）→ **QP：$\min \boldsymbol p^{\mathrm T} H \boldsymbol p\;\; s.t.\; A_{eq}\boldsymbol p = \boldsymbol b_{eq},\ A_{lq}\boldsymbol p \le \boldsymbol b_{lq}$**。论文：Online generation of collision-free trajectories for quadrotor flight in unknown cluttered environments（Jing Chen et al.）。*

以无人机为例（转写稿强调："绝对不是只用在无人机上，无人车等机型上也有很多应用"）。四个步骤逐个拆：

- **Step 1 · 八叉树表示障碍物**——回收第 1 章地图知识：大区域空旷就整个一块一个节点、有障碍就 recursive 切到最小格子；切分好处"需要更少节点表示同体积的环境"
- **Step 2 · A* 搜初始路径**——在八叉树地图上搜一条**不考虑动力学的几何路径**；注意八叉树图与栅格图不同（格子有大有小、graph 的 cost 取格心距离）——"另一种 graph 模型，仍然可以做图搜索"
- **Step 3 · 走廊膨胀（inflate）**——pass 自带体积构成飞行走廊（"**走廊本身不含障碍物 → 生成的轨迹必不碰障**"，basic idea）；但八叉树切分使走廊格子太小 → 沿 XYZ 轴方向把每个格子膨胀到"顶到障碍物、无法再大"的最大体积 + 剔除重复部分 → 黄色飞行走廊（节点数变少、每节点体积最大）
- **Step 4 · 走廊内生成轨迹**——同 minimum snap：微分平坦压缩到 4 维、每段参数化时间的多项式；cost 以 minimum jerk 为例（"minimum snap / jerk / 加速度都可以，按需"）

💡 关键变化：没有 waypoint 约束了！

"不再是'轨迹一定要到达某个路标点'，取而代之的是**'轨迹只需要一段一段都落在飞行走廊里'**"——每段轨迹与自己对应的走廊 cube 绑定，安全性约束由此产生。而**为什么走廊基本单元必须是凸的（cube 方块）**：可以用其他形状，但每个基本单元必须是**凸形状**——"这样问题最后仍然可以化成凸优化问题，**非常重要**"：① 求解快速、标准凸优化有标准解法；② **对初值没有任何关系，给任何初值都能收敛到全局最优**。用方块是因为八叉树沿 XYZ 轴向建立、沿 XYZ 膨胀不麻烦。

![Problem formulation：两类线性约束](./mpv06-trajopt/assets/mpv06-constraints.png)

*课件原页：Problem formulation——**Instant linear constraints（瞬时线性约束）**：Start, goal state constraint（$\boldsymbol A\boldsymbol p = \boldsymbol b$——首末段首尾点连接起终点，不是点、是含高维信息的起始 / 终止状态）；Transition point constraint（$\boldsymbol A\boldsymbol p = \boldsymbol b,\ \boldsymbol A\boldsymbol p \le \boldsymbol b$——过渡点约束）；Continuity constraint（$\boldsymbol A\boldsymbol p_i = \boldsymbol A\boldsymbol p_{i+1}$——连续性约束，与上节课相同）；**Interval linear constraints（区间线性约束）**：Boundary constraint（$\boldsymbol A(t)\boldsymbol p \le \boldsymbol b,\ \forall t\in[t_l,t_r]$——每段轨迹全程在自己 cube 内）；Dynamic constraint（速度 / 加速度约束）。*

- **Transition point 约束的变化**——与上节课连续性约束不同："只希望 waypoint 存在于前后两个方块的**交界处（重叠区 overlap）**"；**为什么要这样做**：直接约束"一段多项式轨迹一定在方块里"非常麻烦（方案一：把 t 离散成很多值、逐点加约束——约束太多难解）→ 所以先把连接点约束在重叠区
- **⚠️ 安全性不完备反例（转写稿细节）**：连接点约束只能保证两段轨迹的连接处经过重叠区——"你完全可以构造一个反例：**三段轨迹的连接点都在重叠区里，但中间段的中部跑到 cube 外面**" → 用接下来的区间约束解决
- **动力学约束也不好直接加**（同样要 t 离散加很多约束）→ 用**约束后验迭代检测**的方式（下页）
- **优点两条**：① 八叉树地图里前端路径搜索 + 后端凸优化都非常有效率、有限计算资源可解、问题形式简单；② **飞行走廊提供了获得高质量解的很大解空间**——连接点在重叠区自由移动，"自动移到符合约束且使能量最低（更光滑、更少弯曲）的位置"

## 硬约束 II：Bezier 曲线与凸包性质

硬约束方法的遗留问题（课件 Disadvantages）：**所有约束只施加在分段关节点上——如何保证沿整条轨迹都有效（active）？**→ 迭代检查极值 + 加额外约束：**迭代求解耗时**（"如果严格无可行解满足所有约束，我们要跑 10 次迭代来确定解的状态？"）；检查极值本身又是**多项式求根问题**（四次以内易、高次需数值解 $f(x) = ax^4 + bx^3 + cx^2 + dx + e$）。

![Polynomial roots finding](./mpv06-trajopt/assets/mpv06-roots.png)

*课件原页：Polynomial roots finding——Matlab 函数 roots：对一般多项式 $p(x) = x^n + a_{n-1}x^{n-1} + \cdots + a_1x + a_0$ 构造**伴随矩阵（companion matrix）$\boldsymbol A$**，其特征多项式 $\det(x\boldsymbol I - \boldsymbol A)$ 就是 $p(x)$——**求多项式根 = 求伴随矩阵特征值**（"第 4 章 OBVP 求最优时间用的也是这一招"）。*

**彻底的解法：换基——Bernstein 多项式基（Bezier 曲线）**。monomial 基换成 Bernstein 基：$\boldsymbol p = \boldsymbol M\cdot\boldsymbol c$（线性变换、6 阶映射矩阵）——"所有之前的推导仍然成立"。

- **Bezier 曲线四性质（课件）**：① **Endpoint interpolation 端点插值**：Bezier 曲线总是从第一个控制点开始、在最后一个控制点结束、**不过任何其他控制点**；② **Convex hull 凸包性质**：Bezier 曲线 $B(t)$ **完全被控制点定义的凸包包含**；③ **Hodograph**：导数曲线 $B'(t)$ **仍是 Bezier 曲线**，控制点为 $n\cdot(c_{i+1} - c_i)$（原控制点的线性表达式）；④ **Fixed time interval**：定义在 $[0, 1]$
- **凸包性质的应用（转写稿："彻底避免迭代求解的关键"）**：飞行走廊由凸多面体（凸多边形）组成；每个 cube 对应一段 Bezier 曲线；**把曲线控制点约束在多边形内 → 轨迹完全在所有点的凸包内 → 轨迹完全在飞行走廊内**——不用逐点检查、不用迭代，**"We only solve this program once"**（一次求解即判定是否存在合格轨迹）——典型的凸 QP
- Hodograph 的红利：速度 / 加加速度约束同样转化为"导数曲线的控制点在限速凸包内"——动力学约束也一次性保证

![Convex hull property](./mpv06-trajopt/assets/mpv06-hull.png)

*课件原页：Convex hull property——控制点 $p_0 \sim p_5$ 的凸包（红色多边形）完全包含绿色曲线；四条 bullet：The flight corridor consists of convex polygons / Each cube corresponds to a piece of Bezier curve / Control points are enforced inside the polygon / The trajectory is entirely inside the convex hull of all points → **The trajectory is entirely inside the flight corridor**；下图 Velocity/Acceleration Curve：速度 / 加速度曲线（Hodograph）同样被其控制点凸包包含。*

- **开源实现**：Btraj——Online Safe Trajectory Generation For Quadrotors Using Fast Marching Method and Bernstein Basis Polynomial（Fei Gao, William Shen? —— HKUST-Aerial-Robotics/Btraj）；完整的 UAV 在线运动规划框架（FMM 前端 + Bernstein 后端）
- **其他硬约束选项**：① **Dense constraints（密集约束）**——离散时间点上加大量约束（每 tick 分段常数加速度 + QP 求解；"总是生成过度保守的轨迹、约束太多计算负担高"；论文：A hybrid method for online trajectory planning of mobile robots in cluttered environments，L. Campos-Macías et al.）；② **Mixed integer optimization（混合整数优化）**——'Big M' 方法（$M = 100000$、$\sum c_i = 5$、$c_i\in\{0,1\}$；"Super slow"；论文：Mixed-integer quadratic program trajectory generation for heterogeneous quadrotor teams，D. Mellinger et al.）

![Mixed integer optimization](./mpv06-trajopt/assets/mpv06-bigM.png)

*课件原页：Mixed integer optimization——"or" 约束（$\forall t_k: x_1(t_k)-x_2(t_k)\le d_x$ **or** $y_1-y_2\le d_y$ **or** $z_1-z_2\le d_z$）用 Big-M 方法转成混合整数 QP：$\forall t_k$ 列出三轴全部约束、每个乘上 $c_i\cdot M$，$\sum_{i=0}^{5}c_i = 5,\ M=100000,\ c_i\in\{0,1\}$——整数变量的组合爆炸使其 "Super slow"。*

## 软约束：基于距离的梯度轨迹优化

**动机（Motivation）**：硬约束方法的两个软肋——**Low clearance（安全裕度低）**：贴着走廊边缘飞；**视觉无人机的现实约束**：感知范围有限、载荷（质量）受限、深度估计有噪声——"硬约束方法对所有 free space 一视同仁、解空间对噪声非常敏感" → 软约束方法：让轨迹**主动远离障碍物**。

![软约束 Problem formulation](./mpv06-trajopt/assets/mpv06-softform.png)

*课件原页：Problem formulation（软约束）——微分平坦 + 分段多项式；**Objective：$J = J_s + J_c + J_d = \lambda_1 J_1 + \lambda_2 J_2 + \lambda_3 J_3$（Smoothness + Collision + Dynamical cost 加权）**；Smoothness cost：minimum snap formulation（闭式解的 $\boldsymbol d_F/\boldsymbol d_P$ 与 $\boldsymbol R_{FF}/\boldsymbol R_{FP}/\boldsymbol R_{PF}/\boldsymbol R_{PP}$ 分块形式）；Collision cost：$J_c = \int_0^{T_M} c(p(t))\,\mathrm ds = \sum_{k=0}^{T_M/\delta t} c(p(T_k))\|v(t)\|\delta t$（轨迹离散采样点）；Dynamical cost：惩罚超限的速度与加速度（similar to collision term）。*

- **三项代价**：① Smoothness——minimum snap 的闭式形式（$J_s = [\boldsymbol d_F; \boldsymbol d_P]^{\mathrm T}\boldsymbol R[\boldsymbol d_F;\boldsymbol d_P]$）；② Collision——对"到最近障碍物的距离"的惩罚：把轨迹离散成采样点、逐点算罚函数；③ Dynamical——速度 / 加速度超限罚（形式同 collision 项）
- **ESDF 与指数罚**："用**指数函数**作为代价函数 $c$，防止轨迹靠近障碍物（penalty explosion near obstacles）"——距离越近代价爆炸越快，把轨迹"推"向低代价区域
- **Jacobian（链式法则）**：记 $\boldsymbol L_{dp}$ 为 $\boldsymbol M^{-1}\boldsymbol C$ 的右块（对应 μ 轴自由导数）、$\boldsymbol F = T\boldsymbol L_{dp}$、$\boldsymbol G = T\boldsymbol V_m\boldsymbol L_{dp}$（$\boldsymbol V_m$ 把位置系数映射为速度系数）→ $\partial J_c / \partial d_{p\mu} = \sum_k \left(c\cdot(p(T_k))\cdot(v\cdot F_\mu + c'\cdot G_\mu)\right)\delta t$——其中 $c'$ 是碰撞代价在 μ 轴的**梯度（ESDF 梯度！）**

### ▸数值优化工具箱

- **Descent method 通用框架**：$\boldsymbol x^{k+1} = \boldsymbol x^k + t^k\Delta\boldsymbol x^k$，保证 $f(\boldsymbol x^{k+1}) \lt f(\boldsymbol x^k)$；"可以解释为迭代求解最优性条件 $\nabla f(\boldsymbol x^*) = 0$"；Line search 步长选择：**exact line search**（$t = \arg\min f(\boldsymbol x + t\Delta\boldsymbol x)$）vs **backtracking line search**（$\alpha\in(0,\frac12), \beta\in(0,1)$：从 $t=1$ 开始，repeat $t := \beta t$ until $f(\boldsymbol x + t\Delta\boldsymbol x) \lt f(\boldsymbol x) + \alpha t\nabla f(\boldsymbol x)^{\mathrm T}\Delta\boldsymbol x$——"一步走很大不能保证函数值下降，就回退缩小步长"）
- **一阶方法（Gradient descent）**：$\Delta\boldsymbol x = -\nabla f(\boldsymbol x)$；停止准则 $\|\nabla f(\boldsymbol x)\|_2 \le \epsilon$
- **二阶方法（Newton 及衍生）**：Taylor 二阶展开 → $\Delta\boldsymbol x = -\nabla^2 f(\boldsymbol x)^{-1}\nabla f(\boldsymbol x)$；**Gauss-Newton**：$\nabla^2 f \approx \boldsymbol J_f^{\mathrm T}\boldsymbol J_f$（用 Jacobian 近似 Hessian）、$\Delta\boldsymbol x = -(\boldsymbol J_f^{\mathrm T}\boldsymbol J_f)^{-1}\boldsymbol J_f^{\mathrm T}$；**Levenberg-Marquardt**：$\Delta\boldsymbol x = -(\boldsymbol J_f^{\mathrm T}\boldsymbol J_f + \lambda\boldsymbol I)^{-1}\boldsymbol J_f^{\mathrm T}$，$\lambda$ 由 gain ratio 控制——**$\lambda\to 0$ 退化为 Gauss-Newton、$\lambda\to\infty$ 退化为梯度下降**（"一阶二阶之间自由滑动的阻尼器"）
- **⚠️ 数值优化对初值敏感**：可能被困在局部最优——"初值好、结果好；初值差，只能接受更坏的结果"——这正是后面"两步优化"与"安全初始化"的由来

![Levenberg-Marquardt method](./mpv06-trajopt/assets/mpv06-lm.png)

*课件原页：Second-order method——Levenberg-Marquardt method：Gauss-Newton 的改进 $\Delta\boldsymbol x = -(\boldsymbol J_f^{\mathrm T}\boldsymbol J_f + \lambda\boldsymbol I)^{-1}\boldsymbol J_f^{\mathrm T}$；given starting point 与 $\lambda_0 > 0$，Repeat（① 求 Δx ② 按 gain ratio 更新 λ ③ 更新 x）until $\|\nabla f(\boldsymbol x)\|_2 \le \epsilon$；注解：**When λ→0, LM → Gauss-Newton method；When λ→∞, LM → Gradient descent method**。*

### ▸规划策略：Receding Horizon 与探索

- **Receding horizon re-planning（滚动时域重规划）**：$\psi_p$ planning horizon（规划视野）与 $\psi_e$ execution horizon（执行视野）；全局规划在导航开始时（或初始化为直线）做一次；前端找局部路径 / 局部目标；后端生成局部轨迹；在 execution horizon 内跟踪轨迹
- **执行视野的工程含义（转写稿）**：如果一直高频重规划，前后两次运动一致性差——"上次往这个方向、下次还没动就生成往另一方向的轨迹，无人机在空中左右摇摆、控制效果差" → 往往在生成的轨迹上**固定一段执行完、再进行下一次规划**
- **探索策略（Exploration strategy）**：环境里"没路"往往不是真没路，而是**机器人建图遮挡 / 感知范围有限**——mapping 模块的离群点挡路时激活：在附近区域生成安全但短的轨迹、**hover and observe（悬停观察）**
- **初始化选择（Optimization strategy）**：① minimum snap 轨迹初始化（好光滑性 / 可能 overshoot 碰撞——**Unsafe initial value**）；② 沿路径的直线轨迹初始化（poor smoothness / collision free——**Safe initial value**）；"给定无碰初始轨迹，安全性由碰撞代价的指数罚函数实现（penalty explosion near obstacles）"
- **两步优化（two-step optimization）**：① **只用碰撞代价优化轨迹**——把前端 pass 的路标点尽可能往远离障碍物的方向推（"先不管光滑性，推远一点"）；② 重新分配时间、重新参数化轨迹；③ 再加入 smoothness 项与动力学罚项、优化完整目标——"**安全初始化很重要：用本身安全的初始轨迹才能保证最后解安全；初始值不安全的轨迹没法保证最后解安全**"

![动图：svg-esdf](./mpv06-trajopt/assets/demo-shots/svg-esdf.png)

> 软约束迭代的直观版：**碰撞代价的 ESDF 梯度把轨迹采样点逐步推离障碍物**，越过安全裕度 $d_{thr}$（黄色虚线框）后罚函数为零、轨迹在低代价区域收敛——"安全初始化 + 两步优化"的完整闭环。

动图 1 · 软约束迭代：ESDF 梯度推离障碍物（对应课件 Collision cost 与 Optimization strategy）

- **开源实现**：grad_traj_optimization——A tool for local UAV trajectory optimization（HKUST-Aerial-Robotics）；论文：Gradient-Based Online Safe Trajectory Generation for Quadrotor Flight in Complex Environments（Fei Gao et al.）

## Case Study：Fast-Planner 与 B-Spline

![Fast Planner Framework](./mpv06-trajopt/assets/mpv06-framework.png)

*课件原页：Framework——**Kinodynamic path searching + B-Spline trajectory optimization + time adjustment**（第 4 章讲过的 kinodynamic 前端 + 本章的 B-Spline 后端 + 时间调整）。*

初始路径的局限：a) **Suboptimality**——只在离散控制空间搜索；b) **Low clearance / high collision risk**——某些段贴近障碍 → 梯度优化登场：improve smoothness + 用 EDF（Euclidean distance field）improve clearance。**但前人梯度法有缺点**：

![B-Spline trajectory optimization：前人缺点](./mpv06-trajopt/assets/mpv06-bsdraw.png)

*课件原页：B-Spline trajectory optimization——Drawbacks of previous gradient-based methods：**Expensive computation of collision cost**：$f_{collision} = \int_{T_1}^{T_2} c(p(t))\,\mathrm ds = \int c(p(t))\|v(t)\|\mathrm dt = \sum_k c(p(T_k))\|v(t)\|\delta t$（红框 $(T_2-T_1)/\delta t$）——"for accuracy 用小 $\delta t$ → 大量采样点 → high complexity"；动力学可行代价 $f_{vel}, f_{acc}$ 同理都要按采样点求和。*

**Solution：换 B-Spline 轨迹表示**（Uniform B-Spline：由次数 $p_b$、时间间隔 $\Delta t$、控制点集 $\{Q_0, Q_1, \dots, Q_N\}$ 决定；$p(s(t))$ 写成"时间幂向量 × 基矩阵 × 控制点"的矩阵形式——speed up optimization）：

- **优点 a：凸包性质（Convex hull property）——同时简化安全约束与动力学约束**：B 样条每一段被对应控制点的凸包包含（导数的 Hodograph 同理）→ **把控制点推离障碍、控制点凸包在速度 / 加速度限内 → 整条轨迹保证安全且动力学可行**——不用逐点采样约束！
- **优点 b：连续性**——分段连接处**无需约束**（B 样条天然连续，省掉 minimum snap 的 continuity constraints）
- **问题重构**：$f_{total} = \lambda_1 f_s + \lambda_2 f_c + \lambda_3(f_v + f_a)$——**Smoothness = elastic band cost**（$f_s = \sum_i \|Q_{i+1} - Q_i - (Q_i - Q_{i-1})\|^2 \cdot F_{i+1,i}/F_{i-1,i}$——相邻控制点差分均匀化，"橡皮筋"）；**Safety = EDF 中的势函数**（$f_c = \sum_i F_c(d_{Q_i})$，$F_c = (d_{Q_i} - d_{thr})^2$ if $d_{Q_i}\le d_{thr}$ else $0$——只罚进入裕度圈的控制点）；**Dynamic feasibility** = 控制点速度 / 加速度超限罚（$f_v = \sum F_v(V_{i\mu})$、$f_a = \sum F_a(A_{i\mu})$）
- **求解**：非线性优化用 **L-BFGS** 算法
- **结果**：proposed（红）vs previous 梯度法（蓝）——a) **Faster convergence** b) **Higher trajectory quality**；"**Computation time for proposed method is 10 times shorter!**"（论文：Gradient-Based Online Safe Trajectory Generation for Quadrotor Flight in Complex Environments）
- 时间调整（time adjustment）处理动力学可行性——衔接第 5 章的时间分配方法

## 作业与本章要点

- **Homework：MATLAB 写 corridor-constrained piecewise Bezier curve generation**——Bezier 到 monomial 的基变换矩阵已给出、corridor 预定义、只需约束位置；助教提供视频教程——"把第 5 章的 QP 手感迁移到 Bernstein 基上"

### ▸作业资料：hw6.zip、助教思路提示（丁成科）与同学讲评（傅同学）

本章作业 = **走廊硬约束 + Bézier 曲线 + QP** 解 minimum snap——正是第 14 章 Fast-Planner 后端的雏形。丁成科提示的核心：Monomial 多项式与 Bézier 曲线可互相转化，系数经 M 矩阵转换 $\boldsymbol p = M\boldsymbol c$（参考 pomax.github.io/bezierinfo 与 Bernstein polynomial wiki）；整体建模沿用第 5 章（目标函数本质还是 minimum snap），但有三处 Bézier 特有改动：

![第六章作业：Monomial 与 Bézier 互化](./mpv06-trajopt/assets/hw6-p02.png)

*作业提示原页：思路分享——$p(t) = p^0 + p^1 t + p^2 t^2 + p^3 t^3$ 与 $B_3(t) = c_0^3 b_0^3(t) + c_1^3 b_1^3(t) + \cdots + c_3^3 b_3^3(t)$（$b_k^3(t) = \binom{3}{k}t^k(1-t)^{3-k}$）互相转化；"两者的系数可以通过 M 矩阵转换，有 p = Mc"（下方 8×8 M 矩阵数值示例：1, -6, 15, -20, 15, -6, 1 上三角结构）。*

- **归一化**：多项式时间取值在 [0,1] 内——实际问题需归一化，多项式组写出 $s_1, s_2, \dots$ 归一化系数；**Q 函数每项要乘 $s^{-(2k-3)}$**（minimum snap 时 k=4 → 除以 $s^5$），积分上限 1（参考 IEEE 8462878，即 Btraj 论文）
- **等式约束**：起末点 P,V,A + 段间 P,V,A 连续；注意控制点的归一化系数不一样——**位置要乘 s、速度不用变、加速度要除 s**
- **不等式约束**：① 安全约束——控制点被 corridor_range 包围（大于端两边乘 -1 变小于）；② 动力学可行——以控制点形式的 v、a 受限（v 不变、a 除 s）；开源参考：github.com/HKUST-Aerial-Robotics/Btraj
- **傅同学讲评**：软 / 硬约束的本质讨论——"硬约束直接通过不等式限制目标量，缺点是对环境噪声造成的短暂过约束不具备容错性，会直接导致问题不可解；软约束把约束表达进目标函数，允许瞬时超限"；Bézier 三性质——首末必过首末控制点、凸包性质（求导对 v、a 依然适用）、导数映射 $\boldsymbol c_i' = n(\boldsymbol c_{i+1} - \boldsymbol c_i)$；**用"必过首末控制点 + 求导特性"可以极大简化等式约束描述——不需要像第 5 章那样代入 t 计算**（起始点 pva 直接对应前几个控制点的线性组合）；不等式约束 Aieq 取 [2×n_all_poly, n_all_poly]，上下界分开描述

![第六章作业讲评：起始点 pva 约束的手写推导](./mpv06-trajopt/assets/hw6r-p06.png)

*讲评原页：起始点 pva 约束描述方法示例——由求导特性可知 pva 对应贝塞尔曲线的首个控制点（末点同理）：$\boldsymbol p = \boldsymbol c_0$、$\boldsymbol v = n(\boldsymbol c_1 - \boldsymbol c_0)$、$\boldsymbol a = n(n-1)(\boldsymbol c_2 - 2\boldsymbol c_1 + \boldsymbol c_0)$、$n(n-1)(n-2)\boldsymbol c_3 - 3n(n-1)\boldsymbol c_2 + \cdots$；右：以首点约束为例（阶数 7、段数 k）把起始点约束写成 $[p; v; a] = M[\boldsymbol c_0; \boldsymbol c_1; \cdots]$ 的矩阵形式。*

障碍物的对偶是可通行区域：把轨迹"推离障碍"（软约束 / 包含人工势场法）vs 把轨迹"关进安全区域"（硬约束 / bounding box）。软约束函数必须全局连续可导（数值求解要算导数），不能设计成 0/∞。

要点 2
 硬约束：走廊 + 凸包 = 一次求解

八叉树 → A* → 走廊膨胀 → 走廊内生成分段多项式（QP）；连接点约束在重叠区 + 区间约束 + 后验迭代检测动力学。换 Bernstein 基后凸包性质保证"控制点在凸多面体内 ⇔ 整条轨迹在走廊内"，Hodograph 连动力学也一次保证——"We only solve this program once"。

要点 3
 软约束：三项代价 + 梯度族

$J = \lambda_1 J_s + \lambda_2 J_c + \lambda_3 J_d$（smoothness 闭式 + ESDF 指数罚 + 动力学罚）；Jacobian 走 $\boldsymbol L_{dp}$ 链式法则；Gauss-Newton / LM（λ→0 二阶、λ→∞ 一阶）+ backtracking line search；对初值敏感 → 安全初始化 + 两步优化（先推离、再光滑）。

要点 4
 Fast-Planner：B-Spline 的降维打击

前人梯度法按采样点算碰撞 / 动力学代价（δt 小 → 复杂度高）；B-Spline 凸包性质把安全与动力学约束压到控制点上、天然连续免约束、elastic band 光滑 + EDF 势函数 + L-BFGS——计算时间缩短 10 倍。Receding horizon + execution horizon 防"空中摇摆"，探索策略 hover and observe。

📐 与 Course 04（老版第 6 章）对照

老版第 6 章（[mp06-trajopt](../motion-plan/mp06-trajopt/)）与新版覆盖同一批方法（corridor / Bezier / 距离软约束 / Fast-Planner），新版增量：① 开篇**对偶思想**把软硬约束统一（老版未提炼）；② **人工势场法被软约束包含**的讨论区回应；③ Corridor 的**安全性不完备反例**（三段连接点都在重叠区、中段仍可出 cube）讲得更透；④ Bezier 四性质 + companion matrix 求根与 OBVP 的呼应；⑤ 数值优化族（exact / backtracking line search、LM 的双退化）完整化。核心方法两版一致。

### ▸思考题

1. "连接点都在重叠区、中段仍可出 cube"——用三段多项式构造这个反例的具体几何，并说明区间约束（$\boldsymbol A(t)\boldsymbol p \le \boldsymbol b\ \forall t$）为什么能堵住它、代价是什么。
2. Bezier 凸包性质把"整条轨迹在走廊内"化为"控制点在凸多面体内"——约束数量从 $O((T_2-T_1)/\delta t)$ 降到 $O(n)$。这个降维对 QP 求解时间与解质量各意味着什么？
3. 软约束的指数罚在障碍附近"爆炸"——它如何同时承担"推离"与"保证安全"两个职责？与硬约束的严格保证相比，软约束的"安全"是概率性的还是确定性的？
4. Levenberg-Marquardt 的 λ 由 gain ratio 控制——gain ratio 大 / 小分别说明高斯 - 牛顿近似好还是差？这与"λ→0 / λ→∞ 退化"如何呼应？
5. 两步优化"先只推离、再加光滑"——如果反过来（先光滑再推离）会发生什么？结合"数值优化对初值敏感"给出解释。
6. B-Spline 的 elastic band 光滑项与 minimum snap 的 L2 光滑项在"光滑"的定义上有何不同？为什么 Fast-Planner 的动力学约束可以"压到控制点上"而 minimum snap 不行？


---

# 基于 MDP 的运动规划：在不确定性下"走一步看一步"

*特邀讲师朱德龙博士（CUHK，第 1 章预告的"德龙讲强化学习"如约而至）。规划假设的两大崩塌：**执行不再完美**（打滑、风、控制误差）与**状态估计不再完美**（噪声、部分可观测）。应对之道是引入一个新角色 **Nature**，把规划变成"与自然的博弈"：**Nondeterministic** 模型配 **Minimax**（worst-case，Nondeterministic Dijkstra）；**Probabilistic** 模型配 **Expected Cost**（平均表现，值迭代 / Bellman 最优性方程）；RTDP 则是"只更新 trial 路径"的加速版——顺带引出 RL 经典话题 **exploitation vs exploration**。解的形态彻底改变：不再是"一条路径"，而是**一棵决策树 / 一个 policy**。作业是把这一切落到经典**赛车问题**上。*

`Robot vs Nature 博弈` · `Minimax / Expected 两解法` · `Bellman 最优性方程` · `RTDP + 赛车 project`

## 规划中的不确定性

到目前为止，所有 planner 都建立在两个"完美假设"上：**perfect action execution**（让它向前一步就精准到达前方格点）与**full knowledge of states**（地图大体已知、障碍物位置事先知道或能实时注册、机器人位姿能精确估计）。现实中两者都会崩塌：

- **Execution Uncertainties（执行不确定性）**：slippage 打滑、rough terrain 崎岖地形、wind、air-drag、控制误差——"想让它前进十米，实际只前进了八米、还偏离了原来的前进轨迹"（课件例：轮腿机器狗 Big dog）
- **State Estimation Uncertainties（状态估计不确定性）**：传感器噪声、标定误差、不完美的估计、partial observability 部分可观测——"红色小人对蓝色小人下一时刻的状态或要执行的动作可能一无所知"（课件例：seek and hide game 捉迷藏）；自主探索里"下一时刻往哪走能有更大的信息收益"也只能走一步看一步；动态规划场景里"没办法非常准确预测下一时刻行人的准确位置"

![两种不确定性模型](./mpv07-mdp/assets/mpv07-models.png)

*课件原页：Uncertainty Models——从机器人视角，按"机器人对不确定性知道多少"分两类：**Nondeterministic**（机器人完全不知道会施加什么类型的不确定性或干扰，无法很好推理）与 **Probabilistic**（机器人通过观察与统计积累，对不确定性有了估计）。*

- **例一（Nondeterministic）：自主探索（autonomous exploration）**——机器人已探索一片区域，接下来决定"到哪个区域去、以怎样的顺序访问三个区域"尽快建完地图；建筑物之间的 structure 差异太大、统计量 / 特征空间不明显、"没办法用概率框架建模" → 用**深度学习 / 深度强化学习**建模环境结构（朱德龙自己的工作——active SLAM）
- **例二（Probabilistic）：动态环境下的路径规划**——行人的运动轨迹在正常行走状态下**具有可预测性**，可以在概率框架下显式建模（如**高斯过程**——把人的轨迹、人与人之间的相互影响都建进去），得到"rough 的大体可用的 model"
- **建模第一步、非常关键**：拿到一个 uncertainty planning 问题先**甄别类型**——难用现有数学框架建模 / 特征空间不明显 → 深度学习暴力建模；有规律可显式建模 → probabilistic → 放进 MDP 框架就有很多现成 solution

## 带不确定性的规划：正式定义

为了统一描述不确定性的产生，引入一个新角色——**Nature（自然）**。之前的规划永远以 robot 为中心（环境变化的量级与机器人没法比）；现在环境 / 动态物体的变化非常剧烈、甚至与机器人相当——用 Nature 统一表征这些不确定性的来源（它干扰机器人的动作、它支配行人的运动）。于是**规划 = game = 双方博弈**：Robot 希望战胜 Nature、顺利到达目的地，同时满足实时性与高效性。这两个实体叫 **decision maker / game player**。

![两种博弈模型](./mpv07-mdp/assets/mpv07-games.png)

*课件原页：两种博弈——上：**Formalization-7.1: A Game Against Nature (Independent Game)**——非空集合 U（robot action space）、Θ（nature action space），两空间无交集、相互不影响；cost function 由 robot 与 nature 的动作**同时**产生。下：**Nature Knows the Robot Action**——nature 的 action space 依赖于 robot 的 action（行人看到机器人高速冲来会主动躲避）。*

- **人机博弈例子（demo）**：人与机器人各前进一步，距离大则（从 safety 角度）cost 小 / reward 高、发生碰撞则 cost 非常大——"实际中人和机器人的运动有相互影响（人有主观能动性），这里只作 demo 说明"；行人靠近某范围会有什么行为，其实可以显式建出来（dependent game）
- **全课套路（讲师总结）**："model 定义好 → cost function 定义好 → 基于 cost function 做 optimization——很多机器人 research 问题都是这个套路"

### ▸多步问题的正式定义（Formalization-7.2）

- **要素**：state space $X$（起点 $x_I$、**终点用终点集 $X_G$ 表示**）+ 每个状态的 robot action space $U$ + nature action space $\Theta$（例中 $\theta_0$ = 不施加干扰、$\theta_1/\theta_2$ = 不同干扰）+ **state transition function** + cost function
- **State transition function**：$x_{k+1}$ 由 $(x_k, u_k, \theta_k)$ 共同决定——**输出不唯一**：离散情形枚举 $x_k$ 状态下执行 $u_k$ 后所有可能的扰乱、组合成 $x_{k+1}$ 的离散集合；连续情形 $x_{k+1}$ 与 $\theta_k$ 服从联合分布、把 $\theta_k$ 积分掉得条件概率分布。例子：$x_S$ 执行 $u_S$ 只有 $\theta_0$ 一种组合 → 唯一输出 $s_2$；$s_1$ 执行 $u_1$ 有 $\theta_1/\theta_2$ 两种 → 输出集合 $\{s_2, s_G\}$
- **Stages**：规划不再由单一步骤组成，而是若干连续步骤——一条 trajectory：$x_S \xrightarrow{u_S} s_2 \xrightarrow{u_1} s_1 \xrightarrow{u_1} s_G$
- **Cost function**：小 $l$ 是单步 cost $l(x_k, u_k, \theta_k)$；大 $L$ = 整条 trajectory 上所有 $l$ 累加 + 终点处 cost；穷举 $u_k \times \theta_k$ 所有组合、选 $L$ 最小的——**实际中解往往不是单一解，而是一棵决策树的形式**

- **Nature action space 怎么建模（"相对来说是可以说最难的部分"）**：① 连续——把动作执行 model 成**高斯分布**（实际到达位置 = 当前位置 + 行进距离 + 随机误差）；② 离散——显式定义（前进距离 + 规定好的不确定性距离）；"θ 建模准确与否，可能直接决定这个问题解的好坏"
- **cost function 例子**：简单取"下一状态与当前状态之间的距离差"

💡 解的本质变化：从"一条路径"到"一棵决策树"

之前没有 uncertainty——一旦找到路径，照着走就一定以最优方式到达终点。现在**每执行一步实际位置都有偏差**，所以求解出的 plan 是："执行 $u$、在 $\theta$ 干扰下到达新位置后，在新位置再执行什么动作"——**本质上是一棵决策树**、"像两个骑手博弈一样，一定是一个走一步看一步的过程"，而不是一条 deterministic 的 pass / trajectory。

- **Plan = Policy π**：从 state space 到 action space 的映射——"规定了在什么样的状态下执行什么样的动作"（可以是离散集合形式）；由 π 能生成非常多条可执行轨迹、根据实时 $x$ 的变化动态选择
- **h = π 诱导的 trajectory set**：从 $x_S$ 出发到终点、由 π 引导的所有路径；每条轨迹 = 三元组 $(x, u, \theta)$（遭遇的状态、robot 执行的动作、nature 执行的动作）。例子：π₁ 喜欢走上半部分（每次到 $s_2$ 执行 $u_{21}$）——由于存在循环（$s_1 \to s_2 \to s_1 \to \cdots$），诱导的 trajectory 有**无数条**；π₂（每次到 $s_2$ 执行 $u_{24}$，deterministic）只引导一条。trajectory set = 从 π 生成的决策树上 **sampling** 得到的一条条轨迹
- **J（cost-to-go）**：从 $x_S$ 出发按 π 执行到终点的 overall performance；两种定义——**worst-case**（穷举 trajectory set 取 cost 最大的那条：用最坏情况衡量 π，配 nondeterministic model）与 **expected-case**（穷举所有 trajectory 的 cost 做平均：衡量 π 的平均表现，配 probabilistic model）

![cost-to-go 两种定义](./mpv07-mdp/assets/mpv07-costtogo.png)

*课件原页：Markov Decision Process——Define the cost for a specific plan π (rather than a trajectory)：$G_\pi(x_I)$ = **cost-to-go**；**worst-case analysis for nondeterministic model**：$G_\pi(x_I) = \max_{h\in H(\pi)}\{L(h(x,u,\theta))\}$（式 6）；**expected-case analysis for probabilistic model**：$G_\pi(x_I) = \mathbb E_{h\in H(\pi)}[L(h(x,u,\theta))]$（式 7）；左图为课件例 graph（$s_S, s_1, s_2, s_3, s_4, s_G$ 与各边单步 cost）。*

## Minimax Cost Planning

**求解设定**：已知 formularize 好的 MDP（state space / action space / transition / cost 都定义好）；nondeterministic 模型下机器人不知道 nature 会施加什么影响 → 假设 nature **永远采取对机器人最不利的行为**（worst-case analysis）。最优 policy = 在所有 π 中筛出让 cost-to-go 最小的那组。**直接解不可行**：枚举所有 π + 每个 π 诱导的所有 trajectory + 算 cost——组合爆炸 → 用 **dynamic programming**：找第 $k$ 步与第 $k+1$ 步 optimal plan 之间的**递归关系**。

递归推导（min-max 交换）
 第 $k$ 步的 optimal cost-to-go =（终点 cost）+（$k{+}1$ 步的 cost）+（单步 cost）累加——把外层的 min-max 操作**移到括号内**（因为后半部分只与 $k{+}1$ 步相关、与 $k$ 无关）→ 得到递归：$$G^{*}(x_k) \;=\; \min_{u_k}\; \max_{\theta_k}\;\big[\, l(x_k, u_k, \theta_k) \;+\; G^{*}(x_{k+1}) \,\big]$$
 "从局部慢慢递推全局最优——这就是 recurrent 的意思所在"。手推热身（终点 $G(s_G)=0$、其余初始化 $\infty$）：$s_3$（唯一 $u$、唯一 $\theta_0$）→ max 集合唯一元素 $1+0=1$；$s_1$（$u_1$、$\theta_1/\theta_2$ 两种干扰）→ $\max\{2+0,\; 2+\infty\} = \infty$，不能更新。

![Algorithm 1: Nondeterministic Dijkstra](./mpv07-mdp/assets/mpv07-dijkstra.png)

*课件原页：**Algorithm 1: Nondeterministic Dijkstra**——$G(x_F) \leftarrow 0$、其余 $G = \infty$，OPEN = $[x_F]$、CLOSED = ∅；while 起点未扩展：从 OPEN 取最小 G value 放入 CLOSED；对 CLOSED 中每个能一步转移到它的前继 $x_k$：若 $G(x_g) + \max_{\theta_k} l(x_k, u_k, \theta_k) \lt G(x_k)$ 则更新 $G(x_k)$ 并把 $x_k$ 插入 OPEN。*

转写稿点破本质："与之前讲的 Dijkstra 没有什么不同——**唯一的区别就是不再用单一的 deterministic 值去缩小 j value，而是用 worst-case analysis 这种具有物理意义的值取代**"。完整走例（对应课件图）：$s_G$=0 → 扩展得 $s_3$: 1+0=1 → $s_3 \to s_4$: 3+1=4 → $s_2$ 用 1+$G(s_4)$=5 → $s_2$ 的前继有 $s_1$ 与 $s_S$：$s_1$ 的 max 集合变 $\{2+5,\ 2+\infty\}$ → $G(s_1)=7$；$s_S$: 1+5=6 → 更新 → 扩展 $s_S$，算法结束。

- **三个思考题（讲师："这三个问题能想明白，基本上就掌握这个算法了"）**：① Dijkstra → A*：加怎样的 heuristic 在 minimax 情况下仍然 work？② 算法能否处理失败情况——单步 cost 变化导致陷入 loop 出不去怎么办？（在改变权重的 MDP graph 上试一遍）③ 只更新了 j value、还没获得 optimal plan $\pi^*$——如何通过算法 track？（答案在作业代码里）
- **Minimax 优缺点**：① 对 uncertainty 非常鲁棒（假设 nature 最坏干扰）；② **过于悲观**——"实际生活中不一定每次都出现最坏的情况，一直考虑最坏情况、采取最谨慎措施，效率上会有问题"；③ 解（policy 决策树）非常难计算——维度 / 组合爆炸；④ Dijkstra / A* 只能处理**显式构造 graph** 的问题，连续性问题（非显式图）无法处理——"planning with uncertainty 的吸引人之处：维度很高、求解困难，有很多研究在处理非显式图的这类问题"

## Expected Cost Planning 与 Bellman 方程

**求解设定**：probabilistic model——对 nature 的 action space 有一定估计，"大体知道机器人做一个动作之后 nature 大体跟着做什么，行为有了一定可预测性，但并不能精准预测"。最优 plan 仍由 cost-to-go 筛选，但评估用 **trajectory set 的平均表现**（与 minimax 的最大不同）。同样组合爆炸 → dynamic programming 递归——把期望移进括号内，得到：

![Bellman Optimality Equation](./mpv07-mdp/assets/mpv07-bellman.png)

*课件原页：Expected Cost Planning——dynamic programming recurrence：$G^{*}(x_I) = \min_{u_k\in U(x_I)} \mathbb E_{\theta_k}\big[l(x_I, u_0, \theta_0) + G^{*}(x_{I+1})\big]$（式 17），**"which has a special name called Bellman Optimality Equation"**——求解 MDP 的关键公式。右侧手推：suppose $G^{*}(s_G)=0$、$G^{*}(s_2)=2$ → $G^{*}(s_1) = 0.9\times(2+0) + 0.1\times(2+2)$（图上 $P(\theta_1)=0.1,\ P(\theta_0)=0.9$）。*

💡 闭环递归依赖怎么办：值迭代（Value Iteration）

走例中 $s_2$ 与 $s_1$ 存在**闭环递归依赖**（求 $s_2$ 要用 $s_1$、求 $s_1$ 又要用 $s_2$）——能不能收敛出二者的 optimal g value？答案：**值迭代**——所有 g value 初始化到 **finite 值**（与 minimax 不同：这里初始化一个"比较小的、有意义的值"；初始化会影响收敛速度）；循环直到收敛：$G(x_F)=0$，对每个状态运用 **Bellman update equation**（最优性方程去掉星号的形式）。两个特性：**① optimality 与迭代顺序无关**（先 $x_1$ 后 $x_2$ 或相反都收敛）**② 但影响收敛速度**。"闭环暴力迭代能否实现 Bellman optimality？"——可以证明、证明非常简单（结论：确实收敛）；"expected cost planning 在 MDP 领域也叫做值迭代（Value Iteration）"。

![Algorithm 2: Value Iteration](./mpv07-mdp/assets/mpv07-vi.png)

*课件原页：**Algorithm 2: Value Iteration (VI)**——Initialize G values of all states to finite values；while not converge：for all states $x_k \neq x_F$：$G(x_k) \leftarrow \min_{u_k} \mathbb E_{\theta_k}[l(x_k, u_0, \theta_0) + G(x_{k+1})]$（大括号标注 Bellman Update Equation）；三条注解：**Optimal value is achieved by conducting value iteration / Each trial is an approximation to optimal value / convergence speed depends on iteration order**。*

- **走例要点**（更新次序 $s_1 \to s_2 \to s_3 \to s_4 \to s_S$）：$s_1 = 0.9\times(2+0) + 0.1\times(2+2)$；$s_2$ 有两个动作（$u_{21}/u_{24}$）但每个 transition deterministic（$\theta_0$、probability 1.0）；一轮后得 g value 表、第二轮继续收敛——"纸上自己演算一遍，回过头看公式会发现它的奥妙"
- **三个思考题**：① 如何判断收敛、边界条件是什么？（线索：对比第一 / 二 / 三次迭代的 g value，关注"变的位数和不变的位数在什么地方"）② 更新次序影响收敛速度——value iteration 有很多改进方法（同步 / 非同步），**RTDP 就是对它的一种改进**；③ 如何实时 track best plan？（作业代码已实现——想挑战自己实现，否则读源代码）
- **Expected cost 优缺点**：① 保证 probabilistic 情况下最优——但**是平均意义的最优**："执行 policy 一千次一万次十万次确实最优；但单次执行不能保证——0.01 概率的小概率事件不一定不发生、大概率事件也不一定发生；**单次的样本、单次的实验没有什么意义**"；② 需要显式定义 θ 的 distribution（"相对困难——但如果 model 得好问题并不复杂；model distribution 本身就是 MDP 定义的一部分"）；③ 同样解难算（维度 / 空间与单条路径不是一个量级）；④ 值迭代对初始值与迭代次序相对敏感 → 很多改进方法（RTDP）
- **章末总结**：worst-case / expected-case 两种基本思想，在具体应用中根据实际情况**动态选择**

## Real Time Dynamic Programming（RTDP）

RTDP 是对 expected cost planning 解法的**补充 / 加速**。四个步骤（课件 RTDP algorithm）：

- **① 初始化**：所有 state 的 g value 初始化为 **admissible 值**——"和最开始 graph 搜索里讲的 admissible 本身是一样的：要求它的值 ≤ 实际的 cost-to-go"（走例用"每个节点到 $s_G$ 的边数"当启发式）
- **② Greedy trial**：按当前 g value 贪婪选择动作、直到到达终点——"这样找到的路径可能非常冗余、不是最优的"
- **③ Back up**：把这条 trial 路径上访问的所有 state 用 Bellman 框架 update 一遍 → 回到起点 $x_I$（此时 g value 已变化）
- **④ 重复 ②-③**：直到当前 greedy policy 上所有状态的 **Bellman error** $\lambda(x_I) = |G^{*}(x_I) - G(x_{I+1})|$ 小于阈值。**注意（转写稿强调）**："这里的 k 与 k+1 指第 k 次迭代与第 k+1 次迭代，不是路径上相邻两步的 j value"

![RTDP algorithm](./mpv07-mdp/assets/mpv07-rtdp.png)

*课件原页：Real Time Dynamic Programming——RTDP algorithm 四步（Initialize G values of all states to **admissible values** / Follow greedy policy picking outcomes at random until goal is reached / Back up all states visited on the way / Return to $x_I$, and repeat 2-3 until all states on the current greedy policy have Bellman errors $\lambda(x_I)=|G^{*}(x_I)-G(x_{I+1})|$）；Advantages：**very efficient alternative to Value Iteration / does NOT compute values for all states / focuses computations on states that are relevant**。*

💡 贪心陷阱与 exploitation vs exploration

"如果一直按照 greedy policy 选取策略，很容易陷入 minimum（局部最优）或被循环 trap 掉，导致最终结果不是最优"——对策：加随机的 **exploration 策略**——"即使 $s_2$ 的最优选择是 $s_1$，也让它保持一定的 probability 随机选另一条路径，留出空间探索之前没到过的路径——万一发现更 optimal 的呢？"（例：greedy 以 0.8 概率贪婪选择、0.2 随机选择）。**"exploitation 和 exploration 是 MDP / 强化学习中经常讨论的话题，对找到最优解起到非常关键的作用"**——作业代码里也要做这个均衡（"只用 exploitation 永远 follow greedy policy 易陷入 local minimum——其实这也是数值优化中常用的策略，没有什么新奇的地方"）。

![动图：svg-vi](./mpv07-mdp/assets/demo-shots/svg-vi.png)

> 同一张图（$s_S \to s_2 \to \{s_1$(回环)$, s_4\} \to s_G$，另有 $s_3$ 支线）上两种加速思路的对比：**Value Iteration 每轮全图更新（大量冗余）vs RTDP 只沿 greedy trial 路径做 Bellman backup**——"focuses computations on states that are relevant"。

动图 1 · Value Iteration vs RTDP：更新范围的对比（对应课件 Algorithm 2 与 RTDP Advantages）

## 作业：赛车问题 · 本章要点

作业：经典赛车问题（Race Car）——把全课脉络走一遍
 *Formalize 成 MDP（四要素逐一落地）*：

 ① **State space** = 赛道区域（两块墙 / 草坪——进入即失败、给很严重的惩罚）；start 是**多个格子**、goal 是 **goal set（三个格子）**。

 ② **Robot action space** = 直接控制汽车**加速度**（原始问题：x / y 方向各取 0 或 1——加速度维持或加一，下一时刻速度变大、跳格变多；代码实践中是**正负一**，提供刹车 / 往左等 action——race track 文件夹有详细定义）。

 ③ **Nature action space**：0.1 概率打滑留在原地（$\theta_1$ 干扰）+ 0.9 概率成功执行（典型的 **execution uncertainty**；状态估计不确定性此题暂不考虑）。

 ④ **One-step cost** = 每执行一个动作 cost 为 −1（"跳 6 个方格和跳 1 个方格花的 cost 都是一"）。

 *求解*：代码已给 **value iteration / expected cost planning 实现**，参照它实现 **RTDP**。

- **代码框架（作业讲解视频）**：① **build up graph**——显式建 graph = model 一个 MDP：**action space 是离散加速度空间**；**state space 是"速度 + 位置"两维叠加**（加速度诱导速度、速度诱导位置——"先把某点所有可能速度放进 list、再把 list 关联到每个可能 position，就得到 graph"）；转移方程含打滑概率偏移。**思考题：reward / cost 到底定义在哪个空间（position / velocity / acceleration 相关）？要搞清楚**；② 构建完**存硬盘**（状态空间大、构建耗时不利调试——每次 load 进来节约调试时间）；③ **RTDP 对最初始的 heuristic 非常敏感**——demo heuristic（欧氏距离 / 曼哈顿距离）**都不是最优的**，直接用生成的 graph 只能解出次优 real-time 解、拿不到满分；要自己设计 initial heuristic（"heuristic 说白了就是一种 reward、一种 cost——想想怎么把它定义好"）重新构建 graph；④ **代码填空四点**：expected cost 对第 t 个动作是什么 / 当前 value 是什么 / Bellman error 是什么 / back up 后 g value 更新成什么（"真正理解 RTDP 这四个公式应该可以填出来"）；greedy policy 处做 exploitation / exploration 均衡
- **后续**：讲师计划把开篇"行人相关"的内容 formalize 成新的作业；学习路径："没必要完全掌握每步推导——至少把流程弄明白、把作业做一下，MDP based planning 的基础就有了；感兴趣的话去读 **POMDP / deep reinforcement learning** 的论文"

### ▸作业资料：L7-HOMEWORK.rar 与助教讲评（庆斌）

本章作业 = 在给定 MDP 框架下分别实现 **DP 与 RTDP** 两种求解器并对照。庆斌讲评（11 页）给出四要素的实例化（state space / action space / state transition function / cost function）与两组关键差异：

![第七章作业：DP 与 RTDP 伪代码对照](./mpv07-mdp/assets/hw7-p05.png)

*讲评原页：DP & RTDP——左 DP：Initialize G values of all states to finite values → while not converge → for all states: $G(x_k) \leftarrow \min_{u_k}\big(c(u_k, E_{x_k}) + G_{k+1}(x_{k+1})\big)$；右 RTDP 四步：① Initialize G values to admissible values ② Follow greedy policy picking outcomes at random until goal is reached ③ Backup all states visited on the way ④ Revert to $x_0$ and repeat 2-4 until all states on the current greedy policy have Bellman errors $\lt \Delta$。*

- **工程 TIPS ①**：DP 的 g_value 默认为 0，**RTDP 的 g_value 需要初始化**；程序要跑两次——第一次在主函数运行 build_up_graph，第二次把主函数的 build_up_graph 屏蔽掉
- **工程 TIPS ②**：value update 阶段——DP 更新 graph 上的**所有节点**，RTDP **只更新已搜索到路径上的点**
- **最优路径判断**：cost function 是"执行一个动作加 1" → 用**动作个数（路径段数）**判断是否达到最优——"基本是 12 段，和形状没有关系"

Execution（打滑 / 风 / 控制误差）与 State Estimation（噪声 / 部分可观测）两类来源；Nondeterministic（无概率模型可建 → 深度学习暴力建模，如自主探索）vs Probabilistic（有统计规律可显式建模，如行人轨迹高斯过程）——"甄别类型是建模第一步，非常关键"。

要点 2
 解 = 决策树 / policy

引入 Nature 把规划变成博弈（independent vs dependent game）；plan 是 state→action 的映射 π，诱导 trajectory set（决策树上采样）；cost-to-go 衡量 policy：worst-case（式 6）或 expected-case（式 7）。"难的不再是求解方法，而是怎么把实际问题 formalize 成 MDP"。

要点 3
 两套解法与 Bellman 方程

Minimax（Nondeterministic Dijkstra：用 worst-case 值取代单一确定值做松弛）鲁棒但悲观；Expected Cost → **Bellman Optimality Equation** → 值迭代（初始化 finite、全图更新、顺序无关但影响收敛速度）——平均意义最优，单次执行无保证。

要点 4
 RTDP：按需计算

admissible 初始化 + greedy trial + 路径 back up + Bellman error 收敛判据；只更新 relevant 的 state、不为所有状态算值（比值迭代快得多）；贪心易陷局部最优 → 0.8/0.2 的 exploitation/exploration 均衡——RL 经典话题。

📐 与 Course 04（老版）对照

**老版没有对应章节**——本章是 2022 新版的全新增量（第 1 章课程地图里预告的"德龙讲强化学习"）。它与老版无重叠，但与 Course 05（VLN 第 4 章学习范式）形成了有趣的呼应：VLN 的 POMDP 是"任务级"的不确定性建模（智能体对环境部分可观测），本章是"规划级"的（执行与状态估计不确定性、与 Nature 博弈）；RTDP 的 exploitation/exploration 也与 VLN 第 4 章 RL 部分的 exploration 奖励互为照应。两门课程合读，能看到 MDP 这条主线在"导航决策"与"运动规划"两个层面的不同落地。

### ▸思考题

1. 把 Dijkstra 升级成"Minimax A*"——heuristic 需要满足什么条件才能在 worst-case 分析下保持可采纳？对"进入死胡同"型 nature 行为，h 应该如何修正？
2. 值迭代"顺序无关但影响收敛速度"——同步更新与异步更新各自的收敛性质是什么？RTDP 属于哪一类？
3. "期望最优不等于单次最优"——在安全关键场景（无人机穿越人群）里，你会选 minimax 还是 expected cost？折中方案（如 CVaR）的思路是什么？
4. RTDP 的 Bellman error $\lambda(x_I)=|G^{*}(x_I)-G(x_{I+1})|$ 为什么能当收敛判据？它与"第 k 次迭代 vs 第 k+1 次迭代"的关系（转写稿特别强调的坑）在哪里？
5. 赛车问题中 reward 应该定义在 position、velocity 还是 acceleration 空间？不同的选择会让 RTDP 收敛到什么样的不同行为？（作业讲解视频留的思考）
6. 本章 MDP、Course 05 第 4 章的 POMDP、深度强化学习三者是什么关系？"MDP based planning 更像 decision making 过程"——它与 trajectory optimization 的"融合、相互依赖"体现在哪？


---

# MPC 在运动规划中的应用：预测、优化、只执行一小步

*把控制器思想请回规划器。**MPC 三要素**（Model / Prediction / Control）+ 四步闭环（设定优化问题 → 带入当前状态量测 → 求解得 $u^*$ → 只执行一小段时间）；**Linear MPC** 完整走一遍（离散化 → 线性矩阵预测模型 → 双目标 QP → 权重效果对比 → 硬约束矩阵化 → 软约束 slack variable + "状态软、输入硬"的分工原则）；**参数空间三分法**（Polynomial / Zero order hold / BSCP——边界状态约束基元解 BVP）；**Non-linear MPC 两大方案**：JLT（jerk/加速度/速度全受限的时间最优 bang-bang 三段解 + 两级引导 TPBVP + Event Manager 事件式重规划）与 General BSCP（神经网络逼近 BVP + **PSO 10 粒子 × 10 迭代打平均匀采样 100 粒子**）。作业把一切落到圆锥螺旋线跟踪与二阶小车避障。*

`四步闭环滚动时域` · `状态软约束 / 输入硬约束` · `JLT bang-bang 三段` · `PSO vs 均匀采样`

📌 素材说明（本章必读）

本章素材文件夹中只有 1 个视频，文件名为"**2-**MPC 简介、线性 MPC 方法和非线性 MPC 方法"（10 分钟，从二阶小车模型与 DWA vs PSO 对比讲起）——原始课程的第 1 个视频（MPC 简介 / 线性 MPC / 非线性 MPC 前半）未包含在素材包中。因此本章页面：**主体按课件 65 页完整整理**；转写稿覆盖的部分（二阶小车模型、DWA vs PSO、作业题）在 sec4-5 中对照补充。

## Introduction：MPC 三要素与闭环

**Model Predictive Control（MPC，模型预测控制）**的三个关键词：

- **Model（模型）**：system model（系统模型）+ problem model（问题模型）
- **Prediction（预测）**：state space（状态空间）+ input space（输入空间）+ **parameter space（参数空间）**——参数空间是 MPC 在运动规划里最核心的自由度选择（sec3 展开）
- **Control（控制）**：the process of choosing the best policy（挑选最优策略的过程）；优化方法谱系：Searching（graph search / random sampling based search）、Convex optimization（quadratic programming）、**Nonconvex optimization**（sequential quadratic programming / particle swarm optimization——对付 nonconvex、nonlinear、discontinuous 问题）

![Introduction: Control 闭环](./mpv08-mpc/assets/mpv08-control.png)

*课件原页：Introduction: Control——闭环框图：User/Upper level 设定优化问题 → Optimization 求解 → $u^*$ → System（受 Model uncertainty 与 Disturbance 影响）→ Measurement 得 state: x 回到优化器；四步循环：**1. Set optimization problem. 2. Take in current state measurement and finalize the optimization problem. 3. Solve the optimization and get $u^*$. 4. Apply $u^*$ for a short period of time.**（红字强调"只执行一小段时间"）。*

![动图：svg-mpc](./mpv08-mpc/assets/demo-shots/svg-mpc.png)

> 滚动时域的直观版：**每一步在当前状态上 rollout 多条候选轨迹 → 按代价选出最优 → 只执行第一小段（绿色）→ 带着新量测重新规划**——模型失配与扰动被量测吸收，轨迹在避障的同时平滑收敛到 Goal。

动图 1 · MPC 滚动时域闭环（对应课件 Control 四步与 Optimization 框图）

- **Tube-based MPC**：模型不确定性始终存在 → 拆成两层——**Nominal system**（名义系统，"just a mathematical model"）上解优化得 $x^*$（称为 **reference trajectory**），把**鲁棒跟踪问题留给 associate controller（关联控制器）**；好处是**降低优化问题的求解频率**（Minimize the rate of solving the optimization problem）。论文：Tube-Based MPC: a Contraction Theory Approach
- **现成工具箱（Convenient sources）**：Matlab MPC toolbox / μAO-MPC / **Acado toolkit** / YANE / Multi-Parametric Toolbox 3（MPT3）——课件附全部链接

## Linear MPC：从模型到 QP

- **Time discretization**：continuous model → discrete model（离散化后才能在有限的时间步上做预测）
- **Prediction model**：把离散模型写成**线性矩阵形式**——所有未来状态都可以表示成"当前状态 + 未来输入序列"的线性函数
- **Problem model（两个 Target）**：Target 1——zero position, zero velocity and zero acceleration（回到状态空间原点）；Target 2——smooth trajectory（轨迹光滑）。对应两个优化目标：$\min_P w_1 P^{\mathrm T}P + w_2 V^{\mathrm T}V + w_3 A^{\mathrm T}A$（位置 / 速度 / 加速度三项加权）与 $\min_J w_4 J^{\mathrm T}J$（控制输入 jerk 的能量）——合起来构成总体优化目标
- **权重效果直观对比**：课件给出 $w_1 = 1 / 10 / 5 / 100$（$w_2 = w_3 = w_4 = 1$）四组轨迹——$w_1$（位置项权重）越大，轨迹越"急"、越快收敛到目标但越不光滑；"带约束时三组权重对比同样给出（$w_1=1/10/100$）"
- **Optimization problem**：目标二次型 + 线性约束 → 标准 QP

![Linear MPC 双目标](./mpv08-mpc/assets/mpv08-targets.png)

*课件原页：Linear MPC: basics——Problem model 双目标（Target 1: Zero position, velocity, acceleration / Target 2: Smooth trajectory）；Optimization target 1：$\min_P w_1 P^{\mathrm T}P + w_2 V^{\mathrm T}V + w_3 A^{\mathrm T}A$；Optimization target 2：$\min_J w_4 J^{\mathrm T}J$。*

- **Hard constraints（硬约束）**：Constraints → Matrix form → Less equal form（$\boldsymbol A\boldsymbol x \lt \boldsymbol b$ 形式进入 QP）
- **软约束的动机（课件原句）**："What if the velocity and acceleration constraints are inevitably violated?"——$v_0 = 3\,m/s$ 但约束 $-1 \le v_i \le 1\ \forall i\in\{1,\dots,20\}$、$-1 \le a_i \le 1$ → **"The solver will report no solution!! The controller won't know what to do."**（求解器直接报无可行解、控制器不知道该怎么办）
- **软约束做法**：加 penalty function（cost vs v 的曲线图——"M is just a large positive number"）→ 引入 **slack variable L（松弛变量）**作为新的优化变量 → H、F、A、b 矩阵相应调整；课件对比 $w_5 = 10^4$ 时约束违反被强烈抑制

![软约束动机：无可行解](./mpv08-mpc/assets/mpv08-soft.png)

*课件原页：Linear MPC: soft constraints——初速 $v_0 = 3\,m/s$ 与 $\pm 1$ 的速度 / 加速度约束同时成立时**无可行解**："The solver will report no solution!! The controller won't know what to do."*

![软硬约束分工原则](./mpv08-mpc/assets/mpv08-hardsoft.png)

*课件原页：Linear MPC: soft constraints 的分工原则——**State constraints → use soft constraints**（它们受测量噪声与扰动影响）；**Input constraints → use hard constraints**（输入可以任意变化，违反可能伤害物理系统）。与第 6 章"对偶"框架互相印证：这是 MPC 视角的软硬取舍。*

- **Linear MPC 的局限（limitation）**：通常要求线性模型、或模型可以被合理线性化（adaptive MPC 自适应 MPC）；**障碍物约束通常天然非凸**（"Ax < b" 图：可行域被障碍切成非凸集合）——这正是引出非线性 MPC 与采样 / PSO 的原因

## 参数空间三分法与 BSCP

MPC 在运动规划里的关键自由度：**参数空间（parameter space）怎么选**。课件列出六种：Zero order hold（直接离散化）、Polynomial、B-spline、Numerical mapping、Jerk limited trajectory、Neural network based method。前三种的本质区别（BSCP 页三分法）：

![BSCP 三种参数化](./mpv08-mpc/assets/mpv08-bscp.png)

*课件原页：Parameter space: Boundary constrained motion primitives (BSCP)——三种参数化对比：**Polynomial parameter space**（$u(t) = at^3 + bt^2 + ct + d$，参数 a b c d → input u → Simulate）；**Zero order hold parameter space**（参数 J → zero order hold → input u → Simulate）；**BSCP**（参数 + Initial state + **Desired final state** → **Solve boundary value problem (BVP)** → input u → Simulate → state trajectory）——前两者"正向仿真"，BSCP 是"给定两端、反解输入"，与第 4 章 OBVP 一脉相承。*

💡 温故知新：BSCP 就是第 4 章的"反向离散状态空间"

第 4 章 State Lattice 的两种建图方向——正向"离散控制空间 + 前向积分"与反向"离散状态空间 + 反算连接"——在这里升级为 MPC 的参数空间选择：Polynomial / ZOH 参数空间对应正向（模拟仿真）；**BSCP（Boundary State Constrained Primitives，边界状态约束基元）**对应反向（解 BVP 反算输入）。"有些时候 BVP 可以通过一个控制器来解"（课件 General BSCP 页）——这就把第 4 章 OBVP 的推导与控制回路接上了。

## Non-linear MPC：JLT 与 General BSCP

### ▸JLT：Jerk Limited Trajectory

- **定义**：not only limited jerk, but also limited acceleration and velocity——jerk / 加速度 / 速度全受限的轨迹生成；系统模型就是三阶积分器（第 4 章的幂零矩阵模型）
- **理论解（TOC / bang-bang control）**：传统的 Time Optimal Control 问题——**"轨迹由至多三段组成，$u = \pm u_{j\max}$ 与 0"**（论文：On-Line Trajectory Generation in Robotic Systems）
- **解的直觉（面积图）**：**"Covered area (acc) = Δ Velocity"**（加速度曲线下面积 = 速度变化量）、**"Covered area (vel) = Δ Position"**（速度曲线下面积 = 位置变化量）——小面积 vs 大面积决定加加速度档位；**确定 switching moment（切换时刻）与 cruise time（巡航时间）**
- **收敛到给定线段**：y / z 轴把 position set-point 设为零、x 轴设为 $|P_3 - P_2|$ → 轨迹收敛到想要的线段路径上
- **在线特性**："**Online & incremental, sample & throw**"——我们的方法：一个高效算法生成 3D 速度 / 加速度 / jerk 受限轨迹，**对环境 / 任务变化的瞬时反应（Instant reaction to changes）**（约束优化 → 换成在线生成）

![JLT 面积直觉](./mpv08-mpc/assets/mpv08-jlt.png)

*课件原页：Parameter space: Jerk limited trajectory——Intuition on the solution：红字 "Covered area (acc) = Δ Velocity"；三张加加速度轮廓图（Smaller area / Larger area）演示"加速度曲线下面积 = 速度变化量"如何决定 jerk 档位切换。*

- **环境感知**：Pixelized environment——**occupancy map**（某 pixel 是否被占据）+ **cost map**（踏入某 pixel 的代价、到最近障碍的距离信息）；mapping 流程（laser scanner）：读传感器数据 → 更新 occupancy map（加入新障碍、clean LOS 视线区域）→ **EDT**（欧氏距离变换，第 1 章的 ESDF 知识回收）→ cost assigning
- **Two level guidance（两级引导）**：把问题切成一系列 **TPBVP**（两点边界值问题）——**Global planner** 提供相连线段序列；**Trajectory planner** 对 jerk limited trajectory 解 TPBVP（轨迹引导载具朝线段路径的**第一个急转弯点**）、提出 multiple trajectories；**Evaluator** 评估轨迹质量
- **Evaluator 的评估流程**：把原轨迹用相连线段表示 → **DDA marching** 逐 pixel 检查轨迹覆盖 → 找出 cost 最高的 pixel → 按 **time duration 与 clearness** 评估轨迹
- **Event Manager（事件管理器）**：决定何时使用新轨迹——**Trajectory governor** 持续监控当前轨迹是否安全；**Event handler**：轨迹快结束 → fire replanning event（触发重规划事件）、当前轨迹不安全 → fire **emergency** replanning event（紧急重规划）；好处：**"Saving computational power and smoother flight"**（省算力 + 更平稳的飞行）——与第 6 章 receding horizon 的"空中摇摆"问题呼应

![Two level guidance](./mpv08-mpc/assets/mpv08-guidance.png)

*课件原页：JLT: Nonlinear-MPC——Two level guidance：把问题切成一系列 TPBVP；Global planner 提供相连线段序列 / Trajectory planner 对 jerk limited trajectory 解 TPBVP（朝第一个急转弯点）并提出多条轨迹 / Evaluator 评估质量；右上：cost map 与 trajectory；右下：random sampled target points 采样图。*

![Event Manager](./mpv08-mpc/assets/mpv08-events.png)

*课件原页：JLT: Nonlinear-MPC——Event Manager：Trajectory governor 持续监控当前轨迹是否安全；Event handler 在"轨迹即将结束"与"当前轨迹不安全"两种情况下分别触发常规 / 紧急重规划事件；结论：**Saving computational power and smoother flight**（右侧三张小图演示三种 case 与重规划前后的速度曲线对比）。*

### ▸General BSCP：神经网络 + PSO

- **一般 BVP 问题**：通常需要数值优化；"Some times can be solved through a controller"（论文：Model Predictive Local Motion Planning With Boundary State Constrained Primitives）
- **神经网络逼近**：用 NN 学 BVP 的解（network size and training details 页 + **approximated gradient** 近似梯度页）——把"慢的数值求解"换成"快的网络前向"
- **PSO vs 均匀采样（课件定量对比）**："**PSO: 10 particle, 10 iterations. VS Uniform sampling: 100 particles 1 iteration.**"——同样 100 次轨迹评估：PSO（10 粒子 × 10 迭代）与均匀采样（100 粒子 × 1 迭代）的轨迹与 cost 曲线对比——PSO 用同样评估次数得到更优解（转写稿："PSO 得到的轨迹会比均匀采样的更优、解的精度更高"）
- **cost_to_goal(x)**：终点代价可以用 Dijkstra 等方法预先算好（"through method like Dijkstra"）——第 2 章知识直接复用为启发式

![PSO vs Uniform sampling](./mpv08-mpc/assets/mpv08-pso.png)

*课件原页：Parameter space: General BSCP——**PSO: 10 particle, 10 iterations. VS Uniform sampling: 100 particles 1 iteration.**左 / 中：两种方法生成的轨迹（y-x 平面）；右：cost 随时间对比曲线——同样 100 次评估，PSO 收敛到更低的代价。*

### ▸转写稿补充：二阶小车模型与 DWA 对比

- **二阶小车模型**（视频主内容）：输入从"线速度 + 角速度"（一阶）变成"**线加速度 + 角加速度**"——适合大一些的小车（给线 / 角加速度各自上 constraint，实际生活中电机的负担不会那么大）；**麻烦**：选定一组线 / 角加速度后需要控制器把系统控到该目标上，XY 轨迹**不再是圆弧**、必须 **forward simulation** 才能得到（输入饱和时往往还是非线性控制器）；嫌慢可以**离线做很多组 forward simulation 训练一个神经网络**来预测未来轨迹
- **DWA vs PSO-MPC（转写稿的对比平台：差速小车）**：优化目标相同（找最佳线速度 + 角速度组合）；**不同点 ①**：DWA 只能处理**一阶**差速小车模型（选定 v, ω 后轨迹预测出来是弧形）、他们的方法可处理**二阶或更高阶**（forward simulation 或 NN 预测）；**不同点 ②**：优化方式——DWA 在 dynamic window 里**均匀采样**很多组打分取最高（解的精度与采样密度正相关）；PSO 在**同样评估 100 条轨迹**的情况下结果更优、精度更高。打分原则：远离所有障碍物 + 尽可能接近真正的终点

## 作业与本章要点

作业两题（转写稿 + 课件 Homework 页）
 *作业 1（课件 Homework：圆锥螺旋线跟踪）*：把"QP-based MPC 让单轴三阶积分器回到状态空间原点"扩展为**三轴三阶积分器（四旋翼模型）跟踪圆锥螺旋线**——螺旋线沿圆锥向下：圆锥高 $H=20\,m$、底半径 $r=10\,m$、角速度 $W = 0.08\,rad/s$、向下速度 $V = -0.5\,m/s$；初始位置平行于圆锥底面、离圆锥顶点 $D = 8\,m$；约束（水平每轴）：$v \in [-6, 6]$、$a \in [-3, 3]$、jerk $\in [-3, 3]$；$z$ 轴：$v \in [-1, 6]$、$a \in [-1, 3]$、jerk $\in [-2, 2]$——**"很符合多旋翼模型：向上飞可以快一点；向下飞太快会失速、翻掉，所以 z 向下的约束紧一点"**。

 *作业 2（转写稿：二阶小车 MPC）*：二阶小车模型从任意初始状态出发、在地图上准确开到地图中间、同时躲避所有障碍物——小车模型与轨迹打分函数（trajectory evaluation function）**已给好**，要写的是"找最优线速度 / 角速度组合的优化过程 + 放进 MPC 框架"；线速度 / 角速度 / 线加速度 / 角加速度限制见作业代码。

### ▸作业资料：L8Homework.rar 与助教思路提示（丁成科）

本章作业两题：**题一 MPC 螺旋线跟踪**——每次计算 MPC 依赖当前状态后 4s 的目标状态，因此先算跟踪目标（螺旋线）的 p、v、a：X、Y 方向为圆周运动、Z 方向为直线运动；由于目标状态随时间变化（例题目标恒定为 0），**cost function 不能照抄例题**——要把 P 改写成 $(P - P_{target})$、V 改写成 $(V - V_{target})$ 等重新写出 optimization target（框架已给出答案）：

![第八章作业：MPC cost 改写](./mpv08-mpc/assets/hw8-p04.png)

*作业提示原页：第一题 MPC——在 MPC 主流程（xy_axis_mpc.m）中重写 optimization target：$H = w_1\text{eye}(K) + w_1(1^h\,1) + w_2(V^h V) + w_3(1^h a) + w_4(J^h J)$、$F = w_1(\boldsymbol p_{\boldsymbol z}^T - \boldsymbol p)^T - 2w_2(\boldsymbol v_{\boldsymbol z} - \boldsymbol v)^T + \cdots$；需要填写的部分只有 x、y、z 三个方向的 MPC 三行——本质是 quadprog 求解未来 4s 的 J、取第一项作为当前输入。*

- **MPC 注意点**：如果螺旋线不完整，需要调整 omega 的大小
- **题二 PSO（粒子群）**：先理解粒子结构——p[i,1:7] = theta, v_end, v_theta, v_vend, best_theta, best_v, best_cost（1:2 为粒子状态、3:4 为粒子速度、5:6 为历史最优状态）；按伪代码更新状态与速度：**新速度 = rand·全局最优速度 + rand·历史最优速度 + 上一次的速度**
- **PSO 工程细节**：系数 w、k1、k2 简单设为 1 即可；题目要求限制粒子速度——加入 `limitRange()` 函数后要把仿真次数由 300 改为 600 或以上；最终收敛位置在 cost 最小处附近（cost 记录在 hMap 中）

四步闭环（设定问题 → 带入量测 → 求解 $u^*$ → 只执行一小段）；模型不确定性 → Tube-based MPC 双层拆分（nominal 系统出参考轨迹 + associate controller 鲁棒跟踪）→ 降低求解频率。

要点 2
 Linear MPC 的全套套路

离散化 → 线性矩阵预测模型 → 双目标（回原点 + 光滑）QP → 权重调参（$w_1$ 越大越急）；硬约束矩阵化；软约束 = slack variable + 大罚系数；**分工原则：状态约束软（受噪声扰动）、输入约束硬（违反伤硬件）**；局限：线性模型 + 障碍约束天然非凸。

要点 3
 参数空间决定问题形态

Polynomial / ZOH 正向仿真 vs **BSCP 反向解 BVP**（与第 4 章 OBVP 一脉相承）；非线性 MPC 两大方案：JLT（bang-bang 三段 + 面积直觉 + 两级引导 TPBVP + Event Manager 事件式重规划省算力）与 General BSCP（NN 逼近 BVP + PSO 同评估次数更优）。

要点 4
 与前面章节的闭环

EDT/ESDF（第 1 章）做 cost map；Dijkstra（第 2 章）算 cost_to_goal；OBVP（第 4 章）变 BSCP；receding horizon（第 6 章）在 Event Manager 里工程化——"整条管线在这里合龙"。

📐 与 Course 04（老版）对照

**老版没有对应章节**——本章是 2022 新版的又一全新增量（与第 7 章 MDP 同为特邀讲师内容）。它的价值在于给前面七章的管线装上"实时执行的最后一环"：第 6 章的软硬约束轨迹优化解决"一次性生成好轨迹"，本章的 MPC 解决"轨迹如何在闭环里被滚动执行、被扰动实时修正"。与 Course 05 第 7 章（空中 VLN）的 OpenFly 工具链、第 8 章（机器人 VLN）的真机部署合读，可以看到从"规划理论"到"实机闭环"的完整落地路径。

### ▸思考题

1. "状态约束软、输入约束硬"——从物理执行器的角度解释为什么违反输入约束可能伤害系统，而状态约束违反只是"估计不准"？如果 slack variable 的罚系数 $w_5$ 太小 / 太大分别会发生什么？
2. Tube-based MPC 把鲁棒跟踪交给 associate controller——这与第 6 章 receding horizon 的"空中摇摆"问题是什么关系？"降低优化求解频率"省下的算力花在了哪里？
3. JLT 的 bang-bang 三段解为什么是最优的？用"加速度曲线下面积 = 速度变化量"的面积直觉解释 switching moment 与 cruise time 如何确定。
4. 障碍约束天然非凸（可行域被切开）——Linear MPC 直接用会"无可行解"，课件给出的软约束与本文 PSO / 采样两条路线分别如何绕开非凸性？
5. PSO 10 粒子 × 10 迭代与均匀采样 100 粒子 × 1 迭代的"评估次数公平对比"——如果均匀采样也做 10 迭代（每次重新在最优附近采样），差距会缩小吗？PSO 的优势本质来自什么？
6. Event Manager 的"常规重规划 vs 紧急重规划"两档事件——如果当前轨迹安全但任务目标变了，应该触发哪一档？这与第 7 章 RTDP 的"环境变化时重算"有什么异同？


---

# 大作业解答：把前八章装进一个状态机里跑起来

*课程大作业（无人机局部规划器）的完整讲解。**任务形态**：trajectory generator node 接收里程计、目标点与局部地图三路输入，持续 **replan**，输出给 trajectory server 离散执行。**滚动规划三色策略**（灰 pass 定方向 → 蓝色优化轨迹 → 只执行红色视野内段）；**五状态有限状态机**（INITIAL / WAIT_TARGET / GENERATE / EXECUTE / REPLAN）由 0.01s 定时回调驱动、EXECUTE 态四个 if 决定去留；**提前规划 trick**（取 0.1s 后轨迹上的点作下次规划起点）；改进方向直指第 6 课（硬约束走廊 / 软约束 ESDF）与 **Fast-Planner 开源代码**；最后逐一回答八个真实问题（odom 置位、射线简化 A*、时间 vs 位置触发等）。*

`三输入一输出 replan` · `五状态 FSM · 0.01s 回调` · `A* + minimum snap + 插点` · `Fast-Planner 推荐`

📌 素材说明（本章必读）

本章**没有课件 PDF**——页面完全按 26 分钟讲解视频的转写稿整理（素材文件夹中的 `Project.rar` 是大作业题目材料包，非视频内容）。本章是"应用与整合"性质：第 2 章（A*）、第 4 章（Hybrid A* 状态机思想）、第 5 章（minimum snap 闭式解 + 时间分配）、第 6 章（硬 / 软约束）的知识在此合龙。

## 大作业全景：三输入、一输出、一个 replan

大作业给了很多代码包，但**核心是 trajectory generator node**。它在给定三路信息的基础上工作：

- **输入 ① odom 信息**：从别的包读入的实时机身状态——机器人 / 无人机的位置、速度等状态信息
- **输入 ② waypoint**：rviz 里用插件给定的终点位置信息
- **输入 ③ local map**：render node 仿真"全局地图里无人机前方一部分"的局部地图信息
- **任务 = replan 过程**：在不断获取新信息的情况下，根据自身的 state 与 local map 情况**调整我们的 trajectory**
- **输出**：不是直接送控制器，而是送 **trajectory server**——这个工具把优化产生的一段段轨迹**离散成可供执行器执行的期望控制指令**；我们只需按 message 格式输出一条 trajectory

为什么要有有限状态机？（"为什么有那么多 switch case"）
 无人机执行是"规划一段 → 执行一段 → 规划下一段"的循环，而每个阶段的行为完全不同（等待 / 生成 / 执行 / 重规划）——用一个带 **0.01 秒定时回调**的状态机统一管理这些阶段的切换与跳转条件，就是大作业框架的核心骨架（详见 sec3）。

难度评价（讲师原话）："在之前的一些内容作业自己独立完成的情况下，**这个作业的难度其实是不算太大的**"——因为 A* 与 minimum snap 的代码都在之前的课程作业里完成过，本章的新增量是"把它们接进一个会 replan 的框架"。

### ▸题目原文：Project.rar 里的「大作业说明.md」与工程包结构

解压 Project.rar 后，权威的任务描述就在 `Project/src/src/大作业说明.md` 里（比视频更细）。大作业涉及四个方面：**路径搜索、轨迹生成、轨迹重优化、由传感器范围有限所导致的重规划**——正好对应本章 ② ~ ⑤ 节的解答顺序。安装两步：系统依赖 `libopenblas / liblapack / libarpack / libsuperlu` + 源码编译 **Armadillo 9.870.2**（rar 内自带 tar.xz，线性代数库）。

| 功能包 | 角色 |
| --- | --- |
| `random_complex`（map_generator） | 随机生成障碍物点云地图（random_complex_generator.cpp，read_only） |
| `waypoint_generator` | 给定目标点（read_only/Utils） |
| `odom_visualization` | 四旋翼可视化 |
| `pcl_render_node`（map_render） | 简单版局部传感器模型——返回**局部范围内**的障碍物点云（即输入 ③ local map 的来源） |
| **`trajectory_generator_node`** | **大作业核心，待填**：生成一条可行的多项式轨迹（read_only 包之外唯一要动的 trajectory_generator 包） |
| `traj_server` | 把多项式轨迹转换为控制指令（即上文 trajectory server） |
| `so3_control` / `quadrotor_simulator_so3` | 控制指令 → 实际控制量 / 无人机仿真模型（read_only） |


- **作业任务六步（说明.md 原文）**：① 阅读代码——画出 trajectory_generator_node 运行流程图（厘清几个状态之间的切换过程 + 各主要功能调用关系，不深入功能内部如 A* 流程）；② path planning——推荐 A*，也可用其他方案；③ **simplify the path**——把整条 path 简化为少数关键 waypoints，推荐 **RDP 算法**（Ramer–Douglas–Peucker：递归找"距首尾连线最远的点"，超阈值 ε 就分裂递归，否则保留首尾两点——说明.md 附完整伪代码）；④ trajectory optimization——推荐 minimum snap；⑤ **safe checking**——验证生成的轨迹是否安全；⑥ trajectory reoptimization——只针对 minimum snap：该方法只优化连续性、不保证不撞障碍物，撞的部分要重优化（推荐文献：Roy et al. "Polynomial Trajectory Planning for Aggressive Quadrotor Flight in Dense Indoor Environments" **part 3.5**，MIT DSpace 可下载）
- **评分标准**：**合格** = 正确完成流程图；**良好** = 程序正确运行、实现 demo 效果；**优秀** = 提供分析报告——① A* path 与 simplified path 的可视化比较 ② trajectory reoptimization 前后的可视化比较 ③ 其他
- **与解答的对应**：本章 ③ 节的状态机 = 任务①的"流程图"答案；② 节三色滚动 = 任务②③⑤的运行时串接；④ 节"回到第 6 课" = 任务⑥的重优化——六章前的作业（A*、minimum snap）在此全部派上用场

## 为什么要 replan：滚动规划的三色策略

**根本原因**：机载摄像头的**传感器范围有限**，同时由于遮挡，我们可能只看得到局部的有用信息——所以必须采用**滚动优化的规划策略**：

![动图：svg-rollplan](./mpv09-project/assets/demo-shots/svg-rollplan.png)

> 三色分工：**灰色 pass（A* / RRT* 图搜索）给方向性与中间 waypoint → 蓝色（只对传感器范围内的点做后端优化）得连续光滑轨迹 → 红色（视野内、离相机足够近的段）才真正被执行**——留出冗余，越靠近相机越可信。

动图 1 · 滚动规划的三色策略（对应讲解视频的 RViz 演示）

- **Step 1（灰）**：沿当前起点做图搜索（可以是 A*，也可以是 RRT*），搜出一条粗糙的几何轨迹——"给了我们一个方向性，也给了我们一些中间要过的 waypoint"
- **Step 2（蓝）**：由于传感器范围有限，**只针对传感器范围里面的点做后端优化**，生成一条连续光滑的轨迹（从起点到感知边界）
- **Step 3（红）**：实际执行时只执行红色段——机载传感器类似扇形（摄像头），**离摄像头越近越准确**，所以要留出冗余、只执行视角范围内离自己一定距离的轨迹段
- **执行循环**：接近红色终点段时开始下一次优化、准备下一段轨迹；抵达红色点后**自动切换**到已优化好的下一条轨迹

### ▸什么时候 replan？——两个策略

- **策略 ①（周期触发）**：当前要执行的段在当前地图信息下没撞上障碍物 → **固定周期 replan**——"无人机快要接近红色点时，进行下一次优化"
- **策略 ②（碰撞触发）**：地图更新后发现原要执行的轨迹撞上了新看到的障碍物 → **碰撞检测触发的快速 replan**——哪怕还没执行完当前段也要立即重规划。**作业框架中第二条被刻意忽略**（减小难度）；改进建议就是把碰撞触发加进自己的代码框架
- **补充洞见（MPC 例外）**：即使不加碰撞触发，有时也可以——"如果轨迹是用 MPC 生成的，MPC 本身带有很强的快速滚动优化概念：可能规划出的轨迹确实撞了障碍，但我不在乎碰撞检测，因为过了 0.1 秒我就要规划下次 MPC 了——以极快频率按固定周期更新轨迹，同样能起到比较好的效果"（呼应第 8 章 receding horizon）

## 有限状态机：五个状态与提前规划 trick

五状态 FSM（转写稿逐状态还原）
 *① INITIAL*：不断读 callback——获得 odom 信息后跳出进入下一状态；"除非终止程序，不会再跳回来"。

 *② WAIT_TARGET*：等待在 rviz 里手动给定的目标点；没有目标就循环等待；获得目标 → 进入规划状态。

 *③ GENERATE_NEW_TRAJECTORY*：完整规划流水线——**前端 A* 搜索 → 路径简化 → 获得"带有路径关键信息的 waypoint" → 用课堂讲的时间分配 + minimum snap 闭式解求解 → 安全检测和重优化**。安全检测采用**二分法插点**：检测到第 6-7 节点间撞障碍 → 在碰撞的两点之间插一个点重新优化；"当插的点足够密时，局部 minimum snap 就退化成 A* pass 的形状——A* 是安全的，所以只要进行一定次数的插点，一定会规划出一条安全的轨迹"。成功 → 进入执行；失败 → 在本状态循环。

 *④ EXECUTE_TRAJECTORY*：不再规划；执行器不断执行当前轨迹，规划节点停滞、时钟计时。三个"维持执行"的例外 + 一个"跳出"条件（见下）。

 *⑤ REPLAN_TRAJECTORY*：执行的程序与 GENERATE 完全相同（同一套 A* + minimum snap + 插点）；失败则返回 EXECUTE 等待。

- **EXECUTE 态的四个 if（转写稿逐条）**：① **执行时间 > 轨迹总时间** → 认为执行完所有轨迹、跳回 WAIT_TARGET（"规划轨迹带时间参数：快靠近终点时规划出一条 1 秒的轨迹、replan 周期 2 秒——执行时间超过轨迹总时间就默认已到达终点"）；② 当前位置**离起点和终点都比较近** → 维持执行（"刚刚远离起点 / 快要接近终点时，哪怕达到 replan 时间也不 replan"）；③ **执行时间 < replan 周期（如 1 秒）** → 维持执行；④ 都不满足 → 进入 REPLAN
- **代码骨架**："整个状态机的核心思想就是 create timer 这个时间回调函数——**每 0.01 秒执行一次**，检查当前状态变量在哪个 case 里、该 case 的跳出条件是否满足"。订阅话题：odom、map、终点状态；发布：轨迹 + 两个可视化话题——"整体的代码逻辑是非常简单的"

💡 提前规划 trick：别让无人机"等"规划

如果等无人机**飞到红色点（下一段的规划起点）才开始规划**——规划需要时间，来不及；如果在当前位置就规划——规划结束时无人机因惯性已经飞过了规划起点，"用一条起点在这里的轨迹去控制一个点在那里的无人机，显然不合理"。解法：**估计一次规划耗时（如 0.1 秒）→ 取 0.1 秒后当前轨迹上的一个点作为下一次规划的起点**——0.1 秒后无缝切到下一条轨迹，那时无人机状态刚好接近那个点。这是"执行时间预算反推规划起点"的经典工程 trick。

![动图：svg-rays](./mpv09-project/assets/demo-shots/svg-rays.png)

> 问题 2 的映射法可视化：**以第一个点为起点向后续各点发射射线 → 视线畅通（绿）继续延伸、碰到障碍（红）退回并把上一个可视点记为 waypoint**——空旷处两三个点就能替代整串 A* 原始点，且保留原拓扑。

动图 2 · A* 轨迹的射线简化（对应问题回答第 2 问的图示）

## 改进方向：回到第 6 课

大家的问题集中在"怎么规划更好的轨迹"。当前框架的局限：**minimum snap 的约束只有连续性约束**（穿过所有 waypoint），**安全性没有保障**——所以只能靠"检测碰撞 → 插点 → 重新检测"的框架兜底，"没有从根本上解决如何在规划时考虑碰撞的问题"。答案就在**第 6 课**（软约束与硬约束下的轨迹优化）：

- **硬约束路线**：把空间变成一个个 corridor based 的**飞行走廊** → 优化问题带上不等式硬约束（轨迹一定在走廊里）→ "走廊是 free space 安全空间的情况下，轨迹只会被优化在安全空间里，轨迹肯定是安全的"
- **软约束路线**：把"离障碍物"约束变成 cost function 写进目标函数——如用 **ESDF**（欧氏距离场）："根据离障碍物的远近产生一个不同的推力，离障碍物近的地方推力比较大，最后规划出远离障碍物的、比较平滑的轨迹"（"通过推力的方法来完成"）
- **重点推荐代码**：**Fast-Planner**（周博宇 2019 年 RA-L/IROS 工作，github: ZJU-FAST-Lab/Fast-Planner
- **学习路径建议**：着重看第 6 课 → 深入了解第 6 课的论文 → 优先看 github 上的 fast-planner 代码，按 README 提示部署运行、看效果、"至于在我们的作业基础上有多少提升"

## 问题回答（八问）

| # | 问题 | 回答要点 |
| --- | --- | --- |
| 1 | odom 的值为什么会发生改变？ | 规划上的 trick：规划起始状态若是**静止状态**（区分"静止"与"悬浮"），轨迹带起飞过程——期望速度加速度较小时可能起飞不起来 → 实验中**先让无人机进入悬停状态、悬停后再做轨迹规划** |
| 2 | A* 路径如何简化？ | **映射（射线）法**：以第一个点为起点向下面所有点发射射线、检测射线是否穿障碍物；检测到第一条碰障的连线就退回、把上一个可视点记为第二个 waypoint，再以它为起点重复——空旷处两个点就能替代剩下的所有 A* 点，得到"六个点构成、仍保留 A* 拓扑"的简化 waypoint → 后端 minimum snap **效率大大提升**（见动图 2） |
| 3 | replan 的触发用时间还是位置？ | 大作业以**时间**为标志（省去复杂计算）；**以位置为标志更合理**；从道理上还应加入轨迹碰撞触发——作业里为简化流程而省略 |
| 4 | 怎么确保轨迹在地图之内？ | "一般做法就是**把地图之外的区域视为障碍物**" |
| 5 | 无人车能直接套用吗？ | 不能——无人车的动力学模型之间**有耦合关系**，不能直接套用 minimum snap 求解框架，算法需要改进才能用在无人车上（讲师坦言对无人车了解有限，推荐感兴趣的同学自行研究） |
| 6 | smooth 过程如何约束速度 / 加速度大小？ | **加入不等式约束**、重新构造优化问题；课上讲的 minimum snap **闭式解**没法这样做——**用求解器求的话可以加不等式约束**（呼应第 5 章"闭式解 vs 数值解"的取舍） |
| 7 | 插点避免碰撞会不会无解？ | **理论上一定有解**：minimum snap 的 waypoint 在 A* 搜出的 pass 上（A* pass 安全）；障碍密集处插足够多的点，局部 minimum snap 就退化成 A* pass——安全兜底成立 |
| 8 | 状态机怎么调试？ | 没写完代码前无法让整个 replan 状态机合理运行 → 把状态机**简化成 WAIT_TARGET 与 GENERATE 两个节点之间的切换**，方便单独调试一次 A* |


## 本章要点与思考题

灰 pass 定拓扑与 waypoint → 蓝轨迹只在传感器范围内优化 → 红段才被执行（离相机越近越可信，留冗余）；接近红点就准备下一段、抵达后无缝切换。

要点 2
 五状态 FSM + 0.01s 回调

INITIAL / WAIT_TARGET / GENERATE / EXECUTE / REPLAN 由定时回调驱动；EXECUTE 态四个 if 管去留；"执行时间 > 轨迹总时间 = 到达终点"的时间参数判定；提前规划 trick 用执行时间预算反推下次规划起点。

要点 3
 A* + minimum snap + 二分插点

前端 A* 简化出 waypoint → minimum snap 闭式解 → 碰撞段二分插点重优化；插点足够密时局部退化成安全的 A* pass——理论保证有解；改进方向是第 6 课的硬走廊 / 软 ESDF。

要点 4
 Fast-Planner 是最好的下一步

周博宇 2019：kinodynamic A* 前端 + B 样条后端；大作业的 FSM 写法正是参考它——读它的代码"代入感强"，课程知识全部有所体现；随后接第 14 章（FAST-Planner 与 EGO-Planner 详解）。

📐 在课程中的位置

本章（特邀讲座）是**从"会写算法"到"会跑系统"的桥梁**：第 2 章的 A*、第 4 章 Hybrid A* 的状态机思想、第 5 章 minimum snap 闭式解与时间分配、第 6 章的软硬约束改进方向，全部在一个 ROS 节点里合龙。它与第 14 章（FAST-Planner 与 EGO-Planner，王乾浩）首尾呼应——第 9 章告诉你"大作业参考了 Fast-Planner 的状态机"，第 14 章则把 Fast-Planner / EGO-Planner 本身讲透。

### ▸思考题

1. 三色策略中"只执行视野内的红色段"——冗余留多少合适？留太少（贴着感知边界执行）与留太多（几乎不执行）各有什么风险？
2. "执行时间 > 轨迹总时间 → 默认到达终点"——若轨迹规划得极短（如 0.5 秒）而 replan 周期较长，这个判定会在哪里出错？如何与"接近终点不 replan"的例外配合？
3. 提前规划 trick 取"0.1 秒后轨迹上的点"作下次规划起点——如果这次规划实际耗时 0.3 秒会发生什么？更稳健的做法是什么？
4. 射线简化在"障碍物呈梳状密集排列"的场景会保留多少 waypoint？它与第 5 章 overshoot 的"插点"策略（第 6 章）方向正好相反——为什么一个删点、一个加点都成立？
5. 把大作业的 minimum snap 后端换成第 6 章的硬约束 Bezier（Btraj 路线），FSM 的哪个状态可以简化甚至删除？（提示：安全检测插点是否还需要）
6. MPC 路线"不做碰撞检测、靠极快频率滚动更新"与大作业"周期 + 碰撞触发"两条 replan 策略，各自适合什么样的传感器与计算预算？


---

# 基于采样的路径规划：从"找得到"到"找得好"再到"找得快"

*特邀系列第一讲，与第 3 章（王超群）形成互补——那章讲方法流程，本章讲**背后暗含的思想**。总纲一句话："探索解空间的连续性"拆成两大任务 **exploration / exploitation**，"不同算法本质的区别就在这两大任务的区别点"；随后把 RRT* 放回**动态规划最优性准则**的框架里理解（choose parent 与 rewire 就是准则的两次应用）；再给十条工程技巧（goal biasing、sample rejection、剪枝、KD-tree、双向树……）；加速收敛两路线：**exploitation 角度的 RRT#**（过度利用 / 欠利用两个缺陷）与 **exploration 角度的 Informed RRT* 与 GUIDE**（全知集、precision/recall 评价、信标双球收窄缝）。收尾三大发展趋势与作业（手写 choose parent + rewire）。*

`exploration / exploitation` · `RRT* = DP 准则两次应用` · `全知集与 precision/recall` · `GUIDE 信标双球`

## 总纲：两大任务与三个术语

回顾构型空间：robot 在 C-space 下就是一个点，workspace 里的路径在 C-space 下被转化为一条一维曲线，障碍物也都是 C-space 下的障碍物——之后所有路径规划都在 C-space 做、把 robot 当成一个点。从一个宏观角度看采样类方法（"更本质上是概率类型的方法"）：

总纲长句（分结构读）
 基于采样的方法会**探索解空间的连续性**，来得到一个**可行的或最优的解**——"可行和最优是两个很不一样的概念"。做法：在连续的构型空间中采样出离散样本，构造一个**树或图**的结构来表征解空间的连续性；采样可以**批次（batch）或增量式（incremental）**进行；性能很大程度上取决于**采样策略与碰撞检测的效率**。

 *大问题拆小问题*：把"从起点到终点找路"当作一个大的完整优化问题 → 采样方法把它拆分成一个一个小子问题——"这些小子问题和大问题有相同的性能指标、受同样的约束"（最终解 vs 中间一小段一小段的路径）。

- **两大基本任务**：① **exploration 探索**——把解空间的拓扑连接性信息探索出来（哪些子集能连上）；把树 / 图尽可能生长、填满解空间、探索每一个可能的角落；② **exploitation 利用**——增量式地提升解：利用 exploration 获取的信息做更好的树生长或图结构改变（修改拓扑结构、节点连到不同的边、父节点子节点重新选择）。**"不同算法本质的区别就在这两大任务的区别点"**
- **三个术语（读 paper 高频词）**：① **Probabilistic Completeness（概率完备）**——针对**可行解**：样本数趋近无穷，只要问题有解，一定（以概率一）找到可行解；② **Asymptotical (Near) Optimality（渐近最优）**——针对**最优解**：样本数趋近无穷，返回解的代价几乎必然收敛到最优；③ **Anytime（及时性）**——很快找到可行（未必最优）解，随计算资源增加逐步改进
- **发展史（讲师惊讶点）**：搜索类算法（A* 类）上世纪五六十年代就提出并广泛应用；**采样类方法只有二十来年的发展时间**——大家最熟悉的 RRT* 也只有十年左右

![Terminology 三个术语](./mpv10-sampling2/assets/mpv10-terms.png)

*课件原页：Terminology——Probabilistic Completeness（样本趋无穷时以概率一找到可行解，若存在）/ Asymptotical (Near) Optimality（样本趋无穷时返回解的代价几乎必然收敛到最优）/ Anytime（快速找到可行非最优解、随时间逐步改进）。*

![Brief History 采样算法族谱](./mpv10-sampling2/assets/mpv10-history.png)

*课件原页：Brief History——族谱：PRM 1996 TRA → RRT 1998 → RRT-connect 2000 ICRA → Visibility PRM 2000 → PRM* 2011 IJRR → RRG 2011 IJRR → **RRT* 2011 IJRR** → RRT*-Smart 2012 ICMA → RRT# 2013 ICRA → FMT* 2013 ISRR → Informed-RRT* 2014 IROS → RRTX 2014 WAFR 2015 IJRR → BIT* 2015 ICRA → LBT-RRT 2016 TRO → SST* 2016 IJRR → RABIT* 2016 ICRA → DRRT* 2017 RSS → AIT* 2020 ICRA → **GuID 2021 Arxiv** → EIT* 2022 IJRR → …*

## 找可行解：PRM 与 RRT

### ▸PRM：先建图、再查询（multi-query）

PRM 得到一个**图结构**，渐渐探索解空间的连续性——希望这个图能很好地覆盖解空间。规划过程分两部分：**learning phase（构建图）+ query phase（在图中搜索）**。四步：

- **① 采样**：在构型空间 sample $n$ 个点（可以设计不同的采样策略）；**② 碰撞检查**：去掉与 C-space 障碍物碰撞的点；**③ 连边**：对每个节点找各自邻域上的点尝试连接（local planner 出边）；**④ 边碰撞检查**：碰撞的边去掉、不碰撞的保留——得到表征构型空间连通性的 collision-free 图 → 用图搜索（A* / Dijkstra）找任意起终点路径。"这个 graph 是不是很像上节课基于栅格的图？都是图结构、节点边组成"
- **multi-query 特性**：静态地图上的静态不变 graph 可以**多次利用**——任意给定不同起终点，把起终点加到图里搜索即可。"但很多时候只需要得到一个特定的解、或地图经常变化——更希望专注找某一条特定路径，而不是整个空间连通性的图。这就是后面 RRT 算法的思想"

![PRM：Lazy collision-checking](./mpv10-sampling2/assets/mpv10-lazy.png)

*课件原页：Probabilistic Road Map——Improving efficiency：碰撞检查过程非常耗时，尤其复杂或高维环境；**Lazy collision-checking：Check collisions only if necessary**——"只当需要的时候进行碰撞检测"。*

- **Lazy collision-checking（延缓碰撞检测）**：碰撞检测是整个算法耗时的大头（尤其高维环境 / 高维构型空间）→ **postpone**：构建边时不管碰撞、全部连上 → query 时先在图上搜一条路径 → **只检查这条路径**、去掉碰撞边 → 重新搜索直到无碰撞——"图中其他我们不关心的区域，碰撞检测就可以不做了"

### ▸RRT：增量生长的树（single-query、goal-oriented）

- **算法流程**：① 增量式 sample 一个点 $x_{rand}$；② 在已有树中找最近节点 $x_{near}$；③ 从 $x_{near}$ 指向 $x_{rand}$ 方向拓展一小段（step size）得 $x_{new}$——"采的可能很远，直接连很可能碰撞，所以拓展一小段"；④ $x_{near}$–$x_{new}$ 边碰撞检测：碰撞丢弃、不碰撞则节点与边加入树；⑤ 重复直到树找到目标点
- **到达判定**：某节点与终点距离小于一定范围（如 step size）→ 尝试连接；这段 collision-free 则找到 goal——"距离比较远就不去尝试判断这条边有没有碰撞"
- **特性**："找到第一个解的效率很高、非常快——因为它不做其他任何操作，只是不停找树"；但长出来的树比较杂乱；找到第一个解后继续采样，**解还是这个解、不会变好**
- **优势与不足**：很简单、好实现；相比 PRM 更专注起点到终点那条路径（更 goal-oriented）；不足：非最优（在 paper 里被证明）、不够高效（有很大提升空间）、**在整个空间采样**（可以设计很多采样策略改进这一点）

## 找最优解：RRT* 与动态规划准则

找可行解很快、但第一个解的质量可能不高——怎么找更接近最优的解？提到最优性，先回到**动态规划（Bellman）最优性准则**的离散形式：

![Optimal Criterion：DP 函数方程](./mpv10-sampling2/assets/mpv10-criterion.png)

*课件原页：Optimal Criterion——Dynamic Programming (DP) functional equation (discrete form)：$f(j) = \min_{i\in B(j)}\{f(i) + D(i,j)\},\ j\in C\backslash\{1\}$；$B(j)$ 为 $j$ 的前驱集合、$D(i,j)$ 为状态转移代价；右侧数值例：$f(1)=0,\ f(2)=4+f(4),\ f(3)=\min\{2+f(2),1+f(1)\},\ f(4)=3+f(3)$；红字：**The DP functional equation does not constitute an algorithm!**（准则是准则、不是算法）。*

- **准则的含义**：到节点 $j$ 的最优代价 = 它所有前驱节点的最优代价 + 边代价，取最小。手推：$j$ 有前驱 $i_1, i_2$ → $f(j)=\min\{f(i_1)+D(i_1,j),\ f(i_2)+D(i_2,j)\}$；$f(i_1)$ 又回溯到它的前驱——"不停回溯到根节点，就能把 $f(j)$ 的最优值算出来"
- **为什么是准则不是算法**：成环图上这个方程一次解不出来（"情况讨论也行，但环很复杂就很费劲"）→ **通过准则设计不同的算法**来实现求最优解的过程
- **直接 DP（direct dynamic programming）**：对图中每个节点按顺序应用上述准则 → 算出每个节点的 $f$ 值；**前提 = 无环结构（层级决策）**——"很多人学动态规划接触的都是层级决策过程"；且前驱节点的 cost-to-go 必须已知（之前算过）才能算后面节点
- **motion planning 没有层级**：节点可以在任意层、前驱后继没有一层层的结构，只能通过 range query 或 K 近邻得到邻近节点——"motion planning 的图结构没有层次性，但一定成环" → 无法"对每个节点只算一次就得到最优 cost-to-go"
- **隐式图的统一视角（本讲最重要的洞察）**："基于 sampling 的或 graph search based 的方法都在图中做——它们都是一个**隐式的图**，只是一开始不知道图的连接性。**PRM 是先得到所有连接性、再在连通性图中做搜索；incremental 增量式采样（RRT 类）是边采样边做图搜索、边构建图的连通性**"——"Dijkstra 里面也都有 DP 的思想，可以深入思考一下"

RRT* = 最优性准则的两次应用
 前几步与 RRT 完全一样（sample → nearest → steer 得 $x_{new}$）。

 *① Choose parent*：通过 $x_{new}$ 做 range query 找邻域点集（$x_{near}, x_1, x_2$）→ 用最优性准则选潜在父节点：$f(x_{new}) = \min\{f(x_{near})+D, f(x_1)+D, f(x_2)+D\}$——**"RRT 是直接连最近的、最简单粗暴，只顾眼前利益；RRT* 应用准则得到一个局部最优"**。

 *② Rewire*：往树中加入新节点，相当于在解空间中获得了更多信息——"能不能改变已有树的结构、使树更好生长？"对 range query 出的每个节点检查：通过 $x_{new}$ 回根的代价是否比它现有 cost-to-go 小（例：$x_2$ 经 $x_{new}$ 的实线比原虚线短 → 把 $x_2$ 的父节点从 $x_1$ 改到 $x_{new}$）。**"rewire 是通过新节点引入的解空间新信息，改变已有树结构"**。

 两步暗含 optimality criteria 的思想。

![动图：svg-rrtstar](./mpv10-sampling2/assets/demo-shots/svg-rrtstar.png)

> 逐步演示：**Step1 与 RRT 相同的 sample/steer → Step2 range query 圈出邻域（红虚线 = RRT 的盲目最近连）→ Step3 用准则选 x_near 为父 → Step4 rewire 把 x₂ 改父到 x_new（金线）**——每加一个新节点，树就被持续优化。

动图 1 · RRT* 的 choose parent 与 rewire（对应课件 Algorithm 2 与 "Rewire to improve local optimality"）

- **可视化对比**：RRT 的树杂乱、解不随采样变好；RRT* 像迪杰斯特拉那样**扇形往外生长**——"每个节点回到根节点的代价比 RRT 扭来扭去要低"（实验室 repo 可下载运行）
- **Range 半径公式**：$\delta = \gamma\left(\dfrac{\log n}{n}\right)^{1/d}$——$\delta$ 是 steer 的距离、$n$ 是集合的势（元素个数）、$d$ 是规划维度、$\gamma$ 的取值**为了保证渐近最优性**（必须大于某个与"低维空间单位球体积"和"free space 体积估计"相关的下界）
- **工程细节（转写稿）**：没时间收敛到全局最优 → 可以给 range 设一个**常数**（比 steer distance 稍大一点点）跑，效果也不错——尤其低维（2D/3D）路径规划；**较新的文章把 $d$ 改成 $d+1$**（考虑时间维度）——感兴趣看 paper

## 十条工程技巧

![Practical implementation 前四条](./mpv10-sampling2/assets/mpv10-practical.png)

*课件原页：Practical implementation（前四条）——Bias Sampling（Sample biasing toward the goal）/ Sample Rejection（Reject samples with $g+h \gt c^*$）/ Branch-and-bound (Tree Pruning)（Prune non-promising sub trees to reduce neighbor query cost）/ Graph Sparsify（Reject samples by resolution. Introduce near optimality.）。*

| # | 技巧 | 要点（转写稿还原） |
| --- | --- | --- |
| 1 | **Bias sampling 偏置采样** | 设定概率，以一定比例**直接用目标点当 $x_{rand}$**——让树朝目标生长 |
| 2 | **Sample rejection 采样拒绝** | 拒绝某些采样：除了障碍物里的，还有——已有第一个解记其 cost 为 $c^*$；新采样点找父节点后算出"到起点代价 + heuristic 到目标的估计"（**必须 admissible：比真值小**）——若加起来已比 $c^*$ 大，**这个采样就不用加进树** |
| 3 | **Branch & bound 剪枝** | 树中某些节点的 cost-to-go + heuristic 远大于 $c^*$ → **该节点及其所有子树都砍掉**、从树结构中删去 → 避免之后采样新节点做 range query 增加复杂度；**不是一定**——"后面这些点有可能通过其他节点找到更好的解（采样还不充分），都是 trade-off" |
| 4 | **Graph sparsify 稀疏化** | 把搜索的 configuration space 按分辨率分成格子（高维格子）→ **每个格子只留一个采样点**、其他删掉 → 图稀疏、节点更少；代价：引入次优性——"结果肯定不是连续结构中最优的，只是在某个 resolution 下最优" |
| 5 | **Neighbor query** | 最近邻搜索可以是**范围查询或 K 近邻**——看数据结构哪种 query 方便；range 设某条件 / K 大于某值都能保证渐近最优；可以用**近似查询**；最常见数据结构是 **KD-tree** |
| 6 | **Range tree for different dimensions** | KD-tree 之外另一种数据结构——高维空间（五六七八维）中**每一维的 range 可能不一样**（不是统一 L2 范数的 range）→ 每维范围不一样的查询用 range tree 效率更高 |
| 7 | **Delay collision checking** | 除 PRM 的 lazy 版本外，还有一种：找潜在父节点 / rewire 节点时，**按潜在 cost-to-go（cost + heuristic）排序、从低到高检查连接**——一旦某个 collision-free 就 break、后续节点不再做碰撞检测——"影响效率挺大，特别是节点很多时不需要遍历完所有节点" |
| 8 | **Bidirectional 双向树** | 从起点和终点**各长一棵树**、中途相遇连接即得解；每棵树可用不同方法；要保证渐近最优需设计两树相互连接的策略（激进与否有影响） |
| 9 | **Conditional rewire** | rewire 和 finding parent 都有额外计算消耗 → **有了第一个解之后再进行 rewire**；找第一个解时只用 RRT（很快）→ 之后才开启 rewire |
| 10 | **Cache collision check** | 很多重复计算可以缓存——相同两节点的碰撞检测结果存下来、下次不再查；**只适用于对称 cost**（A→B 与 B→A 代价一样）；非对称代价无法这样缓存 |


这些技巧在作业里也会有些许体现。

## 加速收敛：RRT# / Informed / GUIDE

### ▸RRT#：从 exploitation 角度修 RRT* 的两个缺陷

- **缺陷 ① over-exploitation（利用过头）**：没必要 rewire 一些 non-promising 节点——已有解 $c^*$ 后，对某节点做 rewire 得到的 cost-to-go 再加 heuristic（admissible 下界）已经大于 $c^*$ → "没有必要花费计算量去改进这些节点的父节点"
- **缺陷 ② under-exploitation（利用不足）**：RRT* 的 rewire 改了某节点的父节点、其 cost-to-go 减少 → **它的邻近节点也可能通过它回根使代价减小**——这个改变应该**级联传播**继续检查下去；而 RRT* 一轮迭代做完就结束了 → 改进不充分
- **RRT#**：算法实现相对更复杂、思想就在这两点——**把计算量更 focus 在提升现有的解上 → 收敛更快**。可视化：RRT* 找到第一个解后很慢才提升解的质量；RRT# 找到第一个解后"解非常快地变成一条直线"——而它的其他节点到根节点歪歪扭扭也不操作（single query 只需要一条解，别的节点没必要花算力）

### ▸Informed RRT*：从 exploration（采样策略）角度

![Informed Sampling：全知集的三种估计](./mpv10-sampling2/assets/mpv10-informed.png)

*课件原页：Informed Sampling——Informed sets: **estimates of the omniscient set**（全知集的估计）；三种估计：Bounding boxes / Path heuristics / **L2 heuristic**；上排三图：全知集（灰）的 boundary / path / L2 三种估计对比；下排：Path biasing / Bounding box / L2 informed set 的采样分布（precision/recall 公式见页内）。*

- **全知集（omniscient set）**："真正对你解提升有作用的采样"的集合——已有解（L2 norm 作为 cost）后，只有椭圆内（去掉障碍内）的采样才是有效采样；"采到障碍里不行、采到椭圆外也没用——因为椭圆外一点到两焦点的距离之和（heuristic 下界之和）一定比当前已有解大，不可能带来更优解"
- **三种估计 + precision / recall**：bounding box（每维一个 lower/upper bound 的包围盒）、path bias（在已有解路径周围采样）、ellipse bias（起终点为焦点、当前最优解 cost 为长轴的椭圆）；precision = 估计集合中采样点真正属于全知集的占比、recall = 估计集合覆盖全知集的占比；结论：**L2 heuristic 的 informed set 的 precision 和 recall 都最高**（"其他的要么 precision 不行、要么 recall 不行"）
- **为什么直接采样而不是接受 - 拒绝（reject）**：维度高了之后效率差异巨大——bounding box 采样点落在集合里的概率 = 体积占比，"维度升到六七八维时曲线下降非常快"；"采到一个有用点所需时间"：直接采样基本是直线（维度高只是操作更多）、接受 - 拒绝需要采很多次才能采到一个有用点
- **椭圆内直接采样四步**：① 在**单位球**内均匀采样（有现成方法可搜）② **scale** 放缩（长轴短轴拉伸）③ **rotation** 旋转 ④ **translation** 平移——一个仿射变换直接落在椭圆内、**不需要拒绝**（提升效率的关键）；随解不断变好椭圆越缩越小、采样越来越 focus
- **两个问题**：① 适用范围不广——cost 是欧氏距离时非常适合；**cost 不是路径长度时 inform set 可能无法显式设计出来**；② **只有当前解变好（cost 降低）时椭圆才能收缩**——起点终点周围空旷、窄缝在远处时，初始解很长 → **"巨大无比的椭圆"** → 采到窄缝的概率很低，inform set 没什么用

### ▸GUIDE：信标双球，修 Informed 的两个问题

- **GUIDE（guided incremental local densification）**是 informed sampling 的提升，针对上面两点。做法：在已有树中找一个 **beacon（信标点）**——树中节点有 cost-to-go，加上当前已有最优解的 cost，根据这三个量设计**两个椭球（local subset）**：**椭球一**以 beacon 与**起点**为焦点、以 beacon 的 cost-to-go 为长轴；**椭球二**以 beacon 与**终点**为焦点、以（当前最优解 cost − beacon 的 cost-to-go）为长轴——在这两个椭球内采样
- **两个性质（可自证）**：local subset 是 inform set 的**子集**；local subset 的 volume 被 inform set 的 volume **bound 住**
- **为什么更好**：**即使全局最优解没有变好，新节点改进了 beacon 的 cost-to-go → 前面椭球缩小、后面椭球变大 → 把窄通道包含进采样域** → 更可能在窄缝里采出能提升当前解的点——"解还没变小的情况下 local subset 也能够变化"（修掉"只有解变好椭圆才收缩"的问题；双球聚焦也缓解了"巨大椭圆"问题）
- 实现：GUIDE 采样 vs uniform sampling 对比实验（RRT* 和 RRT# 都用了这个采样策略；绿色小球 = local subset 可视化）

## 趋势、工具箱与作业

![Development Trend](./mpv10-sampling2/assets/mpv10-trend.png)

*课件原页：Development Trend——**Sampling Strategy**（Deterministic/Random；Batch/Incremental；Informed sampling；**Learned sampling**）/ **Hybrid Exploration-Exploitation Scheme**（Introduce local optimization）/ **Apply to Kinodynamic Systems**（The original purpose——右图 kinodynamic 集群规划）；右上小图：障碍物分布热力图与 sampling heuristic 学习热力图（learned sampling）。*

- **趋势 ① 采样策略（exploration 角度、很有潜力的地方）**：确定性 / 随机采样、批次 / 增量式、用不用 inform 采样——都是提升效率的方法；特别是**基于深度学习的 learned sampling** 出现后：训练提取环境特征（"在障碍物分布的哪些地方采样才更有效、更可能落在最优解附近"）——"可能适用于比较简单的环境，环境复杂效果可能没那么好，还在发展当中"
- **趋势 ② 混合类方法（hybrid exploration-exploitation）**：树生长 / 图构建过程中**引入局部优化**——采样方法本质是探索整个完整解空间（要完整探索出来才知道最优解处于哪个拓扑下）；局部优化只 focus 某一小局部区域、对某些边做优化（把弯的边优化得更直、cost 更短）；动图展示绿边经局部优化变红边、越来越顺滑
- **趋势 ③ 应用到 kinodynamic system**：考虑整个系统的运动学与动力学约束——**"这其实是增量式采样类 RRT 算法提出来的初衷：它才是解决带有运动学约束系统的规划问题的；之后用到路径规划上才是后面的发展——这才是初衷"**（RRT 原论文正是 kinodynamic planning）
- **现成工具箱**：① **OMPL（Open Motion Planning Library）**——Rice 大学开源、ROS 里有集成、"功能非常强大非常完整，很多高效的或有名的采样算法都有实现"，有大量变种与教程可搜索学习；② **MoveIt**——"对 manipulation（机械臂类）规划的开源库"；③ 讲师实验室的 repo（本讲所有动图的来源，可下载跑一跑）
- **作业**：① 基于 MATLAB 实现 RRT；② 基于 C++ 实现 RRT*——**算法框架已 ready，需要自己实现 choose parent 和 rewire 两个关键部分**；打分：完成第一个 = pass；两个都完成 = 稍好；**优秀（excellent）= 在 C++ 基础上实现 informed RRT***；期望跑出与课件一致的可视化结果（可视化工具已写好，只需实现两个函数）
- **作业包**：`10.hw_3_updated.rar`（2022 更新版框架）——`HW Matlab` 与 `HW C++/src` 两套：C++ 侧含 map_gen（地图生成）、occ_grid（占据栅格）、path_finder（RRT* 待填）、rviz_plugins（可视化插件）、self_msgs_and_srvs（消息定义）五个包，只需补全 path_finder 中的算法
- **文献地图**：PRM（1996）→ RRT（"最初原本应用在 kinodynamic planning、后面才应用到路径规划"）→ **RRT* 2011**（"这篇里其实还有 PRM*、RRT# 这些算法都在背后"）→ RRT# 2013 → Informed RRT* 2014（很出名）→ GUIDE 2021——"欢迎大家讨论"

## 本章要点与思考题

exploration（探索解空间拓扑连接性、填满每个角落）vs exploitation（利用信息改结构、增量提解）——"不同算法本质的区别就在这两大任务的区别点"。三个术语（概率完备 / 渐近最优 / anytime）分别锚定可行解、最优解、资源换质量。

要点 2
 RRT* = DP 准则的两次应用

隐式图统一视角：PRM 先建连通性再搜索、RRT 类边采样边建图；choose parent（三候选取 min，不做"眼前最近的利益"）+ rewire（新节点的新信息改树结构）——动态规划最优性准则在"无层级但必成环"的图上的两次落地。

要点 3
 十条工程技巧是实战分水岭

偏置采样 / 采样拒绝（$g+h \gt c^*$）/ 剪枝（子树全砍）/ 稀疏化（resolution 换节点数）/ KD-tree 与 range tree / 按潜在 cost 排序延迟碰撞检查 / 双向树 / conditional rewire（第一个解后再 rewire）/ 缓存碰撞检查（对称 cost 限定）。

要点 4
 加速收敛的两条路线

exploitation：RRT# 修过度利用（non-promising 节点不 rewire）与欠利用（改进应级联传播）；exploration：Informed（全知集、L2 估计 precision/recall 双高、仿射四步直接采样）与 GUIDE（beacon 双球，解不变好也能收窄缝）。

📐 与 Course 04 / Course 05 呼应

本章与 **Course 04 老版第 3 章 / 新版第 3 章（王超群）**互补：那章讲"方法怎么做"（PRM 两阶段 / RRT* 两步 / Informed 椭圆），本章讲"为什么这么做"（DP 准则视角、隐式图统一视角、全知集理论、precision/recall）并补齐 RRT# / GUIDE 两个进阶方法。**Course 05 第 4 章学习范式**的 exploitation/exploration（RTDP 的 0.8/0.2）与本章同名概念互为照应——RL 的 exploration 是随机动作层面，本章的 exploration 是采样策略层面。第 3 章 Informed 椭圆的"8.26s → 1s"在本章获得了全知集的理论解释。

### ▸思考题

1. "DP 函数方程不构成算法"——Dijkstra 算法是如何把这条准则变成算法的？它依赖了图结构中的什么性质（非负边权 / 无层级）？
2. Range 半径 $\delta=\gamma(\log n/n)^{1/d}$ 在 $n\to\infty$ 时趋近于 0——为什么"邻域收缩"反而保证渐近最优？工程上设常数 range 破坏了理论的哪一环、为什么实践中仍然可行？
3. Sample rejection 的条件 $g+h \gt c^*$ 依赖 admissible heuristic——若 heuristic 有偏（偶尔高估），拒绝采样会破坏渐近最优性吗？给一个构造性反例。
4. RRT# 的"级联传播"（under-exploitation 修复）与 Dijkstra 的松弛传播在机制上有什么相似？为什么 RRT* 不做级联仍保证渐近最优？
5. Informed 椭圆在"cost 非路径长度"时无法显式设计——GUIDE 的信标双球是否也依赖 L2 cost？若用第 4 章的"控制能量 + 时间"复合代价，采样域应该怎么估？
6. Learned sampling 训练出"哪里更容易落在最优解附近"的 heuristic——它与本章的 admissible 拒绝准则（$g+h \gt c^*$）可以如何结合，既保持完备性又利用学到的先验？


---

# 基于优化的轨迹规划：BVP / BIVP 的解析视角与时空形变

*与第 5 章（minimum snap QP）、第 6 章（软硬约束）互补——本章从**最优性充要条件**出发：无约束情形下最优轨迹**自动是 (2s−1) 次多项式样条**，且"只给 waypoint 中间值时最优解具有超出所优化阶数的连续性"（minimum jerk 具有连续 snap、minimum snap 具有连续 pop）；由此把轨迹生成变成一个**线性方程组**（带状稀疏、线性时间复杂度）。可行性检查给出**Sturm 序列**这套"分辨率无关"的解析判根法。带约束情形退化成凸 QP（走廊 + 采样），而**时间分配是凸优化处理不了的**——最终方案是 **GCOPTER 的时空形变**：航点 + 航时作为直接自由变量（维度从 190 维压到 37 维），空间压回走廊、时间拉伸满足速度约束，毫秒级逼近十几分钟迭代出的真值。彩蛋：微分平坦的**Hopf fibration 偏航-倾斜分解**（把奇点从四个压到一个）。*

`(2s−1) 次多项式最优性` · `Sturm 序列判根` · `Hopf fibration 去奇点` · `GCOPTER 时空形变`

## 全局 vs 局部方法

基于采样 / 图搜索的算法归为**全局方法**；基于确定性优化的轨迹规划归为**局部方法**。**根本区别**："当我的计算算力付出或者说迭代次数趋于无穷大的时候，这个方法能否一定能找到全局最优解"——全局方法能，局部方法不一定（取决于问题形式与初值）。

![Global and local methods](./mpv11-optim/assets/mpv11-globallocal.png)

*课件原页：Global and local methods——左：Global Methods: Exploration and Exploitation（曲线上的 Global Minimum / Local Minimum / Initial：采样靠"探索+利用"逼近全局最优）；右：Local Methods: Deterministic Optimization（从 Initial 出发的确定性迭代）。*

讲师的区间求极小例子：采样法随机采 $x_1, x_2, \dots$、维护当前最好样本——"只要采的数量足够多，$\bar x_N$ 一定趋于 global minimum"，但"它离得近是因为你踩出来离得近，**不是因为你利用方向意图去逼近**——始终是一种非直接的方法"；局部方法给初值 $x_0$、利用一阶（梯度）信息直接更新——"七八步迭代就可以获得离局部最优足够近的解"，目的明确，但**初值依赖**（初值在这收敛到这个 local min、在那可能很快收敛到全局最优）——"最主要的原因是缺乏像全局方法那样采样和探索的过程"。为什么还要学局部方法？**"目的性很强、收敛率特别快——浮点精度 $10^{-16}$，可能迭代几次就在数值上足够逼近最优解"**。

| 维度 | 全局方法（采样 / 图搜索） | 局部方法（优化） |
| --- | --- | --- |
| 最优性 | 全局最优（渐近最优：PRM* / RRT*；固定分辨率离散 = resolution optimal） | 至少局部最优；最大缺点 = 易陷局部极小（"现在也有方法弥补：如 SDP 松弛把强非凸问题 relax 成凸问题获全局最优"） |
| 环境复杂度 | 能漂亮处理（"树林里那么多缝隙从哪个通道走"） | 依赖初值 / 前端给拓扑 |
| 接口需求 | **portable 便携**：只需布尔碰撞查询、低于一阶的邻接信息 | 需显式建模动力学 + 参数辨识（"建模不太讨好"）；需高阶信息（一二阶导甚至三阶张量导）——"要的更多，但给你的更多" |
| 维度 | 低维（2/3/4 维）性能好；**高维慢**（"维度越高需要采样的体积指数增长"） | **实时性特别高**：关节机器人 10 / 20 / 70 维都能快速收敛；凸问题收敛速率很 promising |
| 动力学约束 | **难引入**（"$\dot x = f(x,u)$ 是参数空间里体积为零的曲面——怎么有效采样曲面（高维流形）很难"） | 能处理复杂动力学约束（关节机器人 / 车 / 飞机） |
| 典型算法 | PRM / RRT* / A* 族 | **CHOMP**（多关节机器人）、无人车 **DDP / iLQR**、无人机基于 **flatness** 的轨迹优化、一般机器人 **MPC** 做运动规划 |


结合方式："工程里经常用一种 **decoupled 的方式**：把轨迹规划分成前端（搜索低维拓扑路径 / 可行域）+ 后端（在里面做优化）——**把来自环境的复杂度和来自动力学的复杂度分而治之**（hierarchical 方法）"；文献里也有在线调用两种方法的尝试，但"难以避免两种方法共同的缺点"。

## 微分平坦：几何直观与奇点分析

![Differential flatness 定义](./mpv11-optim/assets/mpv11-flat.png)

*课件原页：Differential flatness——系统 $\dot x = f(x) + g(x)u$；若存在 $z\in\mathbb R^m$（**flat output 平坦输出**）使 $x = \Psi_x(z, \dot z, \dots, z^{(s-1)})$、$u = \Psi_u(\dots)$，则系统 differentially flat；红字：**Differential flatness eliminates differential constraints**（底部：约束曲面被 ψₓ/ψᵤ 拉平成平直的 z 空间）。*

### ▸几何直观："把约束曲面碾平"

- $x$、$u$、$\dot x$ 构成像空间；微分约束使系统轨迹只能在低维**超曲面**上滑动、不能偏离；平坦变换 = "寻找一个平直的平面（$z$ 所在平面，维度与曲面一致）——**flat 就是把曲面碾平拉平、把曲面所在的坐标系变成一个平直的坐标系**"
- $z$ 的轨迹在平直空间**无约束自由移动**时，对应的 $x$ 一定在微分约束超曲面上滑动；"微分平坦可以把微分约束消除掉——把约束曲面拉平、使你感觉不到约束的存在 → 规划时不用考虑动力学、直接优化 $z$；$z$ 的轨迹只要足够顺滑（导数存在且连续），还原出的 $x, u$ 一定满足 ODE"
- **适用范围（转写稿新内容）**：四旋翼桨朝向平行 → 微分平坦；高速飞行风阻不可忽略 → 只要风阻与速度成**线性关系（linear drag）**仍平坦；六桨八桨 → 平坦；桨叶有倾角（非平行）→ 满足一定输入秩条件也平坦
- **为什么本讲的模型更讲究**：已有文献多数不考虑风阻——"哪怕飞 100m/s 匀速也没有水平阻力，推力只需抵消重力——不科学（没有风阻做功耗散）"；实际飞过无人机都知道"飞得越快（哪怕匀速）倾角越大——需要部分推力水平分量抵消风阻"；且风阻不一定线性（吹风实测或数值模拟，可能二次 / 非线性）→ 要把**任意风阻关系**引入动力学

### ▸偏航角的五种定义与奇点个数（转写稿精华）

- **数学底线**：姿态所在的球（SO(3)）"没有办法不引入奇点把它拉平"——奇点不可避免，但**个数与偏航角的定义息息相关**
- ① **欧拉角 ZXY 转序**：偏航为零且滚转 ±90° 时 $\Psi_x/\Psi_u$ 出现除以零——歧义点、灵敏度无穷大；② **ZYX 转序**（minimum snap 经典文献所用）：pitch ±90° 时奇点；③ **机体 x 轴投影到水平面与惯性系 x 轴的夹角**：x 朝上 / 朝下时投影成为一个点而不是向量——**定义上就具有歧义性**；④ 第三种 + 线性风阻：不仅偏航为零、roll 与 pitch ±90° 也各有奇点 → **四个歧义点**
- ⑤ **两次旋转分解：先偏航角、再倾斜角（tilt 角 = 机体 z 轴与竖直方向夹角）**——四元数里通过 **Hopf fibration** 分解：偏航四元数 $q_\psi = (\cos\frac\psi2, 0, 0, \sin\frac\psi2)^{\mathrm T}$、倾斜四元数 $q_\zeta = \frac{1}{\sqrt{2(1+\mathfrak z_3)}}(1+\mathfrak z_3, -\mathfrak z_2, \mathfrak z_1, 0)^{\mathrm T}$（课件原式）——**"tilt 旋转对惯性 Z 轴没有分量"** → 这种定义**只有一个奇点**：无人机倒转 180°、机身 z 轴 upside down 完全沿重力方向时
- ⑥ **SE(3) 几何控制器的收敛性证明通常不覆盖整个姿态空间**——机体倒转 180°、z 轴朝下时也有控制上无法收敛的奇点（对应 2010 年 CDC 会议论文的分析）
- **结论**：采用（第五种）定义方式并让姿态奇点与控制奇点**重合**——不考虑风阻时只有一个奇点。"总理念：利用 flatness 工具避免处理微分等式约束——用得好有前提：① 考虑更精细的动力学（高速 + 风阻，模型与实际更匹配）② 奇点个数尽可能降低"

![Hopf fibration 偏航-倾斜分解](./mpv11-optim/assets/mpv11-hopf.png)

*课件原页：Multicopter dynamics and differential flatness——yaw rotation quaternion $q_\psi$ 与 tilt rotation quaternion $q_\zeta$（1/√(2(1+𝔷₃))(1+𝔷₃, −𝔷₂, 𝔷₁, 0)ᵀ）；**"The tilt rotation has no component for inertial Z axis, since it is decomposed using Hopf fibration"**；姿态四元数 $q = q_\zeta \otimes q_\psi$ 展开式 → $R = \mathcal R_{quat}(q)$ 唯一确定；四元数乘积 / 逆 / 旋转矩阵公式详见 Vince《Quaternions for Computer Graphics》。*

- **动力学方程（带风阻完整模型，四条）**：① $\dot r = v$；② 牛顿方程 $m\dot v = -mg\,e_3 + R f e_3 + R\,D\,c(R^{\mathrm T}v)$——风阻项：惯性速度转机体系取负（空气相对机体速度）→ 乘非线性比例函数 $c(\cdot)$（可吹风实测）→ 三轴阻力系数对角阵 $D$ → 转回惯性系（"牛顿方程描述惯性系受力、惯性系下才没有科里奥利这种奇怪的东西"）；③ $\dot R = R\omega^\wedge$（hat 矩阵 = 叉乘的反对称矩阵形式）；④ 欧拉方程 + 修正项 $J\dot\omega + \omega\times J\omega = \tau - A\omega - B(R^{\mathrm T}v)$（A = 转动空气阻尼、B = 平动导致机体两侧不平衡力矩——"飞机不是在真空中转动"；参数可拟合 / 系统辨识 / 吹风）
- **平坦变换推导链（转写稿逐条）**：位置速度直接取 → 牛顿方程左右乘机体 x / y 轴（$R^{\mathrm T}R = I$ 消掉 $f$）→ 得到与 $z_B$ 垂直的向量（"xB、yB 都垂直于它 + xByBzB 互相垂直 → 该向量平行于 zB"；方向判定：悬停时只剩 $-g e_3$ → 抵抗重力的只有推力 → **与 zB 同向**）→ $z_B = \text{normalize}(\cdot)$ → $z_B$ 点乘牛顿方程得推力 $f$ → 偏航四元数 × 倾斜四元数得姿态 → $\omega^\wedge = R^{\mathrm T}\dot R$（vee map）→ 对 $z_B$ 解析式求微分（链式法则，用到 **D_N = normalize 函数的雅可比**）→ $\omega$、$\dot\omega$（用 $r$ 四阶导、$\psi$ 二阶导）→ 欧拉方程得 $\tau$
- **$\Psi_x/\Psi_u$ 的形态**：不是 "$x^2+2x-1$" 式的显式代数表达式——"由代数过程**递归描述**"（推导中所有标红公式就是它的具体代数过程）
- **压缩 / 解压视角**：tracking 时用 $z$ 在任意时刻的各阶导直接调用 $\Psi_x/\Psi_u$ 得到 $x/u$ 给控制器——"$x, u$ 维度很高但 $z$ 四维就够了；解析算得很快"；规划-控制闭环：位置控制器（反馈 + **前馈**下一时刻的 v、a）→ 微分平坦在每个 control loop 解析算出 desired tilt 角给姿态控制器；"**把性质利用好可以把求解速度至少提高十倍还不止**"
- **样条参数化平坦输出的四大好处**：① 连续性（零阶一二阶导存在且连续）可快速解析确定；② 闭式导数（多项式 / sin / cos / $e^x$）→ 各阶导很快算出；③ **三维空间解耦**——每维独立样条参数（x 三次、y 五次、ψ 二次都可以）；④ 样条稳定高效求值被研究透彻、不怕数值问题

## 无约束情形：BVP / BIVP 与最优性条件

**General formulation（但 hard）**：$\min \int_0^T \|\frac{d^s z}{dt^s}\|^2_W\,dt + \rho_T$，s.t. 自由空间 $F$ 与 $g_D(\Psi_x(\cdot), \Psi_u(\cdot), t) \le 0$（state/input 约束经平坦变换等价到 $z$ 上——"速度不超 5m/s、倾斜角不超 15°、torque 不超某值都可以放进去"）+ 边界条件。**为什么加 $\rho_T$**：rest-to-rest（初末 PVAJ 全零）+ 最小化能量 → $t\to\infty$ 时能量趋零（轨迹躺平）→ 必须让轨迹在有限时间执行完（$\rho_T = 100\times t$，或"$T\neq 10s$ 则无穷"的硬形式）。**为什么 hard**：① $F$ 的拓扑组合爆炸（"从这点到那点最短走哪条拓扑路径？"）② $g_D$ 任意非光滑非凸非线性 ③ $\rho_T$ 的形式本身也是难点。

- **minimum jerk vs minimum snap 的定性功能**：minimum jerk → 角速度与位置的 jerk 直接相关 → 滚转速率尽可能小 → **机载相机视角稳定、缓解云台增稳压力**、也缓解 thrust；minimum snap → 在力矩和推力的**电机层面节约能量**——"两者分别具有不同的定性功能"
- **无约束情形的充要条件（课件红字结论）**："The boundary-intermediate value problem (BIVP) is often adopted by waypoint-based planners. Our optimality conditions show the solution with **waypoint-only intermediate conditions** is: a spline with piecewise 5 degree polynomials with **continuous snap** when s≤3 (minimum jerk trajectory)；a spline with piecewise 7 degree polynomials with **continuous pop** when s≤4 (minimum snap trajectory)"——见 BIVP 页

![BIVP 与连续性结论](./mpv11-optim/assets/mpv11-bivp.png)

*课件原页：Boundary-intermediate value problem (BIVP)——$\min\int_0^{t_M}\dot z(t)^{\mathrm T}W\dot z(t)\,dt$；Boundary value（边界：$z^{[s-1]}$ 在 $t_0, t_M$ 给定）+ Intermediate value（中间值：$z^{[d_i-1]}(t_i)=\bar z_i$）；右侧导数阶梯：Position → Velocity → Acceleration → Jerk → Snap → Crackle → Pop；红字结论：**waypoint-only 中间条件下最优解为分段五次多项式样条且 snap 连续（s≤3，minimum jerk）／分段七次多项式样条且 pop 连续（s≤4，minimum snap）**。论文：Wang et al., Geometrically Constrained Trajectory Optimization for Multicopters, TRO 2022。*

- **导数命名**：零阶 position、一阶 velocity、二阶 acceleration、三阶 **jerk**、四阶 **snap**、五阶 **crackle**、六阶 **pop**
- **中间值为什么宽松**："中间值不像边界条件那么严苛——边界值一定要指定 0 到 s−1 阶导；中间值可以只指定 0 到 d−1 阶（d 可以比 s 小），放松高阶导让优化自己决定"
- **"超出所优化阶数的连续性"（转写稿讲透）**：以 jerk 为输入做 minimum jerk，但最优轨迹却具有**连续的 snap**——"输入量的连续性以及输入量导数存在性都得到保证"；minimum snap 轨迹在节点上具有 **continuous to pop**；"用 QP 优化迭代出来 vs 用最优性条件构建出来——两者一模一样"
- **更高阶没必要**："能不能用 n=8 的样条但 s=3？可以——你会发现 $t^6$ 到 $t^8$ 的系数全都是零，最优解一定是五次多项式"（**用多项式参数化是因为最优性条件告诉我们，不是习惯**）
- **BIVP 解法 = 线性方程组**：每段写 $(2s-1)$ 次多项式 → 按"过哪个 waypoint、具有什么速度、哪一阶导连续"逐条写线性约束 → $Mc = b$ → "对 M 求逆解出 c——**不需要做优化、甚至都没算 cost**"；方程组是**带状稀疏**的 → 带状矩阵 PLU 分解 → **线性时间复杂度**（"m 段轨迹、计算时间是 m 的常量倍数"）
- **时间轴用相对时间**："10⁵ 段每段 1 秒：全局时间线最后时刻是 10⁵ 秒 → 矩阵元素巨大、不利于数值稳定性；每段从零开始则不随段数增多变大"（与第 5 章转写稿的推荐一致）
- **BVP 特例与 motion primitive**：去掉中间值（只指定初始末尾 PVA，s=3）→ 五次多项式 6×6 线性系统 $c = F^{-1}d$；**无人机接球例子**："不知道接球的最佳轨迹、不想费时优化 → 按抛物线与推力构建末端 PVA → 不管约束先生成一大堆 BVP 解（10⁴ 个：50% 撞障碍、25% 违反动力学、剩 25% 挑能量最好的执行）——motion primitive 做 motion planning = 生成大量边界值问题的解、逐个 check、可行里挑最好"；**多段 BVP 平滑折线角**：连接点指定同一速度（a 可给零）→ "不断解 BVP 把直线 pass 的 corner 变顺滑"；**合流范德蒙德矩阵（confluent Vandermonde matrix）解析逆**（2021 ICRA）：逆的元素"要么是常量、要么是 T 的几次方分之一"——T 再小直接离线算系数、在线代入不引起数值误差（"T≠0 永远可逆"）→ primitive 生成从 10⁴ 个/秒提到 10⁵ 个/秒甚至更多（Bry 2015 抓球嵌入式场景同样受益）

## 可行性检查：从采样到 Sturm 序列

"怎么知道一个 primitive 伸出来可不可行——有没有撞圆柱障碍、有没有超速度？"**连续时间约束**是指"轨迹在 $0$ 到大 $T$ 任意时刻都满足，而不是在一些离散的点"。把轨迹代入多元多项式形式的约束（如 $\|\dot p\|^2 \le v_{\max}^2$、离障碍距离平方 $\ge r^2$）→ 得到关于 $t$ 的**单元多项式 $g(t)$**——"多项式轨迹可不可行 ⇔ $g(t)$ 在区间上有没有根"（两端代值 + 中间判根）。四种方法对比：

| 方法 | 做法 | 优缺点（转写稿） |
| --- | --- | --- |
| ① 离散采样 | 按时间分辨率采样检查 | ✗ 分辨率低 → false negative（"低分辨率没采到的点刚好超出约束"）；分辨率高 → 计算太多；✓ 灵活（适用任意形式约束） |
| ② 递归二分（Bry 2015） | 用上界 $\\|\dot p\\|_{\max}^2 \le \sum_i \max_t \|\dot p_i\|^2$（三轴分开查：三次多项式求导得二次、**有解析解**）→ 超界即不可行；未超则二分区间、上界随 $T\to 0$ 收紧 | ✓ 比采样快；✗ 需要范数形式上界、对一般多元多项式不适合；仅限 degree ≤5；递归有分辨率、有些 case 判不了 |
| ③ 直接求极值（extreme value） | $\\|\dot p\\|$ 对 $t$ 求导、解多项式取最大值 | ✓ 对所有场景有效、效率稳定、不涉及递归；✗ 阶数高时需数值迭代（TRO 那篇绕过但只对特定场景有效） |
| ④ **Sturm 序列** | 判 $g(t)$ 在区间内根的个数 | ✓ **解析、纯代数运算、分辨率无关**（"轨迹分辨率很低时计算时间保持很低"；阶次提高到 7 / 17 次也保持很低的开销） |


![Sturm Sequence 判根算例](./mpv11-optim/assets/mpv11-sturm.png)

*课件原页：How to check feasibility of primitives——Sturm Sequence：$g_0(t) = g(t)$、$g_1(t) = \dot g(t)$、$g_{i+1}(t) = -Rem(g_{i-1}, g_i)(t)$（多项式欧几里得除法余项取负——**Pure algebraic operations**）；Example：$g(t) = 18t - 27t^2 + 10t^3 - t^4$；$t=1$ 时序列 −56.00, 106.00, −36.75, 24.00, −5.69 → **sign variation number = 4**；$t=7$ → 0 → **4 − 0 = 4 roots in (−1, 7)**（因式分解验证 $t=0,1,3,6$ 恰好四根）。论文：Wang et al., Alternating Minimization Based Trajectory Generation for Quadrotor Aggressive Flight, RAL 2020。*

- **Sturm 序列构造**：$g_0 = g$、$g_1 = \dot g$、$g_{k+1} = -\text{rem}(g_{k-1}, g_k)$——"余项次数一定比除数小一阶" → 序列有限（总有一次降到常数）
- **根计数规则**：$V(t)$ = 把 $t$ 代入序列后的**符号跳变次数**（"零的符号不确定 → 把零元素直接删除再统计"）；**区间内实根个数 = $V(T) - V(0)$**
- **算例**（课件）：$g(t)$ 在 $[-1, 7]$——构造序列到 $g_5$（常数）；$V(-1) = 4$、$V(7) = 0$ → 4 个根；"全程没有关注因式分解、每个过程都有解析表达式、做得很快"
- **为什么重要**："非凸优化问题的解的存在性是不知道的——必须有一个严谨完备的 feasibility checker 告诉你解是否满足连续时间约束"；应用：RRT 的 state-to-state 连接、motion primitive、CMU 用 motion primitive 图搜索"让无人机在树林里飞十几米每秒"、corridor 里判轨迹是否躺在安全球体 / 安全多面体里

## 层级式方法：RRT* + BIVP 及其局限

**waypoint 怎么定**：先用 RRT*（全局方法）找较短的前端路径 → 路径上取关键 waypoint（可用 **Douglas-Peucker 线段简化算法**把 RRT 的很多线段简化成几个 waypoint）→ 调 BIVP 生成轨迹。**中间撞了怎么办**："minimum snap 只保证经过的 waypoint 无碰 → 把 pass 中间的位置点当新 waypoint 加入 → 轨迹更贴合 free pass、更安全"（与第 9 章二分插点一致）。

![层级式方法的安全问题](./mpv11-optim/assets/mpv11-safety.png)

*课件原页：Safety issue in hierarchical approach——蓝色地图中 pass（黑线）与优化轨迹（红线）穿入障碍（红叉）——**Ask: How to Ensure Collision-Free Trajectories?**（层级式"前端 pass + 后端 BIVP"只保证经过 waypoint 无碰，中间段可能撞）。*

- **RRT* + BIVP（Bry, IJRR 2015）**：采用 unconstrained QP formulation 的层级式思路——RRT* 的低维 pass 决定后端优化的 waypoint 选取；"在不那么稠密的环境达到很顺滑的飞行效果"；当时用闭式解、"效率没有用最优性条件构造解的方法快，但速度都是一样的"；对比 kinodynamic RRT*（搜的时间不够长、最优性不好、速度慢）→ **RRT* + BIVP 更快、质量更高**；recursive check 轨迹 safety、不断加 waypoint
- **局限 ① 拐角慢**：障碍多时加更多 waypoint、轨迹要很贴合原折角 pass 才安全 → "无人机因动力学限制非得在拐角的地方飞得比较慢才能保证安全 → 不能飞得很顺滑"
- **局限 ② 准静态假设（quasi-static）**："无人机飞得足够慢时可以在任何位置悬停、以无穷精度跟踪 pass、和 pass 贴得足够近——但 quasi-static 假设需要无人机开始末尾的速度加速度高低阶量都等于零（**rest-to-rest trajectory**）——只能适用于 rest-to-rest"；"如果轨迹有初速度、无人机没办法达到准静态 → 算法一定收敛到 infeasible 的轨迹"——**"需要进一步探索基于优化的办法显式优化 waypoint"**

## 带约束情形：凸简化与 GCOPTER 时空形变

### ▸凸简化四步

- **为什么 constrained case 困难**：① 复杂 configuration space（拓扑组合爆炸）② 一般的 state/input 约束 ③ 时间与空间形状都要优化 ④ **没有 BIVP 那样的最优性条件**（有约束问题没有"最优参数化是 (2s−1) 次多项式"的结论）⑤ actuator limit 非凸 ⑥ free region 高度复杂
- **四个化简**：① 有约束下也只优化多项式样条（"在多项式优化里找最好的"）；② **时间分配固定**（time allocation：各段几分之几给常量）；③ 动力学只管幅值（速度模、加速度幅值；角速率推力底层约束先不管）；④ **提取关心的空间、使每段轨迹的安全区域是凸的**（局部凸 safe region）

### ▸凸 formulation：走廊 + 采样约束

![Convex formulation](./mpv11-optim/assets/mpv11-convex.png)

*课件原页：Convex formulation——Quadratic Objective with Linear Constraints：给定首尾相接的凸多面体走廊（$Ax \le b$），轨迹分段约束在对应多面体内；cost = 各段 $\ddot p$（或更高阶导）范数平方积分累加 + 段间连续性约束 + 边界值约束——**与 BIVP 的关键不同：没有 waypoint 约束（p 点本身是优化变量）**，多的是每段的安全性线性不等式约束。*

- **安全性约束怎么做**：总时间固定（1s / 2s / 1s）→ 对 $p_i(t)$ **采样**（第一段 6 个样、第二段 8 个、第三段 6 个）→ 每个采样点 $A_i\,p_i(t_j) \le b_i$；"采样越密约束越稠密——工程上每 0.1s 或 0.01s 采一个样，轨迹几乎完全处于对应凸多面体内" → 标准 QP
- **代价函数推导**：多项式求 q 阶导（snap）→ 系数卷积 → 定积分 → 每段能量 = 系数的**二次型**（$Q_i$ 对称）；等式约束 = 系数求导 + 边界条件分离成矩阵（绝对 / 相对时间戳皆可）
- **凸优化复习**：凸函数（两点连线中点函数值 ≤ 连线值；线性函数 convex 但非 strict）；凸集；**等式约束必须线性**（"$h(x)$ 非线性则等式约束的集合不是凸的"）；谱系 LP → QP（**P 必须半正定**：$p = -1$ 时 $\frac12 x^2$ 倒扣、非凸）→ QCQP（每个 $P_i$ 半正定）→ **SOCP 二阶锥**（"$\|x_2\|_2 \le x_1$ 的形状：截面是圆、绕轴旋转成冰淇淋甜筒 ice cream cone / Lorentz cone"；**LP/QP/QCQP 都可变换成 SOCP**）；求解器：**Mosek**（轨迹规划里最有名 / 效率最高的之一）、CVX、**GLPK**（LP 高效稳定开源）
- **归一化（Normalization，课件原页）**：**时间**——"Some very small time durations may break the generation entirely. Scale short time durations to a normal number [1,10]" + 分段归一化公式（$(t - T_{i-1})/(T_i - T_{i-1})$）+ **Use relative timeline!**；**空间**——"waypoints with x = 1000m → Consider solve a tiny problem (**a sandbox**), and re-scale the solution back"（10⁵ 偏置量影响数值）；红字：**"These two operations highly increase the numerical stability in practice."**——"很多凸优化不是 scale invariant：同一问题缩放 100 倍 / 1000 倍效率不一样"
- **工程流程**：三维地图栅格化 → 栅格里搜 flight corridor（长方体 = 凸多面体特例）→ 走廊狭窄 → **扩大长方体、重叠区尽可能大** → 走廊上 QP 优化；动力学约束：对 $\dot p$ 求导得速度 → "不超 ±v_max 也是线性不等式、类似长方体" → 速度加速度三轴幅值都线性处理

### ▸时间分配：凸优化处理不了的软肋

- **时间给错的两种灾难**：给 0.1s 飞一米（限速 1m/s）→ **无可行解**；给太保守（各段 5 秒）→ "飞出很扭曲的轨迹"——"凸优化处理不了时间分配的问题，而时间分配显著影响最终轨迹质量"
- **corridor 比 waypoint 容错高**：不做 waypoint 间精确分配、只分配各长方体间的时间——初值 1s/2s/1s 但中间实际只需 1s → "通过调节左右两侧的 waypoint 让中间时间分配更合理 → 更顺滑的轨迹"；**但有上限**：第二段给 0.1s、corridor 间最短距离一米、限速 1m/s → "waypoint 卡在 gap 两侧——flight corridor 规划对 time allocation 有一个上限"
- **梯形速度曲线**：waypoint 距离拉直 → 最大加速 → 匀速 → 减速，梯形面积 = 距离 → 解析获得各段时间——"只能获得比较好的相对时间分配；总时间（5 秒还是 10 秒好）在凸优化框架里没有好办法"

### ▸GCOPTER：时空形变（Spatial-Temporal Deformation）

![Spatial-temporal deformation 与 GCOPTER](./mpv11-optim/assets/mpv11-gcopter.png)

*课件原页：Spatial-temporal deformation——general formulation（$\min\int v^{\mathrm T}Wv + \rho(T)$，s.t. $G \preceq 0$、$z \in \mathcal F$、边界条件）+ 右图：**Safe Flight Corridor $\mathcal F$** 的多面体版（K pieces + 航点 $q_i$ + 段时间 $T_i$）与球体版；开源：github.com/ZJU-FAST-Lab/GCOPTER。*

![动图：svg-deform](./mpv11-optim/assets/demo-shots/svg-deform.png)

> 时空形变的直观版：**空间形变（约束违背的梯度把航点压回凸多面体）+ 时间形变（违反速度约束的段在时间上被拉伸）**——航点 q 与航时 T 直接作为优化变量，"时间和空间上的自由度都很重要"。

动图 1 · GCOPTER 的时空形变（对应课件 Spatial-temporal deformation）

- **新参数化**：给定航点位置序列 $q$ 与各段时间 $t$ → 由 BIVP 最优性条件唯一决定轨迹——"轨迹被航点序列向量和航点时间序列向量决定"（对比传统：$p(t)$ 被系数矩阵和时间决定）；**"多项式系数缺乏物理直观性"** → 直接调整 q 与 t
- **时间形变**：$T$ 是轨迹参数的直接自由变量 → "通过约束违背对时间的梯度把段时间拉伸（1s→2s），满足速度约束"；**空间形变**：段超出凸多面体 → "约束违背对航点有往凸多面体内部压紧的推力（梯度）→ 轨迹从不安全到安全的形变"
- **维度优势**：10 段五次多项式三维 = 180 个系数 + 10 个时间 = 190 维；航点 + 航时参数化 = 9 航点 × 3 + 10 = **37 维**——"维度降低可以提高求解速率，差几个量级"
- **性能**："粉红色 = 十个通用求解器十几分钟迭代出的真值（ground truth）；蓝色 = 毫秒级算出的解——速度一直顶到 $v_{max}$、速度加速曲线都和真值贴得最紧；其他方法缺乏时间上的显式优化或自由度不够直接、混合连续性较低 → 不光滑、没有有效利用时间自由度"；多面体 / 球 / 长方体走廊都行——"很紧凑的 corridor 里以很短时间达到 $v_{max}$、保持最大速度匀速飞行、到终点才把速度降为零"
- **姿态约束进 $g_D$**：$g_D$ 经 $\Psi_x/\Psi_u$ 变成关于平坦输出有限阶导数的约束 → 只优化平坦输出，让姿态约束使轨迹**自动调整飞行姿态钻过很窄的缝**、同时满足角速率与推力约束——"时间和空间上的自由度都很重要"

## 作业与本章要点

作业：三维 minimum jerk 轨迹生成（BIVP 线性方程组）
 输入：初始 / 末尾时刻的位置、速度、加速度（六个三维向量）+ $m$ 段轨迹、$m-1$ 个中间 waypoint（严格经过）+ 每段时长（常量向量）。

 要求：**利用 BIVP 最优性条件构建 $Mc = b$ 线性方程组** → 调用 **Eigen** 求解器 → 由边界条件 $b$ 解出多项式系数矩阵 $c$。

 **关键：M 矩阵怎么写**——最优性条件给出的高阶连续性："minimum jerk 在每个 waypoint 上不仅需要经过位置的约束，还需要**左右两端的位置、速度、加速度、jerk 的连续性**"——把中间连续性 + 边界条件全部写完 → 得到方阵 → 调 Eigen 求解。

无约束时最优轨迹自动是 (2s−1) 次多项式样条；waypoint-only 中间值下 minimum jerk 具有连续 snap、minimum snap 具有连续 pop（"超出所优化阶数的连续性"）；更高阶的系数全为零——"用多项式参数化是最优性条件告诉我们的，不是习惯"。

要点 2
 轨迹生成变成解线性方程组

BIVP → $Mc = b$（带状稀疏 → PLU → 线性时间复杂度；"不需要做优化、甚至没算 cost"）；BVP 特例的合流范德蒙德矩阵有解析逆（T 任意小不爆数值）→ primitive 生成快一个量级；时间轴用相对时间。

要点 3
 Sturm 序列：分辨率无关的可行性检查

轨迹可行性 ⇔ 约束多项式 $g(t)$ 在区间内无根；$V(T) - V(0)$ = 根个数，纯代数运算；对比采样（false negative）/ 递归二分（仅范数上界 + degree≤5）/ 直接求极值（高阶需数值迭代）。

要点 4
 从凸简化到时空形变

凸简化四步（多项式 / 时间固定 / 只管幅值 / 局部凸走廊）→ 走廊采样 QP（无 waypoint 约束）→ 归一化（relative timeline + 沙盘缩放）→ 时间分配是凸优化软肋 → GCOPTER 时空形变（航点+航时 37 维、双梯度形变、毫秒级贴真值）；微分平坦的 Hopf fibration 分解把奇点压到一个。

📐 与前面章节的呼应

本章与 **第 5 章（minimum snap）**互补：那章从 QP / 闭式解的优化视角讲"怎么解"，本章从最优性充要条件讲"解为什么长这样"（(2s−1) 次多项式、continuous snap/pop——第 5 章的"光滑 vs 连续"与阶数公式在此获得理论根基）。与 **第 6 章**互补：走廊 + 采样 QP 的凸简化完全一致，本章补齐了 Sturm 序列可行性检查与 GCOPTER 时空形变（第 6 章的"时间分配三法"在凸优化框架下被证明不够、引出航时直接优化）。与 **第 9 章**呼应：层级式的"插点"策略在本章获得准静态假设的局限分析。与 **第 3 章 / 第 10 章**呼应：RRT* + BIVP（Bry 2015）正是"全局前端 + 优化后端"的代表作；本章开头"全局 vs 局部"的对比表也与第 10 章 exploration/exploitation 形成另一组平行视角。

### ▸思考题

1. "waypoint-only 中间值下 minimum jerk 具有连续 snap"——用 (2s−d−1) 次连续可微的公式解释：为什么中间约束越少（d_i 越小），最优解在节点处反而越光滑？
2. 合流范德蒙德矩阵的解析逆让 BVP 对任意小 T 数值稳定——它与第 5 章"每段归一化到 [0,1]"两种手段分别在哪一步消除病态？能否同时使用？
3. Sturm 序列判根要求区间端点 $g(t)\neq 0$——如果轨迹恰好起止于约束边界（$g=0$），应该如何处理零元素与端点？（提示：零元素删除规则 + 区间微扩）
4. 层级式方法的准静态假设只在 rest-to-rest 成立——带初速的接球场景里，"前端 pass + 后端优化"应该怎么改造才不收敛到 infeasible 轨迹？
5. 凸走廊 QP 中"每 0.01s 采一个样约束轨迹在多面体内"仍是采样式保证——为什么本章不直接用 Sturm 序列判走廊约束的可行性？两种保证的差别在哪里？
6. GCOPTER 把航点 + 航时作为直接自由变量（37 维 vs 190 维）——维度降低为什么能差几个数量级的求解速率？航时作为自由变量后，梯形速度曲线初始化还需要吗？


---

# 模型预测控制 MPC：从反应式与最优控制到 MPCC 全谱系

*上一章末端"轨迹跟踪"留了个尾巴：执行有误差、环境有扰动，怎么把轨迹"贴"住？本章给出控制侧的完整答案——**反应式控制**不用建模但短视、**最优控制**看得远但开环怕扰动，**MPC 把两者优点合起来**：用模型预测未来、滚动时域在线求解、误差自动反馈。内容依次铺开：**线性 MPC**（batch 解 $\boldsymbol z^\star=-H^{-1}F^T\boldsymbol x_0$ 是线性状态反馈、稀疏 non-condensed、动态规划 LQR 与 Riccati 方程、延迟系统改写初值）、**有约束 → QP** 与求解器生态、**显式 MPC**（mpQP 分区查表但区域数指数爆炸）、**LTV / 非线性 MPC**（泰勒线性化 + 离散化、chicken-egg 与 warm-start）、**tube MPC**（外环名义规划 + 内环反馈拉回 tube——本章动图）、**hybrid MPC**（大 M 法 / 互补约束处理档位等逻辑量），最后到主讲自己的 **CMPCC**：跟踪误差与跟踪进度的权衡 + 走廊"桶"约束，QP 5 ms 内在线求解，抗风抗敲打。*

`滚动时域` · `LQR = 特殊 MPC（Riccati）` · `显式 MPC 分区查表` · `tube MPC 抗扰` · `MPCC 进度权衡`

## 反应式控制 vs 最优控制：为什么需要 MPC

承接第 11 章微分平坦：**理想情况下**从轨迹上取出任意时刻的加速度，反算期望推力 → 推力方向平行于机体系 $z_B$ 得期望姿态的 $z$ 轴分量 → 结合期望偏航恢复完整姿态 → 油门曲线把推力换算成油门，连同姿态一起发给飞控（姿态控制模式），轨迹跟踪完成。**但现实中**油门曲线不准确、飞控姿态控制有误差、环境有风扰——实际轨迹总会偏离期望轨迹。控制问题由此产生：怎么修正这个偏差？

### ▸反应式控制（Reactive / Feedback / 比例控制）

最直观的策略：把实际的位置速度与期望做差，乘一个**控制增益**（control gains）再加负号，叠加到期望推力上。调好参数后大部分情况能应付轨迹跟踪；需要大姿态机动时把飞控设成角速度控制模式、给姿态环再加一层反馈（感兴趣可看 minimum snap 论文后面的 trajectory following control 一节）。

- **优点**：① 设计容易、**不需要建模**；② 能考虑并修正控制误差（反馈闭环）
- **缺点 ①**：复杂系统（如足式机器人）很难构建直观的反馈控制律
- **缺点 ②**：增益需**人工调节整定**——"调过 PID 的同学应该清楚，调参是一件比较费劲的事儿"
- **缺点 ③**：多输入多输出系统的动力学与约束**耦合**——自动驾驶里横向、纵向分开控制（"向左偏就右打舵、慢了就加速"）忽视了二者耦合，达不到想要的控制效果
- **缺点 ④（最重要）**：**无法考虑未来**——开车时前面要转弯会提前打舵、看到红灯会提前刹车；反应式控制只看当前误差，"是非常短视的，并不会考虑当前的控制策略对未来的控制效果有什么影响"

### ▸最优控制：建模、预测与优化

最优控制回答的问题是"**怎样获得最佳的控制策略**"。要看当前控制对未来影响，就得先**建模**——系统表示为微分方程 $\dot{\boldsymbol x} = f_c(\boldsymbol x, \boldsymbol u)$ 或离散形式 $\boldsymbol x_{k+1} = f_d(\boldsymbol x_k, \boldsymbol u_k)$；给定初始状态与未来一系列输入，即可**预测**未来一系列时刻的状态。讲师给了自动驾驶中最常用的**运动学自行车模型**（把汽车看成只有前后两个轮子的"自行车"）：

![Kinematic Bicycle Model](./mpv12-mpc2/assets/p05-05.png)

*课件原页：Optimal Control——模型 $\dot{\boldsymbol x} = f_c(\boldsymbol x,\boldsymbol u)$ / $\boldsymbol x_{k+1} = f_d(\boldsymbol x_k,\boldsymbol u_k)$；Kinematic Bicycle Model：状态 $\begin{bmatrix}p_x & p_y & \phi & v\end{bmatrix}^T$（后轮位置、车辆朝向、后轮速度），输入 $\begin{bmatrix}a & \delta\end{bmatrix}^T$（纵向加速度、前轮转角），$\dot p_x = v\cos\phi$、$\dot p_y = v\sin\phi$、$\dot\phi = \frac{v}{L}\tan\delta$、$\dot v = a$；右图 ICR 几何：前后轮垂线交点即旋转中心，$R = L/\tan\delta$，$\omega = v/R$。（自行车模型还有各种变体：状态取质心位置、考虑动力学与侧滑的模型更复杂。）*

**目标函数**描述对未来状态的期望：跟踪车道线则 tracking error 尽量小；再加正则项 $\rho\,\delta^2$——"我们不希望汽车的油门和打脚频繁剧烈变化，这能提高乘客的舒适程度以及车辆的可操纵性"。每一时刻的代价称 **stage cost**，末端时刻称 **terminal cost**——"通常为了一些稳定性和收敛性的需要，terminal cost 会和 stage cost 有一些不同"（例如末端系数增大，让车辆在轨迹末端停靠在车道线上；末端状态可给定也可自由）。**约束**三类：等式约束（状态转移方程本身，或指定末端 / 任意时刻状态）；**box constraints**——状态与输入的上下界（发动机限制加速度、道路限速、前轮打角范围）；以及具体问题具体的约束——避障要求车辆距圆柱中心 $\ge R_{\text{车}} + r_s$（安全半径），或用第 11 章讲过的**首尾相连凸面体**把机器人约束在安全区域内。

![Difficulties of Open-Loop Optimal Control](./mpv12-mpc2/assets/p09-09.png)

*课件原页：Difficulties of (Open-Loop) Optimal Control——模型不准确（model errors accumulate over time）、最优序列 $\boldsymbol z^\star$ 无法被精确执行、长任务时域使问题 intractable、外部扰动；下方 ideally / Really 双曲线示意误差随时间积累。*

| 开环最优控制的四大困难 | 讲师的解释 |
| --- | --- |
| 模型通常不准确（模型失配） | 四轮车靠差速器分配左右轮转速、并非两轮自行车；高速转弯轮胎与地面侧滑——"模型误差随着时间的积累不断放大" |
| 最优控制序列 $\boldsymbol z^\star$ 不能被准确执行 | 前轮打角、加速度都不可能完美执行，总会有偏差 |
| 长时间任务使优化规模很大 | 无人赛车绕赛道几圈（赛道形状各异）、无人机电力巡检——"这种大规模的问题很难求解" |
| 外部扰动 | 开环控制：汽车过减速带速度突降、无人机飞行时刻受到风扰 |


一句话总结本节

反应式控制**有反馈但不看未来**，最优控制**看未来但没有反馈**——"有没有一种控制策略能够兼具反应式控制和最优控制的优点呢？这就是模型预测控制（MPC）"。

## MPC：定义、滚动时域与设计参数

> **Use a dynamical model of the process to predict its future evolution and choose the best control action.**（用被控对象的动力学模型预测其未来演化，并选择最佳的控制动作。）——课件定义

**Use a dynamical model of the process to predict its future evolution and choose the best control action.**（用被控对象的动力学模型预测其未来演化，并选择最佳的控制动作。）——课件定义

**

- **滚动时域（Receding Horizon）框架**：每个时刻求解未来 $N$ 步的优化问题 → 只执行第一步控制量 → 状态更新后重新求解——"rolling / receding horizon"（课件用 Liniger 2015 年 1:43 RC 模型赛车自动竞速的动画演示该循环）
- **其他名称**：Open Loop Optimal Feedback / Reactive Scheduling / **Receding Horizon Control**
- **三大优点（课件 p13）**：① 考虑未来（虽是有限的未来）；② 考虑误差（每步用真实状态热启动重新优化 = 隐式反馈）；③ 减小问题规模（solver 通常以上一拍解 warm-start）

![Brief History of MPC](./mpv12-mpc2/assets/p14-14.png)

*课件原页：Brief History of MPC——1970-2000 过程控制 → 线性 MPC（也含部分非线性）；2001-2010 汽车控制 → 显式 / 混合 MPC；>2005 航空航天与无人机 → 线性时变 MPC；>2005 ICT（无线网络 / 云）→ 分布式 / 去中心化 MPC；>2010 能源 / 金融 / 汽车 / 水务 → 随机 MPC；>2010 工业生产 → 面向 MPC 的嵌入式优化求解器；今天 → 机器学习数据驱动 MPC。*

### ▸MPC 设计的四大参数（课件 p16-19）

| 参数 | Trade-off 与要点 |
| --- | --- |
| 预测模型 | 模型族选择的 trade-off：**精度 vs 简洁**（运动学自行车模型 vs 带侧偏的动力学模型 vs 全姿态四旋翼）——"简单模型好解但不像、复杂模型准但难解" |
| 目标函数 | 按需求变化：最小化对参考轨迹的偏离（reference tracking）/ 最大化界内的前进进程（竞速）；各项权重矩阵调节偏好 |
| 预测时域 $N$ | **计算负载 vs 递归可行性**（recursive feasibility）：短时域计算量小但短视、潜在不安全；**在预测时域末端附加终端约束可保证递归可行性** |
| 终端约束等 | terminal cost / terminal constraint 的设计服务于稳定性与收敛性（与 stage cost 形式相同但系数增大是常见做法） |


建议先修：最优控制与凸优化的相关知识——"不过没有学过也没关系，我在涉及到相关内容的时候都会有所提及"。

## 线性 MPC：batch 解、动态规划 LQR 与延迟系统

### ▸预测方程与二次型代价

线性系统状态方程可写成矩阵形式 $\boldsymbol x_{k+1} = A\boldsymbol x_k + B\boldsymbol u_k$、$\boldsymbol y_k = C\boldsymbol x_k$（"没学过线性系统的话，可以认为状态方程能写成这种矩阵形式的就是线性系统"）。由初始状态与未来输入可以**解析地**推出任意时刻的状态：


把未来 $N$ 个时刻的状态、输入分别堆成向量，前向仿真就是一个**矩阵方程**：


二次型（quadratic）代价：$P, Q, R$ 为对称正定矩阵（"这样才能保证问题是有解"）；因为系统是线性的，**对状态 $\boldsymbol x$ 二次型的代价，代入预测方程后对优化变量 $\boldsymbol u$ 也是二次型**。把 $\boldsymbol x_1,\dots,\boldsymbol x_N$ 用 $\boldsymbol x_0$ 与 $\boldsymbol z = \begin{bmatrix}\boldsymbol u_0 & \cdots & \boldsymbol u_{N-1}\end{bmatrix}^T$ 替换、整理，得到最终形式（**condensed / 稠密显式**）：


### ▸无约束解析解：MPC 竟是线性状态反馈

对 $\boldsymbol z$ 求导、令梯度为零，$H$ 正定保证可逆，得 **batch solution**：


![Batch solution 与 Bellman 最优性原则](./mpv12-mpc2/assets/p25-25.png)

*课件原页：MPC and LQR——batch 解 $\boldsymbol z^\star = -H^{-1}F^T\boldsymbol x_0$ 解析但需要对大稠密矩阵 $H$ 求逆（$O(n^3)$）；Dynamic programming LQR 利用问题的序列化结构；下方引 Bellman 最优性原则原文："An optimal policy has the property that, regardless of the decisions taken to enter a particular state, the remaining decisions made for leaving that stage must constitute an optimal policy."（不论先前决策如何到达某状态，离开该状态的剩余决策必构成最优策略。）*

- **关键观察**：最优控制量与初始状态成**线性关系**——"无约束线性 MPC + 二次型目标函数 = 一个线性状态反馈，只是这个反馈系数是根据我们的模型计算得到的反馈系数"
- **稠密 vs 稀疏（non-condensed）**：稠密形式的 $H$ 是稠密矩阵；**稀疏形式**把未来 $N$ 步的状态和输入**拼在一起**做优化变量 → 二次项矩阵变成**块对角稀疏阵**，可设计线性复杂度求解法（OSQP 就利用这种结构），代价是引入状态转移方程等式约束——"无约束情形基本不用；有约束时稀疏形式可能解得更快，虽然变量和约束更多，但矩阵变稀疏了"

### ▸动态规划 LQR：Riccati 方程

batch 解需要对大稠密矩阵求逆（$O(n^3)$，问题规模大时算力吃不消）。动态规划利用问题的**序列化结构**：由 Bellman 原则，把大问题拆成一系列**尾部子问题**、从后往前递归。已知 $\boldsymbol x_{N-1}$ 时，$G_{N-1}(\boldsymbol u_{N-1})$ = immediate cost + cost-to-go，是关于 $\boldsymbol u_{N-1}$ 的二次型 → 求导零点得 $\boldsymbol u_{N-1}^\star = K\,\boldsymbol x_{N-1}$（线性！且 $K$ 只与模型参数有关）→ 回代后尾部子问题的最优值又是 $\boldsymbol x_{N-1}$ 的二次型——"咱们对照一下，问题变得熟悉起来了吧"，原矩阵 $P$ 位置换成那一串，递推到底就得到著名的**（离散代数）黎卡提方程**：

![Dynamic programming LQR 与 Riccati 方程](./mpv12-mpc2/assets/p28-28.png)

*课件原页：Dynamic programming LQR 递推——$J_N^\star(\boldsymbol x_N) = \boldsymbol x_N^T P \boldsymbol x_N$ 起步，$\boldsymbol u_{N-1}^\star(\boldsymbol x_{N-1}) = K\boldsymbol x_{N-1}$（$K = -(B^TPB+R)^{-1}B^TP\,A$），$P$ 迭代向前拓展尾部子问题，最终得 **Algebraic Riccati Equation**：$P = A^T P A + Q - A^T P B (B^T P B + R)^{-1} B^T P A$；最后执行第一步 $\boldsymbol u_0^\star(\boldsymbol x_0) = K\boldsymbol x_0$。*

- **复杂度**：DP-LQR 对预测时长 $N$ **线性**——比 batch 解的矩阵求逆是大提升
- **LQR 就是特殊的 MPC**：① LQR 通常求 $P$ 的**稳态解**（$N\to\infty$）= **无限时域**，MPC 是**有限时域**；② LQR **不能施加约束**（只能执行时加饱和函数），MPC 通过在优化里加约束通用得多；③ LQR 目标函数形式固定（Linear Quadratic Regulator 名字里写死了"线性二次型"），MPC 还能处理非线性模型、各种约束与各种目标函数

### ▸带延迟的系统：改写初值即可

![Linear MPC with Delays](./mpv12-mpc2/assets/p30-30.png)

*课件原页：Linear MPC with Delays——$\boldsymbol x(t+1) = A\boldsymbol x(t) + B\boldsymbol u(t-\tau)$（输入延迟链示意）；delay-free 改写 $\bar{\boldsymbol x}_0 = \boldsymbol x(t+\tau) \approx A^{\tau}\boldsymbol x(t) + \sum_{j=0}^{\tau-1} A^{\tau-1-j} B\,\boldsymbol u(t-j)$（只依赖当前状态与**过去输入**）；必须 $N \ge \tau$；$\bar{\boldsymbol x}(t+\tau)$ 可用更复杂模型（ODE 数值解）计算。*

- **为什么机器人常见**：执行器是机械系统、响应都有延迟——"踩油门，汽车不可能马上加速"
- **处理思路**：当前输入要到 $\tau$ 之后才反映到状态上；定义 $\tau$ 时刻后的状态 $\bar{\boldsymbol x}_0$（只与当前状态和过去 $\tau$ 段输入有关）→ 用它替代 $\boldsymbol x_0$，"问题又变得熟悉了——和没有延迟完全一样"
- **两个注意点**：预测时域必须 $N \gt \tau$（否则系统不可控）；推算 $\bar{\boldsymbol x}_0$ 这步只有正向计算、**不必用预测模型**，可以用更精确的模型（直接对微分方程数值求解）——此法适用于各种 MPC，不只是线性

## 有约束线性 MPC 与显式 MPC

### ▸有约束 → 凸二次规划（QP）

输入 / 状态的上下界（box constraints）、凸面体走廊等都是**线性不等式约束**；目标二次型 + 线性约束 = **QP**——"一类非常常见、也是最基础的优化问题，解法非常成熟"：


- **没必要自写求解器**：非商用 **OOQP、OSQP、qpOASES、ECOS**（SOCP）；商用 **GUROBI、MOSEK**（支持 LP / QP / SOCP / SDP / MIP 等）——"QP 都可以转化成一个 SOCP（二阶锥规划）"
- **有约束线性 MPC 推不出解析解**，只能用 QP 求解器**在线计算**——那么能不能离线把解全算好、在线只查表？这就是显式 MPC

### ▸显式 MPC：多参数二次规划（mpQP）

思路：初始状态 $\boldsymbol x_0$ 不是决策变量而是**参数**——按 $\boldsymbol x_0$ 落在不同区间，**提前离线算好**每个区间对应的 QP 解，在线**查表**即可。讲师给了一个"初中数学就能理解"的一维例子：

![Explicit MPC 一维例子与 KKT 条件](./mpv12-mpc2/assets/p33-33.png)

*课件原页：Explicit MPC Example——$J^\star(x) = \min_z \frac{1}{2}z^2$ s.t. $z \le 1+3x$（$x$ 是参数）：$x \gt -\frac{1}{3}$ 时约束不起作用 $z^\star = 0$；$x \le -\frac{1}{3}$ 时取不到极值点、解落在边界 $z^\star = 1+3x$——解分两段；右侧 $z^\star(x)$ 折线图。KKT 四条件（对 $z$ 求导为零 / 互补松弛 $\lambda(z-3x-1)=0$ / 对偶可行 $\lambda \ge 0$ / 主问题可行）从第二项入手分 $\lambda = 0$ 或 $z-3x-1=0$ 两支讨论——可证明**严格凸 QP 的多参数规划解是连续分段仿射（piecewise affine）的**。（出处 Borrelli, Bemporad & Morari《Predictive Control for Linear and Hybrid Systems》。）*

- **不等式约束为什么麻烦**：等式约束可用拉格朗日乘子直接对 $z$ 与 $\lambda$ 求极值；不等式约束必须上 **KKT 条件**（"凸优化中非常重要的知识"）分情况讨论
- **致命弱点（课件 p34）**：分区个数与有效约束的组合数呈**指数增长**——问题规模一大，存储区间的内存与在线查找区间的时间都变得不可接受——"这就是为什么显式 MPC 多用于自动化控制领域，在机器人领域很少使用"

## 线性时变 MPC 与非线性 MPC

- **线性时变（LTV）**：$\boldsymbol x_{k+1} = A_k(t)\,\boldsymbol x_k + B_k(t)\,\boldsymbol u_k$——矩阵随时间变化。**航天推动其发展**："火箭动力就是典型的线性时变系统——随着升空燃料不断减少，质量不断变化，系统模型在不断变化"
- **非线性模型**：状态转移方程写不成 $A\boldsymbol x + B\boldsymbol u$，只能写成非线性函数 $\dot{\boldsymbol x} = f(\boldsymbol x, \boldsymbol u)$（自行车模型就是非线性：一串三角函数）
- **桥梁：一阶泰勒展开线性化**——在 $(\bar{\boldsymbol x}, \bar{\boldsymbol u})$ 处展开：


每次展开点不同 → $A_c, B_c, \boldsymbol g_c$ 不断变化 → 得到 **LTV 模型**。再对线性化的微分方程做**离散化**（前向欧拉：导数变差商）：


![自行车模型的线性化与离散化](./mpv12-mpc2/assets/p38-38.png)

*课件原页：Linearization and discretization——自行车模型四方程（$\dot p_x = v\cos\phi$ 等）在 $(\bar v, \bar\phi)$ 处展开成线性化方程组（如 $\dot p_x = \bar v\cos\bar\phi + \cos\bar\phi\,(v-\bar v) - \bar v\sin\bar\phi\,(\phi-\bar\phi)$），整理成矩阵形式 $\dot{\boldsymbol x} = A_c\boldsymbol x + B_c\boldsymbol u + \boldsymbol g_c$（线性化余项 $\boldsymbol g_c = \begin{bmatrix}\bar v\bar\phi\sin\bar\phi & -\bar v\bar\phi\cos\bar\phi & \frac{\bar v}{L}\tan\bar\delta & 0\end{bmatrix}^T$），随后前向欧拉离散化。*

- **目标函数照旧**：最小化跟踪误差 + 输入变化率惩罚；**增广模型（augmented model）**顺带一提——把状态和输入都当新状态、**输入的变化量**当新输入，"对输入变化量设计 cost 和施加约束都更方便，这种手段用得比较多"
- **约束照旧**：状态 / 输入上下界都是线性 → 组成 QP → 交给求解器在线求解

### ▸先有鸡还是先有蛋（chicken-or-egg）

![Linearization at which point?](./mpv12-mpc2/assets/p41-41.png)

*课件原页：Linearization at which point? The chicken or the egg——线性化点应与最优解越接近越好（误差越小），"可如果已经知道了最优解，那还线性化干嘛呢？"；工程技巧：① 按先验知识给定（直接从参考轨迹取点）② **warm-start**：拿上次求解的结果 $\boldsymbol u_{k-1}^\star, \boldsymbol x_{k-1}^\star$ 作为这次线性化的展开点。*

要不要直接解非线性 MPC？
 *NMPC 对应的优化问题是非线性规划 NLP*（模型、目标、约束都可能是非线性的）——"求解 NLP 远比 QP 困难，且容易陷入局部极小；QP 是凸问题，找到一个局部解它就是全局最优解"。尽管如此，配合特化求解器与启发式初始化，非线性 MPC 使用仍然非常广泛：常见方法 *SQP（序列二次规划）*、*内点法*；嵌入式求解器如 *FORCES Pro*（MATLAB C 代码生成器——写 MATLAB、选嵌入式平台即可生成 C 代码；商用但有 academic license）。另外复杂模型的参数可能未知——*系统辨识*：多数时候不做结构辨识、只做参数辨识（无人机质量、转动惯量、油门曲线），但精确辨识仍困难，且 NMPC 无法保证可行性与稳定性（"求着求着突然无解也是有可能的"）——由此引出 tube MPC。

## tube MPC 与 hybrid MPC

### ▸tube MPC：外环规划 + 内环反馈

NMPC 两大软肋（辨识难、可行性与稳定性无保证）催生了 **tube MPC**。课件引文：*"an ancillary feedback controller is designed to keep the actual state within an invariant 'tube' around a nominal trajectory computed neglecting disturbances"*（设计辅助反馈控制器，使真实状态保持在忽略扰动算出的名义轨迹附近的一个不变"管道"内）。

- **结构**：上层 MPC 用**名义模型**（nominal model）求解、输出**名义状态**——"它并不会直接输入到系统中；这个 MPC 与其说是个控制器，不如说应该把它看作一个**规划器**"；底层接**反应式控制器**，把真实状态拉回名义状态附近的 tube 内
- **天然抗扰**：内外环都用**真实系统的状态观测**——这也是它抵抗扰动能力强的原因；tube MPC 常用于**鲁棒控制**
- **自动驾驶实例**：自行车模型的输入是后轮加速度，但真实汽车的输入是油门刹车踏板——简化版自行车模型可看作 tube MPC 的名义模型；因此自动驾驶汽车普遍"上层 MPC + 后接速度闭环 PID 控制器"

![Tube MPC 三积分模型](./mpv12-mpc2/assets/p44-44.png)

*课件原页：Tube MPC——Example: three order integral model（三积分模型）：把 **jerk（加加速度）**当输入，一次积分得加速度、二次积分得速度、三次积分得位置，状态转移矩阵是一个非常简单的线性模型（$T_s$ 矩阵幂）；求出的 PVAJ 并非真实控制量而是名义状态；右图结构：**外环**（Optimization + Nominal Model 3rd integral）→ **内环**（feedback controller PID + Real system）+ disturbances。*

![动图：svg-tube](./mpv12-mpc2/assets/demo-shots/svg-tube.png)

> tube MPC 的直观版：**外环 MPC 沿名义模型滚动规划名义轨迹（蓝）与不变 tube 安全域 → 扰动把真实状态（橙）推离 → 内环反馈控制器把真实状态拉回 tube 内 → 滚动继续**。"tube"就是围绕名义轨迹、真实状态始终被约束在里面的那根"管道"。

动图 · tube MPC 外环规划 / 内环拉回（对应课件 Tube MPC 与三积分模型）

### ▸hybrid MPC：逻辑量怎么办

前面所有模型的状态与输入都是**连续物理量**（速度、打角、推力……），但很多对象含**不连续的逻辑量**——典型如汽车档位（R / N / 1 / 2 / 3…）：连续系统状态转移由微分 / 差分方程描述，hybrid 系统的状态转移则按**有限状态机**切换；不等式约束也变成逻辑约束。这类"连续动态 + 逻辑变量 / 约束"的系统称**混合逻辑动态系统（Mixed Logical Dynamical, MLD）**——通常做法：**把逻辑关系转化为混合整数线性不等式**（可用 MOSEK / Gurobi 等支持混合整数规划的求解器求解）。

弹球例子与大 M 法（课件 p47）
 小球自由落体、触地反弹、速度按比率 $\alpha$ 衰减：$y_{k+1} = y_k + v_k t_s$；$y \gt 0 \rightarrow v_{k+1} = v_k - g t_s$（自由落体）；$y \le 0 \rightarrow v_{k+1} = -(1-\alpha)v_k$（反弹）。引入 0-1 变量 $\delta$（1 = 发生碰撞反弹），用**大 M 法**把"高度是否大于零"的逻辑写成线性不等式：
 $$-M\delta \le y \le M(1-\delta)$$
 （$\delta = 0$：$y \ge 0$，右端 $\le M$ 因 $M$ 极大显然成立；$\delta = 1$：$y \le 0$，左端 $-M$ 显然成立。）两种速度转移方程同理：
 $$-M\delta \le v_{k+1} - v_k + g t_s \le M\delta, \qquad -M(1-\delta) \le v_{k+1} + (1-\alpha)v_k \le M(1-\delta)$$
 理论上任何逻辑关系都能用引入逻辑变量的方式处理。

**特殊逻辑关系可以不引入整数变量**——无人机用绳子悬挂重物：一般绳拉紧、对重物按牛顿第二定律列方程 $-\boldsymbol T\boldsymbol q = m_L\ddot{\boldsymbol p}_L + m_L g\,\boldsymbol e_3$（$\boldsymbol q$ 为无人机相对重物的方向）；但绳子松弛（$\|\boldsymbol p_L - \boldsymbol p_U\| \lt l_0$）时拉力为零。这一"或者拉紧方程成立、或者拉力为零"的逻辑可写成**互补约束（complementarity constraints）**：


![MLD 系统与互补约束](./mpv12-mpc2/assets/p48-48.png)

*课件原页：Mixed Logical Dynamical (MLD) system——逻辑关系转混合整数线性不等式；MLD 模型可用混合整数规划求解 MPC / 验证 / 状态估计 / 故障检测；与其他混合动态系统类（如 Linear Complementarity (LC) systems）有等价关系；右图无人机吊重物的互补约束（$-\boldsymbol T\boldsymbol q = m_L\ddot{\boldsymbol p}_L + m_L g\boldsymbol e_3$，红线 $\boldsymbol T(l-l_0)=0$）——不需要整数变量、可在连续空间求解，但互补约束本身是非凸的强约束。*

## MPCC：轮廓控制与 CMPCC

**Model Predictive Contouring Control（MPCC，模型预测轮廓控制）**最早出现在小型赛车（1:43 RC 模型赛车自动竞速，Liniger et al. 2015）的工作中；主讲人把它应用到了**无人机的抗扰动鲁棒飞行**。核心思想是一个此前所有方法都没有的**新权衡**：把"最小化跟踪误差"与"最大化跟踪进度"放在一起优化。

- **假想小球**：参考轨迹（如全局优化得到）上假想有一个小球在运动，无人机跟踪这个小球。若小球按参考轨迹预定速度运动 → 退化为纯粹的 reference tracking
- **MPCC 的不同**：**小球沿轨迹的速度也是决策变量**，代表跟踪进度的快慢——小球跑得比预定快 = 进度快（这是我们希望的），但太快无人机跟不上 → 需要权衡
- **CMPCC 四大设计（Ji et al., ISER 2020）**：① 权衡跟踪精度与前进进度；② **末端速度约束**保证 recursive feasibility（"末端速度要小于参考轨迹上的速度"）；③ 用 tube MPC 框架天然抵抗外部扰动；④ **安全飞行走廊**（首尾相连凸面体）生成避障安全约束——最终问题转化成 **QP，5 ms 内在线求解**，完全满足实时性

![CMPCC 四大设计要点](./mpv12-mpc2/assets/p50-50.png)

*课件原页：CMPCC——Trade off tracking accuracy and travelling progress / Terminal speed constraints guarantee feasibility / Naturally resist external disturbances / Corridor constraints guarantee safety / QP formulation with less than **5ms** onboard solving time；右图蓝线（正常飞行）与红线（受扰后自动调节跟踪进度绕回走廊）。（J. Ji, J. Xu, et al., "CMPCC: Corridor-based model predictive contouring control for aggressive drone flight," ISER 2020。）*

### ▸问题的构建（课件 p51-52）

名义模型沿用**三积分模型**（tube MPC 框架）：状态 12 维 $\boldsymbol x(k) = \begin{bmatrix}x & v_x & a_x & y & v_y & a_y & z & v_z & a_z & \theta & v_\theta & a_\theta\end{bmatrix}^T$，输入 4 维 $\boldsymbol u(k) = \begin{bmatrix}j_x & j_y & j_z & j_\theta\end{bmatrix}^T$。其中 $\theta$ 就是**跟踪进度变量**（"假想小球在参考轨迹上跑到了哪里"），$v_\theta, a_\theta$ 是它的一阶二阶导。设参考轨迹 $\boldsymbol p(\theta)$（一般是多项式描述），$\boldsymbol p_\mu(\theta(k))$ 即小球在 $\mu$ 轴上的位置，代价函数：


- **非线性从哪来**：名义模型是线性的，但 $\boldsymbol p(\theta)$ 是 $\theta$ 的多项式（非线性）→ 目标函数展开后非线性 → 用第 ⑤ 节的线性化方法把非线性 MPC 转成 **LTV MPC** 求解
- **安全约束的小技巧**：不直接"把点约束在凸面体内"——优化时点在两个凸面体之间跑，难以确定归属哪个。做法：取参考轨迹**速度方向的法面**与凸面体相交得到一个"框"，再把框沿速度方向向外拉成一个**棱柱形的"桶"**——桶是若干平面相交的结果，**纯线性约束**，用它近似凸面体约束

![CMPCC 接触扰动实验](./mpv12-mpc2/assets/p53-53.png)

*课件原页：Contact disturbance——飞行中人拿棍子敲打无人机测试抗扰；图例：Global reference trajectory（全局参考轨迹）/ CMPCC trajectory（蓝）/ Polyhedron shaped flight corridor（凸多面体走廊）/ Polygon tube（多边形"桶"）；右侧 ESDF 地图着色。被敲打时系统**自动调节跟踪进度**恢复贴线。*

![CMPCC 风扰对照实验](./mpv12-mpc2/assets/p55-55.png)

*课件原页：Wind disturbance——风扇强风对照实验：**No CMPCC planner**（普通反应式控制器）在强风吹动下直接撞上障碍物（Hit the Obstacle）；**CMPCC planner** 在强风前**自适应减小跟踪进度**、绕开障碍（Resist the wind influence）。*

## 作业与要点

![Assignment](./mpv12-mpc2/assets/p57-57.png)

*课件原页：Assignment——① C++ 实现跟踪参考轨迹的 MPC；② C++ 实现带延迟的 MPC；③ C++ 实现 MPCC（optional）。框架已备好，只需补 MPC problem formulation 的关键代码。*

作业：mpc-car（12-5mpc-car-homework.zip）
 用 *C++ 实现 MPC 小车轨迹跟踪*。① 纯跟踪任务：参考轨迹匀速运行；② 考虑延迟的情况（"其实就很简单了"——按第 ③ 节改写初值即可）；③ 尝试实现 MPCC：让跟踪进度 $\theta$ 自适应调整。三题对应**及格 / 良好 / 优秀**。"不熟悉编程的同学不用担心：大部分功能性代码、求解器调用接口都写好了，只需要补充关键部分的代码"——比如几个矩阵要填，第一行会给范例（稀疏矩阵每个库不太一样），照着填完后面的即可。目的是**熟悉 MPC 的实践**。

反应式有反馈不看未来（短视）、最优控制看未来没反馈（开环怕扰动、模型失配误差随时间放大）；MPC 用模型预测未来 + 每步用真实状态重新优化 = 滚动时域，兼具二者优点，另有两 names：Receding Horizon Control / Open Loop Optimal Feedback。

要点 2
 线性 MPC 的三种解法

batch 解 $\boldsymbol z^\star = -H^{-1}F^T\boldsymbol x_0$（稠密 $H$ 求逆 $O(n^3)$，且揭示 MPC 本质是线性状态反馈）；稀疏 non-condensed（块对角、引入转移方程约束，有约束时可能更快）；动态规划 LQR（Bellman 原则 + Riccati 方程，对 $N$ 线性）。LQR = 无限时域、无约束、目标固定的特殊 MPC。

要点 3
 有约束 → QP 生态与显式 MPC

二次目标 + 线性约束 = QP：OOQP / OSQP / qpOASES / ECOS（开源），GUROBI / MOSEK（商用，LP→MIP 通吃）；显式 MPC 用 mpQP 离线分区（KKT 分支 → 连续分段仿射解）、在线查表，但区域数随有效约束组合**指数增长** → 机器人领域少用。

要点 4
 非线性 MPC 的三板斧

泰勒线性化 → LTV 模型 + 前向欧拉离散化（"很多线性时变模型都是非线性模型线性化得到的"）；chicken-egg 用先验取点 / warm-start 化解；直接解 NLP 用 SQP / 内点法 / FORCES Pro，但辨识难、可行性与稳定性无保证。

要点 5
 tube MPC：上层是规划器

名义模型（三积分：jerk 输入三次积分）滚动规划 + 辅助反馈控制器把真实状态约束在名义轨迹附近的不变 tube 内；内外环都用真实状态观测 → 天然抗扰；自动驾驶"自行车模型名义 MPC + 速度闭环 PID"即此结构。hybrid 系统用大 M 法转混合整数线性不等式，特殊逻辑（吊重物）可写互补约束免整数变量。

要点 6
 MPCC：把"进度"变成决策变量

跟踪误差 $- q\cdot v_\theta$（进度奖励）同框权衡，$\theta$ 及其导数进状态；CMPCC = 权衡 + 末端速度约束保 recursive feasibility + tube 抗扰 + 走廊"桶"线性约束，QP 5 ms 在线求解；风扰实验：普通反应式撞障碍、CMPCC 提前减小进度绕开。

📐 与 Course 04（老版）对照

老版第 8 章（赖叔朋）同样讲 MPC，但只覆盖"是什么 + 滚动时域 + 代价与约束设计 + 调参"的基础块。本讲是特邀完整版：从反应式 vs 最优控制的动机出发，一路铺到 LQR / 显式 / LTV / 非线性 / tube / hybrid / MPCC 全谱系，并落到真实求解器生态（qpOASES、OSQP、FORCES Pro）与主讲自己的 CMPCC 无人机实验。学完本章回头再看老版第 8 章，会有"提纲挈领"之感；而老版第 8 章的参数整定细节，又恰好补上本讲"工程实现"的空白。与第 11 章呼应：MPCC 的"末端速度约束保证 recursive feasibility"、走廊桶约束，正是该章凸走廊思想的控制侧复用；tube MPC 的"名义模型规划 + 反馈执行"分层，也与第 6 章"规划-控制分工"一脉相承。

### ▸思考题

1. 无约束线性 MPC 的 batch 解 $\boldsymbol z^\star = -H^{-1}F^T\boldsymbol x_0$ 表明最优控制量与初始状态成线性关系——$H$ 正定在此扮演什么角色？若目标函数改为一次型（线性规划），"线性状态反馈"的解释还成立吗？
2. 动态规划 LQR 对预测时长 $N$ 线性复杂度、batch 解是 $O(n^3)$——但 LQR 通常求的是 $P$ 的稳态解（$N \to \infty$）。"无限时域 + 离线迭代 Riccati、在线只乘一个 $K$"与"有限时域 + 在线求解"各自牺牲了什么？
3. 延迟系统的处理是"用 $\bar{\boldsymbol x}_0 = \boldsymbol x(t+\tau)$ 替换初值"——为什么这步可以（也应该）用比预测模型更精确的模型？若 $\tau$ 大于预测时域 $N$ 会发生什么？
4. 显式 MPC 的区域个数随有效约束组合指数增长——对 12 维状态、几十条约束的无人机问题还能用吗？什么条件下（状态维数 / 约束数 / 采样率）值得用空间换时间？
5. tube MPC 的内环只需"把真实状态拉回 tube 内"而不需要最优——这与 MPCC 实验"被棍子敲打后自动调节跟踪进度"中外环的作用如何分工？如果把内环 PID 换成另一个 MPC 会怎样？
6. MPCC 把跟踪进度 $v_\theta$ 带负号放进目标函数——进度奖励太大会发生什么（无人机跟不上小球）？末端速度约束为什么能保证 recursive feasibility？


---

# 集群机器人运动规划：从 MAPF、VO 到编队的五条技术路线

*单机会了，一群怎么办？本章一次性铺开集群规划的**五条路线**：① **MAPF 多智能体路径搜索**——把环境抽象成图，从 push-and-swap 规则法、HCA* 优先级法、$O(V^k)$ 状态空间爆炸，一路到**工业级最优算法 CBS**（约束树二分支）与其有界次优版 **ECBS**（碰撞启发 + focal search）；② **速度障碍物 VO**——游戏引擎里两万五千个智能体的秘密：速度空间的"障碍扇形"、RVO 各担一半责任消除震荡、ORCA 半平面交 + 线性规划（本章动图：VO vs RVO）；③ **Flocking**——分离 / 对齐 / 汇聚三力合成，像鸟群一样飞但参数敏感；④ **基于轨迹规划的集群**——把"期望"写成数学：无限避碰约束的时间采样 vs Bézier 凸包两法、SCP / penalty / "只优化一次 + safety check"的工程框架；⑤ **Formation 编队**——图拉普拉斯矩阵、共识控制、势场与虚拟结构、以及 Sim(3) 不变的"果冻队形"过窄缝。*

`CBS 约束树` · `VO→RVO→ORCA` · `SCP 凸化迭代` · `图拉普拉斯编队` · `Sim(3) 果冻队形`

## MAPF · 上：问题定义与朴素解法

**Multi-Agent Path Finding（MAPF，多智能体路径搜索）**把规划问题抽象成**图搜索**：在一个 graph 上为多个智能体生成互不碰撞的路径。典型场景的共同特点是**运动模式与可运行空间由人为预先给定**——室内仓储物流（机器人只能沿固定方向执行固定运动）、机场管理、列车运行时刻表构造——"每一个节点在一个固定的 graph 上的运动模式"抽象出来就是 MAPF。

- **问题形式**：图 $\mathcal G$（顶点 = 允许位置、边 = 可直接转移）；$k$ 个 agent $a_1 \dots a_k$ 各有起点 $s_i$ 与目标点 $g_i$；为每个 agent 找一条避开障碍物、避开其他 agent 的 path，并**最小化所有 agent 的 travel times 之和**（注意是 times 复数——通常每步转移是"一个单位消耗"，是 int；若边长长短短如列车时刻表则变 double，按实际问题定）
- **允许的动作 actions**：move（每动作周期从一格移到邻居格）与 wait（原地等一个周期）——两种动作各消耗一个单位 cost
- **两大挑战**：efficiency（花多少计算资源能搜出满足要求的路径）+ optimality（搜出的总 cost 要尽可能小）
- **两类冲突（冲突 = 碰撞）**：**顶点冲突**——两个 agent 同一时刻进同一节点；**边冲突**——两个 agent 同一时刻沿同一条边相向而行（互换位置）——"就像交换两个变量的值需要第三个变量做临时存储"，没有缓冲格就无法交换

![MAPF Actions 与 Conflicts](./mpv13-multi/assets/p06-06.png)

*课件原页：Problem Definition——Actions：Move（移到邻居位置）/ Wait（原地等待一个 timestep），两者都是 one-unit cost；Conflicts（= Collisions）：Vertex conflict（两个 agent 同时处于同一位置）/ Edge conflict（两个 agent 同时沿同一条边反向穿越），各配小图。*

### ▸第一层：人工规则（Rule-based）

代表是 **push and swap**：每个 agent 有优先级，优先级高的可以把低的**推开**——前提是被推者当前所在顶点**度 ≥ 3**（至少三条边相连，推过去还有路走）。缺点明显：**not complete、not optimal**。complete = 解存在就一定能找到；optimal = 多个可行解存在时能找到总 cost 最小的那一个。"人工定义的简单规则很难适应真实复杂情况——所有可能的情况本身就是无法枚举的"：课件反例中 $s$ 想去的位置被 $r$ 占着，$r$ 所在顶点度不够推不了，但明显存在"$r$ 往前推一格、$s$ 绕一整圈过来"的解——规则不许，就做不出来。

### ▸第二层：搜索式次优解法

- **HCA*（Hierarchical Cooperative A*）**：agent 按优先级排序，**高优先级先规划且无视低优先级**；低优先级规划时把高优先级已规划路径在每个时刻占据的位置当约束避开（记号：约束 $a_2^t$ 表示"agent 2 在 $t$ 时刻不能在格 $b$"）。实现极简——"拿 A* 的代码改一改，collision check 时多加一个对其他 agent 的判断"。但同样 **not complete、not optimal**：反例中 agent 1 先规划时一步堵住 agent 2 唯一出路（"显然二可以先出来一再过来"，但顺序规划发现不了）；另外避碰需求使 MAPF 总 cost ≥ 各自独立最优 cost 之和（课件例：4+4=8 → 4+5=9）
- **Single-Agent A*（联合状态空间）**：把所有 agent 的状态写成一个向量 $\begin{bmatrix}a_1 & a_2 & \cdots & a_k\end{bmatrix}^T$，**把向量当 graph 的节点**——状态空间大小是 $k$ 个 agent 在 $V$ 个位置上的排列数，复杂度 $O(V^k)$：5 个 agent 在 10×10=100 格的 grid 里就有约 $1\times 10^{10}$ 个节点——"内存里都不一定能装得下"，只能用于极小规模，完全跑不动仓储物流

![Single-Agent A* 联合状态空间](./mpv13-multi/assets/p09-09.png)

*课件原页：Single-Agent A*——把个体 agent 当作单个"joint agent"；状态空间 = $k$ 个 agent 在 $V$ 个位置的全排列，新图节点数 $\binom{V}{k}\cdot V\cdot(V-1)\cdots(V-k+1)$，复杂度 $O(V^k)$；5 agents in 10×10 grid → 新节点数 ≈ 1e10；下方图示：4×4 地图上两个 agent 的每一种联合走法都对应 Open List 里一个向量状态（为清晰忽略 Wait 动作）。*

## MAPF · 下：CBS 与 ECBS（工业级算法）

- **Independence Detection（ID）**：每个 agent 先**各自搜各自的最优**（不考虑任何人）；搜完做互相碰撞检测——无碰撞就直接用（如 3、4、5 号互不相干，它们各自的最优就是 MAPF 最优解的组成部分）；有碰撞的 agent 归入同一 group、调用上一节联合状态空间 A*。维度大大降低，**且完备、最优**。它与 PRM 里的 lazy check 神似——"先搜完，再做碰撞检查"
- **M***：同样思想但**边拓展边碰撞检测**（不做 lazy check）——拓展过程中发现碰撞（如 1 和 2 在第 4 时刻撞了），就把它们已探索的节点清除、归组转入联合 A* 式拓展；无碰撞的（3 和 4）继续各搜各的。同样完备且最优

### ▸CBS：Conflict-Based Search（双层 + 最优）

"如果前面的算法因各自固有缺陷而没有得到广泛使用，那 CBS 及其衍生方法（如 ECBS）就是**真实在工业现场得到应用的算法**。"CBS 是一个 **bi-level 双层算法**，且**最优**：

- **Low level**：每个 agent 用**标准 A*** 在图上搜自己的路径——但要满足当前高层的约束集（某些"某时刻不能在某格"的禁停约束）
- **High level**：**约束树（Constraint Tree, CT）**上的 A* 式搜索——每个 CT 节点 = 一组约束 + 各 agent 在该约束下的路径 + cost $f(N) = \sum_i \text{cost}(a_i)$；open set 里选 $f(N)$ 最小的 CT 节点展开
- **分支规则（核心 = 对碰撞二选一）**：在 CT 节点的解里找到一对冲突 $(a_i, a_j, v, t)$ → 生成两个子节点：① 加约束"$a_i$ 在 $t$ 时刻不能在 $v$"（$a_j$ 路径保持，$a_i$ 重搜）；② 反之对 $a_j$ 加约束。**与 HCA* 的关键区别：不规定谁让谁，两种情况都纳入搜索**；无碰撞解找到时（满足一定条件）通常就是最优解

![CBS 约束树](./mpv13-multi/assets/p13-13.png)

*课件原页：Conflict-Based Search——$f(n)$：标准 A* low-level 节点代价；$f(a_i)$：agent $i$ 在其 A* 完成时的代价；$f(N) = \sum_i f(a_i)$：高层（CT）节点代价；网格图展示 root（cost 4+4=8）→ 时刻 1 冲突二分支（两个 cost 8 的子节点，各自给一方加禁停约束）→ 再分支（cost 10）……直至无冲突解。（Sharon et al., "Conflict-based search for optimal multi-agent pathfinding," Artificial Intelligence 2015。）*

### ▸ECBS：有界次优（Bounded Suboptimal）

求解器三分类：**optimal solvers**（SAA*、M*、CBS——找到的解必是全局最优）；**suboptimal solvers**（规则法、优先级法——不保证多好）；以及中间地带 **bounded suboptimal solvers**——保证解 cost $f$ 满足 $C^\star \le f \le \omega\cdot C^\star$，其中 $C^\star$ 是未知的真最优值（已知就没必要搜了）、$\omega$ 是**用户指定的次优因子**。"拍着胸脯说：我的解不会比最优差过 $\omega$ 倍。"ECBS 需要两个新概念：

- **概念一：碰撞启发 hc**——把碰撞关系构造成图（节点 = 发生碰撞的 agent、边 = 一次碰撞），三种定义：① 碰撞 agent 数（图的节点数）② **碰撞次数**（图的边数，论文作者说效果较好的一个）③ vertex cover（选最小节点子集覆盖所有边）；另有把多种 heuristics 交替使用效果更好的做法
- **概念二：focal search**——不总在 open set 里选 $f$ 最小，而是先按准则 $f_1$ 取 open 的子集 **FOCAL**，再按另一准则 $f_2$ 在 FOCAL 里选下一个评估点（$f_1 \ne f_2$，否则 FOCAL 没有存在意义）
- **Low level**：$f(n) = g(n) + h(n)$（标准 A*）；$f_{\min} = \min_{n\in OPEN} f(n)$；$FOCAL = \{n \mid f(n) \le \omega\cdot f_{\min}\}$；$n_{next} = \arg\min_{n \in FOCAL} h_c(n)$（碰撞次数最少）
- **High level**：$LB(N) = \sum_i f_{\min}^i$（各 agent 的 $f_{\min}$ 之和 = 下界）；粗体 $LB$ = open 里所有 CT 节点的最小 $LB$；$FOCAL = \{N \mid cost(N) \le \omega \cdot LB\}$；选节点内部总碰撞次数最少者展开
- **为什么有界又更快**：① bounded optimality 来自 FOCAL 的宽度由 $\omega$ 人为规定——"不是每次都搜 open 里最小的那一个，而是在它的一个子集里搜，子集大小通过 $\omega$ 人为规定了上界"；② 更快是因为抓住了主要矛盾——慢的根源是 high level 拓展了太多节点（每发生一次碰撞就要多拓展节点），**优先选碰撞次数少的节点展开 → 更少的节点被拓展出来**。Benchmark：最优性上不比 CBS 差太多，性能一骑绝尘——"ECBS 是相对而言比较常用的 MAPF 算法"

![ECBS Focal Search](./mpv13-multi/assets/p17-17.png)

*课件原页：Enhanced CBS (ECBS)——Focal Search 条带图（Closed Set / Open Set / **Focal Set** / Unexplored Vertices，"The next to evaluate" 指向 FOCAL 内节点）；$f_1$/$f_2$ low level 定义：$f(n)=g(n)+h(n)$、$f_{\min}=\min_{n\in OPEN}f(n)$、$FOCAL=\{n \mid f(n)\le\omega\cdot f_{\min}\}$、$n_{next}=\arg\min h_c(n)$（Number of conflicting pairs）。（Barer, Sharon & Stern et al., 2010。）*

## 速度障碍物：VO / RVO / ORCA

**Velocity Obstacle（VO）**诞生于上世纪，最初概念有些缺陷，后人推广出两个如今应用极广的版本：**RVO** 与 **ORCA**。它最大的特点是**计算消耗特别低**——十几年前的电脑就能同时仿真办公室里所有人的运动、城市里**整整两万五千个智能体**的人群流动而互不碰撞。代价是动作"看起来不那么自然"——"如果游戏里很多人、每个人的动作又不自然，基本可以确定用的就是 VO 系避障算法"。

### ▸VO 基本原理：速度空间里的"障碍物"

- **第一步简化**：把自己有半径的球变成**质点**、同时把障碍物**膨胀**半径 $r$——两种模型避碰完全等价，后续都用右者分析
- **静态情形**：以 A 当前位置为原点建**速度坐标系**（注意：位置坐标系与速度坐标系画在同一平面，**速度系原点 = 自身质点位置**——这是 VO 最容易搞混的点）；与 B 相切的那些速度矢量围出一个**扇形区域**——速度落在其中必撞、落在外面永远安全。这个区域记作 $VO_{A|B}$（**反向念**：B 相对于 A 的 VO）——"整个平面是速度空间，蓝色区域就好像速度空间里的障碍物，所以叫**速度**障碍物"
- **动态情形**：B 有速度 $v_B$ → 等价于"B 不动、A 有 $-v_B$"（速度是相对的）；把世界里所有元素速度都加 $v_B$ 还原后，**只有 VO 区域平移了 $v_B$，A 与 B 的位置不动**——因为 VO 定义在速度坐标系下、agent 位置定义在位置坐标系下。记 $VO_{A|B}(v_B)$，它同时是 $v_B$、双方尺寸与相对位置的函数。选一个特别快的速度从 VO 右侧"抢先"过去也安全
- **多障碍**：每个障碍物生成一个 VO；在所有 VO 覆盖区域**之外**选速度——离目标最近且不超过最大速度圆（如课件中红色箭头）

![Velocity Obstacle 静态情形](./mpv13-multi/assets/p24-24.png)

*课件原页：VO Static Case——$VO_{A|B}$ 扇形：以 A（红点）为原点的速度坐标系里，与膨胀后的 B（蓝球）相切的所有速度矢量围成的锥形区域；绿色速度矢量安全、锥内速度未来必撞。VO 定义在速度空间，故称"速度障碍物"。*

VO 的控制回路（实际使用方式）
 "不可能一次性保证未来永远不撞，实际是不断重复地执行"以下四步：*①* 各 agent 互相**广播位置与速度**，让每个 agent 都知道其他 agent 的速度；*②* 对环境中任何一个其他智能体计算自己相对于它的 VO（得到多个 VO 的叠加）；*③* 用合适的策略选一个不落在任何 VO 内的新速度（喂给自己执行）；*④* 约 100 ms 后重新观测、重新选速——如此往复的控制回路。

### ▸RVO：各承担一半责任，消除震荡

VO 直接跑控制回路有一个著名问题——**震荡**：双方各自按"对方当前速度"预判并选避让速度，但**选的时候不知道对方也在变**——"他以为对方还按原速度运行"——于是 A 让一步、B 让一步、下一周期发现预判错位又反向让……轨迹歪歪扭扭。RVO 的洞察：**每次大家改变速度改太多了**。解法：每个智能体只选"当前速度"与"VO 外避让速度"的**平均**——即双方各承担**一半的避让责任**，VO 区域形状不变（形状由尺寸与相对位置决定）、顶点向一侧平移一半。

- **责任分配是灵活的**：对方是**不配合的障碍物**（行人、扔过来的石头——不会根据你的速度调整）→ 自己承担全部责任、VO 照旧；对方承担 1/4 → 自己承担 3/4——"两者承担总和为 100% 的避让责任，体现在**互相**二字上"
- **视角互换的直观**：从 A 的视角把 B 膨胀、从 B 的视角把 A 膨胀，两幅图里双方速度一模一样——"承担一半"不是恰好对半，而是总量守恒下的分配
- **效果**：两个智能体选出比较优且**平滑**的路径；多障碍与 VO 类似——在每个障碍物的（RVO 平移版）区域之外选速度

![RVO Main Idea](./mpv13-multi/assets/p31-31.png)

*课件原页：RVO Main idea——Each agent takes limited responsibility of velocity change；新速度 $v_A' $ 取"当前速度 $v_A$"与"VO 外一个速度 $v$"的**平均**，RVO 就是决定每个 agent 该承担多少责任的规则；右图对穿换位场景：A、B 实线为当前速度、虚线为规划速度，双方各让一半。*

![动图：svg-vorvo](./mpv13-multi/assets/demo-shots/svg-vorvo.png)

> VO vs RVO 的直观对比：**左——VO 控制回路下双方按对方"当前速度"预判避让，预判错位导致轨迹蛇形震荡；右——RVO 让每个智能体新速度 = (当前速度 + 避让速度) / 2，各承担 1/2 责任，轨迹平滑绕行**。两面板同一对智能体、同一目标交换位置，观察尾迹形状与每周期速度箭头。

动图 · VO 的震荡与 RVO 的平滑（对应课件 Reciprocal Velocity Obstacle）

### ▸ORCA：半平面交 + 线性规划

ORCA 与 RVO 根本思路相似（每个 agent 承担一部分责任），**根本区别在"基准"**：RVO 以双方速度差的中点为基准；**ORCA 以"A 离开 VO 区域所需的最小速度改变量 $\Delta v$"为基准**——过 $\Delta v/2$ 的终点做一条垂线，垂线远离 B 的一侧即 $ORCA_{A|B}$：**可通行区域（半平面）**。注意颜色语义的变化：VO / RVO 表示**不可行区域**（红蓝），ORCA 表示**可行区域**（绿）。

- **时间窗 $\tau$**：只关心未来 $\tau$ 时间内会不会碰撞——"因为控制周期通常小于 $\tau$，在 $\tau$ 之前就已经做了下一次控制"；太小的速度（$\tau$ 内来不及撞）也视为安全。$\tau$ 不是 VO/ORCA 的本质要求，是原论文的设定、为了与论文一致而保留
- **多障碍**：所有 $ORCA_{A|B}$ 半平面的**交集**作为可行域——半平面是凸区域、凸集之交仍是凸 → **线性规划大显身手**
- **性能**：agent 数量大时复杂度与整体计算消耗都非常低——与 VO 一脉相承的轻量

![ORCA 构造](./mpv13-multi/assets/p36-36.png)

*课件原页：ORCA——左：$v_A$ 落在 $VO^\tau_{A|B}(v_B)$ 内需改变，最小改变量为 $\Delta v$；中：双方各承担一半 → $v_B' \leftarrow v_B - \frac{\Delta v}{2}$、$v_A' \leftarrow v_A + \frac{\Delta v}{2}$；右：过 $\Delta v/2$ 终点作垂线，远离 B 一侧的绿色半平面即 $ORCA^\tau_{A|B}$（可行区域）。*

## Flocking 群落模型

Flocking 从生物群落（鸟群、鱼群、人群中行走的人）的运动机理 inspire 出来，能模拟前面算法都难以模拟的自然群落现象——"想象你在人群当中行走、想要到一个目的地，自然而然会有三个考量"：

- **Short-term 分离（repulsion $v^{\text{rep}}$）**：离得近的 neighbors 产生推斥——"跟一个人很靠近了，你会调整转向以适当程度远离他"；$v^{\text{rep}}$ 随距离变化：很远时没有、越过某点后快速上升
- **Medium-term 对齐（velocity alignment，课件记 $v^{\text{frict}}$）**："为了在人流中顺利通行，你会偏向和周围的人保持接近的速度朝向"
- **Long-term 汇聚 / 目标吸引（$v^{\text{flock}}$）**："远方有一个目标，总体上总有一个朝着最终目标去的趋势"
- **合成**：$v^{\text{exe}} = v^{\text{rep}} + v^{\text{frict}} + v^{\text{flock}}$（各乘权重；$v$ 既可理解为推力也可理解为期望速度，加权和作为最终执行速度）

![Flocking Main Idea](./mpv13-multi/assets/p42-42.png)

*课件原页：Flocking The Main Idea——每个 agent 受三力控制：Short-term repulsive force $v^{\text{rep}}$（对 neighbors 与障碍物）/ Medium-term velocity alignment force $v^{\text{frict}}$（与邻居对齐运动方向）/ Long-term attractive force to the goal $v^{\text{flock}}$；$v^{\text{exe}} = v^{\text{rep}} + v^{\text{frict}} + v^{\text{flock}}$。Advantages：很好地模仿自然动物群落运动；Disadvantages：性能对参数设置敏感；Candidate solutions：用进化策略自动调参。（Vásárhelyi et al., "Optimized flocking of autonomous drones in confined environments," Science Robotics 2018。）*

- **最大特点与应用**：模仿真实动物群落运动且**规模可以很大**，空旷少干扰场景效果"比较有科幻感"
- **最大问题**：本质是"很多规则的大集合"——每个规则里都有各种参数（距离阈值取多少、变化曲线的变化率），很难全部调到合适状态；参数敏感的后果是**碰撞、震荡（很容易发生）、发散**；对环境适应性差（不同占用密度、飞机大小、期望速度都需要不同参数）；有自动调参等弥补手段，但在现实复杂系统里用得仍相对少

## 基于轨迹规划的集群（Swarm Trajectory Planning）

这是五条路线里**最新、最前沿**的一条：把运动抽象成未来一定时间内的轨迹，"将比较抽象的人们的一些期望，给它明确表示成数学表达式，从而引入现代的优化工具"。效果演示：五辆车在复杂环境中考虑各自动力学规划出较优轨迹；无人机群强调**顺滑且能量优**；又有静态 + 动态障碍物的编队飞行；以及主讲团队最近的工作——密集野外树林里多机**自主导航避障、穿过很窄的缝**（飞行画面下的"进度条"其实是实时建图：红色是实时规划的未来轨迹、后面一条条是已飞过的轨迹——安全、能量最优、时间最短等各种期望指标都可以加进优化）。

### ▸总体架构：集中式 vs 分布式，同步 vs 异步

![System Architecture](./mpv13-multi/assets/p47-47.png)

*课件原页：System Architecture——**Centralized**：中心电脑 / 地面站给每个 agent 分别规划轨迹（典型如编队表演：地面站提前算好、所有飞机执行）；**Decentralized**：每个个体自己感知、自己算自己的轨迹（可通过无线协议接收其他个体的轨迹与信息实现更好的协同），下分 **Synchronous**（时间分格、每到一拍所有个体统一规划一次）与 **Asynchronous**（各按自己的规律触发、互不干扰）两种——"我们刚刚展示的工作对应的是分布式 + 异步触发"。*

### ▸基于搜索 / 采样的集群轨迹规划

- **控制空间采样**：飞机从当前位置像"八爪鱼"一样向前拓展出很多可行解（不同控制输入 → 不同未来状态），可行解末端再离散、再离散……最后从所有贯通分支里选出最好的那条；移动障碍物做**空间上的时间叠加**（轨迹颜色表示时间）；两车相对而行的演示：感知到对方后各自对状态空间采样、得到互相避碰的控制输出
- **sequential vs simultaneous planning**：序列式 = 有优先级、优先级高的先规划（或经中心节点按顺序规划），结果明显更好；simultaneous = 每个个体各自同时规划——但"很多时候没办法对大数量个体的飞机做中心式的序列规划"，按实际需要权衡
- 方法多源自 A* / Hybrid A* / RRT* 一族——把单机前端搬到多机 + 避碰处理

### ▸基于优化的集群轨迹规划

问题形式源自**最优控制**的经典形式：$\min_x f(x)\ \text{s.t.}\ g(x) \le 0,\ h(x) = 0$——优化变量 $x$ 就是轨迹参数（如各 waypoint 坐标 + 段时间拼成的一维向量）；$f(x)$ 例如 minimum control effort（"火箭输出越大燃料消耗越多、四旋翼转速越高能量消耗越多，所以希望输出尽可能小"）；不等式约束例如控制输出上下界；等式约束通常是**系统模型**（如自行车模型的微分方程组）。集群相对单机**最主要的不同**：多了一个集群避碰项：


$p_i(t)$ 是 agent $i$ 的轨迹在 $t$ 时刻的位置，$C$ 是允许的最小间距（clearance）。问题：这段定义域内**每一个 $t$ 都要满足**——"有无数个（infinite number of）约束，对数学问题来说通常无法构造、很难处理"。工程上两种做法：

![Reciprocal Avoidance Formulation：离散化 vs 凸包表示](./mpv13-multi/assets/p52-52.png)

*课件原页：Optimization Based · Reciprocal Avoidance Formulation——$d_{ij}(t) = \|p_i(t)-p_j(t)\|$、$\forall t\in[t_0,T_m],\ C - d_{ij}(t)\le 0$（含无限多约束）；左 **Discretization**：Less Safe / Computationally Efficient (Simple) / Less Conservative；右 **Convex Representation**：Safe / Computationally Expensive (Complex) / Conservative——右图中两条轨迹各被一串凸包包裹、凸包间带安全间距。*

| 做法 | 思路 | 优点 | 缺点 |
| --- | --- | --- | --- |
| **① 时间采样** | "不是无穷多吗？隔一段时间采样呗"——只对 $t_1, t_2, t_3 \dots$ 采样点施加避碰约束，连续问题变离散问题 | 计算效率高；形式简单直观；less conservative | 只保证采样点时刻隔开，**采样点之间是否碰撞完全没考虑**——没那么安全 |
| **② 凸包包裹** | 用 **Bézier 等天然带凸包性质的曲线**参数化轨迹（轨迹必在控制点凸包内）→ 只需处理凸包与凸包之间的碰撞：两个凸包不碰（最小间距 ≥ clearance），两条轨迹一定安全——**严格安全** | 安全性严格成立 | 复杂（凸包间距约束本身难处理）、总体计算耗时；且**更保守**——轨迹实际相距很远、凸包可能只隔一点，优化到凸包间距 = clearance 时轨迹间距还远大于所需 |


### ▸如何判定两个凸包分离并求最短距离

- **方法一（找支持平面 + 面上最近点）**：在凸包 E 上找一个面 $p_0$，使凸包 O 的所有顶点都在该面的正侧（平面由法线 + 一点定义，约定凸包外侧为正）→ 在 $p_0$ 上找 E 的顶点中最近者作为两凸包最小间距。容易举反例说明**不完备**（可能恰好选中导致间距被低估的面）——"有一点点的偏向于保守，但保守至少不会引来安全性问题：得到的距离总是 ≤ 真实最短距离"
- **方法二（分离平面 separating plane）**：在两凸包之间生成一个平面、**把平面参数也放进优化变量**——"处在两凸包之间"即一个凸包所有顶点相对平面为负、另一个全为正。严格来说任意两两凸包都要配一个分离平面——组合爆炸；实际只对**时间范围重叠（或接近）**的凸包对构造（每个凸包有对应时间范围，用颜色表示）

### ▸怎么解这个非凸问题

一般构造下 $f(x)$、$g(x)$、$h(x)$ 都是非凸的。两大类解法 + 主讲团队的工程取舍：

![Sequential Convex Programming](./mpv13-multi/assets/p55-55.png)

*课件原页：Sequential Convex Programming——Nonconvex 的 $f$（目标）/ $g$（不等式约束）/ $h$（等式约束）逐次凸化为 Convex 的 $\hat f$、$\hat g$ 与 **Affine 的 $\hat h$**；Repeat 循环三步：① 定义盒形 trust region $\mathcal T^{(k)} = \{x \mid \lVert x - x^{(k)}\rVert \le \rho\}$（新解与上一步差太多"就不保真了"）；② $h$ 用一阶泰勒展开 → 仿射 $Ax+b=0$ 型；$f$（与 $g$）用二阶泰勒展开 → 二次凸（二次项 + 一次项 + 常数项）；③ 用通用凸优化求解器（mosek、gurobi）解出 $x^{(k+1)}$。注意：这是**有损的松弛逼近**而非无损变换，迭代使解逐步接近真实解。*

- **① Sequential Convex Programming（SCP）**：把非凸问题凸化后用通用求解器迭代求解（见上图）；解的质量通常不错
- **② Penalty Method（惩罚法）**：把所有等式 / 不等式约束全部变成惩罚项并入 cost → **无约束优化**（梯度下降 / 牛顿法数值迭代），只能收敛到 local minimum；$\mu_1, \mu_2$ 每解一轮就增大一档，迫使 $\lVert h(x)\rVert^2$ 与 $\lVert g(x)+s\rVert^2$ 趋于零、约束逐步被满足；数学上给不等式约束加松弛变量 $s$（平方惩罚保持连续性），**工程上更常用 max 函数重形式**——"更好理解，也不增加优化问题的数量"；需要较好的初值
- **③ 主讲团队的多目标视角**：与 penalty 形式一一对应（每项 = 权重 × 某类 penalty，$J_i$ 如能量、时间各有权重），但理解为**多目标优化**——$\mu_1, \mu_2$ **提前给定、只优化一次**，结果是否满足约束交给 **safety check**（轨迹优化完从头到尾检查一遍）："检查一条轨迹是否满足约束比在优化中严格生成满足约束的解**省力得多**"——两者结合找到工程平衡点：**fast + extensible**（$g_i$ 只要是数学表达式就能放进来，不再对问题形式提严格要求）——这就是他们 swarm 框架的底层逻辑

![Our Engineering Strategy: System Architecture](./mpv13-multi/assets/p60-60.png)

*课件原页：Our Engineering Strategy: System Architecture——Camera（Depth / Grey）→ Localization（Indoor: Optitrack / UWB）+ Mapping（3D 地图）→ **Planning**（接收 Other Trajectories【无线广播的其他机轨迹】、输出 Own Trajectory）→ Offset Correction（Odometry / Attitude and Thrust Compensation）→ Tracking Controller → Flight Controller Unit（FCU）/ FSC / Motors；顶部 Wireless Broadcast Network 连接多机——规划结果一路发给自己的跟踪控制器执行、另一路广播给其他无人机，"让大家直接避开我这条轨迹，而不是通过互相观测这种低效又不精准的方式"。*

- **go choosing framework**：规划出来的轨迹只持续几秒——"头"由目标生成模块不断往前移（飞机跟着往前），每次生成一条有限长度轨迹，整个系统不断迭代重复
- **objectives 全部写成 $J_i$ 加权**：最小化时间、最大化 smoothness、避障、互相避碰、动力学可行性……统一放进一个优化框架；两机避障用前面讲的**采样法**，最终安全性靠 safety check 保证

## Formation · 上：图拉普拉斯与共识控制

Formation（编队）是集群最大的应用方向之一，与数学结合紧密——应用数学里的 **multi-agent systems** 小领域很多人研究 formation、task assignment 等。先补一个数学工具：**图拉普拉斯矩阵**。

- **度矩阵 D**：对角阵，$d(v_i) = \sum_j w_{ij}$（与该顶点相连的边权重之和）
- **邻接矩阵 A**：$A_{ij} = w_{ij}$，对角全零（$w_{ii}=0$），未相连则为 0
- **拉普拉斯矩阵 L = D − A**：对角是度、非对角是邻接的负数；一个特点：每行元素之和为 0（对角恰好等于其余元素之和的相反数）

![Graph Laplacian](./mpv13-multi/assets/p62-62.png)

*课件原页：Preliminary: Graph Laplacian——带权无向图 $\mathcal G = (\mathcal V, \mathcal E)$、$\mathcal V = \{1,\dots,N\}$；Degree Matrix $\mathbf D = diag\{d(v_1),\dots,d(v_n)\}$、$d(v_i)=\sum_j w_{ij}$；Adjacency Matrix $\mathbf A_{ij}=w_{ij}$；Laplacian Matrix $\mathbf L = \mathbf D - \mathbf A$（展开矩阵：对角 $\sum_j w_{ij}$、非对角 $-w_{ij}$）。*

### ▸共识控制（Consensus-based Control）

"每一个 agent 都执行同样的控制策略，而且相信其他智能体也执行了同样的策略"——这就是"共识"。以最基本的**单积分系统** $\dot x_i = u_i$（状态导数 = 输入）为例，对每个 agent 取其邻居的偏差做线性反馈：


目的是让所有 agent 聚到同一点（每个偏差 $x_j - x_i$ 趋于零）——仿真中 1、2、3、5 四个点执行着执行着就汇拢（具体汇到哪儿并**没有定义**）。它与拉普拉斯的关系极其漂亮：**把 $L$ 乘上状态向量 $\mathbf x = \begin{bmatrix}x_1 & \cdots & x_N\end{bmatrix}^T$，结果的每一行恰好就是上面的控制律**——两者完全等价（$\dot{\mathbf x} = -L\,\mathbf x$）；并且可以构造典型的 Lyapunov 函数证明该系统必然收敛。

![Consensus-based Control](./mpv13-multi/assets/p64-64.png)

*课件原页：Consensus-based Control——$\dot x_i = u_i$、$u_i = \sum_{j=1}^m k_{ij}(x_j - x_i)$；右图 1-D consensus 仿真：5 个初始位置各异的 agent（1/2/3/5 标记）在共识控制律下平滑汇聚到同一点。*

### ▸从"聚到一点"到"保持队形"

- **Displacement-based（基于位置偏差）**：思路很简单——"给每一个点加上一个固定偏移，让加偏移之后的量收敛到同一个值"，该固定偏移就是期望队形。**要求图是 connected graph**：若某个点与任何点都没连（$k_{ij}=0$），共识控制对它完全不起作用。特征：只约束了两两偏差关系 → **平移不变**（整队平移队形不变）
- **Distance-based（基于距离）**：不用向量差，改用两点**欧氏距离**作为维持标准——定义期望距离 $\lVert p_i^* - p_j^*\rVert$ 与实际距离 $\lVert p_i - p_j\rVert$ 之差，以差的平方为指标 $\theta_i = \sum_{j} \big(\lVert p_i^*-p_j^*\rVert - \lVert p_i-p_j\rVert\big)^2$；对每个位置向量求偏导得梯度 → 直接用牛顿法 / 梯度下降等数值优化求解

## Formation · 下：势场、虚拟结构与队形重构

### ▸人工势场法（Artificial Potential Field）

势场（potential）名字玄乎，"其实就等于 cost、等于 penalty"。二维平面例：$f_{\text{goal}} = \lVert p - g\rVert$（离目标越近 cost 越低的碗形）+ $f_{\text{obs}} = 1/\lVert p - o\rVert$（越靠近障碍物 cost 越大）→ 相加成一张"高度图"；从 start 出发**每一步都走邻居里 cost 最低的点**直到到达 goal。显著问题：**陷入局部极小**——U 型障碍物反例中，势场把机器人牢牢吸在凹处出不来。

### ▸Virtual Structure（虚拟结构，TRO 论文）

编队不直接操控每个 agent，而是**操控一个虚拟的中心点**——每个 agent 相对中心点的方位定义其位置——"对操作者来说类似于在操纵一个刚体"。把虚拟结构与势场结合：几种势场相加形成统一势场，决定每个 agent 的运动。课件列出四类矢量场（表达式从论文摘抄，看不明白也无妨，知道"有哪几类"即可）：

![Virtual Structure 矢量场](./mpv13-multi/assets/p69-69.png)

*课件原页：Virtual Structure · Vector fields——① formation 势场 $V_{u,i}(\mathbf r) = A(\mathbf r_i^\star - \mathbf r_i)$：偏离队形就被拉回；② VRB（虚拟参考点）from obstacles：带方向性的高斯势场（沿速度方向代价大、垂直方向小，$B_k\exp(-(\mathbf p-\bar{\mathbf o}_{u,k})^T\Sigma^{-1}(\mathbf p-\bar{\mathbf o}_{u,k}))$）；③ agents from obstacles：每个障碍物周围均匀的排斥势场（$\frac{\lVert\mathbf p-\bar{\mathbf o}_{u,k}\rVert^2}{2\sigma_k^2}$ 型）；④ from neighbors：互相避障（至少保持最小间距）。右侧 VF1 / VF2 / VF3/4 各矢量场及合成可视化。*

- **与 Flocking 的关系**："其实它们在很多地方非常相近，包括缺点也相近"——对参数非常敏感、不同环境要重新调整大量参数；调不好就陷入局部极小、震荡、甚至整个队形发散——这是势场系方法的共有问题

### ▸Shape Vector 与队形重构（Formation Rearrangement）

- **Shape Vector**：用**两两飞机的相对位置 + 相对航向**定义队形是否满足——系统状态含三轴 position 与 yaw，error 是四维数据的组合 → 构造成图优化 / **二次优化（QP）**形式（"MPC 那节课讲过的二次型"）快速求解；轨迹直接取多项式形式（$\beta$ 为多项式系数）
- **Formation Rearrangement**：把队形看作**预定义的 pattern**——调整 pattern 的平移、旋转、缩放，让它在环境里"摆来摆去"找合适位置（更像前面方法的一个**前端**），再研究如何让编队从当前位置变到期望 pattern；配套 **task assignment** 优化：每架飞机完全等价（"不 care 哪架飞到哪"），求总体 cost 最小的分配——旅行商类算法可解；演示：四机在尽可能维持队形的同时避开移动障碍物

### ▸归一化拉普拉斯与队形相似度（Sim(3) 不变的"果冻队形"）

- **为什么要 normalize**：以两两欧氏距离为边权构图 → 拉普拉斯对角 = 各点边权之和——某些"强"节点对角元素特别大、弱节点特别小，大元素会 dominate 矩阵性质、扩大到一定程度甚至病态 → 实践中把对角归一（相关边元素同步调整）
- **相似度度量**：当前队形也是 graph → 也有拉普拉斯 $\hat L$；期望队形 $L^\star$。定义 $F = \lVert \hat L - L^\star \rVert^2$（Frobenius 范数平方再套平方，即 **Dirichlet 能量**——"有点唬人，其实就是把矩阵差的每个元素平方求和"）；课件曲面图：5 节点期望队形、已知 4 个，第 5 个节点位置变化时 $F$ 的曲面——中心最低、四周梯度朝外，按梯度反方向走自然归位
- **三大不变性**：平移 + 旋转不变（基于欧氏距离自然获得）+ **缩放不变**（归一化拉普拉斯的功劳：整体放大缩小后对角仍归一，对度量无影响）——合起来即对 **Sim(3)** 相似变换不变
- **处处可导**：$F$ 对每个 agent 位置可导 → 直接放进**梯度下降框架**迭代求解最优队形——不需要共识控制律或势场法
- **果冻式过窄缝**：借助缩放不变性，编队过缝时**集体缩小**、不严重破坏队形；若没有缩放不变性，过缝时只有被压的边调节、其余不跟着调——"整个队形就被竖直方向压扁了"。课件配实物飞行器演示

![Formation similarity metric 与 Sim(3)](./mpv13-multi/assets/p74-74.png)

*课件原页：Formation similarity metric——How the Sim(3) invariance contributes? It can achieve more flexible formation maneuvers, e.g. passing a corridor——俯拍实物实验：三角形编队在穿过窄通道前整体收缩、过后恢复，队形相似性全程保持。*

## 五方法总结与要点

| 路线 | 空间 / 输出 | 优势 | 短板与适用 |
| --- | --- | --- | --- |
| **① MAPF（ECBS 类）** | 离散图上搜索；输出逐步动作序列 | 有最优性保证；规模小时效率高 | 环境须能较好抽象成图——"能抽象成图就用 ECBS 这类，一定没错"；规模大时搜索变慢 |
| **② VO / RVO / ORCA** | 连续空间；输出**速度**控制量 | 极轻量、计算消耗极低（两万五千个智能体） | 速度跳变对有动力学的机器人（车 / 飞机）"很难跟得上跟得准"——现实应用的一大问题；游戏场景首选 |
| **③ Flocking** | 连续空间；三力合成速度 | 模仿动物群落最像、规模大 | 规则集合参数多且敏感（碰撞 / 震荡 / 发散）；单独控制个体会影响群落稳定；现实生产生活用得少 |
| **④ 轨迹规划** | 连续时空；输出轨迹参数（几十个） | 把抽象需求写成数学、自由度高、质量好；计算消耗在分布式系统下可接受 | 计算耗时相对高一些——"未来我个人认为是一大发展方向"；科研推荐从这条入手 |
| **⑤ Formation** | 依赖上述各法的应用层 | 研究透彻、方法众多（共识 / 势场 / 虚拟结构 / 相似度梯度） | 本讲"粗而全"，每法都讲得粗略——要深入请读课件所附原文 |


讲师的坦诚说明："swarm 这一内容本身确实太多，尤其后半部分还是相对前沿的研究领域，注定这门课只能**粗而全**"；如果要做进一步科研，"更建议大家从后面部分（轨迹规划等更现代的方法）开始看起，相对更现代、更有做头一些"。

顶点 / 边两类冲突；push-andswap 与 HCA* 均不 complete 不 optimal；联合状态空间 $O(V^k)$ 爆炸（5 agents × 100 格 ≈ 1e10）；ID / M* 分组降维；CBS 双层（low level A* + high level 约束树、对碰撞二分支、不固定优先级）工业可用且最优；ECBS 用碰撞启发 $h_c$ + focal search（$FOCAL=\{\cdot \le \omega\cdot f_{\min}\}$）换有界次优与速度。

要点 2
 VO 系：速度空间里做避障

质点化 + 膨胀等价；$VO_{A|B}$ 扇形（反向念）；动态 = 静态 + $v_B$ 平移（只有 VO 动、位置不动——因为 VO 住在速度坐标系）；RVO 新速度取平均、各担 1/2 责任消震荡（不配合障碍物担全部）；ORCA 以最小速度改变量 $\Delta v$ 为基准、半平面可行域、半平面交凸 → 线性规划；$VO_{A|B}(v_B)$ 形状由尺寸与相对位置决定。

要点 3
 Flocking：三力合成与参数敏感

$v^{\text{exe}} = v^{\text{rep}} + v^{\text{frict}} + v^{\text{flock}}$（分离 / 对齐 / 汇聚）；模仿群落最像、规模大；但规则集合参数多且敏感——调不好就碰撞、震荡、发散；进化策略自动调参（Science Robotics 2018）可弥补；现实复杂系统用得少。

要点 4
 集群轨迹规划：无限约束的两种处理

避碰约束 $\forall t: C - d_{ij}(t)\le 0$ 无限多 → 时间采样（高效简单 less conservative 但不安全）vs Bézier 凸包（严格安全但复杂耗时保守）；凸包分离用支持平面（保守安全）或分离平面参数入优化（只对时间重叠对做）；解法：SCP（trust region + 一阶仿射 + 二次凸 + MOSEK/Gurobi）、penalty（$\mu$ 递增、max 形式工程常用）、多目标 + safety check（fast + extensible）。

要点 5
 编队的数学骨架

$L = D - A$；共识控制 $u_i = \sum k_{ij}(x_j - x_i)$ 与 $L\mathbf x$ 逐行等价、Lyapunov 保收敛；displacement 加固定偏移成队形（需 connected）、distance 用欧氏距离 + 梯度下降；势场 = cost、U 型局部极小；虚拟结构操控刚体式虚拟中心 + 四矢量场；shape vector → QP；rearrangement 是前端 + task assignment。

要点 6
 Sim(3) 不变的果冻队形

归一化拉普拉斯防 dominate / 病态；$F = \lVert \hat L - L^\star\rVert^2$（Dirichlet 能量）度量队形相似度；平移 + 旋转（欧氏距离）+ 缩放（归一化）= Sim(3) 不变；处处可导 → 梯度下降直接优化；过窄缝时编队集体缩小、队形不被压扁——实物飞行器已验证。

📐 与前面章节的呼应

**MAPF** 是第 2 章 A* 的多机版（HCA* = 优先级化 A*，CBS 的高层就是"约束空间里的 A*"）；**VO 系**与第 12 章 MPC 互补——VO 输出速度指令没有动力学约束（转写稿点出的现实应用短板），MPC 把动力学写进优化；**集群轨迹规划**几乎是第 11 章凸优化工具箱（走廊 / 凸包 / QP / 数值稳定性）的复用 + 多机避碰约束的扩展——Bézier 凸包与"分离平面参数进优化变量"和 GCOPTER 的"点约束在多面体内"是同一套思想的两面；**Formation** 的共识控制律是第 7 章（MDP 之外的控制论视角）与第 12 章 LQR 之外又一个"控制 law"样板；果冻队形的 Sim(3) 不变性与第 11 章"归一化（沙盘）"一样，都是"先把尺度问题消掉再优化"的数值智慧。

### ▸思考题

1. CBS 的高层每次对碰撞"二选一"分支——为什么不能像 HCA* 那样直接固定优先级只走一个分支？固定优先级损失的是什么（结合"不 complete"的反例）？
2. ECBS 的次优因子 $\omega$ 同时出现在 low level（$f\le\omega\cdot f_{\min}$）与 high level（$cost\le\omega\cdot LB$）——两处缺一不可吗？只保留一处时"有界"保证还成立吗？
3. VO 直接跑控制回路会震荡、RVO 取平均就平滑——若对方是"不配合的障碍物"（行人 / 石头），RVO 的"各担 1/2"还成立吗？此时应如何退回？
4. 集群轨迹规划的避碰约束：时间采样不安全、凸包保守且贵——主讲团队的"只优化一次 + safety check"用检查换严格性。什么样的约束适合放进优化、什么样的适合留给检查？（提示：改写 cost 的项 vs 决定生死的安全项）
5. 分离平面方法"严格来说任意两两凸包都要配平面，组合爆炸"——按时间重叠筛选后，若同一时刻仍有 $n$ 个凸包两两重叠，分离平面数量是什么量级？与直接把所有点约束在一个凸包内相比代价如何？
6. 共识控制律让所有 agent 汇到"一个没有定义的点"——displacement 法加固定偏移后，队形的"绝对位置"由什么决定？若希望编队整体沿指定轨迹行进，应该在 $u_i = \sum k_{ij}(x_j - x_i)$ 的哪一项上动手术？
7. 果冻队形的缩放不变性来自归一化拉普拉斯——如果队形内部各边重要性本就不同（编队中"核心边"不可压缩、外缘可压缩），归一化会带来什么问题？如何改造 $F$ 的权重？


---

# 经典局部规划框架：Fast-Planner 与 EGO-Planner 全解

*收官之课把前面所有知识装进**两个真实在飞的框架**。**Fast-Planner** 三模块：前端 **Hybrid A***（控制输入离散生成 primitive、OBVP 启发、直连终点加速）→ 后端**均匀 B 样条轨迹优化**（本讲从 Bézier 的两个缺点一路推到 B 样条四大性质 + 凸包性质，三 cost 的构建与梯度）→ **非均匀 B 样条时间重分配**（μ 系数推导 + α 迭代防过度扩展）。**EGO-Planner** 最大亮点 **ESDF-free**：初值无需无碰 → 检查碰撞 → PV 对（表面点 p + 推离方向 v）产生"简单距离场"推力 → 碰撞则加 cost 重启优化；时间重分配弃用非均匀 B 样条、改用**均匀 B 样条 + Δt 扩展 + 最小二乘初值（含首末状态约束）+ 各向异性 fitting penalty（椭圆权重）**。最后补上规划的地基——**Occupancy Grid Map**（贝叶斯 log-odds 递推、加减法更新）与 **ESDF**（抛物线下包络一次建场、逐维分解、符号处理、三线性插值与梯度）。*

`Hybrid A* 前端` · `B 样条四大性质` · `ESDF-free 推力` · `时间重分配两派` · `log-odds 建图`

## 框架总览：为什么选这两个框架收尾

本讲是"移动机器人导航课的第八节课"，讲**经典的 local planning 框架**——**Fast-Planner** 与 **EGO-Planner**，"近两年来非常 sota 的框架"。作为收官课有两方面用意：① 把之前所学的知识在**实际问题的应用框架**中练习；② **真枪真刀地学习一整个框架的实现细节和代码**。

![Fast-Planner 实验成果](./mpv14-local/assets/63p03.png)

*课件原页：Fast-Planner 运行成果——未知森林中激进自主飞行（Video speed 1X，红色 real trajectory + 彩色 ESDF 路径可视化）、户外自主快速飞行、室内穿越场景；右下角标注速度限制 2.6m/s、加速度限制 1.0m/s² 下的实时飞行。（Zhou B, Gao F, et al., "Robust and efficient quadrotor trajectory generation for fast autonomous flight," RAL 2018。）*

- **Fast-Planner 轨迹规划 = 三个顺序执行的模块**：前端 **Hybrid A* 搜索**（生成粗糙但满足动力学、无碰的轨迹）→ 后端 ① **轨迹优化**（B 样条，平滑 / 控制量小）② **时间重分配**——前一部分称前端、后两部分统称后端："前端生成比较粗糙的路径或者轨迹，后端用前端结果做更细致的处理和优化"
- **EGO-Planner** 与 Fast-Planner 同为"用 B 样条优化"的思路——学完 Fast-Planner 再学 EGO 会"得心应手"；它最大的优点是 **ESDF-free**（避障不需要 ESDF）
- **地图**：两个框架代码里除仿真与规划外还有第三块重要内容——plan_env（environment）模块：**Occupancy Grid Map + ESDF**（第 ⑧ 节）

## Fast-Planner 前端：Kinodynamic Hybrid A*

A* 与 Hybrid A* 的流程在前几章已详细讲过，本讲聚焦**实现细节**。先把两者**逐行对应**：优先队列取 $f$ 最低节点 ↔ `pop` 操作；"到达终点返回轨迹" ↔ `RetrievePath`；"探索未探索的邻居" ↔ **生成 primitives**；打分 $f = g + h$ ↔ `CheckFeasible` + `EdgeCost` + `Heuristic`。

![A* vs Hybrid A* 逐行对应](./mpv14-local/assets/63p06.png)

*课件原页：Front-End · A* vs Hybrid A*——左边 A* Loop 伪代码的每一行都用蓝色箭头对应右边 Algorithm 1（Kinodynamic Path Searching）的关键行：Remove lowest $f=g+h$ → `Pop`、Mark explored → `RetrievePath`、邻居拓展 → `primitives = Expand(n_c)`、$f=g+h+\text{Cost}$ → `CheckFeasible` / `EdgeCost` / `Heuristic`。*

### ▸primitive 生成（回顾第 4 章）

![Hybrid A* Primitives Generation](./mpv14-local/assets/63p09.png)

*课件原页：Hybrid A* · Primitives Generation——状态向量 $\boldsymbol x(t) = \begin{bmatrix}\boldsymbol p^{(0)}(t)^T & \boldsymbol p^{(1)}(t)^T & \cdots & \boldsymbol p^{(n-1)}(t)^T\end{bmatrix}^T \in \mathbb R^{3n}$、控制输入 $\boldsymbol u(t) = \boldsymbol p^{(n)}(t) \in \mathcal U \subseteq \mathbb R^3$；状态空间模型 $\dot{\boldsymbol x} = A\boldsymbol x + B\boldsymbol u$（$A$ 的块结构由 $I_3$ 与 0 组成、$B = \begin{bmatrix}\boldsymbol 0 & \boldsymbol 0 & I_3\end{bmatrix}^T$）；状态方程 $\boldsymbol x(t) = e^{A(t-t_0)}\boldsymbol x(t_0) + \int_0^T e^{A(t-\tau)}B\boldsymbol u(\tau)\,d\tau$（initial state / control input 标注）。Fast-Planner 取 $n=2$：状态 = 位置 + 速度、控制输入 = 加速度（无人车的油门 / 无人机的推力，均有上下界）。*

- **离散化控制输入**：实际使用时把 $0\sim T$ 内的 $\boldsymbol u(t)$ 取定值 $\boldsymbol u^d$——在三维各维的上下界内**均匀离散** → 每维 $2r+1$ 个取值 → 每次展开生成 $(2r+1)^3$ 个 primitive；每个 primitive **时长 $T$ 固定**
- **剪枝**：两个 primitive 落进同一个格子里就只取一个——"不需要这么高的分辨率"
- **feasible 检查**：穿过障碍物（或落进障碍物）的 primitive 直接丢弃

### ▸primitive 的 cost

对一段轨迹在意的是**执行时间和控制量**，定义 cost $J = \rho T + \int_0^T \lVert \boldsymbol u \rVert^2 dt$（$\rho$ 是时间权重）。由于每个 primitive 时长固定为 $T$、控制输入离散为常数 $\boldsymbol u^d$——**"不需要再去计算积分了"**：$J = \rho T + T\cdot\lVert\boldsymbol u^d\rVert^2$，非常好算；路径上某节点的 $g$ 值 = 前面所有 primitive 的 cost 逐段累加。

### ▸heuristic：OBVP 的三阶多项式版

![Hybrid A* Heuristic Cost](./mpv14-local/assets/63p14.png)

*课件原页：Hybrid A* · Heuristic Cost——假设一条时长 $T$ 已知、连接当前状态与终点状态的三阶多项式轨迹（首尾满足位置 / 速度约束），解出系数后求两次导得到加速度（= 控制输入）轨迹，代入 cost 得 $T^\star(T) = \sum_{\mu,\nu\in\{x,y,z\}}\big(\tfrac13\alpha_{\mu\nu}T^3 + \tfrac12\alpha_{\mu\nu}\beta_{\mu\nu}T^2 + \beta_{\mu\nu}^2 T\big) + \rho T$（$\alpha, \beta$ 由闭式解 $[\alpha^*_{\mu\nu}] = \tfrac{6}{T^2}\cdot\text{矩阵}$ 给出）；$T$ 是未知量 → 令 $\partial T^\star / \partial T = 0$ 求根、选使 cost 最小且 feasible 的 $T_R$，用 $T^\star_R(T_R)$ 作为 heuristic。*

直连终点：暗红色轨迹的加速技巧
 伪代码第 4-5 行的 `AnalyticExpand(n_c)`：每拿出一个节点，就**尝试直接解析地算一条连接当前节点与终点状态的轨迹**——如果它无碰且满足动力学约束，这条"暗红色轨迹"加上前面的轨迹就直接构成完整解、搜索立刻结束。原因：primitive 一小步一小步往前生成，**不保证恰好命中终点**——"通过每次都算一下能不能直接连一条轨迹到终点，能大大加快整个 Hybrid A* 的过程"。

## B 样条：从 Bézier 到四大性质与凸包

后端优化的自变量就是轨迹参数。第 5 章的多项式轨迹有个毛病：**抽象**——"看到系数 $c$，并不能直观感受这条轨迹长啥样"。更直观的方式是**控制点** $\boldsymbol q_i$：拉这些点，轨迹随之变化——"轨迹优化时初值碰障碍物会被弹回来"的可视化里，轨迹正是被这样推来推去的。直接把控制点连线无法保证平滑，于是先引入 **Bézier 曲线**（控制点控制形状、但不保证控制点在曲线上）。

- **Bézier 的递推定义**（de Casteljau）：两个点从 $t\in[0,1]$ 线性插值起步；三个点先在两条线段上按比例取中间点 $x, y$、再在 $xy$ 上取 $b$——递推到 4 个、5 个、6 个控制点都成立；写成闭式即 $B(t) = \sum_i \binom{n}{i}(1-t)^{n-i}t^i \boldsymbol P_i$
- **Bézier 的两个缺点**：① **阶数随控制点数量增加**（$n$ 个控制点 → $n-1$ 阶）——"轨迹过于自由，很可能优化出奇怪的结果"；② **动一个控制点整条曲线都变**（全局性）——"我们并不希望它这么敏感"
- **引出 B 样条**：分段的特殊 Bézier 曲线，且**连接处天生平滑连续**（多段 Bézier 拼接要保持平滑很麻烦，B 样条天生满足）；$t$ 不再限于 $[0,1]$；与 Bézier 最大的区别在**基函数**

![Bézier Curve](./mpv14-local/assets/64p09.png)

*课件原页：Back-End · Bezier Curve——三次 Bézier 闭式表达 $B(t) = (1-t)^3\boldsymbol P_0 + 3(1-t)^2 t\,\boldsymbol P_1 + 3(1-t)t^2\boldsymbol P_2 + t^3\boldsymbol P_3$；课件配 nurbscalculator.in 的可视化视频（拖动任意控制点影响整条曲线）。*

### ▸B 样条的定义：三要素 + Cox-de Boor 递推

![B-Spline 定义](./mpv14-local/assets/64p12.png)

*课件原页：B-Spline——$C(t) = \sum_{i=0}^{n} N_{i,p}(t)\boldsymbol Q_i$；三要素：**degree 阶数 $p$**、**control point 控制点** $\boldsymbol Q_i$、**knots 节点向量** $\boldsymbol U = \{u_i\}$（$m+1$ 个非递减数，半开区间 $[u_i, u_{i+1})$ 称第 $i$ 个 knot span）；基函数 $N_{i,p}(u)$ 按下页的 **Cox-de Boor recursion** 递归定义。*

![Cox-de Boor 递归定义](./mpv14-local/assets/64p14.png)

*课件原页：B-Spline · Basis Function——$N_{i,0}(u) = 1\ \text{if}\ u_i \le u \lt u_{i+1}\ \text{else}\ 0$；$N_{i,p}(u) = \frac{u - u_i}{u_{i+p} - u_i}N_{i,p-1}(u) + \frac{u_{i+p+1} - u}{u_{i+p+1} - u_{i+1}}N_{i+1,p-1}(u)$；右侧 $p=0\sim3$ 的递推三角表（$[u_{4,4}, u_{4,5}]$ 层层归并）。讲师用 $\boldsymbol u$ 替代 $t$ 提醒：曲线自变量不一定是时间（"完全可以是温度、应力"）；本节前半 $t$ 与 $u$ 等价，到 Fast-Planner 表达式推导时两者才是不同概念。*

- **节点向量的物理含义**：把时间分成若干段，**每一段都是一个分段多项式**；三阶 B 样条每段由 4 个控制点控制，且每往后一段**只需增加一个控制点**——拉新控制点只影响最新一段
- **均匀 B 样条（uniform）**：节点向量相邻差相同（$\Delta t$）——Fast-Planner 的表达形式 $\boldsymbol p(s) = \boldsymbol M \cdot \boldsymbol Q \cdot \boldsymbol s(s)$：$\boldsymbol Q$ 是控制点向量、$\boldsymbol s(s)$ 是把每个 knot span **归一化到 $[0,1]$** 的时间向量、"直接读论文会一脸懵逼"，学完推导就能手推矩阵
- **标准基函数**（讲师自定义叫法）：节点 $u = 0,1,2,3,4$ 的均匀基函数——$p=0$ 直接取值 → $p=1$ 两两线性叠加 → $p=2$（分段且连续）→ $p=3$；**非零区域随阶数扩大**（$p$ 阶跨 $u_i \sim u_{i+p+1}$），画出来是三角形——"这个性质后面反复用"

### ▸B 样条四大性质

![B-Spline Property Summary](./mpv14-local/assets/64p43.png)

*课件原页：B-Spline Property Summary（$p=3$）——① move the control point ② control points to B-Spline ③ continuity ④ the derivative of a B-spline is also a B-spline；下方基函数三角图：$\boldsymbol Q_0\sim\boldsymbol Q_3$ 经 $N_{i,3} \to N_{i,2} \to N_{i,1} \to N_{i,0}$ 层层递推（绿色虚线三角形），底层即 knot span $[u_i, u_{i+1}]$。*

- **性质一（局部性）**：移动一个控制点 $\boldsymbol Q_i$，B 样条曲线只是叠加了一个有界的变化量——影响范围由该控制点基函数的非零区域决定（三阶时是有限几个 knot span）——"不会牵一发而动全身，影响范围是有界的"
- **性质二（分段描述 / 矩阵形式）**：区间 $[u_m, u_{m+1}]$ 内的曲线**完全由 4 个（$p=3$）控制点描述**——把每个控制点基函数的非零区域**线性映射到 $[0,4]$ 的标准基函数**（"u 到 t 的映射"），代入对应的分段表达式、整理即得 Fast-Planner 里的 $\boldsymbol M_4$ 矩阵——"矩阵结果本身不重要（使用时直接拿来用），但推导过程希望大家理解，因为理解了推导，你对基函数、控制点的概念都会更深入"
- **性质三（连续性）**：$p=0$ 在节点处跳变不连续；$p=1$ 时节点两侧轨迹完全由同一个控制点主导 → 连续；$p \ge 1$ 都连续（"不信可以自己按 $p=1$ 的方式推导"）。二维可视化：$p=0$ 是一串点、$p=1$ 是控制点连线、$p=2$ 三点一段、$p=3$ 四点一段；**增加控制点只会往后追加轨迹、不影响前面**
- **性质四（导数性质）**：**B 样条的导数还是 B 样条**（降一阶），且导数曲线的控制点可**显式写出**——位置（$p=3$）→ 速度（$p=2$，每段 3 个控制点 $\boldsymbol v_i$，由相邻两个位置控制点算出）→ 加速度（$p=1$，2 个控制点 $\boldsymbol a_i$）；证明用数学归纳法（先证基函数求导公式，再代入 B 样条定义整理）；均匀 B 样条的导数控制点计算尤其方便——"这个性质在后面构建优化问题时非常方便使用"
- **定义域为何取 $[u_p, u_{m-p}]$**：端点区域里"每段完全由 4 个控制点决定"与导数性质都不再清晰——"希望在轨迹定义的区间内，所有性质都是非常清晰并且正确的"
- **$m = n + p + 1$**：4 个控制点（$n=3$）、$p=3$ → 节点到最后 $u_7$ → $m=7$；任意阶数同样满足

### ▸凸包性质（Convex Hull Property）：避障约束的基石

凸包性质并非 B 样条独有——Bézier 也有：红色轨迹段由 4 个控制点组成、**轨迹必在这 4 个控制点按顺序连成的凸多面体内**；对位置曲线求导得到的速度曲线（$p=2$、每段 3 控制点）同样满足。最直观的应用就是**避障**：希望轨迹无碰 ⇔ 希望对应凸包内无障碍物。

![Convex Hull Property](./mpv14-local/assets/64p46.png)

*课件原页：Convex Hull Property——安全性 ⇔ 所有凸包 collision-free ⇔ $d_h \gt 0$（$d_h$ 为任意占用 voxel 与凸包内任意点 $\boldsymbol Q_h$ 的距离，但 $\boldsymbol Q_h$ 不好直接约束）；由三角不等式：$\boldsymbol Q_h$ 在凸包内 → $d_h \gt -r_n$、$r_n \le r_{12} + r_{23} + r_{34}$ → $d_h \gt d_c - (r_{12} + r_{23} + r_{34})$；因此只需保证 $d_c \gt 0$ 且 $r_{ij} \lt \frac{d_c}{3}\ (j\in\{1,2,3\})$，凸包必无碰——**对凸包顶点的约束替代了对凸包内任意点的约束**；右图为示意（障碍栅格、$d_c$、$r_{12} r_{23} r_{34}$）。*

## Fast-Planner 后端：轨迹优化与时间重分配

前端得到满足动力学、无碰的轨迹，但直接执行"不太够"——希望**更平滑、控制量更小**。优化问题的自变量只有**控制点**（确定单位时间间隔后）：注意**不是所有控制点都优化**——起点 / 终点状态固定（保证连续性），只优化中间控制点。优化 = 沿 cost 梯度下降：视频中轨迹"被推来推去"，就是每个控制点往让 $f$ 更小的方向变化（视频里的点是轨迹**采样点**，不是控制点）。

### ▸三个 cost

- **① Smoothness（只基于几何信息）**：因为优化后还要重新调整时间，"算加速度或 jerk 的积分意义并不大"——于是直接惩罚 $f_s = \sum_i \big\lVert \boldsymbol q_i - \frac{\boldsymbol q_{i-1} + \boldsymbol q_{i+1}}{2} \big\rVert^2$：本质是**让 $\boldsymbol q_i$ 更接近 $\boldsymbol q_{i-1}$ 与 $\boldsymbol q_{i+1}$ 的连线**（红色小横线更短）；极端情况只考虑这一项 → 控制点全被拉成一条直线；梯度解析可写（模平方求导）
- **② 动力学可行性**：要求整条轨迹每个时刻每维的速度 / 加度都小于允许最大值；penalty 形式——超限产生大 cost、未超限为 0，优化沿梯度收敛到 penalty 为零的区域。**得益于凸包性质**：速度曲线（$p=2$）每段完全由 3 个控制点决定 → **只要求速度控制点 $\boldsymbol v_1,\boldsymbol v_2,\boldsymbol v_3$ 在每一维都 $\lt v_{\max}$，整条速度曲线就都 $\lt v_{\max}$**——"把对整条轨迹的约束变成只对速度 / 加速度控制点的约束"；$\boldsymbol v$ 关于 $\boldsymbol q$ 有解析形式、梯度好求
- **③ 避障（collision）**：$f_c = \sum_i F_c(d(\boldsymbol Q_i))$——$d(\boldsymbol Q_i)$ 是控制点到最近障碍物的距离（二次惩罚形式，让 $d \gt 0$）；$r_{j,j+1}$ 约束完全取决于参数化——控制点取密、时间间隔短则易满足，**一般不进优化问题**；$d$ 通过 **ESDF** 获得（第 ⑧ 节详讲），梯度用三线性插值

![Fast-Planner collision cost](./mpv14-local/assets/64p52.png)

*课件原页：Problem Formulation · collision cost $f_c$——$f_c = \sum_{i=\eta_0}^{N-\eta_1} F_c(d(\boldsymbol Q_i))$，$d(\boldsymbol Q_i)$ = 控制点到最近障碍物的距离；$F_c(d) = (d - d_{thr})^2$（$d \ge d_{thr}$）否则 0；$\partial f_c/\partial\boldsymbol Q_i$ 由 ESDF **trilinear interpolation** 获得；右侧 ESDF 彩色场图。*

### ▸软约束的冲突 → 时间重分配

三个 cost 都是**软约束**（不能 100% 满足）。典型冲突：障碍物把轨迹往外推 → 控制点间距被拉得太长 → 均匀 B 样条下速度控制点 $\propto \|\boldsymbol Q_{i+1} - \boldsymbol Q_i\| / \Delta t$——**距离大、$\Delta t$ 小 → 速度（加速度）控制点超标**，轨迹不满足动力学。Fast-Planner 的策略：优化时把 collision 权重给大、先生成几何上满足避障的轨迹，然后**用非均匀 B 样条重新分配时间**——"只改变时间分配、不改位置控制点，轨迹的几何形状不会变化"。

- **速度侧**：逐维检查超限、找超出最大的分量；由导数公式，每个速度控制点的影响时间范围有限 → **把那段时间扩大**，速度控制点就变小——扩大系数 $\mu$ 有闭式推导（目标：扩大后速度 $\le v_{\max}$）
- **加速度侧**：加速度控制点由**两个速度控制点**组成 → 影响的时间范围更大 → 对范围内每段节点都扩展（$\mu_a$ 推导同理）
- **过度扩展问题 → 迭代小步走**：控制点影响的时间范围较大，若直接按 $\mu$ 一次扩够——"本身下一个速度控制点本来也超了，被你扩完反而不超了，但整段时间扩得太多、整条轨迹速度都变很慢"，速度变化太大。所以算法是**迭代的**：每轮找出 infeasible 的速度 / 加速度控制点，用 **$\alpha_v, \alpha_a$（稍微大于 1、远小于 $\mu_v, \mu_a$）**做小幅扩展，慢慢迭代到全部满足
- **结果**：黄色 = 前端搜出的轨迹、红色 = 后端处理后可直接执行的轨迹——无缝、光滑、满足动力学约束

## Fast-Planner 代码导读

- **目录结构**：`uav_simulator`（仿真工具、地图随机生成、传感器）/ 可视化 GIF / `fast_planner` 本体——其中：launch 脚本、**非均匀 B 样条类**（做时间重分配）、**B 样条轨迹优化**、`path_searching` 三文件（格子地图 A* / kinodynamic Hybrid A* / **拓扑方法**【Fast-Planner 另一篇论文的主要工作，本课不讲】）、`plan_env`（地图生成：ESDF 的生成与操作——"建议比较仔细地阅读，这种地图表示方式在规划任务里很常见"）、`plan_manager`（主文件、一切从 `fast_planner_node` 出发）、多项式轨迹类
- **FSM 状态机**：接口文件里占最大部分——规划时遇到不同任务（急停？执行规划？全局规划还是继续执行？）都由状态机决定；"搞系统的人肯定要搞这个，没写过状态机的推荐看一下"
- **kinodynamicReplan 函数 = 课程所有内容**：① 前端 kinodynamic A* 搜索（`search` 对着 PPT 每一行看）→ ② path → B 样条（用位置信息做**优化初值**；怎么变"论文没强调"——空间位置点**最小二乘**拟合，下节 EGO-Planner 详讲）→ ③ B 样条轨迹优化 → ④ 时间重分配（非均匀 B 样条类反复执行）
- **cost / gradient 的代码模式**：优化器传入一个 int 类型的 cost-function 选择位（要加哪些 cost：smooth / feasibility / 终点……）；objective 函数按位 `if` 决定算哪几项；每个 cost 函数传入自变量 $\boldsymbol q$（控制点）、回传 cost $f$ 与 gradient $\boldsymbol g$——$f$ 乘权重累进总 cost、$\boldsymbol g$ 乘权重累进总梯度（gradient 写法复杂因为"自变量几维、gradient 就对应什么形式"）；用哪个求解框架就去**看它的官方教程**（"非常常见的学习方法"）

## EGO-Planner：ESDF-free 的局部规划

EGO-Planner（Zhou Xin et al., RAL 2021）与 Fast-Planner 同为 B 样条优化思路，最大优点是 **ESDF-free**——避障不依赖 ESDF。为什么不要 ESDF？两个缺点：

![Why not ESDF](./mpv14-local/assets/66p04.png)

*课件原页：Ego-Planner · Why not ESDF?——左：Computation Time 对比（EUROC 数据：ESDF updating 6.41ms vs Planning 1.39ms；Fast-Planner 4.61 / 4.29；**Proposed 0 / 0.81**——建 ESDF 的时间完全省掉）；右：ESDF 的固有缺陷——传感器只能看到障碍物**表面**（Known Obstacle），看不见背面（Unseen Obstacle）→ ESDF 在障碍物两侧都产生排斥（Collision Force 绿箭头上推 + 下推）→ **轨迹卡死贴在表面上（local minimum）**"very common since the camera has no view of the back of the obstacle"。*

- **缺点一（时间）**：建 ESDF 花大量时间——如果不用建 ESDF，规划总时间能像 EGO 一样大幅缩短
- **缺点二（避障 cost 的构建）**：ESDF 基于可见表面建立，优化时把轨迹**推离障碍物**——但障碍物两侧的推力会把轨迹"上面半边往下推、下面半边往上推"，轨迹死死卡在局部极小里出不来
- **EGO 的形而上核心**：轨迹优化过程中**如果轨迹与障碍物发生碰撞，就基于这个碰撞产生一个反方向的力，把轨迹推出来**

### ▸框架：初值无需无碰 + 碰撞则重启优化

- **前端更省**：EGO **不需要无碰初值**——"不需要一个个用 Hybrid A* 生成无碰轨迹"，直接不考虑障碍物、生成一条满足起终点状态约束的平滑轨迹作初值即可（Fast-Planner 则要先搜索出无碰轨迹再优化）
- **外圈循环**：每次更新轨迹后**检查是否碰撞**——无碰继续优化；碰了则**针对该碰撞增加一个新的"推力" cost → 优化问题发生变化 → 必须重启优化问题**（"熟悉优化的都知道，问题变了不能继续在原问题上优化"）——基于当前优化结果 + 新 cost 重新优化，直到无碰收敛
- **同样用均匀 B 样条优化** → 同样有时间分配不合理问题 → 最后做时间重分配（思路与 Fast-Planner **完全不同**，见下）

### ▸推力怎么来：PV 对与"简单距离场"

- **检查控制点**：挨个检查，找出**在障碍物内的控制点** $\boldsymbol q$（以及不在障碍物内的相邻控制点）
- **A* 找表面**：以这两个控制点为起终点跑一次**最普通的 A***（不是 Hybrid A*）
- **构造 PV 对**：找 $\boldsymbol q$ 的**速度方向** → 以速度方向为法向量、过 $\boldsymbol q$ 找一个平面 → 该平面与障碍物表面的交点记为 $\boldsymbol p$ → $\boldsymbol v = (\boldsymbol p - \boldsymbol q)/\lVert\boldsymbol p - \boldsymbol q\rVert$（$\boldsymbol q$ 指向 $\boldsymbol p$ 的单位向量）——记作 $(\boldsymbol p, \boldsymbol v)$ 对
- **"障碍物距离"**：$d(\boldsymbol q) = (\boldsymbol q - \boldsymbol p)^T\boldsymbol v$——它像一个**非常简单的距离场**：过 $\boldsymbol p$、垂直于 $\boldsymbol v$ 的分界面为 0，沿 $\boldsymbol v$ 方向均匀增加、反方向均匀减小（场里只有 $\boldsymbol q$ 是变量）
- **惩罚**：要求 $d \gt$ 安全阈值（如 0.6），直接惩罚 $(d - 0.6)^2$——优化时 $d$ 逐渐靠近 0.6，动态看就是**控制点被一点一点推出障碍物**的过程；$\partial d / \partial \boldsymbol q = \boldsymbol v$，梯度就是 $\boldsymbol v$ 方向

![Collision Avoidance Force Estimation](./mpv14-local/assets/66p09.png)

*课件原页：Collision Avoidance Force Estimation——轨迹利用距离与梯度信息脱困：要求障碍物距离 $d = (\boldsymbol Q - \boldsymbol p)^T\boldsymbol v \gt 0.6$；左图轨迹逐次迭代（$d = 0 \to 0.1 \to \cdots \to 0.8$ ✓），每点 $\partial d/\partial \boldsymbol Q = \boldsymbol v$；右图"简单距离场"：过 $\boldsymbol p$ 的分界面两侧 Distance Value 红高蓝低、沿 $\boldsymbol v$ 均匀变化。*

![动图：svg-ego](./mpv14-local/assets/demo-shots/svg-ego.png)

> EGO-Planner 推离过程的直观版：**无碰撞感知的初值 B-spline → 控制点 Q 被查出在障碍物内 → A* 找最近表面点 p、得 PV 对与分界面 → 惩罚 $(d-d_{thr})^2$ 让 Q 沿推离方向 v 逐次外移、d 从 0 增到 0.8（≥ 0.6）→ 轨迹脱离障碍物**。对照左图：这就是"基于碰撞产生反方向的力"。

动图 · EGO-Planner 的碰撞推力与迭代推离（对应课件 Collision Avoidance Force Estimation）

### ▸三个 cost 与梯度对比

- **Smoothness**：论文一（Fast-Planner 原始版）惩罚高阶量积分、Fast-Planner 教材版用几何信息——**EGO 把两者结合：直接惩罚加速度与 jerk 的大小**；同样靠凸包性质只惩罚对应控制点（"这种套路已经很熟悉了"）；注意权重的上标与论文稍有不同（"作者打错了，发现不同不要奇怪"）
- **Feasibility**：与 Fast-Planner 等算法差不多——限制高阶量不超过最大值，**多了对 jerk 的惩罚**；小 $f$ 函数设计：临界值附近用三阶函数上升更快、之后放缓——参数 $a_1 b_1 c_1, a_2 b_2 c_2$ 为满足**二阶连续**（梯度也连续）而设置（"EGO 作者非常喜欢把函数设计成二阶连续可导"）
- **Collision-free（EGO 最独特）**：把"轨迹远离障碍物"变成"**控制点远离障碍物**"（凸包性质，早已熟悉）；一个控制点优化过程中可能碰到**多次不同障碍物**（"推推推推到碰到上面障碍物、最后才优化出中间这种情况"）→ 每个控制点的碰撞 cost 是多次碰撞的叠加；$J_c$ 同样设计成二阶连续可导
- **梯度对比（EGO 的关键优势）**：ESDF 方法求梯度要**三线性插值**（3D 环境所以三维插值），且 ESDF 梯度**不连续**；EGO 对 $d(\boldsymbol q) = (\boldsymbol q - \boldsymbol p)^T\boldsymbol v$ 用链式法则展开 → **梯度解析可求、连续**——加上省掉建 ESDF 的时间，这是 EGO 最大的亮点

### ▸时间重分配：均匀 B 样条 + 最小二乘 + 椭圆拟合

- **非均匀路线的坏处**（Fast-Planner 的做法）：在轨迹初状态附近调整时间 → 初状态的**高阶量发生变化**——"本来规划的轨迹初速度是这样的，调完时间后速度变小了、轨迹变短了，实机飞行时飞机就需要突然减速来跟上期望速度"
- **EGO 的三步**：① **算新 $\Delta t$**：逐控制点、**逐维**查超限 → 算时间扩展系数（速度一次方、加速度带根号、jerk 三次根号——Fast-Planner 已推导过）→ 中间时间间隔变长；② **最小二乘算初值**；③ **refine 优化**（不含 collision，用曲线匹配替代）
- **最小二乘初值**：新轨迹 $\boldsymbol \Phi_f$ 与旧轨迹 $\boldsymbol \Phi_s$ 只有两处不同——$\boldsymbol s$ 函数（时间归一化，因为改了时间）与控制点 $\boldsymbol q$（待求）。需求：**每个扩展后的新时间上，新轨迹的位置与旧轨迹在对应旧时间上的位置相同**，并且**首末状态也相同**（避免初状态高阶量变化）→ 代入展开整理成 $A\boldsymbol q = B$ 的**最小二乘**形式、有闭式解——"计算优化初值是非常工程的事情，这里正好以它为例详细讲解"
- **Fitting penalty（曲线匹配）**：refine 阶段不再有 collision cost，换成"新轨迹与旧轨迹贴合"的 cost——旧轨迹已无碰，贴合它就能继承避障。**小技巧**：在与速度**垂直**的方向上希望贴合得尽可能好（权重高），沿**速度**方向放松（权重低）——"如果放松一点能让轨迹更平滑，我也是愿意的"；两种距离用**点乘（沿速度）与叉乘（垂直速度）**实现，写成 $T_f = \int_0^1 \big(\frac{d_r^2}{b^2} + \frac{d_a^2}{a^2}\big)d\alpha$ 的形式——"非常像一个椭圆的长轴和短轴"

![Trajectory Refinement: Fitting penalty](./mpv14-local/assets/66p22.png)

*课件原页：Trajectory Refinement · Fitting penalty $T_f$——各向异性位移积分：$d_a(\alpha) = \big\lVert (\boldsymbol\Phi_f - \boldsymbol\Phi_s) - \overline{(\boldsymbol\Phi_f - \boldsymbol\Phi_s)\cdot\bar{\boldsymbol v}} \big\rVert$（axial 沿速度方向、low penalty weight）、$d_r(\alpha) = \lVert (\boldsymbol\Phi_f(\alpha) - \boldsymbol\Phi_s(\alpha)) \times \bar{\boldsymbol v} \rVert$（radial 垂直速度、high penalty weight）；$T_f = \int_0^1\big(\frac{d_r(\alpha)^2}{b^2} + \frac{d_a(\alpha)^2}{a^2}\big)d\alpha$，其中 $a$ 与 $b$ 分别是椭圆的半长轴与半短轴（$b$ 小 → 垂直速度方向的位移被重罚、$a$ 大 → 沿速度方向放松）；下图：黑 = 原轨迹、绿 = 新轨迹，红椭圆示意两种位移。*

EGO-Planner 框架全流程回顾
 ① 不考虑碰撞生成平滑 B-spline 初值 → ② 均匀 B-spline 轨迹优化：发现控制点碰障碍 → 停止优化、产生新 cost 项加入 → *重启优化问题* → 直到收敛生成 collision-free 均匀 B-spline → ③ 时间重分配（与 Fast-Planner 不同：仍用均匀 B-spline）——先算 $\Delta t$，再用最小二乘得初值，最后做"曲线拟合"式 refine（smooth + fitting + feasibility）→ 得到动力学可行、collision-free、smooth 的轨迹。

## EGO-Planner 代码导读

- **三大块回顾**：初值生成（不考虑障碍物的 B 样条）→ 轨迹优化（检查碰撞、重建优化问题）→ 时间重分配（refine 优化）
- **目录**：src 主代码 + simulator（与 Fast-Planner 相似）；包：轨迹优化、`path_searching`（A* 与 dynamic A*——本方法**并没有用到**）、地图、主函数、可视化、多项式轨迹类；主函数初始化 + spin，外层同样是状态机
- **reboundReplan 函数 = 三大块全在这**：① `initP` 生成初值——**else 分支**：已有轨迹时基于旧轨迹生成初值，"好处是重规划频率比较高（10 赫兹、20 赫兹）时轨迹一致性更高，不会一会儿想往左飞一会儿想往右飞"；初值不是 B 样条的（如多项式）要先转 B 样条——传入轨迹点集 + 起终点高阶约束（速度、加速度），**最小二乘**求控制点（时间重分配时还会再求一次）→ ② 轨迹优化 → ③ 必要时时间重分配 → pub 结果
- **轨迹优化函数**：传入 $\Delta t$ → `reboundOptimize`——外层**大 do-while 循环**（检查碰撞 → 碰撞则加推力重建优化问题，"防止生成太多次推力、求解时间太长"）；优化器是 **LBFGS**——只要学会调用方式（自变量数量、cost 函数指针）；`combineCost` 按位算三项（smooth / collision / feasibility）
- **collision 项的特殊点**：计算 cost / gradient **之前先检查碰撞**——发生碰撞就停止优化问题（返回标志重建）；未碰撞则按 PV 对方法算（"这里是三次方、这里是平方、再加常数——跟论文里的形式一样，对着看就行"）；**优化开始前要先算一遍 PV 对**（初始轨迹最容易碰障碍——因为它没考虑碰撞），在一个"非常长的函数"里完成
- **refine 与 rebound 的区别**：refine 传入新控制点 + 新时间、**不含 collision**；三项 = smooth + **曲线拟合（fitness）** + feasibility——拟合项就是**点乘距离（沿速度）与叉乘距离（垂直速度）**、算范数、除以 $b^2$ / $a^2$（椭圆权重）——"跟 PPT 讲的完全一样"
- **学习建议**："看完 PPT 觉得不得劲的话，非常建议从 reboundReplan 这个最外层函数开始把讲的内容搞懂；想更熟悉 EGO 就从状态机文件开始把整个看一遍，一定大有收获"

## 规划的地基：Occupancy Grid Map 与 ESDF

两个框架的代码里，除仿真与规划外还有一块重要内容——地图（都叫 `plan_env`，environment）。两种地图：**Occupancy Grid Map**（把带噪声的传感器数据实时建图——"这个功能听起来就非常重要"）与 **ESDF**（Fast-Planner 避障用；EGO 不用 ESDF 但同样用 OGM）。EGO 实验视频：机载双目在未知环境穿梭飞行、一边飞一边建图——free 区域不处理、障碍物区域用栅格表示。

### ▸Occupancy Grid Map：贝叶斯 log-odds 递推

- **栅格地图基础**：把区域分成许多小栅格、每格放一个二值变量（0 = free、1 = 障碍物）
- **问题**：传感器数据有噪声——"这一次观测说这个格子是障碍物，下一次观测又说它 free 了，怎么办？" → 对每个栅格 $m_i$ 引入**二值随机变量**，基于所有观测 $z_{1:t}$ 计算**状态后验概率** $p(m_i \mid z_{1:t})$（占用记 $p(m_i=1)$、free 记 $p(m_i=0)$，两者和为 1）
- **推导链**：贝叶斯展开 → 条件上加 $z_{1:t-1}$ → **马尔可夫假设**（前面的观测与当前观测独立无关）→ 占用 / free 两个后验式（形式里隐含"基于第 $t$ 次观测的更新"关系）→ **两式相除**约掉相同项 → 套 log 记 $l_t(m_i)$ → 中间项即**逆传感器模型**——不直观，再用一次贝叶斯展开把它写成**传感器模型**（"基于当前栅格状态得到这次观测是 0/1 的概率"——直观、基于传感器本身），分母相同约掉
- **最终递推**：假设传感器模型不随时间变（观测 free / occupy 各为定值）→ **更新只需加减法**：观测到 free 就减一点、观测到 occupancy 就加一点

![OGM Recursive Update](./mpv14-local/assets/68p13.png)

*课件原页：Occupancy Grid Map · Recursive Update——栅格 $m_i$ 的状态由观测 $z$ 递推更新：$l_t(m_i) = \log\frac{p(m_i \mid z_t)}{p(\bar m_i \mid z_t)} - l_0(m_i) + l_{t-1}(m_i)$；其中 $p(z_t \mid m_i)$ 是 sensor model（传感器模型）、$p(m_i \mid z_t)$ 是 inverse sensor model（逆传感器模型）。*

- **$l_t$ 与后验概率等价**：把 $l_t$ 关于后验概率的函数 $f$ 画出来——自变量从 0 到 1、$f$ 单调地从 $-\infty$ 连续变到 $+\infty$ → 设阈值 0.5（$p \gt 0.5$ 判占用）等价于判 **$l_t \gt 0$ 占用、$l_t \lt 0$ free**
- **更新流程**（经典栅格图回顾）：初始化 $l = 0$ → 第一次观测把 free 区域都减、occupancy 都加 → 下一次观测在某些格上再加 / 减……每来一次传感器数据（雷达或视觉）都做类似操作 → 逐渐建出 OGM
- **噪声校正实例**：2D 激光雷达——左边传感器数据累积图噪点多、右边 OGM 噪点明显少；深度相机探索视频——早期因噪声建错的地方，**更多观测之后被校正回来**（"这就是 OGM 非常好的地方：能处理带噪声的传感器"）
- **滚动地图**：OGM 需要提前开辟地图大小的内存 → 地图很大时用 **scrolling occupancy grid**——让中间的地图区域随机器人移动而移动，内存压力小得多

### ▸ESDF：抛物线下包络一次建场

- **符号 S 的含义**：ESDF 存"到最近障碍物分界面的距离"——**free 栅格存正值**（到最近障碍物的距离）；**障碍物栅格存负值**（到最近 free 栅格的距离取负号）
- **方法谱系**：数据来源可以是 grid map 或 TSDF；建立方式可增量式或一次性——本课讲**从栅格地图一次性建立**（与 Fast-Planner 代码相同）。为什么不用增量式？"局部规划每次规划的区域都比较小"——增量式建整个地图内存开销没必要，且一次性方法实现更方便；实际是**滚动地重建局部 ESDF**（往前飞一点、重新建、再规划）
- **一维情形 = 抛物线下包络**：横轴每个整数位置 $n$ 放一个二次函数 $f_n(p) = (p-n)^2 + F(n)$——多个障碍物多根抛物线，**下包络恰是每个栅格到最近障碍物的距离平方** $D(p) = \min_{o\in\psi}(p-o)^2$
- **一般形式**：$D(p) = \min_{q\in\mathcal G}\big((p-q)^2 + F(q)\big)$——$F(q)$ 在一维例里全为 0，是给高维留的伏笔；**两抛物线只有一个交点**：$(s-p)^2 + F_p = (s-q)^2 + F_q$ 展开后 $s^2$ 消掉 → $s = \frac{(q^2 + F_q) - (p^2 + F_p)}{2(q-p)}$
- **伪代码**：一维下包络有成熟的 $O(n)$ 伪代码（Felzenszwalb & Huttenlocher）——"逻辑比较绕，这节课不展开；建议基于一维图自己推一推；要自己实现 ESDF 可以大胆直接按伪代码写——Fast-Planner 的 ESDF 生成也是基于这个伪代码思路"

![ESDF One Dimension Case](./mpv14-local/assets/68p30.png)

*课件原页：ESDF · One Dimension Case——$D(p) = \min_{o\in\psi}(p-o)^2$：一维栅格地图（白 = Free、黑 = Occupied）上，每个障碍物放出一条平方距离抛物线，红线为**下包络** = 各栅格到最近障碍物的平方距离（注释：$D(p)$ 为一维栅格 $p$ 的障碍物距离；$o\in\psi$ 为距 $p$ 最近的障碍物）。*

- **高维 = 逐维分解刷几遍**：二维 $D_f(x,y) = \min_{x'}\big\{(x-x')^2 + \big[\min_{y'}\big\{(y-y')^2 + f(x',y')\big\}\big]\big\}$——第一项与 $y'$ 无关；固定 $x'$ 后中括号就是**一维情形** → 先沿 $y$ 方向一列一列算一维下包络，再沿 $x$ 方向一行一行算一次（第二次把每格已存的值当"额外距离"加进去）——"地图沿着有几维，我们就刷几次"；三维就是 $z$ 一次、$y$ 一次、$x$ 一次。数值例：$f$ 全置零 → 每列变成一维问题（该列无障碍物则给 $\infty^2$ = "无穷远处有个障碍物"）
- **符号处理**：定义障碍物内存储值 = "到最近 free 栅格的距离"取负 → 把地图**反转**（free ↔ occupancy）→ 用同样三循环算一遍 → **所有值加负号** → 与正向场叠加 = 完整 ESDF（代码：occupancy buffer 1 = 占用 / 0 = free，反向 buffer 恰好反过来置位，negative 数组记录、叠加时加负号）
- **插值**：栅格中心才有值，查询点不在中心 → 插值。一维线性插值 $L$（$p = (1-t)f(A) + t\,f(B)$，$t\in[0,1]$）；二维双线性（先 $p_1, p_2$ 两点行插值、再对 $p$ 插值）；**三维三线性**：过 $g$ 找垂直 $x$ 轴的平面得 $A,B,C,D$ 四点（3D → 2D）→ 过 $g$ 平行 $z$ 轴的线得 $E, F$ 两点（2D → 1D）→ $g$ 线性插值——"三维降到二维、二维再降到一维"
- **梯度**：梯度 = ESDF 值在 $x,y,z$ 三个方向各自的变化——一维一维算（如 $grad_z = \frac{f(F) - f(E)}{\Delta}$，$\Delta$ 取 1）；梯度本身也是线性算法 → 可以**用线性插值取得梯度**（先求 $E,F$ 的 $y$ 梯度再插值；$A,B,C,D$ 的 $x$ 梯度同理）

![ESDF Arbitrary Dimensions](./mpv14-local/assets/68p34.png)

*课件原页：ESDF · Arbitrary Dimensions——$D_f(x,y) = \min_{x'}\{(x-x')^2 + \underbrace{\min_{y'}\{(y-y')^2 + f(x',y')\}}_{\text{红框：化为一维情形}}\}$；7×8 栅格数值例（黑格 = $0^2$ 障碍物、$\infty^2$ = 该列无障碍物），红框圈出按列按行的两次一维扫描。*

建图部分的学习建议
 这两部分在 Fast-Planner / EGO-Planner 里"内容大差不差"——要读代码推荐先看 *Fast-Planner*（既包含 OGM 也包含 ESDF）。强烈建议把代码过一遍并跑起来：有条件的话用传感器录一些数据（*位姿 + 点云或深度图*）跑建图包；没条件就跑通 Fast-Planner 自带的仿真仔细看一遍。"这一方面独立于规划，但是又非常基础、非常通用的一个知识，希望大家能对它有比较好的掌握。"

## 要点与总结

| 维度 | Fast-Planner | EGO-Planner |
| --- | --- | --- |
| 前端初值 | Hybrid A*（primitive + OBVP heuristic + 直连终点），**必须无碰** | 不考虑碰撞直接生成平滑轨迹（重规划时基于旧轨迹保一致性） |
| 避障表示 | **ESDF**：$d(\boldsymbol Q_i)$ 查表 + 三线性插值梯度（梯度不连续） | **ESDF-free**：PV 对 $(\boldsymbol p, \boldsymbol v)$ 构造线性"简单距离场"，梯度解析连续 |
| 优化循环 | 一次构建三 cost（smooth 几何 / feasibility 凸包 / collision ESDF）求解 | 外圈 do-while：碰撞 → 加新 cost → **重启优化问题**（LBFGS） |
| smooth cost | 只惩罚几何（$\boldsymbol q_i$ 偏离邻点中点）——"优化后还要调时间，积分没意义" | 惩罚**加速度与 jerk 大小**（结合论文一的积分思路） |
| 时间重分配 | **非均匀 B 样条**：$\mu_v/\mu_a$ 闭式系数 + $\alpha_v/\alpha_a$ 迭代小步扩展（防过度扩展） | **均匀 B 样条**：$\Delta t$ 扩展 + 最小二乘初值（含首末状态）+ 椭圆 fitting penalty |
| 初状态影响 | 调时间会改变初状态高阶量 → 实机可能需要突然减速 | 最小二乘显式约束首末状态相同 → 初状态高阶量不变 |


控制输入三维均匀离散 → $(2r+1)^3$ 个 primitive（$T$ 固定）；cost 无需积分（$J = \rho T + T\lVert\boldsymbol u^d\rVert^2$ 逐段累加）；heuristic 用 OBVP 三阶多项式（对 $T$ 求导取 $T_R$）；AnalyticExpand 直连终点加速——"primitive 一步步走不保证恰好命中终点"。

要点 2
 B 样条：为什么不用多项式 / Bézier

多项式系数抽象、Bézier 阶数随控制点涨 + 动一点全身动；B 样条 = 分段特殊 Bézier（连接处天生平滑）。四性质：局部性（影响有界）、分段矩阵 $\boldsymbol M_4$（基函数区域线性映射到标准基函数推导）、$p\ge1$ 连续、导数还是 B 样条（控制点显式可算）——避障靠凸包性质：$d_c \gt 0$ 且 $r_{ij} \lt d_c/3$。

要点 3
 Fast-Planner：三个 cost + 迭代调时

smooth 只用几何（$\lVert\boldsymbol q_i - \frac{\boldsymbol q_{i-1}+\boldsymbol q_{i+1}}{2}\rVert^2$）、feasibility 靠凸包性质只约束速度 / 加速度控制点、collision 用 ESDF + 三线性插值梯度；全是软约束 → 障碍外推拉长控制点间距导致速度超标 → 非均匀 B 样条重分配：$\mu$ 闭式 + $\alpha$ 迭代小步，防"一次扩够整条轨迹变太慢"。

要点 4
 EGO：把 ESDF 换成 PV 对

ESDF 两缺点：建图慢（EUROC 上 6.41ms vs 规划 1.39ms）+ 只见表面 → 内部两侧对推卡死 local min；EGO 初值无需无碰，碰撞时 A* 找表面点 $\boldsymbol p$、速度法向分界面、$\boldsymbol v = (\boldsymbol p - \boldsymbol q)/\lVert\cdot\rVert$、$d = (\boldsymbol q - \boldsymbol p)^T\boldsymbol v$ 是"沿 v 匀变的简单距离场"，惩罚 $(d - 0.6)^2$ → 控制点被逐次推出；梯度解析连续。

要点 5
 时间重分配的两派分歧

Fast-Planner 用非均匀 B 样条（只调时间几何形状不变）但初状态高阶量会变；EGO 坚持均匀 B 样条：Δt 扩展（jerk 三次根号）→ 最小二乘求新控制点（新时间位置对齐旧时间 + 首末状态相同，闭式解）→ refine 用椭圆 fitting penalty（垂直速度方向权重大、沿速度放松）继承避障且换平滑。

要点 6
 规划的地基：两块地图

OGM：栅格二值随机变量 + 贝叶斯 log-odds 递推 $l_t = l_{t-1} + \log\text{odds}(z_t) - l_0$（传感器模型定值 → 加减法更新、阈值 0.5 ⇔ $l_t \gt 0$），噪声可被后续观测校正，大地图用滚动地图；ESDF：free 正 / 障碍物负（反转地图算负场叠加）、$D(p) = \min\{(p-q)^2 + F(q)\}$ 抛物线下包络（两抛物线仅一个交点、$O(n)$ 伪代码）、逐维扫描刷几遍、三线性插值 + 插值取梯度。

📐 与前面章节的呼应（收官小结）

**Hybrid A* 前端** = 第 4 章 kinodynamic 搜索的工程化（primitive 生成、OBVP heuristic 全部来自第 4 章）；**B 样条四性质与凸包** = 第 5 章"样条表示"的完整理论版（第 5 章只用结论，本讲把 $\boldsymbol M_4$ 从 Cox-de Boor 一路推出来）；**三 cost 构建** = 第 6 章软硬约束框架的落地（smooth 几何惩罚 = 第 6 章"time-integral vs 几何"之争的工程取舍；凸包避障与第 11 章 Bézier 凸包同源）；**EGO 的 PV 对** = 把第 6 章 ESDF 推离换成"碰撞点 + 推离方向"的解析场——与第 12 章 MPC"线性化 + 解析梯度"的思想一致；**时间重分配**回应第 6 章"时间分配是凸优化软肋"（两派都是迭代地"先空间后时间"）；**OGM / ESDF** 补上第 2 章"栅格地图"与第 6 章 ESDF 梯度的来龙去脉。至此，14 章从搜索、采样、动力学约束、轨迹生成与优化、决策与控制，到多机、集群、局部框架——**从"会规划一条轨迹"到"会造一个会飞的系统"**的完整闭环。

### ▸思考题

1. Hybrid A* 的 AnalyticExpand（直连终点）与第 2 章 RRT 的"goal bias"在加速机制上有什么本质区别？为什么前者能保证找到的仍是最优（或 bounded）解而后者不能？
2. B 样条"每段完全由 4 个控制点决定"来自基函数的紧支撑——如果改用不归一化的节点向量（非均匀），$\boldsymbol M_4$ 矩阵还会是常数吗？这正是 Fast-Planner 时间重分配要面对什么代价？
3. Fast-Planner 的 smooth cost 故意不用 time-integral——但 EGO 却惩罚加速度 / jerk 大小，两者其实都"避开了积分"。真正的差别在哪里？（提示：谁在 refine 阶段还要二次拟合）
4. EGO 的"简单距离场"在凸障碍上等价于线性斜坡、在凹障碍上呢？什么情况下 PV 对推力会把控制点推进另一个障碍物？外圈 do-while 是如何兜底的？
5. 时间重分配两派：非均匀 B 样条（Fast-Planner）牺牲初状态高阶量、均匀 B 样条 + 最小二乘（EGO）牺牲什么？（提示：拟合残差与 $a/b$ 椭圆权重的作用）
6. OGM 的 log-odds 更新假设传感器模型时不变且各次观测马尔可夫独立——动态障碍物（行人 / 车辆）进入又离开时，朴素 OGM 会发生什么？滚动地图 + 膨胀/清除策略应怎么改？


---

# 开发环境准备：Ubuntu + ROS

*主线 8 章的 ROS/C++ 作业都跑在同一套环境上。这份助教文档把**安装教程链接**与**高频问题**做了一次集中说明——最关键的一条：**课程 C++ 版作业基于 ROS kinetic，推荐严格搭配 Ubuntu 16.04**（装 Ubuntu 18.04 及以上的 ROS 版本无法对应，可能造成部分作业 ROS package 编译问题）。*

`Ubuntu 16.04 + ROS kinetic` · `catkin 工作空间` · `高频问题速查`

## 安装教程（搬运权威来源）

"Ubuntu 安装网上的一些教程已经非常详细，ROS 的安装则以 ROS wiki 最权威，这里做一下搬运，过程中有问题再沟通。"三个链接：

- **Win10 + Ubuntu 16.04 双系统**：blog.csdn.net/dcrmg/article/details/79600421
- **VMware 虚拟机安装 Ubuntu**：blog.csdn.net/davidhzq/article/details/102575343
- **ROS kinetic 安装**：wiki.ros.org/cn/kinetic/Installation/Ubuntu

## 高频问题统一说明（八条）

- **① 版本说明**：课程 C++ 版作业基于 ROS kinetic → 推荐 ubuntu16；对 Ubuntu / ROS 开发不熟悉的同学建议**严格 ubuntu16 + ROS kinetic**，避免额外麻烦
- **② 语言问题**：推荐英文，中文也可——注意避免**文件路径中出现中文**可能导致的问题；安装后语言可切换，不用纠结
- **③ 虚拟机 vs 双系统**：虚拟机在 GPU 使用、CPU SIMD 向量化加速、串口等外设通讯、VPN 翻墙、文件传输等方面可能遇到棘手问题——"从长远学习角度更推荐双系统，仅针对本课程则二者都可以"
- **④ apt 命令出错**（`apt-get update` / `apt-get install ros-kinetic-desktop-full`）：绝大部分是**网络问题**——换 apt 国内源、用手机热点等
- **⑤ rosdep update 报错**：同样是网络问题——除上述手段外可改 DNS / IP 配置；也可以**从其他装好 ROS kinetic 的电脑拷贝 rosdep 过来**绕开下载
- **⑥ sudo rosdep init 出错**：一般为 python 组件缺失 → `sudo apt-get install python-rosdep python-wstool`
- **⑦ IDE 选择**：推荐 CLion 或 VSCode；不用 IDE 也行——"任意编辑器 + 终端 catkin + gdb 也很好用，看个人习惯，不要过度纠结工具的使用"
- **⑧ 删除 Ubuntu 系统**：虚拟机直接删对应虚拟机文件；**双系统不要直接在 Windows 下删除 Ubuntu 分区**（grub 引导丢失会进不去 Windows）——先用 EasyUEFI 等工具删除 grub 引导，再删分区释放空间

文档结尾的话

助教表示自己的虚拟机装了 50 多 GB、含个人文件不便分享——"鼓励大家**自己动手安装配置**，熟悉下相关操作，不要做伸手党"；当然配置好的同学也可以分享虚拟机文件帮助其他同学。"其他问题欢迎大家抛出来一同解决。"环境搭建完成后，回到第 1 章「作业资料」小节（../mpv01-overview/）开始创建 catkin 工作空间。


---

# 大作业解答：把前八章装进一个状态机里跑起来

*课程大作业（无人机局部规划器）的完整讲解。**任务形态**：trajectory generator node 接收里程计、目标点与局部地图三路输入，持续 **replan**，输出给 trajectory server 离散执行。**滚动规划三色策略**（灰 pass 定方向 → 蓝色优化轨迹 → 只执行红色视野内段）；**五状态有限状态机**（INITIAL / WAIT_TARGET / GENERATE / EXECUTE / REPLAN）由 0.01s 定时回调驱动、EXECUTE 态四个 if 决定去留；**提前规划 trick**（取 0.1s 后轨迹上的点作下次规划起点）；改进方向直指第 6 课（硬约束走廊 / 软约束 ESDF）与 **Fast-Planner 开源代码**；最后逐一回答八个真实问题（odom 置位、射线简化 A*、时间 vs 位置触发等）。*

`三输入一输出 replan` · `五状态 FSM · 0.01s 回调` · `A* + minimum snap + 插点` · `Fast-Planner 推荐`

📌 素材说明（本章必读）

本章**没有课件 PDF**——页面完全按 26 分钟讲解视频的转写稿整理（素材文件夹中的 `Project.rar` 是大作业题目材料包，非视频内容）。本章是"应用与整合"性质：第 2 章（A*）、第 4 章（Hybrid A* 状态机思想）、第 5 章（minimum snap 闭式解 + 时间分配）、第 6 章（硬 / 软约束）的知识在此合龙。

## 大作业全景：三输入、一输出、一个 replan

大作业给了很多代码包，但**核心是 trajectory generator node**。它在给定三路信息的基础上工作：

- **输入 ① odom 信息**：从别的包读入的实时机身状态——机器人 / 无人机的位置、速度等状态信息
- **输入 ② waypoint**：rviz 里用插件给定的终点位置信息
- **输入 ③ local map**：render node 仿真"全局地图里无人机前方一部分"的局部地图信息
- **任务 = replan 过程**：在不断获取新信息的情况下，根据自身的 state 与 local map 情况**调整我们的 trajectory**
- **输出**：不是直接送控制器，而是送 **trajectory server**——这个工具把优化产生的一段段轨迹**离散成可供执行器执行的期望控制指令**；我们只需按 message 格式输出一条 trajectory

为什么要有有限状态机？（"为什么有那么多 switch case"）
 无人机执行是"规划一段 → 执行一段 → 规划下一段"的循环，而每个阶段的行为完全不同（等待 / 生成 / 执行 / 重规划）——用一个带 **0.01 秒定时回调**的状态机统一管理这些阶段的切换与跳转条件，就是大作业框架的核心骨架（详见 sec3）。

难度评价（讲师原话）："在之前的一些内容作业自己独立完成的情况下，**这个作业的难度其实是不算太大的**"——因为 A* 与 minimum snap 的代码都在之前的课程作业里完成过，本章的新增量是"把它们接进一个会 replan 的框架"。

### ▸题目原文：Project.rar 里的「大作业说明.md」与工程包结构

解压 Project.rar 后，权威的任务描述就在 `Project/src/src/大作业说明.md` 里（比视频更细）。大作业涉及四个方面：**路径搜索、轨迹生成、轨迹重优化、由传感器范围有限所导致的重规划**——正好对应本章 ② ~ ⑤ 节的解答顺序。安装两步：系统依赖 `libopenblas / liblapack / libarpack / libsuperlu` + 源码编译 **Armadillo 9.870.2**（rar 内自带 tar.xz，线性代数库）。

| 功能包 | 角色 |
| --- | --- |
| `random_complex`（map_generator） | 随机生成障碍物点云地图（random_complex_generator.cpp，read_only） |
| `waypoint_generator` | 给定目标点（read_only/Utils） |
| `odom_visualization` | 四旋翼可视化 |
| `pcl_render_node`（map_render） | 简单版局部传感器模型——返回**局部范围内**的障碍物点云（即输入 ③ local map 的来源） |
| **`trajectory_generator_node`** | **大作业核心，待填**：生成一条可行的多项式轨迹（read_only 包之外唯一要动的 trajectory_generator 包） |
| `traj_server` | 把多项式轨迹转换为控制指令（即上文 trajectory server） |
| `so3_control` / `quadrotor_simulator_so3` | 控制指令 → 实际控制量 / 无人机仿真模型（read_only） |


- **作业任务六步（说明.md 原文）**：① 阅读代码——画出 trajectory_generator_node 运行流程图（厘清几个状态之间的切换过程 + 各主要功能调用关系，不深入功能内部如 A* 流程）；② path planning——推荐 A*，也可用其他方案；③ **simplify the path**——把整条 path 简化为少数关键 waypoints，推荐 **RDP 算法**（Ramer–Douglas–Peucker：递归找"距首尾连线最远的点"，超阈值 ε 就分裂递归，否则保留首尾两点——说明.md 附完整伪代码）；④ trajectory optimization——推荐 minimum snap；⑤ **safe checking**——验证生成的轨迹是否安全；⑥ trajectory reoptimization——只针对 minimum snap：该方法只优化连续性、不保证不撞障碍物，撞的部分要重优化（推荐文献：Roy et al. "Polynomial Trajectory Planning for Aggressive Quadrotor Flight in Dense Indoor Environments" **part 3.5**，MIT DSpace 可下载）
- **评分标准**：**合格** = 正确完成流程图；**良好** = 程序正确运行、实现 demo 效果；**优秀** = 提供分析报告——① A* path 与 simplified path 的可视化比较 ② trajectory reoptimization 前后的可视化比较 ③ 其他
- **与解答的对应**：本章 ③ 节的状态机 = 任务①的"流程图"答案；② 节三色滚动 = 任务②③⑤的运行时串接；④ 节"回到第 6 课" = 任务⑥的重优化——六章前的作业（A*、minimum snap）在此全部派上用场

## 为什么要 replan：滚动规划的三色策略

**根本原因**：机载摄像头的**传感器范围有限**，同时由于遮挡，我们可能只看得到局部的有用信息——所以必须采用**滚动优化的规划策略**：

![动图：svg-rollplan](./mpv09-project/assets/demo-shots/svg-rollplan.png)

> 三色分工：**灰色 pass（A* / RRT* 图搜索）给方向性与中间 waypoint → 蓝色（只对传感器范围内的点做后端优化）得连续光滑轨迹 → 红色（视野内、离相机足够近的段）才真正被执行**——留出冗余，越靠近相机越可信。

动图 1 · 滚动规划的三色策略（对应讲解视频的 RViz 演示）

- **Step 1（灰）**：沿当前起点做图搜索（可以是 A*，也可以是 RRT*），搜出一条粗糙的几何轨迹——"给了我们一个方向性，也给了我们一些中间要过的 waypoint"
- **Step 2（蓝）**：由于传感器范围有限，**只针对传感器范围里面的点做后端优化**，生成一条连续光滑的轨迹（从起点到感知边界）
- **Step 3（红）**：实际执行时只执行红色段——机载传感器类似扇形（摄像头），**离摄像头越近越准确**，所以要留出冗余、只执行视角范围内离自己一定距离的轨迹段
- **执行循环**：接近红色终点段时开始下一次优化、准备下一段轨迹；抵达红色点后**自动切换**到已优化好的下一条轨迹

### ▸什么时候 replan？——两个策略

- **策略 ①（周期触发）**：当前要执行的段在当前地图信息下没撞上障碍物 → **固定周期 replan**——"无人机快要接近红色点时，进行下一次优化"
- **策略 ②（碰撞触发）**：地图更新后发现原要执行的轨迹撞上了新看到的障碍物 → **碰撞检测触发的快速 replan**——哪怕还没执行完当前段也要立即重规划。**作业框架中第二条被刻意忽略**（减小难度）；改进建议就是把碰撞触发加进自己的代码框架
- **补充洞见（MPC 例外）**：即使不加碰撞触发，有时也可以——"如果轨迹是用 MPC 生成的，MPC 本身带有很强的快速滚动优化概念：可能规划出的轨迹确实撞了障碍，但我不在乎碰撞检测，因为过了 0.1 秒我就要规划下次 MPC 了——以极快频率按固定周期更新轨迹，同样能起到比较好的效果"（呼应第 8 章 receding horizon）

## 有限状态机：五个状态与提前规划 trick

五状态 FSM（转写稿逐状态还原）
 *① INITIAL*：不断读 callback——获得 odom 信息后跳出进入下一状态；"除非终止程序，不会再跳回来"。

 *② WAIT_TARGET*：等待在 rviz 里手动给定的目标点；没有目标就循环等待；获得目标 → 进入规划状态。

 *③ GENERATE_NEW_TRAJECTORY*：完整规划流水线——**前端 A* 搜索 → 路径简化 → 获得"带有路径关键信息的 waypoint" → 用课堂讲的时间分配 + minimum snap 闭式解求解 → 安全检测和重优化**。安全检测采用**二分法插点**：检测到第 6-7 节点间撞障碍 → 在碰撞的两点之间插一个点重新优化；"当插的点足够密时，局部 minimum snap 就退化成 A* pass 的形状——A* 是安全的，所以只要进行一定次数的插点，一定会规划出一条安全的轨迹"。成功 → 进入执行；失败 → 在本状态循环。

 *④ EXECUTE_TRAJECTORY*：不再规划；执行器不断执行当前轨迹，规划节点停滞、时钟计时。三个"维持执行"的例外 + 一个"跳出"条件（见下）。

 *⑤ REPLAN_TRAJECTORY*：执行的程序与 GENERATE 完全相同（同一套 A* + minimum snap + 插点）；失败则返回 EXECUTE 等待。

- **EXECUTE 态的四个 if（转写稿逐条）**：① **执行时间 > 轨迹总时间** → 认为执行完所有轨迹、跳回 WAIT_TARGET（"规划轨迹带时间参数：快靠近终点时规划出一条 1 秒的轨迹、replan 周期 2 秒——执行时间超过轨迹总时间就默认已到达终点"）；② 当前位置**离起点和终点都比较近** → 维持执行（"刚刚远离起点 / 快要接近终点时，哪怕达到 replan 时间也不 replan"）；③ **执行时间 < replan 周期（如 1 秒）** → 维持执行；④ 都不满足 → 进入 REPLAN
- **代码骨架**："整个状态机的核心思想就是 create timer 这个时间回调函数——**每 0.01 秒执行一次**，检查当前状态变量在哪个 case 里、该 case 的跳出条件是否满足"。订阅话题：odom、map、终点状态；发布：轨迹 + 两个可视化话题——"整体的代码逻辑是非常简单的"

💡 提前规划 trick：别让无人机"等"规划

如果等无人机**飞到红色点（下一段的规划起点）才开始规划**——规划需要时间，来不及；如果在当前位置就规划——规划结束时无人机因惯性已经飞过了规划起点，"用一条起点在这里的轨迹去控制一个点在那里的无人机，显然不合理"。解法：**估计一次规划耗时（如 0.1 秒）→ 取 0.1 秒后当前轨迹上的一个点作为下一次规划的起点**——0.1 秒后无缝切到下一条轨迹，那时无人机状态刚好接近那个点。这是"执行时间预算反推规划起点"的经典工程 trick。

![动图：svg-rays](./mpv09-project/assets/demo-shots/svg-rays.png)

> 问题 2 的映射法可视化：**以第一个点为起点向后续各点发射射线 → 视线畅通（绿）继续延伸、碰到障碍（红）退回并把上一个可视点记为 waypoint**——空旷处两三个点就能替代整串 A* 原始点，且保留原拓扑。

动图 2 · A* 轨迹的射线简化（对应问题回答第 2 问的图示）

## 改进方向：回到第 6 课

大家的问题集中在"怎么规划更好的轨迹"。当前框架的局限：**minimum snap 的约束只有连续性约束**（穿过所有 waypoint），**安全性没有保障**——所以只能靠"检测碰撞 → 插点 → 重新检测"的框架兜底，"没有从根本上解决如何在规划时考虑碰撞的问题"。答案就在**第 6 课**（软约束与硬约束下的轨迹优化）：

- **硬约束路线**：把空间变成一个个 corridor based 的**飞行走廊** → 优化问题带上不等式硬约束（轨迹一定在走廊里）→ "走廊是 free space 安全空间的情况下，轨迹只会被优化在安全空间里，轨迹肯定是安全的"
- **软约束路线**：把"离障碍物"约束变成 cost function 写进目标函数——如用 **ESDF**（欧氏距离场）："根据离障碍物的远近产生一个不同的推力，离障碍物近的地方推力比较大，最后规划出远离障碍物的、比较平滑的轨迹"（"通过推力的方法来完成"）
- **重点推荐代码**：**Fast-Planner**（周博宇 2019 年 RA-L/IROS 工作，github: ZJU-FAST-Lab/Fast-Planner
- **学习路径建议**：着重看第 6 课 → 深入了解第 6 课的论文 → 优先看 github 上的 fast-planner 代码，按 README 提示部署运行、看效果、"至于在我们的作业基础上有多少提升"

## 问题回答（八问）

| # | 问题 | 回答要点 |
| --- | --- | --- |
| 1 | odom 的值为什么会发生改变？ | 规划上的 trick：规划起始状态若是**静止状态**（区分"静止"与"悬浮"），轨迹带起飞过程——期望速度加速度较小时可能起飞不起来 → 实验中**先让无人机进入悬停状态、悬停后再做轨迹规划** |
| 2 | A* 路径如何简化？ | **映射（射线）法**：以第一个点为起点向下面所有点发射射线、检测射线是否穿障碍物；检测到第一条碰障的连线就退回、把上一个可视点记为第二个 waypoint，再以它为起点重复——空旷处两个点就能替代剩下的所有 A* 点，得到"六个点构成、仍保留 A* 拓扑"的简化 waypoint → 后端 minimum snap **效率大大提升**（见动图 2） |
| 3 | replan 的触发用时间还是位置？ | 大作业以**时间**为标志（省去复杂计算）；**以位置为标志更合理**；从道理上还应加入轨迹碰撞触发——作业里为简化流程而省略 |
| 4 | 怎么确保轨迹在地图之内？ | "一般做法就是**把地图之外的区域视为障碍物**" |
| 5 | 无人车能直接套用吗？ | 不能——无人车的动力学模型之间**有耦合关系**，不能直接套用 minimum snap 求解框架，算法需要改进才能用在无人车上（讲师坦言对无人车了解有限，推荐感兴趣的同学自行研究） |
| 6 | smooth 过程如何约束速度 / 加速度大小？ | **加入不等式约束**、重新构造优化问题；课上讲的 minimum snap **闭式解**没法这样做——**用求解器求的话可以加不等式约束**（呼应第 5 章"闭式解 vs 数值解"的取舍） |
| 7 | 插点避免碰撞会不会无解？ | **理论上一定有解**：minimum snap 的 waypoint 在 A* 搜出的 pass 上（A* pass 安全）；障碍密集处插足够多的点，局部 minimum snap 就退化成 A* pass——安全兜底成立 |
| 8 | 状态机怎么调试？ | 没写完代码前无法让整个 replan 状态机合理运行 → 把状态机**简化成 WAIT_TARGET 与 GENERATE 两个节点之间的切换**，方便单独调试一次 A* |


## 本章要点与思考题

灰 pass 定拓扑与 waypoint → 蓝轨迹只在传感器范围内优化 → 红段才被执行（离相机越近越可信，留冗余）；接近红点就准备下一段、抵达后无缝切换。

要点 2
 五状态 FSM + 0.01s 回调

INITIAL / WAIT_TARGET / GENERATE / EXECUTE / REPLAN 由定时回调驱动；EXECUTE 态四个 if 管去留；"执行时间 > 轨迹总时间 = 到达终点"的时间参数判定；提前规划 trick 用执行时间预算反推下次规划起点。

要点 3
 A* + minimum snap + 二分插点

前端 A* 简化出 waypoint → minimum snap 闭式解 → 碰撞段二分插点重优化；插点足够密时局部退化成安全的 A* pass——理论保证有解；改进方向是第 6 课的硬走廊 / 软 ESDF。

要点 4
 Fast-Planner 是最好的下一步

周博宇 2019：kinodynamic A* 前端 + B 样条后端；大作业的 FSM 写法正是参考它——读它的代码"代入感强"，课程知识全部有所体现；随后接第 14 章（FAST-Planner 与 EGO-Planner 详解）。

📐 在课程中的位置

本章（特邀讲座）是**从"会写算法"到"会跑系统"的桥梁**：第 2 章的 A*、第 4 章 Hybrid A* 的状态机思想、第 5 章 minimum snap 闭式解与时间分配、第 6 章的软硬约束改进方向，全部在一个 ROS 节点里合龙。它与第 14 章（FAST-Planner 与 EGO-Planner，王乾浩）首尾呼应——第 9 章告诉你"大作业参考了 Fast-Planner 的状态机"，第 14 章则把 Fast-Planner / EGO-Planner 本身讲透。

### ▸思考题

1. 三色策略中"只执行视野内的红色段"——冗余留多少合适？留太少（贴着感知边界执行）与留太多（几乎不执行）各有什么风险？
2. "执行时间 > 轨迹总时间 → 默认到达终点"——若轨迹规划得极短（如 0.5 秒）而 replan 周期较长，这个判定会在哪里出错？如何与"接近终点不 replan"的例外配合？
3. 提前规划 trick 取"0.1 秒后轨迹上的点"作下次规划起点——如果这次规划实际耗时 0.3 秒会发生什么？更稳健的做法是什么？
4. 射线简化在"障碍物呈梳状密集排列"的场景会保留多少 waypoint？它与第 5 章 overshoot 的"插点"策略（第 6 章）方向正好相反——为什么一个删点、一个加点都成立？
5. 把大作业的 minimum snap 后端换成第 6 章的硬约束 Bezier（Btraj 路线），FSM 的哪个状态可以简化甚至删除？（提示：安全检测插点是否还需要）
6. MPC 路线"不做碰撞检测、靠极快频率滚动更新"与大作业"周期 + 碰撞触发"两条 replan 策略，各自适合什么样的传感器与计算预算？

