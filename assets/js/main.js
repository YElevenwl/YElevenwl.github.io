(() => {
  'use strict';

  const doc = document;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = doc) => root.querySelector(sel);
  const $$ = (sel, root = doc) => Array.from(root.querySelectorAll(sel));

  /* =========================================================
     Works data
     ========================================================= */
  const WORKS = {
    chaoluo: {
      tag: '数字媒体 · 国家级一等奖',
      year: '2026.12',
      title: '潮落见村',
      subtitle: '把一座沉在海底四百年的村庄，重新浮起。',
      role: '技术负责人（第一完成人）',
      timeline: '2026.05 — 2026.12',
      result: '第十四届全国大学生数字媒体科技作品及创意竞赛 全国总决赛一等奖（乡村振兴 · 科创赋能）',
      cover: 'assets/img/work-chaoluo-02.jpg',
      coverAlt: '《潮落见村》作品封面：潮汐退去后显现的海底村庄',
      background: '海南东寨港海底村庄，是 1605 年琼北大地震后沉入海底的村落。团队以“退潮”为叙事线索，做一个能让人亲手把村庄“唤回来”的交互作品。',
      actions: [
        { label: '场景重建', text: '用 three.js 程序化重建 30 座宅院、10 组院落围墙与红树林潟湖；InstancedMesh 批量渲染 2,500+ 小物件，成品 145,216 三角面、129 次绘制调用。' },
        { label: '潮汐交互', text: '设计“潮汐”核心机制：水位联动水面高度、透明度、热点显隐与四幕时间轴；加入轨道相机、3D→2D 热点投影面板与 Web Audio 环境音。' },
        { label: '手势与性能', text: '用 MediaPipe Hands 做手势控制（平滑 0.28 / 死区 0.07 / 保持 6 帧），丢帧自动降级；桌面端稳定 60 FPS。' },
        { label: '工程验证', text: 'WorkBuddy（DeepSeek V4.1）辅助生成代码初稿，逐段调试后采纳；edge-tts 合成解说配音；自动化冒烟测试 0 报错，3 处缺陷修复后 8 项复测通过。' }
      ],
      outcome: [
        '全国总决赛一等奖（乡村振兴 · 科创赋能）',
        '作品登上全国总决赛颁奖典礼大屏，并被延伸为 36 集 AI 短剧与公众号推文',
        '校园 AI 分享会的核心案例：从 4 月第一个网页到 12 月国赛一等奖'
      ],
      metrics: [
        { value: '30', label: '座宅院' },
        { value: '145,216', label: '三角面' },
        { value: '60', label: 'FPS' },
        { value: '0', label: '报错' }
      ],
      gallery: [
        { src: 'assets/img/work-chaoluo-03.jpg', alt: '《潮落见村》红树林潟湖场景' },
        { src: 'assets/img/work-chaoluo-04.jpg', alt: '《潮落见村》最新院落细节渲染' },
        { src: 'assets/img/work-chaoluo-05.jpg', alt: '《潮落见村》俯视场景渲染' },
        { src: 'assets/img/work-chaoluo-06.jpg', alt: '《潮落见村》全景渲染' },
        { src: 'assets/img/work-chaoluo-stage.jpg', alt: '《潮落见村》登上全国总决赛颁奖典礼大屏' }
      ]
    },

    zhiyan: {
      tag: 'AI 平台 · 复赛二等奖',
      year: '2026.03 — 2026.10',
      title: '智研琼州',
      subtitle: 'AI 驱动的海南本土美育研学综合服务平台',
      role: '项目负责人 · 平台搭建',
      timeline: '2026.03 — 2026.10',
      result: 'iCAN AI 无代码智能体挑战赛 复赛二等奖；中国高校计算机大赛·移动应用创新赛 海南省赛三等奖 / 校赛一等奖',
      cover: 'assets/img/work-zhiyan-01.jpg',
      coverAlt: '智研琼州平台首页界面',
      background: '面向海南本土美育研学，传统方案设计依赖人工踩点与排线，周期长、资源分散。团队决定用无代码平台与智能体，搭一套能自动排路线、配课程、算预算的系统。',
      actions: [
        { label: '无代码搭建', text: '基于百度智能云秒哒与通用智能体 DuMate（百度搭子），按“无代码应用生成—数据表建模—AI 能力编排”路线，完成 53 个页面、9 个版本迭代，覆盖 6 类角色门户与 5 大供应链板块。' },
        { label: '路线生成', text: '设计主题、天数、年级、人数、出发地、预算六维参数流程：景点召回 → 区域 / 主题 / 同类加权打分 → 逐日行程编排 → 预算与安全提示组装。' },
        { label: '资源与规则库', text: '构建 8 大主题 × 7 档天数 × 6 学段研学资源与规则库，覆盖 18 个市县；实现四级匹配的 AI 智能客服。' },
        { label: '结果', text: '把原本需要数天的方案设计压缩到分钟级，并在移动应用创新赛、iCAN 挑战赛连续获奖。' }
      ],
      outcome: [
        'iCAN AI 无代码智能体挑战赛 复赛二等奖',
        '中国高校计算机大赛·移动应用创新赛 海南省赛三等奖、校赛一等奖',
        '53 个页面、6 类角色门户、9 个版本迭代的可运行平台'
      ],
      metrics: [
        { value: '53', label: '页面' },
        { value: '9', label: '版本迭代' },
        { value: '6', label: '类角色门户' },
        { value: '18', label: '个市县' }
      ],
      gallery: [
        { src: 'assets/img/work-zhiyan-02.jpg', alt: '智研琼州任务页面' },
        { src: 'assets/img/work-zhiyan-03.jpg', alt: '智研琼州安全提示页面' }
      ]
    },

    qingmei: {
      tag: '数字空间 · 独立交付',
      year: '2026',
      title: '上海清美文化馆 · 数字展馆',
      subtitle: '从 CAD 图纸，到可走、可看、可导览的实时展馆。',
      role: '建模 · 渲染 · 网页化',
      timeline: '2026',
      result: 'Blender 4.5 工程 + 26 张 1600×900 静帧 + 74 秒漫游视频 + three.js 实时漫游网页',
      cover: 'assets/img/work-qingmei-01.jpg',
      coverAlt: '上海清美文化馆后区老爷车与数字屏全景渲染',
      background: '依据 73 页概念方案与 CAD 平面图，按墙位、柱网、门洞、弧形展墙的轴网定位，复原一座上海清美老字号非遗体验中心。展项、软装与纹样按概念方案效果图示意还原，非实测 1:1 扫描。',
      actions: [
        { label: '建模', text: 'Blender 4.5 工程包含 323 个对象、44 张程序化贴图，覆盖前室、序厅、后区、四自展区、古巷门楼、烟火老街、馆十区 7 个分区。' },
        { label: '渲染与影像', text: '渲染 26 张 1600×900 静帧，制作 74 秒漫游视频（19 段章节字幕、片头片尾与 BGM）。' },
        { label: '网页化', text: '导出 GLB 并用 three.js r160 做实时漫游：WASD 移动、自动导览约 39 秒、110 个 AABB 碰撞盒、51 个 waypoint；手机端虚拟摇杆。' },
        { label: '验证', text: 'Blender 漫游插件后台自检 16/16 PASS；网页自动化测试无 console 报错。' }
      ],
      outcome: [
        '一套可走的 Blender 工程与可导览的 three.js 网页版',
        '26 张静帧 + 74 秒漫游视频，可直接用于方案汇报',
        '后台自检 16/16 PASS，网页无 console 报错'
      ],
      metrics: [
        { value: '323', label: '个对象' },
        { value: '7', label: '个分区' },
        { value: '26', label: '张静帧' },
        { value: '16/16', label: 'PASS' }
      ],
      gallery: [
        { src: 'assets/img/work-qingmei-02.jpg', alt: '上海清美文化馆序厅彩绘天窗全景渲染' },
        { src: 'assets/img/work-qingmei-03.jpg', alt: '上海清美文化馆烟火老街全景渲染' },
        { src: 'assets/img/work-qingmei-04.jpg', alt: '上海清美文化馆四自展区全景渲染' },
        { src: 'assets/img/work-qingmei-05.jpg', alt: '上海清美文化馆沈家南货店弧形立面渲染' }
      ]
    },

    hongyun: {
      tag: '红旅创新 · 校赛金奖',
      year: '2025 — 2026',
      title: '红韵智研',
      subtitle: 'AI 赋能海南红色文化与乡村振兴融合创新。',
      role: '项目负责人（10 人团队）',
      timeline: '2025 — 2026',
      result: '中国国际大学生创新大赛 2026 校赛金奖（红旅赛道）；2025 校赛铜奖',
      cover: 'assets/img/work-hongyun-01.jpg',
      coverAlt: '红韵智研红色研学地图界面',
      background: '项目「红韵智研」尝试把海南红色文化资源与乡村研学路线结合，用 AI 做资源梳理、课程设计与线路组织。',
      actions: [
        { label: '选题与方案', text: '负责选题、方案结构与答辩；把红色文化点位、研学课程与乡村产业资源组织成可实施的路线产品。' },
        { label: '平台原型', text: '围绕红色研学地图、任务与安全提示做产品原型，形成可演示的页面与交互流程。' },
        { label: '团队与答辩', text: '带领 10 人团队完成分工推进与路演材料，连续两年参加中国国际大学生创新大赛。' }
      ],
      outcome: [
        '中国国际大学生创新大赛 2026 校赛金奖（红旅赛道）',
        '中国国际大学生创新大赛 2025 校赛铜奖',
        '形成一套红色研学资源与路线原型'
      ],
      metrics: [
        { value: '10', label: '人团队' },
        { value: '2', label: '年参赛' },
        { value: '1', label: '项校赛金奖' }
      ],
      gallery: []
    },

    wanning: {
      tag: '专题研究 · 规划文本',
      year: '2026.12',
      title: '万宁市滨海旅游空间布局专题研究',
      subtitle: '规模大、过夜弱、消费浅，怎么破？',
      role: '研究 · 文本 · 制图',
      timeline: '2026.12',
      result: '《万宁市滨海旅游空间布局专题研究》v5（约 1 万字 + 3 幅规划示意图）',
      cover: 'assets/img/work-wanning-01.jpg',
      coverAlt: '万宁市滨海旅游空间结构示意图：一核三片两轴三湾',
      background: '对海南在编的一批规划文本做结构盘点后，发现短板高度一致：图件少、评价缺、指标虚、实施空。研究以万宁为案例，做一次“评价—结构—项目—指标”的补强示范。',
      actions: [
        { label: '文本盘点', text: '机检 11 份在编规划文本的页数、汉字量、插图数与关键词覆盖，定位结构性缺项。' },
        { label: '现状诊断', text: '用 2025 年万宁市统计公报数据，还原“规模大、过夜弱、消费浅”：978.38 万人次、92.27 亿元；过夜游客人均约 1,450 元，一日游人均仅 363 元。' },
        { label: '空间结构', text: '用资源—空间匹配分析提出“一核三片两轴三湾”，配套十项重点项目、三条主题线路与 12 项指标。' },
        { label: '图件', text: '采用 CGCS2000 投影，完成区位与区域联动图、空间结构图、主题线路图三幅 A4 横版示意图。' }
      ],
      outcome: [
        '形成约 1 万字专题研究稿 v5 与 3 幅规划示意图',
        '把“评价—结构—项目—指标”四段闭环写成可复用的文本范式',
        '方法回流到临高规划与规划图件研究'
      ],
      metrics: [
        { value: '11', label: '份文本盘点' },
        { value: '978.38', label: '万人次' },
        { value: '12', label: '项指标' },
        { value: '3', label: '幅图件' }
      ],
      gallery: [
        { src: 'assets/img/work-wanning-02.jpg', alt: '万宁市滨海旅游主题线路示意图' },
        { src: 'assets/img/work-wanning-03.jpg', alt: '万宁市旅游区位与区域联动图' }
      ]
    },

    aae: {
      tag: '国际组织 · 官网发表',
      year: '2026.10',
      title: 'AAE 官网文章 · 非洲中小企业绿色转型',
      subtitle: '从 16 份企业家分析里，写出一篇被国际组织官网发表的研究文章。',
      role: '研究作者 · 全英文写作（署名 Wenlai Ye）',
      timeline: '2026.10 — 2026.11',
      result: 'AllAfripreneurs（AAE）官网 Strategy Week Reports 发表，署名 Wenlai Ye，2026.10.29',
      cover: 'assets/img/work-aae-01.jpg',
      coverAlt: 'AllAfripreneurs 官网文章《African SMEs’ Green Transition: Evidence Before Investment》',
      fit: 'contain',
      bg: '#f5f2e9',
      background: '非洲企业家协会（AllAfripreneurs, AAE）战略周项目中，16 名学生作者对平台上的非洲企业家案例做 SWOT、绿色商业模式与创业者画像分析。任务是把分散的 16 份分析编码成可核对的数据，再写成一篇面向投资人与平台读者的全英文研究文章。',
      actions: [
        { label: '语料编码', text: '10 天内独立完成 16 篇语料编码，把各份分析提到的挑战与建议归类为可统计的类别，形成文章的数据底表。' },
        { label: '数据与图表', text: '把 16 份分析的挑战与解决方案整理成对比条形图，突出「数据与数字鸿沟」被提及最多（12/16）、对应解决方案却最少（5/16）的错配。' },
        { label: '全英文写作', text: '围绕“Evidence Before Investment”搭建文章结构：先给数据，再拆解背景、共识与分歧，最后落到企业家与平台可执行的下一步。' },
        { label: '编辑与发表', text: '按 AAE 官网模板与编辑意见修改，逐项核对数字、来源与署名；文章于 2026.10.29 在官网 Strategy Week Reports 上线。' }
      ],
      outcome: [
        'AllAfripreneurs 官网发表，署名 Wenlai Ye（2026.10.29）',
        '16 篇语料编码 + 挑战 / 方案对比图，支撑核心论点',
        '文章进入 AAE Strategy Week Reports 系列，可公开检索'
      ],
      metrics: [
        { value: '16', label: '篇语料编码' },
        { value: '1', label: '篇官网文章' },
        { value: '1', label: '张对比图表' },
        { value: '2026.10.29', label: '官网发表' }
      ],
      gallery: [
        { src: 'assets/img/work-aae-02.jpg', alt: 'AAE 官网文章全文截图（第 1/5 页）' },
        { src: 'assets/img/work-aae-03.jpg', alt: '文章中「挑战被提及次数 vs 解决方案被提议次数」对比图表' }
      ]
    },

    drama: {
      tag: 'AI 短剧 · 3 季 36 集',
      year: '2026.12',
      title: '潮落见村 · AI 短剧三季',
      subtitle: '从《给我九秒》到《村还在》：把一次退潮，拍到第三年。',
      role: '剧本 · 分镜 · 成片制作',
      timeline: '2026.12',
      result: '三季 36 集竖屏短剧（1080×1920 / 30fps，单集 82—85 秒），全部完成成片与字幕',
      cover: 'assets/img/work-drama-01.jpg',
      coverAlt: '《潮落见村》AI 短剧第二季《第二年》封面',
      fit: 'contain',
      bg: '#07181b',
      background: '把《潮落见村》的故事从交互作品延展成一部三季竖屏短剧：一个年轻人回到海南，在潮汐表、旧瓦片、版权、资金与一次次失败里，重新理解“把事做成”是什么意思。',
      actions: [
        { label: '三季剧本', text: '完成第一季《给我九秒》、第二季《第二年》、第三季《村还在》共 36 集剧本，每集 82—85 秒，独立成篇又彼此勾连。' },
        { label: '分镜与制作', text: '统一角色卡、场景与镜头语言；使用 AI 影像生成后逐镜筛选、裁切与校对，替换含真实机构标识的素材，避免影射真实院校。' },
        { label: '成片', text: '输出 36 集 1080×1920 / 30fps 成片与烧录字幕，建立每集封面、字幕与上传版文件。' },
        { label: '叙事资产', text: '与 3D 作品、公众号推文共享同一世界观，形成“交互—影像—文字”的叙事矩阵。' }
      ],
      outcome: [
        '三季 36 集全部成片，单集约 85 秒',
        '第一季《给我九秒》、第二季《第二年》、第三季《村还在》完整闭环',
        '与《潮落见村》3D 作品、推文形成叙事矩阵'
      ],
      metrics: [
        { value: '36', label: '集成片' },
        { value: '3', label: '季' },
        { value: '85', label: '秒/集' },
        { value: '1080×1920', label: '竖屏' }
      ],
      gallery: [
        { src: 'assets/img/work-drama-02.jpg', alt: '第一季第五集《散伙》封面' },
        { src: 'assets/img/work-drama-03.jpg', alt: '第二季第七集《时差》封面' },
        { src: 'assets/img/work-drama-04.jpg', alt: '第三季第九集《论文》封面' },
        { src: 'assets/img/work-drama-05.jpg', alt: '第一季第一集《给我九秒》封面' }
      ]
    },

    talk: {
      tag: '校园分享 · 路演',
      year: '2026.12.13 — 12.14',
      title: '《把想法做成东西》AI 分享会 & 路演',
      subtitle: '一个旅游管理学生的 AI 使用进化史。',
      role: '策划 · 主讲 · 21 页分享稿',
      timeline: '2026.12.13 — 12.14',
      result: '校园 AI 分享会 + AI+百行百业路演；21 页分享稿、讲解视频与《AI 交付训练营》4 周 6 讲方案',
      cover: 'assets/img/work-talk-01.jpg',
      coverAlt: '《把想法做成东西》AI 分享会讲座海报',
      fit: 'contain',
      bg: '#07181b',
      background: '一个非技术背景的旅游管理学生，如何在一年内做出 53 个页面的平台和国赛一等奖？分享会以“04 → 07 → 12”三个时间点为线索，讲一套能被复用的 AI 交付方法；12.14 又把这套方法带进 AI+百行百业路演。',
      actions: [
        { label: '内容结构', text: '用 4 月第一个网页《海南文旅投资家》、7 月 53 个页面《智研琼州》、12 月国赛一等奖《潮落见村》串起真实经历。' },
        { label: '方法提炼', text: '把经验压成三件可带走的东西：规范先行、四行 brief、AI 出初稿我验收。' },
        { label: '校园分享 + 路演', text: '12.13 校园分享会独立设计并主讲；12.14 参加 AI+百行百业路演，用同一套叙事面对更广泛的听众。' },
        { label: '教学延展', text: '设计《AI 交付训练营》4 周 6 讲方案，把一次性分享扩展成可持续的课程；输出 21 页分享稿、讲解视频与讲座海报。' }
      ],
      outcome: [
        '完成 21 页分享稿、讲解视频与讲座海报',
        '校园分享会 + AI+百行百业路演两场输出',
        '延伸出《AI 交付训练营》4 周 6 讲课程方案'
      ],
      metrics: [
        { value: '21', label: '页分享稿' },
        { value: '2', label: '场分享 / 路演' },
        { value: '4 周 6 讲', label: '训练营' },
        { value: '3', label: '个方法' }
      ],
      gallery: [
        { src: 'assets/img/work-talk-02.jpg', alt: '路演 PPT 中的国际经历页' },
        { src: 'assets/img/work-talk-03.jpg', alt: '年度推进会现场发言页' },
        { src: 'assets/img/work-talk-04.jpg', alt: '国际交流现场页' }
      ]
    },

    maps: {
      tag: '规划制图 · 方法研究',
      year: '2026.11',
      title: '规划图件研究与 QGIS 制图',
      subtitle: '一张规划图，什么时候“看着像正式成果”？',
      role: '研究 · 制图 · 课堂分享',
      timeline: '2026.11',
      result: '《规划图件制图思路拆解与作图能力清单》+ 东方市地理位置图、临高县现代服务业空间布局规划图等成图',
      cover: 'assets/img/work-maps-01.jpg',
      coverAlt: '规划图件三联：临高空间布局图、万宁空间结构图与东方市地理位置图',
      fit: 'contain',
      bg: '#0b2428',
      background: '以《东方市自然资源保护利用规划（2026—2030）》评审稿与《海南省林业保护利用“十五五”规划》二次征求意见稿为样本，拆解规划图件从“有什么”到“怎么摆”的规范与手法，并把方法用到临高、万宁项目的空间图件里。',
      actions: [
        { label: '图件类型', text: '区分调查型、管控型、示意型、统计型四类图件，对应“我有什么 / 哪里能干什么 / 空间关系 / 趋势往哪走”。' },
        { label: '图面标准', text: '整理图名、图廓、数学基础、方里网、指北针、比例尺、图例、署名日期的标准配置。' },
        { label: '六个手法', text: '底图去饱和、色带跟着数据类型走、图例里放统计表、抽象结构用几何符号、把规划语言印在图上等。' },
        { label: '实战', text: '用 QGIS 完成东方市地理位置图等成图，并把方法应用到临高「十五五」规划空间布局图与万宁专题研究。' }
      ],
      outcome: [
        '形成一份可当作检查表使用的制图能力清单',
        '完成东方市地理位置图等 QGIS 成图',
        '方法回流到临高「十五五」规划空间布局图与万宁专题研究'
      ],
      metrics: [
        { value: '2', label: '份样本' },
        { value: '4', label: '类图件' },
        { value: '6', label: '个手法' },
        { value: '3', label: '套落地成图' }
      ],
      gallery: [
        { src: 'assets/img/work-lingao-full.jpg', alt: '临高县现代服务业空间布局规划图（全图）' },
        { src: 'assets/img/work-lingao-detail.jpg', alt: '临高县现代服务业空间布局规划图：南部片区、区位示意与图例' },
        { src: 'assets/img/work-lingao-02.jpg', alt: '临高县现代服务业空间结构总图（分析档）' },
        { src: 'assets/img/work-maps-02.jpg', alt: '东方市地理位置图（影像底图）' },
        { src: 'assets/img/work-maps-03.jpg', alt: '东方市在海南省的位置图' }
      ]
    },

    wechat: {
      tag: '内容策划 · 59 组选题',
      year: '2025 — 2026',
      title: '公众号内容 · 59 组选题',
      subtitle: '把复杂的事讲清楚，是一种持续的手艺。',
      role: '选题 · 写作 · 排版',
      timeline: '2025 — 2026',
      result: '59 组公众号选题与推文制作；含 1.39 万字知识产权师备考长文与 3,400 字《潮落见村》推文',
      cover: 'assets/img/work-wechat-01.jpg',
      coverAlt: '公众号内容拼贴：AI 修图推文封面与信息卡、知识产权备考长文与 14 章知识地图',
      fit: 'contain',
      bg: '#0b2428',
      background: '围绕公众号「宏高视界」与个人号，持续做选题策划与推文制作。内容覆盖 AI 工具与工作流、升学路径、文旅观察与知识产权备考，既要有信息密度，也要让人读得下去。',
      actions: [
        { label: '选题矩阵', text: '累计 59 组选题，从 AI 简历、AI 短剧产能、Vibe Coding，到低成本留学、旅交会观察与知识产权备考。' },
        { label: '长文工程', text: '《2027 高级知识产权师 14 章全景梳理》约 1.39 万字、18 个二级标题、22 张表格、6 张图，按“资料手册体”组织，并配套 6 张知识地图信息卡。' },
        { label: '叙事推文', text: '《潮落见村》推文约 3,400 字，配 8 张统一裁切的图片与 3 张信息图，完成微信原生排版。' },
        { label: '版式与信息卡', text: '为 AI 实操与知识产权备考推文设计统一的信息卡：固定标题层级、数据高亮与来源脚注，让长内容在手机上也能扫读。' }
      ],
      outcome: [
        '59 组选题与推文内容资产',
        '1.39 万字、22 张表格的知识产权备考长文',
        '《潮落见村》3,400 字叙事推文与 8 张配图',
        'AI 修图、知识产权备考推文形成可复用的信息卡版式'
      ],
      metrics: [
        { value: '59', label: '组选题' },
        { value: '13,893', label: '字长文' },
        { value: '22', label: '张表格' },
        { value: '6', label: '张信息卡' }
      ],
      gallery: [
        { src: 'assets/img/work-wechat-01.svg', alt: '公众号 59 组选题内容档案封面' },
        { src: 'assets/img/work-wechat-03.jpg', alt: 'AI 修图推文封面：AI 能把老照片修清，但别把人修成「另一个人」' },
        { src: 'assets/img/work-wechat-04.jpg', alt: 'AI 修图推文信息卡：修图这件事，已经悄悄 AI 化' },
        { src: 'assets/img/work-wechat-02.jpg', alt: '《2027 高级知识产权师 14 章全景梳理》长文版面截图' },
        { src: 'assets/img/work-wechat-05.jpg', alt: '知识产权备考信息卡：六条主线，把 14 章读成一张图' }
      ]
    }
  };

  const WORK_ORDER = ['chaoluo', 'zhiyan', 'qingmei', 'hongyun', 'wanning', 'aae', 'drama', 'talk', 'maps', 'wechat'];

  /* =========================================================
     Header, scroll progress, active nav, back-to-top
     ========================================================= */
  const header = $('#siteHeader');
  const progress = $('#scrollProgress');
  const backToTop = $('#backToTop');
  const heroSection = $('#hero');
  const heroCopy = $('.hero-copy');
  const heroVisual = $('.hero-visual');
  const sectionHeads = $$('.section-head[data-num]');
  const navLinks = $$('.main-nav a[data-nav]');
  const navSections = ['about', 'works', 'journey', 'honors', 'toolkit', 'contact']
    .map(id => doc.getElementById(id))
    .filter(Boolean);

  let ticking = false;

  /* Counters (manual trigger keeps it robust across embedded webviews) */
  function formatCount(value, el) {
    if (el.dataset.format === 'comma') return Math.round(value).toLocaleString('en-US');
    return String(Math.round(value));
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = formatCount(target, el);
      return;
    }
    const duration = 1400;
    let start = null;
    function step(now) {
      if (start === null) start = now;
      const p = Math.min(Math.max((now - start) / duration, 0), 1);
      const eased = 1 - Math.pow(2, -10 * p);
      el.textContent = formatCount(target * eased, el);
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = formatCount(target, el);
    }
    window.requestAnimationFrame(step);
  }

  const counters = $$('[data-count]');
  const numbersSection = counters.length ? counters[0].closest('.numbers') : null;
  let countersStarted = false;

  function counterCheck() {
    if (countersStarted || !numbersSection) return;
    const rect = numbersSection.getBoundingClientRect();
    const vh = window.innerHeight || doc.documentElement.clientHeight;
    if (rect.top < vh * 0.88 && rect.bottom > 0) {
      countersStarted = true;
      if (reduceMotion) counters.forEach(el => { el.textContent = formatCount(parseFloat(el.dataset.count), el); });
      else counters.forEach(animateCounter);
    }
  }

  const revealEls = $$('.reveal');
  const pendingReveals = new Set(revealEls);

  function revealCheck() {
    if (!pendingReveals.size) return;
    const vh = window.innerHeight || doc.documentElement.clientHeight;
    const batch = [];
    pendingReveals.forEach(el => {
      if (el.hidden) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > -60) batch.push({ el, top: rect.top });
    });
    batch.sort((a, b) => a.top - b.top);
    batch.forEach((item, index) => {
      const el = item.el;
      if (!reduceMotion) el.style.setProperty('--reveal-delay', Math.min(index, 6) * 70 + 'ms');
      el.classList.add('in');
      pendingReveals.delete(el);
    });
  }

  function updateScrollState() {
    const y = window.scrollY || doc.documentElement.scrollTop || 0;
    header.classList.toggle('is-scrolled', y > 24);

    const docH = doc.documentElement.scrollHeight - window.innerHeight;
    const ratio = docH > 0 ? Math.min(Math.max(y / docH, 0), 1) : 0;
    progress.style.transform = 'scaleX(' + ratio + ')';

    backToTop.classList.toggle('is-visible', y > 720);
    revealCheck();
    counterCheck();

    if (!reduceMotion) {
      const vh = window.innerHeight || doc.documentElement.clientHeight;
      if (heroSection && heroCopy && heroVisual && window.innerWidth > 1020) {
        const heroY = Math.min(y, heroSection.offsetHeight);
        heroCopy.style.transform = 'translate3d(0,' + (heroY * 0.07).toFixed(1) + 'px,0)';
        heroVisual.style.transform = 'translate3d(0,' + (heroY * 0.035).toFixed(1) + 'px,0)';
      }
      sectionHeads.forEach(head => {
        const rect = head.getBoundingClientRect();
        if (rect.bottom > -160 && rect.top < vh + 160) {
          const shift = (rect.top + rect.height * 0.5 - vh * 0.5) * -0.06;
          head.style.setProperty('--num-shift', shift.toFixed(1) + 'px');
        }
      });
    }

    let current = '';
    const line = window.innerHeight * 0.38;
    for (const sec of navSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) {
        current = sec.id;
        break;
      }
    }
    if (!current) {
      const coords = doc.getElementById('coordinates');
      if (coords) {
        const rect = coords.getBoundingClientRect();
        if (rect.top <= line && rect.bottom > line) current = 'journey';
      }
    }
    navLinks.forEach(link => {
      const active = link.dataset.nav === current;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function requestScrollUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScrollState();
      ticking = false;
    });
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScrollState();
  window.requestAnimationFrame(() => {
    updateScrollState();
    window.requestAnimationFrame(revealCheck);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* =========================================================
     Mobile menu
     ========================================================= */
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  let menuCloseTimer = null;

  function menuFocusables() {
    return [menuToggle, ...$$('a, button', mobileMenu)].filter(el => el.offsetParent !== null);
  }

  function openMenu() {
    window.clearTimeout(menuCloseTimer);
    mobileMenu.hidden = false;
    doc.body.classList.add('menu-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', '关闭菜单');
    window.requestAnimationFrame(() => mobileMenu.classList.add('is-open'));
    const first = $('a', mobileMenu);
    if (first) window.setTimeout(() => first.focus(), 80);
    updateScrollState();
  }

  function closeMenu(restoreFocus = true) {
    if (mobileMenu.hidden) return;
    mobileMenu.classList.remove('is-open');
    doc.body.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开菜单');
    const finish = () => {
      mobileMenu.hidden = true;
    };
    if (reduceMotion) finish();
    else menuCloseTimer = window.setTimeout(finish, 360);
    if (restoreFocus) menuToggle.focus();
    updateScrollState();
  }

  menuToggle.addEventListener('click', () => {
    if (mobileMenu.hidden) openMenu();
    else closeMenu();
  });

  $$('[data-close-menu]', mobileMenu).forEach(link => {
    link.addEventListener('click', () => closeMenu(false));
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1020 && !mobileMenu.hidden) closeMenu(false);
  });

  /* =========================================================
     Filters (works / journey / awards)
     ========================================================= */
  function setupFilter(options) {
    const root = doc.getElementById(options.rootId);
    if (!root) return;
    const buttons = $$('[data-filter]', root);
    const items = $$(options.itemSelector);
    const countEl = options.countElId ? doc.getElementById(options.countElId) : null;

    // Compute and refresh counts from real items.
    const counts = { all: items.length };
    items.forEach(item => {
      const value = item.dataset[options.attr];
      if (value) counts[value] = (counts[value] || 0) + 1;
    });
    buttons.forEach(btn => {
      const key = btn.dataset.filter;
      const span = $('span', btn);
      if (span && typeof counts[key] === 'number') span.textContent = String(counts[key]);
    });

    const vertical = root.classList.contains('filter-group--vertical');
    let indicator = null;
    if (!vertical) {
      root.classList.add('has-indicator');
      indicator = el('span', 'filter-indicator');
      indicator.setAttribute('aria-hidden', 'true');
      root.appendChild(indicator);
    }

    function moveIndicator(btn, instant) {
      if (!indicator || !btn) return;
      if (instant) indicator.style.transition = 'none';
      indicator.style.width = btn.offsetWidth + 'px';
      indicator.style.height = btn.offsetHeight + 'px';
      indicator.style.transform = 'translate3d(' + btn.offsetLeft + 'px,' + btn.offsetTop + 'px,0)';
      if (instant) {
        void indicator.offsetWidth;
        indicator.style.transition = '';
      }
    }

    function syncIndicator(instant) {
      const active = root.querySelector('.filter-btn.is-active');
      if (active) moveIndicator(active, instant);
    }

    window.requestAnimationFrame(() => syncIndicator(true));
    window.addEventListener('resize', () => syncIndicator(true));
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => syncIndicator(true));

    root.addEventListener('click', event => {
      const btn = event.target.closest('[data-filter]');
      if (!btn || !root.contains(btn)) return;
      if (btn.classList.contains('is-active')) return;
      const filter = btn.dataset.filter;

      const first = new Map();
      items.forEach(item => {
        if (!item.hidden) first.set(item, item.getBoundingClientRect());
      });

      buttons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      moveIndicator(btn, false);

      let shown = 0;
      items.forEach(item => {
        const value = item.dataset[options.attr] || '';
        const match = filter === 'all' || value === filter;
        item.hidden = !match;
        item.classList.remove('is-enter', 'flip-moving');
        if (match) {
          shown += 1;
          // Ensure an item filtered into view is visible even if reveal observer missed it.
          item.classList.add('in');
        }
      });

      // FLIP: remaining items glide to new slots; newly shown items rise in.
      items.forEach(item => {
        if (item.hidden) return;
        const last = item.getBoundingClientRect();
        const prev = first.get(item);
        if (prev) {
          const dx = prev.left - last.left;
          const dy = prev.top - last.top;
          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            item.style.transition = 'none';
            item.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
            void item.offsetWidth;
            item.style.transition = '';
            item.style.transform = '';
            item.classList.add('flip-moving');
            window.setTimeout(() => item.classList.remove('flip-moving'), 680);
          }
        } else {
          item.classList.add('is-enter');
          window.setTimeout(() => item.classList.remove('is-enter'), 680);
        }
      });

      if (countEl) {
        const prefix = filter === 'all' ? '显示全部 ' : '显示 ';
        countEl.textContent = prefix + shown + ' ' + options.unit;
      }
    });
  }

  setupFilter({
    rootId: 'workFilters',
    itemSelector: '.work-card',
    attr: 'category',
    countElId: 'workCount',
    unit: '件作品'
  });

  setupFilter({
    rootId: 'journeyFilters',
    itemSelector: '.tl-item',
    attr: 'cat',
    countElId: 'journeyCount',
    unit: '条经历'
  });

  setupFilter({
    rootId: 'awardFilters',
    itemSelector: '.award-row',
    attr: 'level',
    countElId: 'awardCount',
    unit: '项'
  });

  /* =========================================================
     Work modal
     ========================================================= */
  const modal = $('#workModal');
  const modalPanel = $('#modalPanel');
  const modalBody = $('.modal-body', modal);
  const modalClose = $('#modalClose');
  const modalHero = $('#modalHero');
  const modalHeroImg = $('#modalHeroImg');
  const modalMeta = $('#modalMeta');
  const modalTitle = $('#modalTitle');
  const modalSubtitle = $('#modalSubtitle');
  const modalFacts = $('#modalFacts');
  const modalMetrics = $('#modalMetrics');
  const modalBackground = $('#modalBackground');
  const modalActions = $('#modalActions');
  const modalOutcome = $('#modalOutcome');
  const modalGallery = $('#modalGallery');
  const modalPrev = $('#modalPrev');
  const modalNext = $('#modalNext');
  const modalCount = $('#modalCount');
  const mainEl = $('#main');
  const footerEl = $('.site-footer');

  let currentWorkId = null;
  let lastFocusedEl = null;

  function el(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setHero(work, src, alt) {
    modalHeroImg.classList.remove('is-loaded');
    modalHeroImg.alt = alt || work.title;
    const reveal = () => modalHeroImg.classList.add('is-loaded');
    modalHeroImg.onload = reveal;
    modalHeroImg.onerror = reveal;
    modalHeroImg.src = src;
    if (modalHeroImg.complete && modalHeroImg.naturalWidth > 0) {
      window.requestAnimationFrame(reveal);
    }
  }

  function refreshModalContent() {
    if (!modalBody) return;
    modalBody.classList.remove('is-refresh');
    void modalBody.offsetWidth;
    modalBody.classList.add('is-refresh');
  }

  function renderWork(id) {
    const work = WORKS[id];
    if (!work) return;
    currentWorkId = id;

    const contain = work.fit === 'contain';
    modalHero.className = 'modal-hero' + (contain ? ' modal-hero--contain' : '');
    modalHero.style.background = contain ? (work.bg || '') : '';
    setHero(work, work.cover, work.coverAlt);

    modalMeta.textContent = '';
    modalMeta.appendChild(el('span', '', work.tag));
    modalMeta.appendChild(el('span', '', work.year));

    modalTitle.textContent = work.title;
    modalSubtitle.textContent = work.subtitle;

    modalFacts.textContent = '';
    [['ROLE / 角色', work.role], ['TIMELINE / 时间', work.timeline], ['RESULT / 结果', work.result]].forEach(([label, value]) => {
      const wrap = el('div');
      wrap.appendChild(el('dt', '', label));
      wrap.appendChild(el('dd', '', value));
      modalFacts.appendChild(wrap);
    });

    modalMetrics.textContent = '';
    (work.metrics || []).forEach(metric => {
      const wrap = el('div', 'modal-metric');
      wrap.appendChild(el('strong', '', metric.value));
      wrap.appendChild(el('span', '', metric.label));
      modalMetrics.appendChild(wrap);
    });

    modalBackground.textContent = work.background;

    modalActions.textContent = '';
    (work.actions || []).forEach(action => {
      const li = el('li');
      li.appendChild(el('strong', '', action.label));
      li.appendChild(el('span', '', action.text));
      modalActions.appendChild(li);
    });

    modalOutcome.textContent = '';
    (work.outcome || []).forEach(item => modalOutcome.appendChild(el('li', '', item)));

    modalGallery.textContent = '';
    const gallery = work.gallery || [];
    if (gallery.length) {
      modalGallery.hidden = false;
      gallery.forEach((image, index) => {
        const btn = el('button');
        btn.type = 'button';
        btn.setAttribute('aria-label', '查看大图：' + (image.alt || work.title));
        const img = el('img');
        img.src = image.src;
        img.alt = image.alt || work.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        btn.appendChild(img);
        btn.addEventListener('click', () => {
          setHero(work, image.src, image.alt);
          $$('button', modalGallery).forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          modalPanel.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
        modalGallery.appendChild(btn);
      });
    } else {
      modalGallery.hidden = true;
    }

    const idx = WORK_ORDER.indexOf(id);
    modalCount.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(WORK_ORDER.length).padStart(2, '0');
  }

  function modalFocusables() {
    return $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter(el => !el.disabled && el.offsetParent !== null);
  }

  function openWork(id, trigger) {
    const work = WORKS[id];
    if (!work) return;
    lastFocusedEl = trigger || doc.activeElement;
    renderWork(id);
    modalPanel.scrollTop = 0;
    modal.classList.add('is-open');
    refreshModalContent();
    modal.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('modal-open');
    if ('inert' in header) {
      header.inert = true;
      mainEl.inert = true;
      footerEl.inert = true;
    }
    window.setTimeout(() => modalClose.focus(), 60);
  }

  function closeWork() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('modal-open');
    if ('inert' in header) {
      header.inert = false;
      mainEl.inert = false;
      footerEl.inert = false;
    }
    currentWorkId = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus({ preventScroll: true });
    }
  }

  function stepWork(direction) {
    if (!currentWorkId) return;
    const idx = WORK_ORDER.indexOf(currentWorkId);
    const next = (idx + direction + WORK_ORDER.length) % WORK_ORDER.length;
    renderWork(WORK_ORDER[next]);
    refreshModalContent();
    modalPanel.scrollTop = 0;
    modalClose.focus();
  }

  modalHeroImg.draggable = false;
  let heroPointer = null;
  modalHero.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    heroPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  modalHero.addEventListener('pointerup', event => {
    if (!heroPointer || event.pointerId !== heroPointer.id) return;
    const dx = event.clientX - heroPointer.x;
    const dy = event.clientY - heroPointer.y;
    heroPointer = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepWork(dx < 0 ? 1 : -1);
    }
  });
  modalHero.addEventListener('pointercancel', () => { heroPointer = null; });

  doc.addEventListener('click', event => {
    const trigger = event.target.closest('[data-work]');
    if (!trigger) return;
    const id = trigger.dataset.work;
    if (!WORKS[id]) return;
    event.preventDefault();
    openWork(id, trigger);
  });

  modalClose.addEventListener('click', closeWork);
  $$('[data-close-modal]', modal).forEach(node => node.addEventListener('click', closeWork));
  modalPrev.addEventListener('click', () => stepWork(-1));
  modalNext.addEventListener('click', () => stepWork(1));

  /* =========================================================
     Keyboard handling: menu + modal focus traps
     ========================================================= */
  doc.addEventListener('keydown', event => {
    const menuOpen = !mobileMenu.hidden;
    const modalOpen = modal.classList.contains('is-open');

    if (event.key === 'Escape') {
      if (modalOpen) {
        event.preventDefault();
        closeWork();
        return;
      }
      if (menuOpen) {
        event.preventDefault();
        closeMenu();
        return;
      }
    }

    if (modalOpen) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepWork(-1);
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepWork(1);
        return;
      }
      if (event.key === 'Tab') {
        const nodes = modalFocusables();
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (menuOpen && event.key === 'Tab') {
      const nodes = menuFocusables();
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* =========================================================
     Copy to clipboard + toast
     ========================================================= */
  const toast = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  async function copyText(text) {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.focus();
        ta.select();
        copied = doc.execCommand('copy');
        ta.remove();
      } catch (error) {
        copied = false;
      }
    }
    showToast(copied ? '已复制：' + text : '请手动复制：' + text);
  }

  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy));
  });

  /* =========================================================
     Local time (Asia/Shanghai)
     ========================================================= */
  const localTimeEl = $('#localTime');

  function updateLocalTime() {
    if (!localTimeEl) return;
    try {
      const now = new Date();
      const time = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      const date = new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        month: '2-digit',
        day: '2-digit',
        weekday: 'short'
      }).format(now);
      localTimeEl.textContent = '海口 ' + time + ' · ' + date;
    } catch (error) {
      localTimeEl.textContent = '海口 · UTC+8';
    }
  }

  updateLocalTime();
  window.setInterval(updateLocalTime, 30000);

  /* =========================================================
     Motion upgrade: smooth wheel, cursor, magnetic, tilt, ticker
     ========================================================= */
  const portraitWrap = $('#portraitWrap');
  const hero = $('#hero');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const motionOK = !reduceMotion && finePointer;

  /* Smooth inertial wheel scrolling (desktop fine pointer only) */
  if (motionOK) {
    let target = window.scrollY;
    let current = target;
    let rafId = null;
    let lastTime = 0;
    let active = false;
    const maxY = () => Math.max(0, doc.documentElement.scrollHeight - window.innerHeight);
    const clampY = value => Math.max(0, Math.min(maxY(), value));

    const frame = now => {
      const dt = Math.min(50, now - lastTime || 16.7);
      lastTime = now;
      const factor = 1 - Math.exp(-dt * 0.0042);
      current += (target - current) * factor;
      if (Math.abs(target - current) < 0.4) {
        current = target;
        window.scrollTo({ top: current, behavior: 'instant' });
        rafId = null;
        active = false;
        return;
      }
      window.scrollTo({ top: current, behavior: 'instant' });
      rafId = window.requestAnimationFrame(frame);
    };

    window.addEventListener('wheel', event => {
      if (event.ctrlKey || event.defaultPrevented) return;
      if (modal.classList.contains('is-open') || !mobileMenu.hidden) return;
      const targetEl = event.target instanceof Element ? event.target : null;
      if (targetEl && targetEl.closest('[data-native-scroll]')) return;
      event.preventDefault();
      let delta = event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      else if (event.deltaMode === 2) delta *= window.innerHeight;
      if (!active) {
        current = window.scrollY;
        target = current;
        active = true;
      }
      target = clampY(target + delta);
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    }, { passive: false });

    window.addEventListener('scroll', () => {
      if (!active) {
        target = window.scrollY;
        current = target;
      }
    }, { passive: true });

    window.addEventListener('keydown', event => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
        active = false;
        target = current = window.scrollY;
      }
    }, true);

    doc.addEventListener('click', event => {
      const link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (link) {
        active = false;
        target = current = window.scrollY;
      }
    });
  }

  /* Custom cursor */
  let cursor = null;
  let cursorDot = null;
  let cursorRing = null;
  let cursorLabel = null;
  let cursorX = -100;
  let cursorY = -100;
  let cursorTX = -100;
  let cursorTY = -100;
  let cursorMode = '';
  let cursorVisible = false;

  if (motionOK) {
    cursor = doc.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="cursor-dot"></span><span class="cursor-ring"><span class="cursor-label"></span></span>';
    doc.body.appendChild(cursor);
    cursorDot = $('.cursor-dot', cursor);
    cursorRing = $('.cursor-ring', cursor);
    cursorLabel = $('.cursor-label', cursor);
    doc.documentElement.classList.add('has-cursor');

    const setCursorMode = (mode, label) => {
      if (mode === cursorMode) return;
      cursorMode = mode;
      cursor.classList.toggle('is-hover', mode === 'hover');
      cursor.classList.toggle('is-view', mode === 'view');
      cursor.classList.toggle('is-drag', mode === 'drag');
      cursorLabel.textContent = label || '';
    };

    window.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      cursorTX = event.clientX;
      cursorTY = event.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        cursorX = cursorTX;
        cursorY = cursorTY;
        cursor.classList.add('is-visible');
      }
      const el = event.target instanceof Element ? event.target : null;
      if (el && el.closest('.work-card-link')) setCursorMode('view', 'VIEW');
      else if (el && el.closest('.modal.is-open .modal-hero')) setCursorMode('drag', 'DRAG');
      else if (el && el.closest('a, button, .filter-btn, .moment, .lab-card')) setCursorMode('hover', '');
      else setCursorMode('', '');
    }, { passive: true });

    doc.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    doc.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    doc.documentElement.addEventListener('mouseleave', () => {
      cursorVisible = false;
      cursor.classList.remove('is-visible');
    });
    doc.documentElement.addEventListener('mouseenter', () => {
      cursorVisible = true;
      cursor.classList.add('is-visible');
    });
  }

  /* Magnetic buttons */
  if (motionOK) {
    $$('.btn, .header-cv').forEach(el => {
      el.addEventListener('pointermove', event => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--tx', (x * 11).toFixed(2) + 'px');
        el.style.setProperty('--ty', (y * 8).toFixed(2) + 'px');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--tx', '0px');
        el.style.setProperty('--ty', '0px');
      });
    });
  }

  /* Work card 3D tilt + glare */
  if (motionOK) {
    $$('.work-card').forEach(card => {
      const media = $('.work-media', card);
      if (!media) return;
      card.addEventListener('pointerenter', () => card.classList.add('is-tilting'));
      card.addEventListener('pointermove', event => {
        const rect = media.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
        const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
        media.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        media.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
        media.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        media.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        media.style.setProperty('--imgx', ((x - 0.5) * -10).toFixed(1) + 'px');
        media.style.setProperty('--imgy', ((y - 0.5) * -8).toFixed(1) + 'px');
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        media.style.setProperty('--rx', '0deg');
        media.style.setProperty('--ry', '0deg');
        media.style.setProperty('--imgx', '0px');
        media.style.setProperty('--imgy', '0px');
      });
    });
  }

  /* Hero pointer spotlight + portrait tilt */
  let heroSpotX = 0.72;
  let heroSpotY = 0.36;
  let heroSpotTX = 0.72;
  let heroSpotTY = 0.36;
  let heroTiltX = 0;
  let heroTiltY = 0;
  let heroTiltTX = 0;
  let heroTiltTY = 0;

  if (hero && portraitWrap && motionOK) {
    hero.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
      heroSpotTX = nx;
      heroSpotTY = ny;
      heroTiltTX = (nx - 0.5) * 1.15;
      heroTiltTY = (ny - 0.5) * 1.15;
      portraitWrap.classList.add('is-tilting');
    });
    hero.addEventListener('pointerleave', () => {
      heroTiltTX = 0;
      heroTiltTY = 0;
      heroSpotTX = 0.72;
      heroSpotTY = 0.36;
      portraitWrap.classList.remove('is-tilting');
    });
  }

  /* Scroll-reactive ticker */
  const ticker = $('.ticker');
  const tickerTrack = $('.ticker-track');
  let tickerHalf = 0;
  let tickerX = 0;
  const measureTicker = () => {
    if (tickerTrack) tickerHalf = tickerTrack.scrollWidth / 2;
  };
  if (ticker && tickerTrack && !reduceMotion) {
    ticker.classList.add('is-live');
    measureTicker();
    window.addEventListener('resize', measureTicker);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureTicker);
  }

  /* Single rAF loop for smooth cursor, hero motion and ticker */
  let lastFrame = performance.now();
  let lastLoopScroll = window.scrollY;
  let scrollBoost = 0;

  function motionLoop(now) {
    const dt = Math.min(50, now - lastFrame || 16.7);
    lastFrame = now;

    if (cursor) {
      const follow = 1 - Math.exp(-dt * 0.016);
      cursorX += (cursorTX - cursorX) * follow;
      cursorY += (cursorTY - cursorY) * follow;
      cursorDot.style.transform = 'translate3d(' + cursorTX + 'px,' + cursorTY + 'px,0)';
      cursorRing.style.transform = 'translate3d(' + cursorX.toFixed(2) + 'px,' + cursorY.toFixed(2) + 'px,0)';
    }

    if (hero && portraitWrap && motionOK) {
      const follow = 1 - Math.exp(-dt * 0.013);
      heroTiltX += (heroTiltTX - heroTiltX) * follow;
      heroTiltY += (heroTiltTY - heroTiltY) * follow;
      heroSpotX += (heroSpotTX - heroSpotX) * follow;
      heroSpotY += (heroSpotTY - heroSpotY) * follow;
      portraitWrap.style.transform = 'perspective(1100px) translate3d(' +
        (-heroTiltX * 16).toFixed(2) + 'px,' +
        (-heroTiltY * 12).toFixed(2) + 'px,0) rotateX(' +
        (heroTiltY * 6).toFixed(2) + 'deg) rotateY(' +
        (heroTiltX * 8).toFixed(2) + 'deg)';
      portraitWrap.style.setProperty('--px', (heroTiltX * 26).toFixed(1) + 'px');
      portraitWrap.style.setProperty('--py', (heroTiltY * 22).toFixed(1) + 'px');
      hero.style.setProperty('--hero-mx', (heroSpotX * 100).toFixed(1) + '%');
      hero.style.setProperty('--hero-my', (heroSpotY * 100).toFixed(1) + '%');
    }

    if (ticker && tickerTrack && !reduceMotion) {
      if (!tickerHalf) measureTicker();
      const yNow = window.scrollY;
      const dy = Math.abs(yNow - lastLoopScroll);
      lastLoopScroll = yNow;
      const boostTarget = Math.min(dy * 0.16, 3.2);
      scrollBoost += (boostTarget - scrollBoost) * 0.1;
      if (tickerHalf > 0) {
        const hovered = ticker.matches(':hover');
        const blocked = modal.classList.contains('is-open') || !mobileMenu.hidden;
        const speed = (0.68 + scrollBoost) * (hovered ? 0.22 : 1) * (blocked ? 0.18 : 1);
        tickerX += speed * (dt / 16.67);
        if (tickerX >= tickerHalf) tickerX -= tickerHalf;
        tickerTrack.style.transform = 'translate3d(' + (-tickerX).toFixed(2) + 'px,0,0)';
      }
    }

    window.requestAnimationFrame(motionLoop);
  }

  if (!reduceMotion) window.requestAnimationFrame(motionLoop);
})();
