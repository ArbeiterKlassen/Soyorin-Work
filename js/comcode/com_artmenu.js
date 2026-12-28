
function insertHtml(html) {
  const currentScript = document.currentScript;
  if (currentScript) {
    currentScript.insertAdjacentHTML('beforebegin', html);
  } else {
    document.body.insertAdjacentHTML('beforeend', html);
  }
}
var artmenu = [
    {number:143,type:"art",class:"tec",subtype:"normal",links:"../articles/000143.html",time:"2026-12-27",author:"AKlassen",name:"深度学习与强化学习笔记（六）：策略梯度、PPO 与大模型后训练 RLHF/GRPO",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"REINFORCE 与无偏基线、A2C/A3C、DDPG 四网软更新、TRPO/PPO-Clip 分段算例、Bradley–Terry RM、DPO 闭式推导与 GRPO 铅笔题"},
    {number:142,type:"art",class:"tec",subtype:"normal",links:"../articles/000142.html",time:"2026-12-27",author:"AKlassen",name:"深度学习与强化学习笔记（五）：MDP/DP、MC/TD 与 DQN 及其改进",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Bellman 方程、批量 MC vs TD、SARSA/期望 SARSA/Q-learning 同样本对照、Double Q、致命三角与 Rainbow 六组件（含 PER）"},
    {number:141,type:"art",class:"tec",subtype:"normal",links:"../articles/000141.html",time:"2026-12-27",author:"AKlassen",name:"深度学习与强化学习笔记（四）：模型训练工程调参与生成模型",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"动量换算、Adam 偏差修正与 AdamW 16B/param 显存、二次稳定界、32 样本测试、AE/VAE ELBO/GAN/DDPM/DDIM/CFG/整流流与 FID"},
    {number:140,type:"art",class:"tec",subtype:"normal",links:"../articles/000140.html",time:"2026-12-27",author:"AKlassen",name:"深度学习与强化学习笔记（三）：RNN/LSTM/GRU 与注意力/Transformer",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"二维 RNN 手算、BPTT 雅可比连乘、LSTM/GRU 门控与参数量、缩放点积注意力 3 位置算例、BiLSTM 临界 n*、RoPE/Pre-LN/KV Cache"},
    {number:139,type:"art",class:"tec",subtype:"normal",links:"../articles/000139.html",time:"2026-12-27",author:"AKlassen",name:"深度学习与强化学习笔记（二）：编程范式、Roofline 框架思想与 CNN",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"stride/view/expand/广播反向、静态/动态/torch.compile/JAX、前反向 AD、Roofline 与 AMP、CNN 感受野/ResNet-18/热狗迁移学习"},
    {number:138,type:"art",class:"tec",subtype:"normal",links:"../articles/000138.html",time:"2026-12-27",author:"AKlassen",name:"深度学习与强化学习笔记（一）：完整训练全貌与神经网络基本构件",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"MNIST 784 展平与数据划分、Softmax+CE 梯度化简、Sigmoid 消失与非线性、反向传播四式、Xavier/He 与 BatchNorm"},
    {number:137,type:"art",class:"tec",subtype:"normal",links:"../articles/000137.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（八）：最优化理论与算法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"凸集与凸函数、一维精确/Armijo 线搜索、最速下降/共轭梯度/Newton/拟 Newton/Gauss–Newton 与 KKT 条件"},
    {number:136,type:"art",class:"tec",subtype:"normal",links:"../articles/000136.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（七）：数值微积分、有限元与常微分方程数值解",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Newton–Cotes 四阶表与偶数阶超精度、复化/Romberg、Gauss 四大公式与恒正稳定性、显隐式 Euler/RK4/Butcher 障碍与爆破警示"},
    {number:135,type:"art",class:"tec",subtype:"normal",links:"../articles/000135.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（六）：插值、样条与最小二乘逼近",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Lagrange 与幂函数精确性、Newton 差商与等距前后插、重节点 Hermite、Runge 现象、三次样条三弯矩/三转角、NURBS 与法方程"},
    {number:134,type:"art",class:"tec",subtype:"normal",links:"../articles/000134.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（五）：矩阵特征值与特征向量计算",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Gershgorin 圆盘、幂法失效情形与三大加速（原点移位/Aitken/Rayleigh 商）、带平移反幂法、Householder/Givens、Jacobi 与实 Schur/QR"},
    {number:133,type:"art",class:"tec",subtype:"normal",links:"../articles/000133.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（四）：非线性方程与方程组求解",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"二分法、不动点迭代与收敛阶、Newton 切线法、重根修正、弦截法与非线性方程组 Newton 迭代（全章详注）"},
    {number:132,type:"art",class:"tec",subtype:"normal",links:"../articles/000132.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（三）：线性方程组迭代解法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Jacobi、Gauss–Seidel 与 SOR 松弛迭代、谱半径充要条件、严格对角占优与最优松弛因子"},
    {number:131,type:"art",class:"tec",subtype:"normal",links:"../articles/000131.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（二）：线性方程组直接解法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Gauss 消元与列主元、Doolittle LU 分解、Cholesky 平方根分解、三对角追赶法与矩阵条件数扰动界"},
    {number:130,type:"art",class:"tec",subtype:"normal",links:"../articles/000130.html",time:"2026-12-27",author:"AKlassen",name:"计算方法与优化学习笔记（一）：误差分析与浮点数基础",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"绝对/相对误差、有效数字、IEEE 754 双精度机器精度、误差传播、避免相近数相减与算法数值稳定性"},
    {number:129,type:"art",class:"eup",subtype:"normal",links:"../articles/000129.html",time:"2026-12-23",author:"AKlassen",name:"思考的权力：人工智能、劳动时间与人的自我解放",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:"从叫停两个科研 AI 出发的严肃哲学手稿（引言、九章正文、结语及 20 条核验文献）：依次考察正确性的限度、康德与尚未获得的能力、节约的工时归谁、共同所有者的分工难题、放弃自由的自由、教育者受教育、先锋队与反对意见、革命继承问题及语言收件人"},
    {number:128,type:"art",class:"rec",subtype:"normal",links:"../articles/000128.html",time:"2026-12-23",author:"AKlassen",name:"请问我可以参与一下我本人的科研吗",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"一个月烧掉 114 亿 Token 的本科生关于人工智能与主观能动性的碎碎念：叫停两个干活太快的科研 AI，一路从康德启蒙、省下的七小时归谁、马克思工作日缩短聊到教育者受教育与“我来上大学好歹也得把自己培养一下”"},
    {number:127,type:"art",class:"rec",subtype:"normal",links:"../articles/000127.html",time:"2026-12-23",author:"AKlassen",name:"我想要一个延迟七天的互联网",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"一个通信专业学生在信息论期末前夕关于信息过载的碎碎念：九块九日抛号全领域拒答、每天都在改变世界的科技新闻、给 Agent 治好了上下文却没治好自己，以及先安安心心吃完一顿早饭的小愿望"},
    {number:126,type:"art",class:"tec",subtype:"normal",links:"../articles/000126.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（附录）：专栏导读、一根细杆的两张图与延伸资料",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"复变函数与积分变换专栏导读对照、热杆双模态衰减局部升温解析与交互实验、全书各章参考讲义与 DLMF 延伸资料索引"},
    {number:125,type:"art",class:"tec",subtype:"normal",links:"../articles/000125.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 19 章）：当未知量是一条曲线",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"把整根弦当作一个自变量、先对一个数求导，再让方向任意变化、没有显含位置时，少求一次导数、几个未知函数，和一个函数的几个自变量、当弦在受力点有折角、一阶变化为零以后，能量往哪边走等"},
    {number:124,type:"art",class:"tec",subtype:"normal",links:"../articles/000124.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 18 章）：逆矩阵的一列与格林函数",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先把右边换成一个单位向量、网格变密以后，那个一要放多高、两段直线拼成一个逆算符、用两支齐次解，或用全部本征函数、拉普拉斯算符的点源有多尖、把边界放回来，镜像法与边界积分等"},
    {number:123,type:"art",class:"tec",subtype:"normal",links:"../articles/000123.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 17 章）：同一组空间模态，三种时间演化",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先算一次空间，再给时间换三条规律、长方体、圆柱和球，各自允许哪些波数、三件同样热的物体，哪一件凉得快、把冷却公式变成能检查的数字、把温度换成波函数、同一个能级为什么能画出不同图样等"},
    {number:122,type:"art",class:"tec",subtype:"normal",links:"../articles/000122.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 16 章）：圆柱的高度与贝塞尔函数",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先决定让哪一个方向振荡、从指标根到第一类函数、为什么还需要第二类函数、径向展开为什么除以相邻阶的平方、把上盖的电势传到圆柱里面、换一面通电，为什么要换一族函数"},
    {number:121,type:"art",class:"tec",subtype:"normal",links:"../articles/000121.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 15 章）：球面怎样挑出勒让德多项式",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先从赤道出发，再看两极、不用逐个解系数的办法、怎样按纬度展开球面上的数据、被舍掉的那一支去了哪里、把球面上的数据送进球内、从一个点电荷读出生成函数等"},
    {number:120,type:"art",class:"tec",subtype:"normal",links:"../articles/000120.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 14 章）：从边界往里看，拉普拉斯方程",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"边界给了数据，里面还剩多少自由、矩形内，边界的细节能传多远、圆盘、球与圆柱，先看哪一面给了值、把最低次幂也当作未知数"},
    {number:119,type:"art",class:"tec",subtype:"normal",links:"../articles/000119.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 13 章）：边界、正交性与 Sturm–Liouville 理论",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"积分因子的第三次出现、相减以后，只剩两个端点、实数、正交和正负号是三件事、圆盘和球面用哪一种权、把初温拆成可以单独演化的形状"},
    {number:118,type:"art",class:"tec",subtype:"normal",links:"../articles/000118.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 12 章）：二阶方程为什么需要两个解",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"能相加的是哪些解、同一点给两个数，和两端各给一个数、朗斯基行列式量的是哪块面积、知道一个解，怎样造出另一个、有外力时，怎样让两个系数随位置变化、常系数时，为什么总试指数"},
    {number:117,type:"art",class:"tec",subtype:"normal",links:"../articles/000117.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 11 章）：从边界的形状选坐标",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先把共同的空间问题取出来、先量小盒子的三条边、柱坐标里，外侧的弧更长、为什么圆柱里会出现贝塞尔方程、球面上一圈纬线有多长、把球上的两个角分开"},
    {number:116,type:"art",class:"tec",subtype:"normal",links:"../articles/000116.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 10 章）：从一个温度到一整条温度曲线",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先问温度计放在哪里、把两项认成一次乘积求导、热从左面进，又从右面出、换成弦和电场，什么地方变了、先找形状不变的解"},
    {number:115,type:"art",class:"tec",subtype:"normal",links:"../articles/000115.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 9 章）：拉普拉斯变换与电路方程",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"旋转前，先给信号加一层包络、沿哪一条线反演、微分方程的初值去哪了、同一个 RC 电路，先看它怎样选频、再接上开关，跟踪最初的电压、最后一次回到留数，电路为什么会振荡"},
    {number:114,type:"art",class:"tec",subtype:"normal",links:"../articles/000114.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 8 章）：从正交投影到傅里叶变换",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"把一个瞬间单独取出来、先决定怎样衡量两个函数的相似程度、把频率相同的那一项转停、反变换中的两个归一化因子、傅里叶积分什么时候算得回来、从微分到卷积，再到希尔伯特变换"},
    {number:113,type:"art",class:"tec",subtype:"normal",links:"../articles/000113.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 7 章）：从参数积分到黎曼 ζ 函数",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"积分写不下去，函数还能走多远、先把阶乘装进一个积分、递推向左走，割线积分又回来了、把每个自然数写成一串素数、让两个函数相遇、一条临界线，两类不同的问题"},
    {number:112,type:"art",class:"tec",subtype:"normal",links:"../articles/000112.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 6 章）：用闭路计算实积分",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"先找一条现成的闭路、无穷长的弧，积分为什么能趋于零、柯西主值与小半圆、沿割线的两岸走一遍"},
    {number:111,type:"art",class:"tec",subtype:"normal",links:"../articles/000111.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 5 章）：留数与闭路积分",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"绕一圈，最后剩下什么、挖去几个小圆，就得到留数定理、峰的高度能告诉我们留数吗、留数的物理读法，环量与通量、高阶极点，只取需要的那一项、无穷远点为什么多一个负号"},
    {number:110,type:"art",class:"tec",subtype:"normal",links:"../articles/000110.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 4 章）：级数、奇点与零极点",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"无限相加，先算有限步、同一个截断位置，能管住多少点、收敛区域为什么是圆盘、泰勒展开从哪里来、为什么一个点能挡住整个收敛圆、零点是怎样分出阶数的等"},
    {number:109,type:"art",class:"tec",subtype:"normal",links:"../articles/000109.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 3 章）：复积分与柯西公式",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"起点和终点相同，做功就相同吗、格林定理把边界上的差搬到内部、把每一小段位移乘上一个复数、路径无关、闭路为零与原函数、柯西积分定理为何成立、从小三角形到任意闭路等"},
    {number:108,type:"art",class:"tec",subtype:"normal",links:"../articles/000108.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 2 章）：极限、复可微与解析性",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"从开区间到开圆盘、无穷远点的邻域在哪里、复导数为什么只有两个自由度、满足柯西–黎曼方程就够了吗、从两族正交曲线到调和函数、从局部导数走向闭路积分"},
    {number:107,type:"art",class:"tec",subtype:"normal",links:"../articles/000107.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（第 1 章）：复数、旋转与矩阵",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"同一支箭头，三种读法、从两根基向量构造复数乘法、欧拉公式与相量的投影、把一张方格纸送到另一张平面、从单位根到酉矩阵、从一张无限平面到黎曼球"},
    {number:106,type:"art",class:"tec",subtype:"normal",links:"../articles/000106.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（内容简介）：一门让我至今无法理解为什么只有四个学分的课程",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"作者亲撰总纲：从复数乘法、留数定理与黎曼ζ函数，到积分变换、分离变量、勒让德/贝塞尔特殊函数，直至格林函数与变分法的十二周狂飙突进"},
    {number:105,type:"art",class:"tec",subtype:"normal",links:"../articles/000105.html",time:"2026-12-14",author:"AKlassen",name:"数学物理方法学习笔记（序）：四个学分，十二周，六十学时",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"《数学物理方法》全套笔记总序、主线直觉、阅读跳转导图、三个网页交互实验入口与全 22 篇完整目录"},
    {number:104,type:"art",class:"cpl",subtype:"normal",links:"../articles/000104.html",time:"2026-12-11",author:"Arcaea",name:"[Arcaea] 推分历程续集：616 终于删了 r10，12.47 离双星只差临门一脚",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:"时隔一年回坑 Arcaea 复健记：616 删掉 r10 后 ptt 飞升至 12.334、吐槽近一年新谱面质量下滑疑似压榨谱师，以及复健推至 12.47 即将圆梦双星"},
    {number:103,type:"art",class:"tec",subtype:"normal",links:"../articles/000103.html",time:"2026-12-08",author:"AKlassen",name:"安全叙事与商业护城河之间：2026 年 Anthropic / Claude 风控、隐形降智与 IPO 争议全景考察",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"基于公开系统卡、政策公告与市场披露，梳理 Anthropic 在 2026 年围绕 Self-Assessment 后台自评、Fable 5 隐形降智、9 月拦截照常收费、第三方 OAuth 封禁、1,195 亿美元史上最大 IPO 与立法游说引发的多重技术与伦理争议"},
    {number:102,type:"art",class:"eup",subtype:"normal",links:"../articles/000102.html",time:"2026-12-08",author:"AKlassen",name:"注意力外包、算法共谋与主体让渡：以 B 站“鱼灾”语料为切口的政治经济学与存在主义考察",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:"基于 661 条 B 站“鱼灾”公开评论实证采样，剖析 AI 商业公司、平台热搜算法与 MCP 搜索迎合及个人责任惰性的三方共谋；援引威廉·赖希《法西斯主义群众心理学》并呼应 1966—1976 年历史对谈，进而从语料回流与双向同化切入，在十七世纪资本建制、马克思异化理论与现代存在主义谱系中考察认知让权的历史重演"},
    {number:101,type:"art",class:"rec",subtype:"normal",links:"../articles/000101.html",time:"2026-12-11",author:"AKlassen",name:"百篇记：写作如何变化——一座小站的六年变迁（2021–2026）",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"直面六年写作史的百篇纪念：从2021年抄模板搭建高中社团人文社科刊登站、2023年淡出社团与哲学搬运、2024年更名Soyorin.Work转为个人博客，到大学里的工科笔记、科研实践、政经长文与终于落笔的日常过往"},
    {number:100,type:"art",class:"tec",subtype:"normal",links:"../articles/000100.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（八）：无失真的信源编码方法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"霍夫曼码、费诺码、香农-费诺-埃利斯（SFE）码、游程编码与MH传真码、算术编码及LZ77/LZ78/LZW字典码"},
    {number:99,type:"art",class:"tec",subtype:"normal",links:"../articles/000099.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（七）：保真度准则下的信源编码",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"失真度与平均失真、信息率失真函数R(D)性质与参量计算、二元与高斯信源R(D)解析式及香农第三定理"},
    {number:98,type:"art",class:"tec",subtype:"normal",links:"../articles/000098.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（六）：有噪信道编码定理",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"最大似然译码与Fano不等式、联合典型序列与香农第二定理、纠错码基础（汉明码、循环码、卷积码与Viterbi译码）及分离定理"},
    {number:97,type:"art",class:"tec",subtype:"normal",links:"../articles/000097.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（五）：无失真信源编码定理",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"等长码与渐近均分性（AEP）、变长码唯一可译性与Kraft-McMillan不等式、香农第一定理与香农/费诺/霍夫曼最佳码"},
    {number:96,type:"art",class:"tec",subtype:"normal",links:"../articles/000096.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（四）：波形信源和波形信道",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"连续信源差熵与最大差熵定理、熵功率、AWGN信道容量与香农公式工程含义（带宽与信噪比互换及香农极限）"},
    {number:95,type:"art",class:"tec",subtype:"normal",links:"../articles/000095.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（三）：离散信道及其信道容量",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"离散无记忆信道矩阵、疑义度与平均互信息凸性、对称/准对称信道容量计算、Blahut-Arimoto迭代算法与信道组合"},
    {number:94,type:"art",class:"tec",subtype:"normal",links:"../articles/000094.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（二）：离散信源及其信息测度",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"离散信源信息熵与唯一性定理、条件熵/联合熵/互信息、扩展信源、平稳信源极限熵与马尔可夫信源"},
    {number:93,type:"art",class:"tec",subtype:"normal",links:"../articles/000093.html",time:"2026-12-06",author:"AKlassen",name:"信息论基础学习笔记（一）：绪论",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"信息与不确定性的本质、消息/信息/信号三者关系、自信息量与互信息量定义、通信系统模型与信息论三大基本问题"},
    {number:92,type:"art",class:"rec",subtype:"normal",links:"../articles/000092.html",time:"2026-12-06",author:"AKlassen",name:"往事拾遗（五）：家人——三个橙色靠垫、月薪三万与灰黄色面包车",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"关于姥姥、妈妈和爸爸的补记：缝补多年未开线的三个橙色靠垫、2002年中关村月薪三万，与雾霾里驶向山东的灰黄色面包车"},
    {number:91,type:"art",class:"rec",subtype:"normal",links:"../articles/000091.html",time:"2026-12-06",author:"AKlassen",name:"武汉三年吃喝图鉴：从信部南二门到马湖烧麦",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"不抄网帖的武大周边亲测觅食记录：信部南二门、银泰群光、工学部大盘鸡、本部食堂判词与马湖呼市烧麦"},
    {number:90,type:"art",class:"rec",subtype:"normal",links:"../articles/000090.html",time:"2026-12-06",author:"AKlassen",name:"往事拾遗（四）：珞珈山下与那六十小时",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"2024–2026 大学回忆：志愿考察、130页LaTeX进组、五台县道百公里骑行自救、电赛重构与年末六十小时"},
    {number:89,type:"art",class:"rec",subtype:"normal",links:"../articles/000089.html",time:"2026-12-06",author:"AKlassen",name:"往事拾遗（三）：包九中与 1016 号小屋",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"2021–2024 高中回忆：踩线进清北班、众诚豆浆传单、赛罕塔拉十公里长跑、1016小屋与660分的终场"},
    {number:88,type:"art",class:"rec",subtype:"normal",links:"../articles/000088.html",time:"2026-12-06",author:"AKlassen",name:"往事拾遗（二）：昆区九年",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"2012–2021 小学与初中回忆：两小时周末公交、钢三小的分数进度条、包三十五中的前排战线与万年老四"},
    {number:87,type:"art",class:"rec",subtype:"normal",links:"../articles/000087.html",time:"2026-12-06",author:"AKlassen",name:"往事拾遗（一）：北京与糖厂",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"2005–2012 童年回忆：红庙北里的红福娃、姥姥的前半生、糖厂一楼老钟与热牛奶、天津话与厂区旧亲"},
    {number:86,type:"art",class:"tec",subtype:"normal",links:"../articles/000086.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（十三）：同步原理",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"载波同步（导频法/平方环/科斯塔斯环）、码元同步、巴克码群同步假同步与漏同步概率分析"},
    {number:85,type:"art",class:"tec",subtype:"normal",links:"../articles/000085.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（十二）：伪随机序列",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"伪随机序列概念、线性反馈移位寄存器与本原多项式、m序列双值自相关特性与加扰/扩频应用"},
    {number:84,type:"art",class:"tec",subtype:"normal",links:"../articles/000084.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（十一）：差错控制编码",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"纠检错基本概念与最小码距、线性分组码监督矩阵与伴随式译码、汉明码、循环码生成多项式与CRC"},
    {number:83,type:"art",class:"tec",subtype:"normal",links:"../articles/000083.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（十）：信源编码",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"低通与带通抽样定理、均匀与A律13折线非均匀量化、PCM编码、DPCM与增量调制、时分复用TDM"},
    {number:82,type:"art",class:"tec",subtype:"normal",links:"../articles/000082.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（九）：数字信号的最佳接收",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"MAP与ML统计判决准则、AWGN信道相关接收机、匹配滤波器最大输出信噪比推导及最佳误码率极限"},
    {number:81,type:"art",class:"tec",subtype:"normal",links:"../articles/000081.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（八）：新型数字带通调制技术",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"MQAM星座结构与带宽效率、MSK正交最小频差与相位连续性、GMSK高斯滤波及OFDM子载波正交与IFFT实现"},
    {number:80,type:"art",class:"tec",subtype:"normal",links:"../articles/000080.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（七）：数字带通传输系统",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"2ASK/2FSK/2PSK/2DPSK波形产生与解调、带宽与抗噪误码率对比、MPSK/QPSK与多进制调制性能"},
    {number:79,type:"art",class:"tec",subtype:"normal",links:"../articles/000079.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（六）：数字基带传输系统",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"基带信号波形与功率谱、常用传输码型（AMI/HDB3/曼彻斯特）、奈奎斯特第一准则与眼图/均衡"},
    {number:78,type:"art",class:"tec",subtype:"normal",links:"../articles/000078.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（五）：模拟调制系统",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"AM/DSB/SSB/VSB线性调制及相干/包络解调、FM非线性调制卡森带宽与抗噪增益、门限效应与FDM"},
    {number:77,type:"art",class:"tec",subtype:"normal",links:"../articles/000077.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（四）：信道",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"调制信道与编码信道模型、恒参信道无失真条件与多径衰落、加性高斯白噪声与香农信道容量公式"},
    {number:76,type:"art",class:"tec",subtype:"normal",links:"../articles/000076.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（三）：随机过程",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"随机过程统计特性、严平稳与广义平稳、维纳-辛钦定理、高斯与窄带随机过程及瑞利/莱斯分布"},
    {number:75,type:"art",class:"tec",subtype:"normal",links:"../articles/000075.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（二）：确知信号",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"确知信号分类、傅里叶级数与连续频谱、能量谱与功率谱密度、自相关与互相关函数及帕塞瓦尔定理"},
    {number:74,type:"art",class:"tec",subtype:"normal",links:"../articles/000074.html",time:"2026-12-05",author:"AKlassen",name:"通信原理学习笔记（一）：绪论",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"通信系统一般模型、模拟与数字通信特点、信息量与信源熵、有效性（频带利用率）与可靠性指标"},
    {number:73,type:"art",class:"tec",subtype:"normal",links:"../articles/000073.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（九）：I/O 接口与数模/模数转换",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"LED数码管静态/动态扫描、矩阵键盘行列反转法、DAC0832数模转换与ADC0809逐次逼近接口"},
    {number:72,type:"art",class:"tec",subtype:"normal",links:"../articles/000072.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（八）：单片机系统扩展",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"51三总线扩展结构与ALE锁存、线选与译码器地址译码、外部ROM/RAM扩展及8255A并行接口"},
    {number:71,type:"art",class:"tec",subtype:"normal",links:"../articles/000071.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（七）：串行通信接口",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"同步/异步通信、UART全双工结构与SCON/PCON、方式0–3工作原理、波特率与T1初值计算"},
    {number:70,type:"art",class:"tec",subtype:"normal",links:"../articles/000070.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（六）：定时器与计数器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"T0/T1结构与TMOD/TCON控制、方式0–3原理对比、定时初值精确计算、PWM与门控测量"},
    {number:69,type:"art",class:"tec",subtype:"normal",links:"../articles/000069.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（五）：中断系统",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"51五中断源与矢量入口、IE/IP/TCON寄存器控制、中断响应时序、嵌套机制与C51/汇编ISR"},
    {number:68,type:"art",class:"tec",subtype:"normal",links:"../articles/000068.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（四）：单片机程序设计",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"C51存储类型与寄存器定义、流程图与子程序设计、查表/散转/延时程序及抗干扰软件容错"},
    {number:67,type:"art",class:"tec",subtype:"normal",links:"../articles/000067.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（三）：指令系统与寻址方式",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"六种寻址方式、数据传送/算术/逻辑/控制转移/位操作五大类111条指令及典型汇编程序段"},
    {number:66,type:"art",class:"tec",subtype:"normal",links:"../articles/000066.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（二）：MCS-51 单片机硬件结构",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"8051内部资源、片内外ROM/RAM存储器配置与SFR、引脚功能、P0–P3口结构及复位/时钟时序"},
    {number:65,type:"art",class:"tec",subtype:"normal",links:"../articles/000065.html",time:"2026-12-05",author:"AKlassen",name:"微处理器与系统设计学习笔记（一）：绪论与单片机概述",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"单片机定义与演进、Keil C51/Proteus/Arduino工具链对比、数制转换与补码运算基础"},
    {number:64,type:"art",class:"tec",subtype:"normal",links:"../articles/000064.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（十）：IIR 数字滤波器设计",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"通阻带容差指标换算、Butterworth与Chebyshev原型、双线性变换预畸变及数字频谱变换"},
    {number:63,type:"art",class:"tec",subtype:"normal",links:"../articles/000063.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（九）：变换域中的 LTI 系统（相位特性与群延迟）",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"相位延迟与群延迟、零相位正反向滤波、最小相位与全通分解、四种线性相位FIR滤波器"},
    {number:62,type:"art",class:"tec",subtype:"normal",links:"../articles/000062.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（八）：变换域中的 LTI 系统（幅度特性）",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"零极点几何法分析频率响应、一阶/二阶IIR低高带通滤波器、FIR/IIR陷波器与全通滤波器"},
    {number:61,type:"art",class:"tec",subtype:"normal",links:"../articles/000061.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（七）：连续时间信号的采样与重建",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"理想采样时频模型、奈奎斯特采样定理与混叠、带通采样两步法、Sinc插值与DAC重建"},
    {number:60,type:"art",class:"tec",subtype:"normal",links:"../articles/000060.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（六）：Z 变换",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Z变换定义与收敛域ROC性质、有理Z变换极零点分布、部分分式展开与长除法求逆Z变换"},
    {number:59,type:"art",class:"tec",subtype:"normal",links:"../articles/000059.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（五）：离散傅里叶变换（DFT）与快速算法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"N点DFT矩阵形式、周期延拓与圆周移位/卷积、DFT与DTFT关系及基-2 FFT算法思想"},
    {number:58,type:"art",class:"tec",subtype:"normal",links:"../articles/000058.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（四）：离散时间傅里叶变换（DTFT）",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"DTFT定义与收敛条件、周期共轭对称性、常用变换对、Parseval能量定理与频域滤波分析"},
    {number:57,type:"art",class:"tec",subtype:"normal",links:"../articles/000057.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（三）：离散时间系统与卷积",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"线性时不变系统性质判定、因果与BIBO稳定充要条件、累加器、滑动平均与差分卷积核"},
    {number:56,type:"art",class:"tec",subtype:"normal",links:"../articles/000056.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（二）：离散时间信号与序列",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"序列表示与典型序列、基本运算、抽样率转换（上/下抽样）、卷积与LCCDE差分方程"},
    {number:55,type:"art",class:"tec",subtype:"normal",links:"../articles/000055.html",time:"2026-12-05",author:"AKlassen",name:"数字信号处理学习笔记（一）：绪论与四种变换辨析",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"信号分类、系统性质与卷积复习，Z变换、DTFT、DFT、FFT四种变换的对比与相互关系"},
    {number:54,type:"art",class:"tec",subtype:"normal",links:"../articles/000054.html",time:"2026-08-31",author:"AKlassen",name:"Codex 聊天上下文为什么把请求撑爆，以及正确的清图做法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Codex 上下文如何存储、为什么每次请求会因内联 base64 图像而体积爆炸（413/48M），以及正确的清理与救援思路"},
    {number:53,type:"art",class:"tec",subtype:"normal",links:"../articles/000053.html",time:"2026-08-23",author:"AKlassen",name:"Steam 假红信木马：发现、诊断与清除全流程",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"针对 Steam 定制化钓鱼木马的完整处置教程：感染症状、攻击链、排查与清除步骤、IOC 哈希、下载目录查杀脚本"},
    {number:52,type:"art",class:"tec",subtype:"normal",links:"../articles/000052.html",time:"2026-07-05",author:"AKlassen",name:"国内环境安装 Claude Code 与 DeepSeek 后端配置",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"不依赖代理、不修改系统证书、不使用sudo的Claude Code安装方案，涵盖Ubuntu/远程服务器/Windows三平台及npx免安装方案，以及DeepSeek API后端接入与模型映射配置"},
    {number:51,type:"art",class:"tec",subtype:"normal",links:"../articles/000051.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（九）：光电式传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"光电效应、光敏电阻、光电二极管、光电晶体管、光电池、光电传感器应用电路"},
    {number:50,type:"art",class:"tec",subtype:"normal",links:"../articles/000050.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（八）：磁敏传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"霍尔效应与霍尔元件、磁阻效应、磁敏二极管与三极管、磁敏传感器应用"},
    {number:49,type:"art",class:"tec",subtype:"normal",links:"../articles/000049.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（七）：热电式传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"温度标尺、热电偶原理与基本定律、冷端补偿、热电阻与热敏电阻"},
    {number:48,type:"art",class:"tec",subtype:"normal",links:"../articles/000048.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（六）：压电式传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"压电效应机制、石英晶体与压电陶瓷、等效电路与测量电路、电压放大器与电荷放大器"},
    {number:47,type:"art",class:"tec",subtype:"normal",links:"../articles/000047.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（五）：电感式传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"自感式与互感式传感器、差动变压器原理、涡流效应与电涡流传感器、零点残余电压"},
    {number:46,type:"art",class:"tec",subtype:"normal",links:"../articles/000046.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（四）：电容式传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"变面积/变介质/变极距三种类型、差动式结构、测量电路、误差分析与计算举例"},
    {number:45,type:"art",class:"tec",subtype:"normal",links:"../articles/000045.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（三）：应变式传感器",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"应变效应与电阻应变片、直流电桥与温度补偿、柱式与梁式力传感器、压阻式传感器"},
    {number:44,type:"art",class:"tec",subtype:"normal",links:"../articles/000044.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（二）：传感器的一般特性",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"静态特性（线性度/灵敏度/精确度/迟滞/重复性）、动态特性（零阶/一阶/二阶系统阶跃响应）"},
    {number:43,type:"art",class:"tec",subtype:"normal",links:"../articles/000043.html",time:"2026-06-11",author:"AKlassen",name:"传感器复习笔记（一）：传感器绪论",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"传感器定义与组成（GB7665-87）、分类体系、三大信息技术支柱地位、发展趋势"},
    {number:42,type:"art",class:"tec",subtype:"normal",links:"../articles/000042.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（八）：电磁波的辐射",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"天线辐射场三分区（近场/远场/感应区）、电偶极子与磁偶极子辐射场完整推导、广义Maxwell方程组与电磁对偶性原理"},
    {number:41,type:"art",class:"tec",subtype:"normal",links:"../articles/000041.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（七）：电磁波的传播",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"电磁波干涉与行驻波状态、反射系数与透射系数推导、驻波比SWR、斯涅耳定律与菲涅耳公式、全反射临界角与布儒斯特角"},
    {number:40,type:"art",class:"tec",subtype:"normal",links:"../articles/000040.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（六）：均匀平面波",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"理想介质与导电介质中平面波的完整推导：亥姆霍兹方程解、波阻抗与波速、趋肤深度、电磁波极化（线/圆/椭圆）、相速度与群速度"},
    {number:39,type:"art",class:"tec",subtype:"normal",links:"../articles/000039.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（五）：时变电磁场",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"波动方程推导、动态势函数与洛伦兹规范、达朗贝尔方程与推迟势、时谐场复振幅展开与频域Helmholtz方程、坡印廷定理与复坡印廷矢量"},
    {number:38,type:"art",class:"tec",subtype:"normal",links:"../articles/000038.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（四）：电磁场解析方法",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"静态电磁场唯一性定理及其证明、分离变量法（直角/圆柱/球坐标系）求解拉普拉斯方程、镜像法（平面镜像与球面镜像）的原理与应用"},
    {number:37,type:"art",class:"tec",subtype:"normal",links:"../articles/000037.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（三）：静态电磁场",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"静电场定解问题与电位函数、电容与静电力虚位移法、稳恒磁场磁矢势与矢量泊松方程、电感与磁场能量计算、静态电场与磁场的对偶关系"},
    {number:36,type:"art",class:"tec",subtype:"normal",links:"../articles/000036.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（二）：宏观电磁场理论基础",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"电荷守恒与电流连续性方程、库仑定律与静电场高斯定律、毕奥-萨伐尔定律与稳恒磁场、媒质电磁特性（极化/磁化/传导）、Maxwell方程组完整形式与边界条件"},
    {number:35,type:"art",class:"tec",subtype:"normal",links:"../articles/000035.html",time:"2026-06-11",author:"AKlassen",name:"电磁场理论学习笔记（一）：矢量分析与场论基础",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"正交曲线坐标系与拉梅系数、矢量基本运算与三重积、标量场梯度与方向导数完整推导、矢量场散度与旋度定义及公式、亥姆霍兹定理与两个基本恒等式的多种证明"},
    {number:34,type:"art",class:"code",subtype:"normal",links:"../articles/000034.html",time:"2026-06-01",author:"lzh",name:"PCA与SVD关系的证明",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"从最小化重构误差出发，严格证明PCA优化问题等价于最大化投影方差，通过对X^T X特征值分解和trace展开得到最优投影矩阵，并建立与SVD的等价关系：右奇异向量张成的子空间即为PCA投影方向。"},
    {number:33,type:"art",class:"code",subtype:"normal",links:"../articles/000033.html",time:"2026-06-01",author:"cuitianxu",name:"EGO-Planner Integration with OpenVINS Visual-Inertial Odometry",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"Integration of ZJU FAST Lab's EGO-Planner gradient-based B-spline trajectory planner with OpenVINS pseudo-stereo VIO. Covers frame convention reconciliation, two-workspace chaining, binary symbol verification, and unified transform tree design."},
    {number:32,type:"art",class:"eup",subtype:"normal",links:"../articles/000032.html",time:"2026-06-01",author:"AKlassen",name:"革命威望与执政稳定的张力：建国前三十年毛泽东思想的困境及诸运动的政治经济学考察",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:"以学术对话体形式，围绕1949-1976年间毛泽东思想的实践困境展开六维度研讨：革命党转型困境、党内毛派的缺席、群众路线的异化与符号化、时间压力下的路径选择、农业剪刀差与下乡改造的政治经济学、以及基层民主构想与革命的继承观。全文约一万二千字，附有详细史料参照。"},
    {number:31,type:"art",class:"code",subtype:"normal",links:"../articles/000031.html",time:"2026-5-30",author:"cuitianxu",name:"Pseudo-Stereo Visual-Inertial SLAM with OpenVINS and RTAB-Map",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"OpenVINS pseudo-stereo visual-inertial SLAM in Gazebo simulation"},
    {number:30,type:"art",class:"code",subtype:"normal",links:"../articles/000030.html",time:"2026-5-30",author:"cuitianxu",name:"LiNeXt Developer Documentation",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:"LiDAR scene completion technical documentation"},
    {number:29,type:"art",class:"art",subtype:"normal",links:"../articles/000029.html",time:"2025-8-12",author:"ArbeiterKlassen",name:"包头的秋",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:""},
    {number:28,type:"art",class:"rec",subtype:"normal",links:"../articles/000028.html",time:"2025-08-11",author:"ArbeiterKlassen",name:"2025 年夏 · 日本之行",headpic:"https://img.soyorin.work/article-img/rec.jpg",detail:"2025年暑假十四天关西至东京自由行回忆：西成玉出、若草山、神户港、京大保安、中野新桥迷路两小时五十分与天空树451.2米"},
    {number:27,type:"art",class:"vid",subtype:"normal",links:"https://www.bilibili.com/video/BV13Nufz4EV6/",time:"2025-7-20",author:"Sunny_DucK,L-I-F",name:"来自L-I-F的生日祝福",headpic:"https://i2.hdslb.com/bfs/archive/ba4083b43b84edc140bc57e97c5ae975476e0846.jpg",detail:""},
    {number:26,type:"art",class:"code",subtype:"normal",links:"../articles/000026.html",time:"2025-5-19",author:"L-I-F",name:"关于pytorch中contiguous（内存连续性）的一些理解",headpic:"https://img.soyorin.work/article-img/anon1.png",detail:""},
    {number:25,type:"art",class:"code",subtype:"normal",links:"../articles/000025.html",time:"2024-11-6",author:"C-C++",name:"数据结构Note-Prime Sieves",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:24,type:"art",class:"art",subtype:"normal",links:"../articles/000024.html",time:"2024-10-29",author:"韩炳哲",name:"韩炳哲：远程办公、“Zoom”和抑郁症",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:23,type:"art",class:"cpl",subtype:"normal",links:"../articles/000023.html",time:"2024-10-28",author:"Arcaea",name:"12.00+推分历程及喷616😅",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:22,type:"art",class:"art",subtype:"normal",links:"../articles/000022.html",time:"2024-10-27",author:"朱迪斯·巴特勒",name:"朱迪斯·巴特勒：文化战争，JK·罗琳，反智时代",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:21,type:"art",class:"code",subtype:"normal",links:"../articles/000021.html",time:"2024-10-27",author:"C-C++",name:"数据结构Note-Binary Seeking Tree",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:20,type:"art",class:"art",subtype:"normal",links:"../articles/000020.html",time:"2023-7-1",author:"卡尔·洛维特",name:"卡尔·洛维特：劳动是凝神与深思的解题",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:19,type:"art",class:"art",subtype:"normal",links:"../articles/000019.html",time:"2023-7-1",author:"西奥多·阿多诺",name:"西奥多·阿多诺:电影的透明性",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:18,type:"art",class:"art",subtype:"normal",links:"../articles/000018.html",time:"2023-7-1",author:"Jeffrey A. Bernstein",name:"Jeffrey A. Bernstein:犹太教与历史",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:17,type:"art",class:"art",subtype:"normal",links:"../articles/000017.html",time:"2023-6-5",author:"阿尔方索·林吉斯",name:"阿尔方索·林吉斯：尼采与动物",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:16,type:"art",class:"art",subtype:"normal",links:"../articles/000016.html",time:"2023-05-29",author:"胡塞尔",name:"胡塞尔：现象学的四条原理",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:15,type:"art",class:"art",subtype:"normal",links:"../articles/000015.html",time:"2023-05-28",author:"朱利安·杨",name:"朱利安·杨：什么是四合？",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:14,type:"art",class:"art",subtype:"normal",links:"../articles/000014.html",time:"2023-05-28",author:"马尔库塞",name:"马尔库塞：爱欲、恐怖、青年人与精神疗法（三）",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:13,type:"art",class:"art",subtype:"normal",links:"../articles/000013.html",time:"2023-05-28",author:"马尔库塞",name:"马尔库塞：爱欲、恐怖、青年人与精神疗法（二）",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:12,type:"art",class:"art",subtype:"normal",links:"../articles/000012.html",time:"2023-05-28",author:"马尔库塞",name:"马尔库塞：爱欲、恐怖、青年人与精神疗法（一）",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:11,type:"art",class:"art",subtype:"normal",links:"../articles/000011.html",time:"2023-05-28",author:"马尔库塞",name:"马尔库塞：国家资本主义与全职异化劳动",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:10,type:"art",class:"art",subtype:"normal",links:"../articles/000010.html",time:"2023-05-28",author:"马尔库塞",name:"马尔库塞：论科学和现象学",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:9,type:"art",class:"art",subtype:"normal",links:"../articles/000009.html",time:"2023-05-27",author:"马尔库塞",name:"马尔库塞：论思想现如今的处境",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:8,type:"art",class:"art",subtype:"normal",links:"../articles/000008.html",time:"2023-05-27",author:"AlexandreChirat",name:"Alexandre Chirat:尼采和工作：我们时代的“恶”",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:7,type:"art",class:"book",subtype:"normal",links:"../articles/000007.html",time:"2023-04-16",author:"ArbeiterKlassen",name:"如何哲学地学习哲学",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:6,type:"art",class:"oth",subtype:"normal",links:"../articles/000006.html",time:"2022-12-25",author:"望关内容组",name:"哲学世界的两大家族",headpic:"https://img.soyorin.work/article-img/eup.jpg",detail:""},
    {number:5,type:"art",class:"oth",subtype:"normal",links:"../articles/000005.html",time:"2022-12-25",author:"望关内容组",name:"家庭和爱情",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:4,type:"art",class:"oth",subtype:"normal",links:"../articles/000004.html",time:"2022-12-25",author:"望关内容组",name:"孤独摇滚",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:""},
    {number:3,type:"art",class:"art",subtype:"normal",links:"../articles/000003.html",time:"2022-01-22",author:"阿兰-彭加姆",name:"阿兰-彭加姆:无政府主义共产主义者",headpic:"https://i.postimg.cc/x1wbChfq/AnaCom1.jpg",detail:""},
    {number:2,type:"art",class:"book",subtype:"essay",links:"../articles/000002.html",time:"2021-05-06",author:"Faschiung",name:"论信息化资本主义",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:"自20世纪40至50年代起，电子计算——即后来的计算机的兴起促使社会生产力大幅提高。90年代后互联网在全球普及，美国的苹果、微软等公司腾飞；"},
    {number:1,type:"art",class:"book",subtype:"essay",links:"../articles/000001.html",time:"2021-03-13",author:"Faschiung",name:"中产阶级扩大论",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:"中产阶级，即小资产阶级实际上是无产阶级中的特殊组成部分，占有少部分的生产资料，但不属于大资产阶级。既可以单独作为社会阶级之一，也可以划分进无产阶级之内。"},
    {type:"arc",subtype:"normal",links:"https://www.aliyundrive.com/s/QXuNy5c7sQz",time:"2022-09-30",author:"马克思，恩格斯，列宁，斯大林，毛泽东",name:"文件备案 历史资料 马恩列斯毛著作文选/全集和各时期著作[PDF]",headpic:"",detail:""},
    {type:"arc",subtype:"normal",links:"https://www.aliyundrive.com/s/4LuDRBQxLT8",time:"2022-09-30",author:"《红旗》",name:"文件备案 历史资料 《红旗》1958-1976 汇总[PDF]",headpic:"",detail:""},
    {type:"arc",subtype:"normal",links:"https://www.aliyundrive.com/s/aJvXeStg1wK",time:"2022-09-30",author:"未知",name:"文件备案 历史资料 千禧年后社会调研分析报告[PDF]",headpic:"",detail:""},
]

var specialartmenu = [
//     {number:26,type:"art",class:"soc",subtype:"essay",links:"../essays/论哲学归宿，保卫哲学和继续实践.pdf",time:"2023-1-24",author:"ArbeiterKlassen",name:"论哲学归宿，保卫哲学和继续实践",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:"历史政治经济运动和其反映出的社会运动不仅仅要反过来反映其时代思想，还要反过来指向政治经济和社会文化各个层面的社会矛盾。那么，研究历史逻辑的过程必须形成对社会矛盾的认识，而得到这些认识——就自发地将它们应用到现代社会政治经济的矛盾分析中。这个过程——认识和分析世界的过程是哲学的发端及其归宿。"},
//     {number:25,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000025.html",time:"2023-1-22",author:"蚌埠黄豆不怕流汗",name:"关于深圳中学学生自学驱动力及学习方法的来源的见解",headpic:"https://i.postimg.cc/ZKYPtGnS/hengshui1.jpg",detail:"被统治阶级往往具有一种愚昧性，但这并不是被统治阶级的错，而是统治阶级在精神上奴役被统治阶级的表现。"},
//     {number:24,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000024.html",time:"2023-1-12",author:"SW-Eril",name:"对文化自信的一点讨论",headpic:"https://i.postimg.cc/XYzyG40v/captitalism1.jpg",detail:"资产阶级现在所宣传的反动文化所表现的核心行为会造成文化的侵略性和“正确性”。"},
//     {number:23,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000023.html",time:"2023-1-11",author:"蚌埠黄豆不怕流汗",name:"二〇二三-我们这样团结",headpic:"https://i.postimg.cc/XYzyG40v/captitalism1.jpg",detail:"同志们，今天我们在水深火热中庆祝将至的兔年春节。"},
//     {number:22,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000022.html",time:"2022-12-25",author:"望关内容组",name:"论苏联解体和修正主义",headpic:"https://i.postimg.cc/J4wndQT3/revisionism1.png",detail:""},
//     {number:21,type:"art",class:"soc",subtype:"essay",links:"../specialarticles/000021.html",time:"2022-12-25",author:"望关内容组",name:"自由论-警惕自由主义的腐蚀",headpic:"https://i.postimg.cc/2yW5Sq5B/critic-of-freedom1.png",detail:""},
//     {number:20,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000020.html",time:"2022-12-25",author:"望关内容组",name:"中国领导下的人口问题",headpic:"https://i.postimg.cc/J4wndQT3/revisionism1.png",detail:""},
//     {number:19,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000019.html",time:"2022-12-25",author:"铃秋",name:"一线汽修工人采访记录",headpic:"https://i.postimg.cc/qvDXKYLX/worker1.jpg",detail:""},
//     {number:18,type:"art",class:"soc",subtype:"essay",links:"../specialarticles/000018.html",time:"2022-12-25",author:"望关内容组",name:"集权论-法西斯主义是什么",headpic:"https://i.postimg.cc/vBBgbH9W/anti-Fascism1.jpg",detail:""},
//     {number:17,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000017.html",time:"2022-12-25",author:"望关内容组",name:"何去何从-社会主义还是沙文主义",headpic:"https://i.postimg.cc/PfvJ47Mr/jingoism1.png",detail:""},
//     {number:16,type:"art",class:"soc",subtype:"essay",links:"../specialarticles/000016.html",time:"2022-12-25",author:"望关内容组",name:"斗争论-无产阶级的阶级斗争",headpic:"https://i.postimg.cc/15ptxNTk/kampf1.png",detail:""},
//     {number:15,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000015.html",time:"2022-11-29",author:"笑笑",name:"站稳政治立场，坚定政治信仰",headpic:"https://i.postimg.cc/fLjd1Chy/mao4.jpg",detail:""},
//     {number:14,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000014.html",time:"2022-11-04",author:"苏维埃小九",name:"和我们队伍中的民粹主义者划清界限",headpic:"https://i.postimg.cc/TYHb8hBV/populism1.jpg",detail:""},
//     {number:13,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000013.html",time:"2022-10-08",author:"苏维埃小九",name:"对于革命的路线问题的一个论述",headpic:"https://i.postimg.cc/x1wbChfq/AnaCom1.jpg",detail:""},
//     {number:12,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000012.html",time:"2022-01-31",author:"奇才",name:"【小说】九篇小说",headpic:"https://i.postimg.cc/RZywtqRS/anti-Revision1.jpg",detail:""},
//     {number:11,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000011.html",time:"2022-01-22",author:"奇才",name:"中共（修）研究",headpic:"https://i.postimg.cc/RZywtqRS/anti-Revision1.jpg",detail:""},
//     {number:10,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000010.html",time:"2022-01-21",author:"《红旗》",name:"【转载】请看苏修的新玩意儿",headpic:"https://i.postimg.cc/43cVQZLz/mao3.jpg",detail:""},
//     {number:9,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000009.html",time:"2021-09-09",author:"ArbeiterKlassen",name:"太阳照常升起",headpic:"https://i.postimg.cc/43cVQZLz/mao3.jpg",detail:""},
//     {number:8,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000008.html",time:"2021-08-27",author:"ArbeiterKlassen",name:"三篇读后杂记",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:"人类社会的历史自古分为几个阶段：远古时期——原始社会——奴隶社会——封建社会——资本主义社会——现今。"},
//     {number:7,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000007.html",time:"2021-08-22",author:"ArbeiterKlassen",name:"浅谈教育内卷化",headpic:"https://i.postimg.cc/FsKSn0CF/Involution1.jpg",detail:"“内卷化”成了一个流行词。在学生群体中，又引申出了“教育内卷化”这一在学生中的具体体现。要谈教育内卷化，就首先要讲清楚什么是内卷化。"},
//     {number:6,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000006.html",time:"2021-08-21",author:"有为青年",name:"简单论述近两年中国国内爆发式出现的民族主义",headpic:"https://i.postimg.cc/VsW9hfYg/anti-Racism1.jpg",detail:""},
//     {number:5,type:"art",class:"soc",subtype:"essay",links:"../specialarticles/000005.html",time:"2021-08-21",author:"ArbeiterKlassen",name:"论中国国家资本",headpic:"https://img.soyorin.work/article-img/book.jpg",detail:"个人垄断的资本主义向国家参与经济管理发展后的产物，应当是相比较而言更加进步的资本主义。在实际作用上，应当对比的看待几大时期的资本主义制度。"},
//     {number:4,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000004.html",time:"2021-08-19",author:"ArbeiterKlassen",name:"评当前补习班教育问题",headpic:"https://i.postimg.cc/ZKYPtGnS/hengshui1.jpg",detail:"社会上的基础设施——教育，医疗，工业开始过度市场化。失去了国家政府的管控，自由的市场经济——自由的资本主义开始垄断各行各业。抛去网络，医疗，工业，剩下一个教育成为了金融资本的角逐地。"},
//     {number:3,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000003.html",time:"2021-08-17",author:"ArbeiterKlassen",name:"谈近期的反黑人思潮",headpic:"https://i.postimg.cc/VsW9hfYg/anti-Racism1.jpg",detail:"随着我国改革开放的推进，中国的综合国力不断增强；同时，经济实力的不断提高，吸引了一大批外国籍人士来华。2000年之后，随着我国与大量亚非国家共创的“一带一路”建设的不断推进，大批非洲国家人士来华留学经商。大批非洲国家人士——或者直说黑人入境，直接引发了两个问题——怎么安置外国人？怎么指定对外国人的相应政策？"},
//     {number:2,type:"art",class:"soc",subtype:"essay",links:"../specialarticles/000002.html",time:"2021-07-23",author:"ArbeiterKlassen",name:"怎么办（1）",headpic:"https://i.postimg.cc/RVP7MgJn/mao1.jpg",detail:"进入20世纪，俄国首先爆发了1917年的十月革命，一声炮响给中国人民带来了马克思主义。紧接着是1915年中国新文化运动向马克思主义的转变和1919年五四运动的爆发，青年学生和工人站在了革命的前线。1921年，中国共产党成立并开始领导中国工人运动。"},
//     {number:1,type:"art",class:"soc",subtype:"normal",links:"../specialarticles/000001.html",time:"2021-06-29",author:"ArbeiterKlassen",name:"谈巴以冲突",headpic:"https://i.postimg.cc/RVP7MgJn/mao1.jpg",detail:":民族矛盾的根源还是阶级矛盾。马克思主义认为，民族矛盾的表象是宗教、民族、领土冲突，实质是不同阶级的矛盾，即民族矛盾的本质还是阶级矛盾。"},
// //{links,time,author,name},
]

function questionclear(){
    document.getElementById('changingpage').innerHTML = ''
}
var questions = [
    {q:"柏拉图理论体系的主要构成是？",a1:'数论、迷狂说、回忆说、效用说和通种论',a2:'数论、迷狂说、回忆说、效用说和物理学',a3:'数论、迷狂说、逻辑学、效用说和物理学',a4:'数论、形而上学说、物理学、效用说和通种论',a5:'本体论、形而上学说、物理学、效用说和通种论',ans:1},
    {q:"康德哲学的特点及其集大成著作？",a1:'批判哲学，《判断力批判》',a2:'建构哲学，《判断力批判》',a3:'批判哲学，《纯粹理性批判》',a4:'建构哲学，《实践理性批判》',a5:'批判哲学，《纯粹理性批判》',ans:1},
    {q:'逻辑学的概念？',a1:'是哲学理论的先验性理论，对其他一切哲学理论具有普遍适用性',a2:'是由事物的内在逻辑系统与质料组合形成的物质系统',a3:'是指事物的内在性“理性自存”，以及事物处于某个存在性境遇中的存在现象',a4:'是指事物反应到人的意识系统中，由意识系统对反应结果进行信息处理的过程',a5:'是人根据自我意识，将对象事物按照自我意识进行具体化、物质化、器具化的过程',ans:1},
    {q:'黑格尔《逻辑学》中，纯有和纯无的统一运动称为什么？',a1:"变",a2:"统一",a3:"二律背反",a4:"合",a5:"质",ans:1},
    {q:'黑格尔绝对精神的认识运动先后经历了？',a1:"知性，感性，消极理性，积极理性",a2:"感性，知性，消极理性，积极理性",a3:"感性，知性，积极理性，消极理性",a4:"感性，知性，理性",a5:"知性，积极理性，消极理性，感性",ans:2},
    {q:'康德弟四组二律背反是？',a1:'时间与空间',a2:'关于宇宙的成因',a3:'关于自由意志',a4:'关于宇宙的成因',a5:'关于人类理性',ans:2},
    {q:'充足理由律的四种不同表现形式中，逻辑真理的成立必然存在一个先验的、在它之前的真理？',a1:'因果律',a2:'逻辑推论',a3:'逻辑推论',a4:'行为动机',a5:'充足理由律',ans:2},
    {q:'谢林早期哲学的理性自由主义巅峰著作？',a1:"论一种绝对形式哲学的可能性",a2:'先验唯心论体系',a3:'宗教与哲学',a4:'对人类自由本质的研究',a5:'天启哲学',ans:2},
    {q:'拉康理论的实在界？',a1:'即镜像阶段。或者说前语言阶段，意指婴儿主体在镜子中看到客体“我”的历程，并从他者那里获取自身存在的镜像投射。',a2:'即用语言符号编织的世界认知、语法、规则、文化逻辑，文学理论等。',a3:'喻指语言符号所覆盖不到的地方，它是主体所处的一种独立于理性思想和客观存在的原始状态，那里没有符号，也没有意识',a4:'是我们想象的场景，整个界遇，想象界可以是一种幻想，是阻碍我们抵挡真实的一道屏障',a5:'由律令而引入的。这些律令也包括语言，语言决定和支配了人类-我们可以共处的一种可能',ans:3},
    {q:'苏东马克思主义的代表人物有？',a1:'科尔施',a2:'葛兰西',a3:'日丹诺夫',a4:'马雅科夫斯基',a5:'齐泽克',ans:3},
]
function record_questionaire(code,ans){
    if(localStorage.getItem('soyorin-questionaire-mark') == null)localStorage.setItem('soyorin-questionaire-mark','0');
    if(ans == questions[code].ans)localStorage.setItem('soyorin-questionaire-mark',parseInt(localStorage.getItem('soyorin-questionaire-mark'))+10);
}
function questionaire(code){
    questionclear();
    if(code>=questions.length){
        document.getElementById('changingpage').innerHTML = `                    
        <h1 class="about_line" style="text-align: center;">已完成10个题目</h1>
        <h3 class="about_line" style="text-align: center;">10 Fragen ausgefüllt</h3>
        <h3 class="about_line" style="text-align: center;">10 questions completed</h3>
        <br>
        <h3 class="about_line" style="text-align: center;">根据您的知识水平，您获得了
        `+localStorage.getItem('soyorin-questionaire-mark')+` 分</h3>
        <br>
        <li>
            <script src="../js/comcode/com_artmenu.js"></script>
            <div style="background-color: rgb(4, 201, 4);border-radius: 10px;width: 200px;height: 30px;margin: 0 auto;text-align: center;font-size: 20px;padding: 2px 2px 2px 2px; color: azure;"><a href="javascript:void(0)" onclick="questionaire(0);">再次测试!</a></div>
            <br>
            <div style="background-color: rgb(255, 34, 34);border-radius: 10px;width: 200px;height: 30px;margin: 0 auto;text-align: center;font-size: 20px;padding: 2px 2px 2px 2px; color: azure;"><a href="../templates/index.html">还是返回首页吧</a></div>
        </li>`
        if(parseInt(localStorage.getItem('soyorin-questionaire-mark'))>90)localStorage.setItem('soyorin-admission','0000000001')
        document.getElementById('changingpage').innerHTML +=`
        <br><li><div style="background-color: rgb(4, 201, 4);border-radius: 10px;width: 200px;height: 30px;margin: 0 auto;text-align: center;font-size: 20px;padding: 2px 2px 2px 2px; color: azure;"><a href="./index.html">获得浏览资格!</a></div></li>
        `
        return;
    }//超限
    document.getElementById('changingpage').innerHTML = `
    <li><h3 class="about_line">  Q.`+(code+1)+' '+questions[code].q+`</h3></li>
    <li><span class="description">A. '`+questions[code].a1+`'</span></li>
    <li><span class="description">B. '+`+questions[code].a2+`'</span></li>
    <li><span class="description">C. '+`+questions[code].a3+`'</span></li>
    <li><span class="description">D. '+`+questions[code].a4+`'</span></li>
    <li><span class="description">E. '+`+questions[code].a5+`'</span></li>
    <div style="text-align: center;width: 100%;">
    <div style="display: inline-block;height: 33px;width:33px;border-radius: 17px;background-color: rgb(255, 255, 255);font-size: x-large;"><a href="javascript:void(0)" onclick="record_questionaire(`+code+`,1);questionaire(`+(code+1)+`)">A</a></div> 
    <div style="display: inline-block;height: 33px;width:33px;border-radius: 17px;background-color: rgb(255, 255, 255);font-size: x-large;"><a href="javascript:void(0)" onclick="record_questionaire(`+code+`,2);questionaire(`+(code+1)+`)">B</a></div> 
    <div style="display: inline-block;height: 33px;width:33px;border-radius: 17px;background-color: rgb(255, 255, 255);font-size: x-large;"><a href="javascript:void(0)" onclick="record_questionaire(`+code+`,3);questionaire(`+(code+1)+`)">C</a></div> 
    <div style="display: inline-block;height: 33px;width:33px;border-radius: 17px;background-color: rgb(255, 255, 255);font-size: x-large;"><a href="javascript:void(0)" onclick="record_questionaire(`+code+`,4);questionaire(`+(code+1)+`)">D</a></div> 
    <div style="display: inline-block;height: 33px;width:33px;border-radius: 17px;background-color: rgb(255, 255, 255);font-size: x-large;"><a href="javascript:void(0)" onclick="record_questionaire(`+code+`,5);questionaire(`+(code+1)+`)">E</a></div>
    </div>
    `
}
var translate = ['CodeDev','读书思考','政史经哲','转载文章','记录生活','日常抱怨','推荐Something','技术相关','外链视频','其他'];
var numcate = ['code','book','eup','art','rec','cpl','pro','tec','vid','oth'];
var authorlist = [
    ['C-C++','前端','机器学习','L-I-F'],
    ['ArbeiterKlassen','Faschiung'],
    [],
    ['朱利安·杨','马尔库塞','AlexandreChirat','胡塞尔',
        '阿尔方索·林吉斯','西奥多·阿多诺','卡尔·洛维特','Jeffrey A. Bernstein',
        "阿兰-彭加姆","朱迪斯·巴特勒","韩炳哲"],
    [],
    ['Arcaea'],
    [],
    [],
    [],
    [],
];
var eachpage = 10;
var max = artmenu.length;
var artItems = artmenu.filter(function(item){ return item.type === 'art'; });
var specialArtItems = specialartmenu.filter(function(item){ return item.type === 'art'; });
var count = artItems.length;
var specialcount = specialArtItems.length;
var pages = Math.max(1, Math.ceil(count / eachpage));
var specialpages = Math.max(1, Math.ceil(specialcount / eachpage));
var initpage = 1;
var x;
function count_tags(type){
    if(type=='categories')return translate.length;
    if(type=='articles')return count;
    if(type=='authors'){
        var _ret = 0;
        for(var i = 0;i<authorlist.length;i++){
            _ret+=authorlist[i].length;
        }
        return _ret;
    }
}
function print_authorlist(cate){
    if(!authorlist[cate-1]) return;
    var len = authorlist[cate-1].length;
    if(len>6) len = 6;
    for(var i = 0; i < len; i++){
        insertHtml('<div style="width: 48%;height:35px;margin: 0 auto;display:inline-block;text-align:center"><a style="color: rgb(237,118,137,1);font-size: large;" href="./categories.html?cate='+cate+'&author='+i+'">'+authorlist[cate-1][i]+'</a></div>');
    }
}
function print_page(pagename){
    var p = parseInt(pagename, 10);
    if (isNaN(p) || p < 1) p = 1;
    if (p > pages) p = pages;
    var start = (p - 1) * eachpage;
    var end = Math.min(start + eachpage, artItems.length);
    var h = '';
    for(var i = start; i < end; i++){
        var item = artItems[i];
        h += '<a href="'+item.links+'" style="text-decoration:none;"><div class="article-card"><div class="article-card-img"><img loading="lazy" data-src="'+item.headpic+'" alt="" src="'+item.headpic+'"></div><div class="article-card-body"><div class="article-card-title">'+item.name+'</div><div class="article-card-meta"><span>'+item.time+'</span><span>'+item.author+'</span></div></div></div></a>';
    }
    var container = document.getElementById('pages-container');
    if (container) container.innerHTML = h;
}
function print_specialpage(pagename){
    var p = parseInt(pagename, 10);
    if (isNaN(p) || p < 1) p = 1;
    if (p > specialpages) p = specialpages;
    var start = (p - 1) * eachpage;
    var end = Math.min(start + eachpage, specialArtItems.length);
    var h = '';
    for(var i = start; i < end; i++){
        var item = specialArtItems[i];
        h += '<div class="article-box"><div class="ab-content"><a href="'+item.links+'" class="article-img-box"><img class="lazy-image article-img" data-src="'+item.headpic+'" alt="" src="'+item.headpic+'"></a><div class="article-title"><a href="'+item.links+'">'+item.name+'</a></div><div class="article-detail-box c-666">'+item.detail+'</div><span class="article-tail-box"><span class="article-date c-999">'+item.time+'</span><span class="article-author one-line-overflow c-999">'+item.author+'</span></span></div></div>';
    }
    var container = document.getElementById('pages-container');
    if (container) container.innerHTML += h;
}
var searchmode = 1;
function clearcontent(elementID) {
    var el = document.getElementById(elementID);
    if (el) el.innerHTML = "";
}
function print_category(cate,authornum){
    var c = parseInt(cate, 10);
    var a = parseInt(authornum, 10);
    if (isNaN(c) || c < 1 || c > numcate.length) {
        insertHtml('<li class="person-intro-detail"><h3>无效的分类参数</h3></li>');
        return;
    }
    if (isNaN(a)) a = -1;
    var targetClass = numcate[c - 1];
    var targetAuthor = (a >= 0 && authorlist[c - 1] && authorlist[c - 1][a]) ? authorlist[c - 1][a] : null;
    if (a !== -1 && !targetAuthor) {
        insertHtml('<li class="person-intro-detail"><h3>无效的作者参数</h3></li>');
        return;
    }
    var lastYear = Infinity;
    var matched = 0;
    for(var i = 0; i < artmenu.length; i++){
        if(artmenu[i].class == targetClass && (targetAuthor === null || artmenu[i].author == targetAuthor)){
            matched++;
            var date = (artmenu[i].time || '').split("-");
            var y = parseInt(date[0], 10);
            if(!isNaN(y) && y < lastYear){
                lastYear = y;
                insertHtml('<li class="person-intro-detail" style="font-size:x-large">【'+lastYear+'】</li>');
            }
            insertHtml('<li class="person-intro-detail"><span class="date" style="font-size:small;color:var(--text-muted)">'+(date[1]||'')+'-'+(date[2]||'')+' &emsp;</span><a href="'+artmenu[i].links+'" class="title" style="font-size:x-large">'+artmenu[i].name+'</a><span class="date" style="font-size:small;color:var(--text-muted)">&emsp;By '+artmenu[i].author+'</span></li><br>');
        }
    }
    if (matched === 0) {
        insertHtml('<li class="person-intro-detail" style="color:var(--text-muted);">该分类下暂无文章</li>');
    }
}
function print_content(){
    insertHtml('<li class="column-title">');
    insertHtml('<span class="at-sort b-b-ece fl"><a class="at-sort-comment-a c-666 fl" style="font-family: var(--font-serif);">文章</a></span>');
    insertHtml('</li>');
    var lastYear = 0;
    for(var i = artmenu.length - 1; i >= 0; i--){
        if(artmenu[i].type=='art'){
            var date = (artmenu[i].time || '').split("-");
            var y = parseInt(date[0], 10);
            if(!isNaN(y) && y > lastYear){ lastYear = y; insertHtml('<li class="person-intro-detail gradient-text">'+lastYear+'</li>'); }
            insertHtml('<li class="person-intro-detail"><span class="date">'+(date[1]||'')+'-'+(date[2]||'')+' </span><a href="'+artmenu[i].links+'" class="title">'+artmenu[i].name+'</a></li>');
        }
    }
}
function print_content_to(target){
    var h = '';
    h += '<li class="column-title">';
    h += '<span class="at-sort b-b-ece fl"><a class="at-sort-comment-a c-666 fl" style="font-family: var(--font-serif);">文章</a></span>';
    h += '</li>';
    var lastYear = 0;
    for(var i = artmenu.length - 1; i >= 0; i--){
        if(artmenu[i].type=='art'){
            var date = (artmenu[i].time || '').split("-");
            var y = parseInt(date[0], 10);
            if(!isNaN(y) && y > lastYear){ lastYear = y; h += '<li class="person-intro-detail gradient-text">'+lastYear+'</li>'; }
            h += '<li class="person-intro-detail"><span class="date">'+(date[1]||'')+'-'+(date[2]||'')+' </span><a href="'+artmenu[i].links+'" class="title">'+artmenu[i].name+'</a></li>';
        }
    }
    target.innerHTML = h;
}
function _escapeHtmlStr(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function output(){
    var str = document.getElementById('inpele').value;
    str = str.trim();
    if(str === ''){
        clearcontent('1');
        clearcontent('3');
        var div1 = document.getElementById('1');
        div1.innerHTML = '<ul id="article-list" style="list-style:none;padding:12px 0;"></ul>';
        if (typeof renderList === 'function') { renderList(); }
        else { print_content_to(div1.querySelector('ul')); }
        return;
    }
    var terms = str.split(/\s+/);
    clearcontent('1');
    clearcontent('3');
    document.getElementById('1').innerHTML = '<ul id="article-list" style="list-style:none;padding:12px 0;"></ul>';
    var container = document.getElementById('article-list');
    var results = [];
    for(var i = 0; i < artmenu.length; i++){
        if(artmenu[i].type !== 'art') continue;
        var match = (searchmode == 1);
        for(var j = 0; j < terms.length; j++){
            var found = (artmenu[i].time || '').indexOf(terms[j]) != -1 || (artmenu[i].name || '').indexOf(terms[j]) != -1 || (artmenu[i].author || '').indexOf(terms[j]) != -1;
            if(searchmode == 1 && !found) { match = false; break; }
            if(searchmode == 2 && found) { match = true; break; }
        }
        if(match) results.push(artmenu[i]);
    }
    var resultHTML = '';
    var lastYear = null;
    for(var i = 0; i < results.length; i++){
        var date = (results[i].time || '').split('-');
        var y = parseInt(date[0], 10);
        if(!isNaN(y) && y !== lastYear){ lastYear = y; resultHTML += '<li class="person-intro-detail gradient-text">'+lastYear+'</li>'; }
        resultHTML += '<li class="person-intro-detail"><span class="date">'+(date[1]||'')+'-'+(date[2]||'')+' </span><a href="'+results[i].links+'" class="title">'+_escapeHtmlStr(results[i].name)+'</a></li>';
    }
    container.innerHTML += '<li class="person-intro-detail" data-search-header="1"><h2 style="text-align:center">"'+_escapeHtmlStr(terms.join(' '))+'" 的搜索结果 ('+results.length+' 条)</h2><hr></li>';
    container.innerHTML += resultHTML;
    if(results.length == 0){
        container.innerHTML += '<li class="person-intro-detail"><h3>无结果</h3></li>';
    }
}
function print_essays(){
    var max = artmenu.length;
    for(var i = 0;i<max;i++){
        if(artmenu[i].subtype == "essay"){
            insertHtml('<a href="'+artmenu[i].links+'">'+artmenu[i].author+','+artmenu[i].name+'</a><br>');
        }
    }
}
