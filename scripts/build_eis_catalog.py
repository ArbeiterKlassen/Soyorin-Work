#!/usr/bin/env python3
"""
Generate eis/data/catalog.json from:
  - src/data/articles.json
  - eis/data/r2-assets.json
  - Curated course metadata, study tips, interactive labs, open textbooks, and ecosystem links
"""

import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
ARTICLES_PATH = REPO_ROOT / "src" / "data" / "articles.json"
R2_ASSETS_PATH = REPO_ROOT / "eis" / "data" / "r2-assets.json"
SPECS_PATH = REPO_ROOT / "eis" / "data" / "specs.json"
OUT_PATH = REPO_ROOT / "eis" / "data" / "catalog.json"

articles_raw = json.loads(ARTICLES_PATH.read_text(encoding="utf-8"))["articles"]
articles_by_num = {int(a["number"]): a for a in articles_raw}
r2_assets = json.loads(R2_ASSETS_PATH.read_text(encoding="utf-8"))["assets"]
specs_data = json.loads(SPECS_PATH.read_text(encoding="utf-8")) if SPECS_PATH.exists() else None

assets_by_course = {}
for item in r2_assets:
    assets_by_course.setdefault(item["courseId"], []).append(item)


def collect_articles(start: int, end: int):
    items = []
    for num in range(start, end + 1):
        a = articles_by_num.get(num)
        if not a:
            continue
        items.append(
            {
                "id": f"{num:06d}",
                "title": a["name"],
                "summary": a.get("detail", ""),
                "date": a.get("time", ""),
                "url": f"../articles/{num:06d}.html",
            }
        )
    return items


OPEN_BOOKS = {
    "boyd": {
        "title": "Convex Optimization",
        "author": "Stephen Boyd & Lieven Vandenberghe",
        "url": "https://web.stanford.edu/~boyd/cvxbook/",
        "note": "斯坦福官方免费 PDF（优化理论圣经）",
    },
    "nndl": {
        "title": "神经网络与深度学习",
        "author": "邱锡鹏",
        "url": "https://nndl.ai/",
        "note": "复旦官方免费开源教材",
    },
    "dlbook": {
        "title": "Deep Learning",
        "author": "Ian Goodfellow, Yoshua Bengio & Aaron Courville",
        "url": "https://www.deeplearningbook.org/",
        "note": "花书官方免费在线版",
    },
    "rlbook": {
        "title": "Reinforcement Learning: An Introduction (2nd Ed.)",
        "author": "Richard S. Sutton & Andrew G. Barto",
        "url": "http://incompleteideas.net/book/RLbook2020.pdf",
        "note": "作者授权免费 PDF",
    },
    "opencv": {
        "title": "OpenCV Official Documentation",
        "author": "OpenCV Team",
        "url": "https://docs.opencv.org/",
        "note": "机器视觉常用算子权威手册",
    },
    "zhang": {
        "title": "《图像工程 / 计算机视觉教程》公开课件页",
        "author": "章毓晋（清华大学）",
        "url": "https://oa.ee.tsinghua.edu.cn/~zhangyujin/",
        "note": "清华教师主页公开教学资源",
    },
}

COURSE_DEFS = [
    # ---- 大一 ----
    {
        "id": "calculus",
        "name": "高等数学 B2",
        "enName": "Calculus B2",
        "semester": "大一",
        "type": "公必",
        "credits": 5.0,
        "summary": "多元微积分、重积分、曲线曲面积分与无穷级数——后续电磁场、数理方法与信号分析的全部地基。",
        "tips": "格林、高斯、斯托克斯三大公式不要死背符号，务必对照几何边界方向画图推导。傅里叶级数与幂级数展开是高频大题，建议把近四年真题计时刷一遍。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "physics",
        "name": "大学物理 A（上）",
        "enName": "College Physics A (I)",
        "semester": "大一",
        "type": "公必",
        "credits": 3.5,
        "summary": "力学、热学与基础电磁/振动波动物理图像，配合历年期末卷与考前知识归纳快速查漏。",
        "tips": "大物最容易在正负号与微元选取上丢冤枉分。考前先把「知识点归纳」过一轮公式前提条件，再用 18–23 年真题练熟典型建模套路。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": [],
    },
    # ---- 大二·上 ----
    {
        "id": "prob",
        "name": "概率论与数理统计",
        "enName": "Probability & Statistics",
        "semester": "大二·上",
        "type": "公必",
        "credits": 3.0,
        "summary": "从随机变量、数字特征、极限定理到参数估计与假设检验，直接支撑通信原理、信息论与机器学习。",
        "tips": "这门课一定要把「联合分布 → 边缘分布 → 条件分布 → 期望方差协方差」练到肌肉记忆，大三上《信息论》与《通信原理》随机过程章全靠它吃饭。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "mmp",
        "name": "数学物理方法",
        "enName": "Mathematical Methods of Physics",
        "semester": "大二·上",
        "type": "专必",
        "credits": 4.0,
        "summary": "复变函数、留数积分、积分变换、分离变量、特殊函数与格林函数——22 篇站内长文 + 3 个可交互物理实验。",
        "tips": "一门让人至今想不通为何只有 4 学分的硬骨头。不要陷入冗长计算而丢掉物理直觉：先玩一遍右侧「交互实验」看清模态与复导数几何，再回到留数与 Sturm–Liouville 正交展开。",
        "articleRanges": [(105, 126)],
        "labs": [
            {
                "id": "mmp-complex",
                "title": "复导数与共形映射实验",
                "desc": "拖动复平面微元向量，直观感受柯西–黎曼条件、解析旋转与伸缩。",
                "url": "../labs/mmp/complex-derivative.html",
                "kind": "物理仿真",
            },
            {
                "id": "mmp-rod",
                "title": "一维热杆模态衰减实验",
                "desc": "实时调整初始温度与模态阶数，观察高频分量为何比低频更快耗散。",
                "url": "../labs/mmp/heat-rod-modes.html",
                "kind": "物理仿真",
            },
            {
                "id": "mmp-membrane",
                "title": "圆膜正交振动实验",
                "desc": "可视化贝塞尔函数零点与二维驻波节线，秒懂圆柱坐标下的本征模态。",
                "url": "../labs/mmp/circular-membrane.html",
                "kind": "物理仿真",
            },
        ],
        "openTextbooks": [],
    },
    {
        "id": "eda",
        "name": "数字电路与 EDA / FPGA",
        "enName": "Digital Logic & EDA / FPGA",
        "semester": "大二·上",
        "type": "专必",
        "credits": 3.5,
        "summary": "数字逻辑设计、Verilog/EDA 试卷归档与 MINIFPGA 综合实验指导书。",
        "tips": "写 Verilog 始终保持「硬件电路思维」：同步时序尽量单一时钟域，组合逻辑务必补全 else/default 防止意外综合出 Latch。考试前先把往年 EDA 卷的波形与状态机过一遍。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": [],
    },
    # ---- 大二·下 ----
    {
        "id": "signals",
        "name": "信号与系统",
        "enName": "Signals & Systems",
        "semester": "大二·下",
        "type": "专必",
        "credits": 4.0,
        "summary": "连续与离散系统的时域卷积、傅里叶/拉普拉斯/Z 变换三大工具，本专区汇总 19–25 年共 9 份期中期末卷与答案。",
        "tips": "这是整个电子信息本科最重要的一门中枢课。务必彻底分清 CTFT / Laplace / Z 变换的收敛域（ROC）与因果稳定性判定，否则大三《DSP》和《通信原理》会连环卡壳。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "emf",
        "name": "电磁场理论",
        "enName": "Electromagnetic Field Theory",
        "semester": "大二·下",
        "type": "专必",
        "credits": 3.0,
        "summary": "矢量分析、麦克斯韦方程组、静态场、时变场、均匀平面波、传播与辐射，含 8 篇站内讲义与完整 LaTeX 推导册。",
        "tips": "第 1 章矢量分析（梯度、散度、旋度与三大定理）至少要啃透一遍。复习时抓住「微分方程 + 边界条件 = 唯一解」主线，遇到波导与辐射先写波动方程再套边界。",
        "articleRanges": [(35, 42)],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "sensor",
        "name": "传感器原理及应用",
        "enName": "Sensors & Transducers",
        "semester": "大二·下",
        "type": "专选",
        "credits": 2.0,
        "summary": "绪论、静态/动态特性以及应变、电容、电感、压电、热电、磁敏、光电七大传感器，含 9 篇网页讲义与考前串讲。",
        "tips": "概念题和计算分析题并重。重点记清各类传感器的物理效应、典型测量电桥/放大电路、温度补偿方式以及灵敏度/线性度/滞后等核心指标公式。",
        "articleRanges": [(43, 51)],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "ml",
        "name": "机器学习",
        "enName": "Machine Learning",
        "semester": "大二·下",
        "type": "专选",
        "credits": 3.0,
        "summary": "线性模型、SVM、决策树、集成学习、贝叶斯、概率图、聚类与 VC 维——附 7 份精排复习指南、7 页浓缩与终版速查表。",
        "tips": "本课配备的 cheat_final 与 7 页考前浓缩非常适合闭卷/半开卷快速回溯。建议把 SVM 对偶推导、bias–variance 分解、VC 维泛化界和 EM 迭代步自己手推一遍。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": ["nndl", "dlbook"],
    },
    # ---- 大三·上 ----
    {
        "id": "comm",
        "name": "通信原理",
        "enName": "Principles of Communications",
        "semester": "大三·上",
        "type": "专必",
        "credits": 4.0,
        "summary": "从确知信号、随机过程、信道与模拟调制一路贯通到数字基带、带通、最佳接收、信源/信道编码与同步，含 13 篇站内讲义与自测题。",
        "tips": "全书公式密但脉络极清晰：信源 → 调制 → 信道噪声 → 解调最佳接收 → 误码率/带宽效率。考前务必把《考前默写 10 条》背熟，匹配滤波器、2PSK/2FSK 误码率与奈奎斯特准则年年必考。",
        "articleRanges": [(74, 86)],
        "labs": [
            {
                "id": "quiz-comm",
                "title": "通信原理 · 章节自测练习",
                "desc": "覆盖核心章节概念与 MathJax 公式解析，支持即时判分与深浅色主题。",
                "url": "../labs/eis/quiz/communications.html",
                "kind": "在线刷题",
            }
        ],
        "openTextbooks": [],
    },
    {
        "id": "dsp",
        "name": "数字信号处理（DSP）",
        "enName": "Digital Signal Processing",
        "semester": "大三·上",
        "type": "专必",
        "credits": 3.0,
        "summary": "序列与系统、DTFT/DFT/FFT、Z 变换、采样重建、幅度/相位群延迟到 IIR 滤波器设计，含 10 篇站内讲义、87 页浓缩与题库全解。",
        "tips": "复习第一件事是画出「CTFT ↔ DTFT ↔ DFT ↔ Z 变换」四兄弟的关系图并分清频谱混叠与泄露。FFT 蝶形运算、双线性变换预畸变和群延迟特性是最稳的拿分点。",
        "articleRanges": [(55, 64)],
        "labs": [
            {
                "id": "quiz-dsp",
                "title": "数字信号处理 · 章节自测练习",
                "desc": "6 道高频核心自测题，实时判分与 MathJax 详细解析。",
                "url": "../labs/eis/quiz/dsp.html",
                "kind": "在线刷题",
            }
        ],
        "openTextbooks": [],
    },
    {
        "id": "info",
        "name": "信息论基础",
        "enName": "Information Theory",
        "semester": "大三·上",
        "type": "专必",
        "credits": 2.5,
        "summary": "离散信源熵、信道容量、波形信源/信道、三大香农编码定理、率失真函数与无失真编码方法，含 8 篇网页讲义与完整总册。",
        "tips": "牢牢把握数据处理不等式、Jensen 不等式和 Kraft 不等式这三根支柱。算题目时一定先写清 log 的底（bit / nat / Hart）再动手，避免因为底数混淆整道题白算。",
        "articleRanges": [(93, 100)],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "mcu",
        "name": "微处理器与系统设计 / 微机原理",
        "enName": "Microprocessors & System Design",
        "semester": "大三·上",
        "type": "专必",
        "credits": 3.0,
        "summary": "MCS-51 硬件结构、指令寻址、中断、定时器、串口、系统扩展与 AD/DA 接口，附 9 篇网页讲义 + 06–24 年多份真题。",
        "tips": "寄存器位定义、中断向量地址、波特率初值公式与定时器工作方式表是最爱考的硬核记忆点。做接口扩展题时先画片选译码逻辑表，地址范围就不容易算错。",
        "articleRanges": [(65, 73)],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "mv",
        "name": "机器视觉与应用",
        "enName": "Machine Vision & Applications",
        "semester": "大三·上",
        "type": "专选",
        "credits": 2.5,
        "summary": "成像几何、相机标定、特征提取、匹配与现代视觉检测流程，附 LaTeX 笔记总册与权威开源资料入口。",
        "tips": "不要只调 OpenCV 黑盒函数——自己手写一遍针孔相机内外参矩阵、畸变模型和单应性（Homography）求解，做实验标定和写报告都会轻松很多。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": ["opencv", "zhang"],
    },
    {
        "id": "opt",
        "name": "计算方法与优化",
        "enName": "Numerical Methods & Optimization",
        "semester": "大三·上",
        "type": "专选",
        "credits": 2.5,
        "summary": "数值分析与最优化完整 8 章精排讲义（误差、直接/迭代法、非线性方程、特征值、插值样条、微积分/ODE 与凸优化）+ 5 页闭卷考前速查与 12 大手算母题 + 3D 博伊西河水库群仿真与章节自测。",
        "tips": "全部 8 章已对齐官方课件 chap 2–8（含 Newton 差分、重节点 Hermite、三弯矩/三转角、Gauss 4 族与显式 RK Butcher 障碍）。闭卷考前先刷《闭卷考前速查与 12 大手算母题》，再点开 3D 仿真页加深 RK4 参数反演直觉。",
        "articleRanges": [(130, 137)],
        "labs": [
            {
                "id": "boise-flood-3d",
                "title": "博伊西河 · 水库群洪水演算 3D 仿真",
                "desc": "基于 Three.js + RK4 数值积分 + USGS 实测数据的交互式参数反演与水位可视化实验室。",
                "url": "../labs/eis/boise-flood-3d.html",
                "kind": "3D 交互仿真",
            },
            {
                "id": "quiz-methods",
                "title": "计算方法与优化 · 章节自测练习",
                "desc": "6 道数值计算与优化核心自测题，带即时判分与推导解析。",
                "url": "../labs/eis/quiz/methods.html",
                "kind": "在线刷题",
            },
        ],
        "openTextbooks": ["boyd"],
    },
    {
        "id": "rf",
        "name": "射频与高频电子线路",
        "enName": "RF & High-Frequency Circuits",
        "semester": "大三·上",
        "type": "专必",
        "credits": 2.5,
        "summary": "高频谐振放大、功率放大、正弦波振荡与频率变换笔记框架（持续完善中）。",
        "tips": "目前站内提供 LaTeX 笔记骨架；复习时可先结合《通信原理》的模拟调制章节对照理解混频、锁相环与检波电路。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": [],
    },
    {
        "id": "dlrl",
        "name": "深度学习与强化学习",
        "enName": "Deep Learning & Reinforcement Learning",
        "semester": "大三·上",
        "type": "专选",
        "credits": 2.5,
        "summary": "完整对齐全 13 讲官方 PPT（含编程范式/Roofline、CNN/RNN/Transformer、训练工程、AE/GAN/Diffusion/CFG/整流流、MDP/MC/TD、DQN/Rainbow、A2C/DDPG/TRPO/PPO 与 RLHF/DPO/GRPO），含 6 篇站内长文、26 页总册与 3 页开卷速查圣经。",
        "tips": "开卷考场直接打印 3 页《开卷速查手册》（含全 13 讲 5 秒关键词索引、12 大对比矩阵、8 套手算模板与 GRPO 铅笔题算例），课后精读邱锡鹏《NNDL》+ 花书《Deep Learning》+ Sutton《RL》官方免费教材夯实理论。",
        "articleRanges": [(138, 143)],
        "labs": [],
        "openTextbooks": ["nndl", "dlbook", "rlbook"],
    },
    # ---- 进阶与竞赛 ----
    {
        "id": "mcm",
        "name": "数学建模竞赛",
        "enName": "CUMCM / Mathematical Modeling",
        "semester": "进阶与竞赛",
        "type": "竞赛",
        "credits": 0,
        "summary": "从校赛的旅行路线，到华中杯的单车调度和国赛的微网调控。这里收了队伍论文、练习稿和排版样例。",
        "tips": "读调度类论文，可以先盖住算法那一节，试着把题目的限制一条条写下来。再翻回去看看，哪些约束最难处理。队伍的解法只供对照。",
        "articleRanges": [],
        "labs": [],
        "openTextbooks": ["boyd"],
    },
]

def collection(cid, name, en, group, kind, summary, tips, articles=()):
    return dict(id=cid, name=name, enName=en, semester=group, type=kind, credits=0,
                summary=summary, tips=tips, articleRanges=list(articles), labs=[], openTextbooks=[])


COURSE_DEFS.extend([
    collection("b1", "高等数学 B1", "Calculus B1", "大一", "基础",
               "从 2018 到 2023 学年，按年份排的期末题和参考解答。",
               "想完整做一遍，可以先拿 2022–2023 那张单页卷，再打开同年的解答。"),
    collection("linear", "线性代数 A", "Linear Algebra", "大一", "基础",
               "线代 A 的期末卷、答题卡和参考答案。", "答题卡是横版，手机上横过来读会舒服些。", [(34, 34)]),
    collection("drawing", "工程制图与 CAD", "Engineering Drawing & CAD", "公共与基础课", "基础",
               "2008–2009 学年 A 卷、2009–2010 学年工程制图与 CAD 试卷，以及 2009 至 2011 级的期中卷。",
               "合订本按年份和卷别做了书签。先画一遍三视图，再打开题解核对虚实线。"),
    collection("marx", "马克思主义基本原理", "Basic Principles of Marxism", "公共与基础课", "公共课",
               "马原的几套往年试卷，最早两学年的 A 卷合在同一份文件里。",
               "有一份原卷没有印年份，目录沿用了文件名里的年份。"),
    collection("stochastic", "工程随机数学", "Stochastic Processes", "跨专选读", "选读",
               "平稳过程、延迟相加和带通滤波。学通信原理时碰到噪声的题，可以回来翻这两页。",
               "试着分别从自相关函数和功率谱出发，算一遍输出功率。"),
    collection("programming", "程序设计与数据结构", "Programming & Data Structures", "跨专选读", "选读",
               "C 语言样卷和测验解答，另附两篇关于查找树和素数筛的旧笔记。",
               "样卷和测验解答来自不同材料，题号对不上。", [(21, 21), (25, 25)]),
    collection("introai", "人工智能导论", "Introduction to AI", "跨专选读", "选读",
               "三次作业都带了参考解答，从机器人规划一直做到语言模型。",
               "先读一遍题干，再往下翻。另附一篇 PyTorch 内存布局的笔记。", [(26, 26)]),
    collection("imaging", "数字图像处理与计算机视觉", "Image Processing & Computer Vision", "跨专选读", "选读",
               "测绘学院的两份复习提纲。图像增强、滤波这几节可以和机器视觉的笔记对照读。",
               "两份提纲的章节次序有别，按知识点找更快。"),
    collection("ic", "集成电路设计", "Integrated Circuit Design", "跨专选读", "选读",
               "四套集成电路设计旧卷，保留了原来的英文题干和电路图。",
               "早年的卷子是拍照留存的，图小的话下载后放大看。"),
    collection("nuedc", "电子设计竞赛 · 电赛", "NUEDC / TI Cup", "进阶与竞赛", "竞赛",
               "电源组的训练路线、代码模块说明、验收表和设计报告。赛题另放一栏，收了 2020 至 2022 年的各题和其他年份的电源题。",
               "想知道一份电赛报告怎么写，可以把 2026 年 A 题和 AC-AC 变换电路报告并排读，逐项对照测试结果。"),
    collection("lanqiao", "蓝桥杯", "Lanqiao Cup", "进阶与竞赛", "竞赛",
               "第十六届软件赛的两份大纲，分编程类和 Web 应用开发。", "先核对组别。往届的难度标注只适合拿来安排练习。"),
])

ids = [c["id"] for c in COURSE_DEFS]
if len(set(ids)) != len(ids) or set(assets_by_course) - set(ids):
    raise ValueError("Duplicate or unknown EIS course ID")
if len({(a["courseId"], a["slug"]) for a in r2_assets}) != len(r2_assets):
    raise ValueError("Duplicate PDF identifier")

courses = []
for cdef in COURSE_DEFS:
    cid = cdef["id"]
    arts = []
    for s, e in cdef["articleRanges"]:
        arts.extend(collect_articles(s, e))

    c_assets = assets_by_course.get(cid, [])
    cheatsheets = [a for a in c_assets if a["category"] == "cheatsheet"]
    notes_pdf = [a for a in c_assets if a["category"] == "notes_pdf"]
    past_exams = [a for a in c_assets if a["category"] == "past_exam"]
    books = [OPEN_BOOKS[k] for k in cdef["openTextbooks"]]

    courses.append(
        {
            "id": cid,
            "name": cdef["name"],
            "enName": cdef["enName"],
            "semester": cdef["semester"],
            "type": cdef["type"],
            "credits": cdef["credits"],
            "summary": cdef["summary"],
            "tips": cdef["tips"],
            "articles": arts,
            "cheatsheets": cheatsheets,
            "notesPdf": notes_pdf,
            "pastExams": past_exams,
            "labs": cdef["labs"],
            "openTextbooks": books,
        }
    )

total_articles = sum(len(c["articles"]) for c in courses)
total_pdfs = sum(len(c["cheatsheets"]) + len(c["notesPdf"]) + len(c["pastExams"]) for c in courses)
if total_pdfs != len(r2_assets):
    raise ValueError("Unhandled EIS asset category")
total_cheatsheets = sum(len(c["cheatsheets"]) for c in courses)
total_labs = sum(len(c["labs"]) for c in courses)
specs_count = len(specs_data["items"]) if specs_data and specs_data.get("items") else 0

catalog = {
    "title": "电信课笔记",
    "subtitle": "课程笔记、历年试卷和竞赛资料",
    "updatedAt": "2026-12-28",
    "semesters": ["大一", "大二·上", "大二·下", "大三·上", "公共与基础课", "跨专选读", "进阶与竞赛"],
    "stats": {
        "courses": len(courses),
        "articles": total_articles,
        "pdfs": total_pdfs,
        "cheatsheets": total_cheatsheets,
        "labs": total_labs,
        "specs": specs_count,
    },
    "specs": specs_data,
    "ecosystem": [
        {
            "name": "DiveIntoEIS",
            "url": "https://diveintoeis.github.io/",
            "desc": "斯坦福红白极简风静态课程树，覆盖 22 门电信课 + 5 门 CS 系统/AI 英文硬课。",
            "tag": "极简课件树",
        },
        {
            "name": "WHU · EIS 开源共创",
            "url": "https://whu-eis-courseware.pages.dev/#/",
            "desc": "按 23–26 级培养方案与 8 学期组织的社区共创课件库，支持全局搜索与教材大包。",
            "tag": "培养方案共创",
        },
    ],
    "courses": courses,
}

OUT_PATH.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"WROTE {OUT_PATH}")
print("STATS:", catalog["stats"])
for c in courses:
    print(
        f"  [{c['semester']}] {c['id']:9s} | arts={len(c['articles']):2d} cheat={len(c['cheatsheets']):2d} pdf={len(c['notesPdf']):2d} exam={len(c['pastExams']):2d} lab={len(c['labs']):2d} book={len(c['openTextbooks']):2d}"
    )
