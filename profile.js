// 主页资料。文字可写成 { en: 'English', zh: '中文' }，两种语言通用时可直接写字符串。
// 简介、动态和列表支持 [文字](网址) 链接及 **加粗**。留空的联系方式和栏目会自动隐藏。
const honorsProgramUrl = 'https://zyxy.ecnu.edu.cn/_upload/article/files/d8/92/d2466e194eb8b76018d818081c73/bfe64429-bb66-4c8b-a2cd-9b216ddc4090.pdf';
const evoMindUrl = 'https://www.ecnu.edu.cn/info/1094/73312.htm#:~:text=7.%20%E7%94%9F%E6%95%B0%2DEvoMind';

const homepage = {
  name: { en: 'Tianen Shen', zh: '沈天恩' },
  role: { en: 'Undergraduate Student', zh: '本科生' },
  university: { en: 'East China Normal University', zh: '华东师范大学' },
  universityUrl: 'https://www.ecnu.edu.cn/',
  avatar: 'assets/images/avatar.jpg?v=4',
  email: 'teshen@stu.ecnu.edu.cn',
  wechat: '',
  scholar: 'https://scholar.google.com/citations?user=_O7KRlAAAAAJ',
  openreview: 'https://openreview.net/profile?id=~Tianen_Shen1',
  dblp: 'https://dblp.org/pid/429/0821.html',
  github: 'https://github.com/Nova-Lciop-J',
  orcid: '',
  linkedin: '',
  xiaohongshu: '',
  cv: '', // 有 PDF 时可填 'assets/cv.pdf'。留空时自动生成可打印的学术简历。
  citations: null, // 隐藏引用量徽章，保留 Google Scholar 链接。
  githubStars: null, // 可选，填入 GitHub Stars 数量
  visitors: null, // 可选，填入个人统计服务提供的 { image: '图片地址', url: '统计页地址' }

  about: {
    en: `I am an undergraduate student in the [Computer Science Honors Program](${honorsProgramUrl}) at the [School of Data Science and Engineering](https://dase.ecnu.edu.cn/), [East China Normal University](https://www.ecnu.edu.cn/) in Shanghai. Since 2024, I have served as class monitor and mental health representative for my cohort. At the [Decision Intelligence Lab](https://decisionintelligence.github.io/), I study irregular time series forecasting. [Prof. Jilin Hu](https://hujilin1229.github.io/) is my research advisor, and [Xiangfei Qiu](https://qiu69.github.io/), a PhD student in the lab, mentors me in my day-to-day research.`,
    zh: `我是沈天恩，[华东师范大学](https://www.ecnu.edu.cn/)[数据科学与工程学院](https://dase.ecnu.edu.cn/) 2024 级[计算机拔尖班](${honorsProgramUrl})本科生，自 2024 年起担任班长兼心理委员。我在[决策智能实验室](https://decisionintelligence.github.io/)研究不规则时间序列预测。我的导师是[胡吉林](https://hujilin1229.github.io/)教授，[邱翔飞](https://qiu69.github.io/)学长指导我的日常科研工作。`
  },
  research: {
    en: 'My research focuses on **time series analysis** and **deep learning**. In medical records, for example, the time between two measurements can tell us something about a patient’s condition. In [WrapFlow](https://arxiv.org/abs/2607.28035), we model these gaps directly. I also work on robust forecasting with noisy or missing observations ([SEER](https://arxiv.org/abs/2602.00589)) and fair evaluation of forecasting methods ([BITS](https://arxiv.org/abs/2609.33303)).',
    zh: '我的研究方向是**时间序列分析**与**深度学习**。以医疗记录为例，两次测量之间的时间间隔本身就可能反映患者的状况。在 [WrapFlow](https://arxiv.org/abs/2607.28035) 中，我们将这类间隔直接纳入连续时间模型。我也研究如何在数据缺失或含有噪声时做出稳健预测（[SEER](https://arxiv.org/abs/2602.00589)），以及如何公平地评估不同的预测方法（[BITS](https://arxiv.org/abs/2609.33303)）。'
  },
  education: {
    en: '**East China Normal University**, Shanghai, 2024–present. Computer Science Honors Program, School of Data Science and Engineering. Advised by [Prof. Jilin Hu](https://hujilin1229.github.io/) and mentored by [Xiangfei Qiu](https://qiu69.github.io/).',
    zh: '**华东师范大学**，数据科学与工程学院，计算机拔尖班，2024 年至今。导师为[胡吉林](https://hujilin1229.github.io/)教授，[邱翔飞](https://qiu69.github.io/)学长指导日常科研工作。'
  },

  // 日期格式为 YYYY-MM，按希望展示的顺序填写。
  news: [
    { date: '2026-12',
      en: 'Competing solo, I won a **National First Prize** in the Algorithm Innovation Track of the [Global Campus Artificial Intelligence Algorithm Elite Competition](https://www.aicomp.cn/) (AIC).',
      zh: '我单人成队，独立完成参赛作品，获得[全球校园人工智能算法精英大赛](https://www.aicomp.cn/)（算法创新赛）**国家级一等奖**。' },
    { date: '2026-12',
      en: 'Our paper [WrapFlow](https://arxiv.org/abs/2607.28035) on continuous-time forecasting for irregular time series was accepted at **AAAI 2027**.',
      zh: '我们关于不规则时间序列连续时间预测的论文 [WrapFlow](https://arxiv.org/abs/2607.28035) 被 **AAAI 2027** 录用。' },
    { date: '2026-11',
      en: 'For the second year in a row, I led our team to **Second Prize** in the Shanghai Division of the [China Undergraduate Mathematical Contest in Modeling](https://www.mcm.edu.cn/) (CUMCM).',
      zh: '我连续两年担任队长，带队获得[全国大学生数学建模大赛](https://www.mcm.edu.cn/)**上海市二等奖**。' },
    { date: '2026-11',
      en: 'I received a **University Scholarship** and was named an **Outstanding Student Leader** for the 2025–2026 academic year at East China Normal University.',
      zh: '我获得华东师范大学**校级奖学金**，并获评 2025–2026 学年华东师范大学**“优秀学生干部”**。' },
    { date: '2026-09',
      en: 'We released [BITS](https://arxiv.org/abs/2609.33303), a benchmark for evaluating irregular time series forecasting methods.',
      zh: '我们发布了不规则时间序列预测评测基准 [BITS](https://arxiv.org/abs/2609.33303) 的预印本。' },
    { date: '2026-08',
      en: `I led our team to a **University Silver Award** in the China International College Students’ Innovation Competition with a project built on [EvoMind](${evoMindUrl}).`,
      zh: `我带领团队基于 [EvoMind](${evoMindUrl}) 开发的项目在中国国际大学生创新大赛中获得**校级银奖**。` },
    { date: '2026-07',
      en: 'Our [WrapFlow preprint](https://arxiv.org/abs/2607.28035) is now on arXiv. It combines continuous-time tokenization with residual flow matching.',
      zh: '我们在 arXiv 发布了 [WrapFlow](https://arxiv.org/abs/2607.28035) 预印本，将连续时间编码与残差流匹配相结合。' },
    { date: '2026-05',
      en: 'Our paper [SEER](https://arxiv.org/abs/2602.00589) on robust time series forecasting was accepted at **ICML 2026**.',
      zh: '我们关于鲁棒时间序列预测的论文 [SEER](https://arxiv.org/abs/2602.00589) 被 **ICML 2026** 录用。' },
    { date: '2025-11',
      en: 'I led our team to **Second Prize** in the Shanghai Division of the China Undergraduate Mathematical Contest in Modeling.',
      zh: '我担任队长，带队获得全国大学生数学建模大赛**上海市二等奖**。' },
    { date: '2025-10',
      en: 'I began researching **time series** at [East China Normal University’s Decision Intelligence Lab](https://decisionintelligence.github.io/), with [Prof. Jilin Hu](https://hujilin1229.github.io/) as my advisor and [Xiangfei Qiu](https://qiu69.github.io/) as my mentor.',
      zh: '在导师[胡吉林](https://hujilin1229.github.io/)教授的指导和[邱翔飞](https://qiu69.github.io/)学长的带领下，我开始在[华东师范大学决策智能实验室](https://decisionintelligence.github.io/)研究**时间序列**。' }
  ],

  // 标签按这个顺序显示，网页只展示有论文的标签。first 表示第一作者或共同一作。
  tags: {
    first: { en: 'First/Co-First Author', zh: '第一作者 / 共同一作' },
    benchmark: { en: 'Benchmark', zh: '评测基准' },
    forecasting: { en: 'Forecasting', zh: '时间序列预测' },
    irregular: { en: 'Irregular Time Series', zh: '不规则时间序列' },
    robust: { en: 'Robustness', zh: '鲁棒性' },
    preprint: { en: 'Preprint', zh: '预印本' },
    review: { en: 'Under Review', zh: '在投' },
    'ccf-a': 'CCF-A',
    spotlight: 'Spotlight',
    oral: 'Oral',
    'best-paper': { en: 'Best Paper', zh: '最佳论文' }
  },
  // 作者以英文逗号分隔。* 代表共同一作，# 代表通讯作者。
  // 在投论文使用 review 标签，不生成已发表引用。期刊稿件未确定发表年份时可省略 year。
  // 有 arxiv 编号即可自动生成摘要和 PDF 链接，也可用 url、pdf、code、blog、bibtex 单独指定。
  papers: [
    {
      id: 'wrapflow', name: 'WrapFlow',
      title: 'Enhancing Irregular Time Series Forecasting with Continuous-Time Modeling Framework',
      authors: 'Tianen Shen, Zhengyu Li, Yutong Li, Xiangfei Qiu, Xingjian Wu, Bin Yang, Jilin Hu#',
      year: 2027, venue: 'AAAI', conference: 'AAAI Conference on Artificial Intelligence',
      tags: ['first', 'forecasting', 'irregular', 'ccf-a'],
      arxiv: '2607.28035', image: 'assets/images/wrapflow.png'
    },
    {
      id: 'arise', name: 'ARISE',
      title: 'ARISE: Retrieval-Augmented Forecasting for Irregular Time Series',
      authors: 'Tianen Shen, Hanyin Cheng, Linfeng Wang, Xiangfei Qiu, Xingjian Wu, Chenjuan Guo, Jilin Hu',
      year: 2027, venue: 'ICLR',
      image: 'assets/images/arise.png', thumbnail: 'assets/images/arise-thumb.png',
      imageAlt: {
        en: 'ARISE builds a retrieval memory from dynamic training windows, then retrieves and fuses historical examples to forecast future values.',
        zh: 'ARISE 离线构建动态窗口和检索记忆库，在线检索并融合历史样本，预测未来时间序列。'
      },
      tags: ['first', 'forecasting', 'irregular', 'review']
    },
    {
      id: 'spikegnn', name: 'SpikeGNN',
      title: {
        en: 'SpikeGNN: Spiking Graph Network for Irregular Multivariate Time-Series Forecasting',
        zh: 'SpikeGNN：面向不规则多变量时间序列预测的脉冲图网络'
      },
      authors: {
        en: 'Xiangfei Qiu, Tianen Shen, Jintao Yang, Xingjian Wu, Bin Yang, Jilin Hu',
        zh: '邱翔飞, 沈天恩, 杨锦涛, 吴行健, 杨彬, 胡吉林'
      },
      venue: { en: 'Chinese Journal of Computers', zh: '《计算机学报》' },
      image: 'assets/images/spikegnn.png', thumbnail: 'assets/images/spikegnn-thumb.png',
      imageAlt: {
        en: 'SpikeGNN combines time-aware event representations, sparse channel graph learning, spiking graph state encoding and trend-residual decoding.',
        zh: 'SpikeGNN 架构包括时间感知事件表征、稀疏通道图学习、时间感知脉冲图状态编码和查询感知趋势残差解码四个模块。'
      },
      tags: ['forecasting', 'irregular', 'review']
    },
    {
      id: 'seer', name: 'SEER',
      title: 'SEER: Transformer-based Robust Time Series Forecasting via Automated Patch Enhancement and Replacement',
      authors: 'Xiangfei Qiu, Xvyuan Liu, Tianen Shen, Xingjian Wu, Hanyin Cheng, Bin Yang, Jilin Hu#',
      year: 2026, venue: 'ICML', conference: 'International Conference on Machine Learning',
      tags: ['forecasting', 'robust', 'ccf-a'],
      arxiv: '2602.00589', image: 'assets/images/seer.png',
      code: 'https://github.com/decisionintelligence/SEER'
    },
    {
      id: 'bits', name: 'BITS',
      title: 'BITS: Rethinking Fair and Comprehensive Evaluation for Irregular Time Series Forecasting',
      authors: 'Kangjia Yan, Linfeng Wang, Tianen Shen, Xiangfei Qiu, Ruitong Zhang, Hao Miao, Jilin Hu, Chenjuan Guo, Bin Yang, Christian S. Jensen',
      year: 2026, venue: 'arXiv', conference: 'arXiv preprint',
      tags: ['benchmark', 'forecasting', 'irregular', 'preprint'],
      arxiv: '2609.33303', image: 'assets/images/bits.png',
      code: 'https://anonymous.4open.science/r/BITS-8F2E/'
    }
  ],

  applications: [
    {
      en: '[SEER](https://github.com/decisionintelligence/SEER) — PyTorch implementation and experiment scripts for robust time series forecasting.',
      zh: '[SEER](https://github.com/decisionintelligence/SEER) ｜ 鲁棒时间序列预测模型的 PyTorch 实现与实验脚本。'
    },
    {
      en: '[BITS](https://anonymous.4open.science/r/BITS-8F2E/) — Evaluation code for comparing forecasting methods on irregularly sampled data.',
      zh: '[BITS](https://anonymous.4open.science/r/BITS-8F2E/) ｜ 用于比较不规则采样数据预测方法的评测代码。'
    }
  ],
  services: [
    {
      title: { en: 'Student Leadership', zh: '学生工作' },
      items: [
        { en: '**Class Monitor and Mental Health Representative**, 2024 Cohort, Computer Science Honors Program, East China Normal University, 2024–present',
          zh: '华东师范大学数据科学与工程学院，2024 级计算机拔尖班**班长兼心理委员**，2024 年至今' },
        { en: '**Member**, Science and Technology Innovation Department, School of Software Engineering, 2024–2025',
          zh: '软件工程学院科技创新部门**成员**，2024–2025 年' }
      ]
    },
    // { title: { en: 'Academic Services', zh: '学术服务' }, items: [{ en: '...', zh: '...' }] },
    // { title: { en: 'Teaching', zh: '教学经历' }, items: [{ en: '...', zh: '...' }] },
  ],
  awards: [
    {
      en: '**National First Prize** (Solo Entry), [Global Campus Artificial Intelligence Algorithm Elite Competition](https://www.aicomp.cn/), Algorithm Innovation Track, December 2026',
      zh: '[全球校园人工智能算法精英大赛](https://www.aicomp.cn/)（算法创新赛），**国家级一等奖**（单人成队，独立完成），2026 年 12 月'
    },
    {
      en: '**Second Prize, Shanghai Division** (Team Leader), [China Undergraduate Mathematical Contest in Modeling](https://www.mcm.edu.cn/), November 2026',
      zh: '[全国大学生数学建模大赛](https://www.mcm.edu.cn/)，**上海市二等奖**（队长），2026 年 11 月'
    },
    { en: '**University Scholarship**, East China Normal University, November 2026', zh: '华东师范大学**校级奖学金**，2026 年 11 月' },
    { en: '**Outstanding Student Leader** for the 2025–2026 academic year, East China Normal University, November 2026',
      zh: '2025–2026 学年华东师范大学**“优秀学生干部”**，2026 年 11 月' },
    {
      en: `**University Silver Award** (Team Leader), [China International College Students’ Innovation Competition](https://www.moe.gov.cn/srcsite/A08/s5672/202607/t20260731_1445670.html), for a project built on [EvoMind](${evoMindUrl}), August 2026`,
      zh: `[中国国际大学生创新大赛](https://www.moe.gov.cn/srcsite/A08/s5672/202607/t20260731_1445670.html)，**校级银奖**（队长），2026 年 8 月。参赛项目基于 [EvoMind](${evoMindUrl}) 开发。`
    },
    {
      en: '**Second Prize, Shanghai Division** (Team Leader), [China Undergraduate Mathematical Contest in Modeling](https://www.mcm.edu.cn/), November 2025',
      zh: '[全国大学生数学建模大赛](https://www.mcm.edu.cn/)，**上海市二等奖**（队长），2025 年 11 月'
    },
    {
      en: '**Outstanding Member**, Science and Technology Innovation Department, School of Software Engineering, 2025',
      zh: '软件工程学院科技创新部门**“优秀成员”**，2025 年'
    }
  ]
};
