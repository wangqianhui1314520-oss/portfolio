/* ============================================
   作品集数据源 —— 后续只需修改本文件
   ============================================ */

window.PORTFOLIO_DATA = {
  /* ---------- 个人资料 ---------- */
  profile: {
    name: "Tem",
    enName: "Wang Qianhui",
    cnName: "王乾辉",
    title: "游戏与 AI 产品策划 · 创意技术",
    tagline: "理解过去，生活当下，畅想未来。",
    location: "江苏",
    intro:
      "我是 Tem，喜欢从历史中理解人，从文学中感受生活，也从科幻中想象未来。我写诗，设计游戏，探索 AI 与交互技术，愿意把好奇与思考变成可以被阅读、被体验的作品。",
    persona: {
      origin: "Tem 取意于古埃及创世神 Atum。对我而言，它寄托着从无到有、圆满自主的愿望。",
      motto: "尽人事，已安俟天命。",
      outlook: "认真做好能够把握的事，也给未知与变化留出空间。",
      interests: [
        { name: "历史", text: "理解时代中的人，以及选择如何留下回响。" },
        { name: "文学", text: "留意语言、情感与生活细节，用文字记录所感。" },
        { name: "政治", text: "关注制度、权力与公共事务中的选择和影响。" },
        { name: "哲学", text: "追问自我、意义与行动，思考如何安顿自己。" },
        { name: "科幻", text: "在宇宙尺度和未知技术中，想象人类的可能。" },
        { name: "策略", text: "观察局势与因果，在约束中推演不同路径。" }
      ],
      curiosity: "我也喜欢新奇的科幻事物：未知的世界、未来的技术，以及新的表达方式。这样的好奇，也延伸进我的游戏、影像和技术实验。"
    },
    readings: [
      { title: "童年的底色", books: ["淘气包马小跳", "笑猫日记"], summary: "善意、真诚与对生活的感受。", reflection: "这些从小陪伴我的故事，帮助我形成最初的是非判断与价值观，也让我珍惜善意、真诚，以及人与人之间的理解。" },
      { title: "理解过去", books: ["明朝那些事"], summary: "从人物与故事走进历史。", reflection: "《明朝那些事》让我对历史产生了浓厚的兴趣。我开始想了解时代中的人，他们面临怎样的处境，又为什么作出那些选择。" },
      { title: "畅想未来", books: ["三体"], summary: "看见人类的渺小，也看见智慧。", reflection: "《三体》让我看到人类在宇宙面前的渺小，也看到人类所蕴含的智慧。这种尺度上的变化，让我对未知保持好奇，也重新思考人的处境与可能。" },
      { title: "回到行动", books: ["毛选"], summary: "梳理思路，把理解带入实践。", reflection: "阅读《毛选》让我逐渐摒弃过去的杂念，尝试融会贯通，把理解与实际行动连接起来，践行知行合一。" }
    ],
    avatar: "",
    // 提炼自《王乾辉简历.pdf》（2026-09-27 版本），用于沉浸式创作者档案。
    resume: {
      focus: "游戏系统策划 / AI 产品策划 / 原型开发",

      headline: "让创意拥有机制，让世界真正运行。",
      summary: "我以游戏策划为起点，把玩法、叙事与 AI 系统连接起来，从需求、原型到开发部署，推进可体验的交付。硬件与嵌入式是实现能力的延伸，让产品交互也能连接真实设备。",
      capabilities: [
        { code: "01 / GAME SYSTEMS", title: "设计可玩的规则", text: "从核心循环、数值框架到关卡与多结局，让玩家的选择产生可理解、可持续的后果。", tools: ["玩法 / 系统策划", "GDD", "Godot", "RPG Maker MV", "Playtest"], evidence: "yuanmo", proof: "元末逐鹿 · 多派系博弈与国策路径" },
        { code: "02 / AI ENGINEERING", title: "让 AI 进入真实系统", text: "组织人格、长期记忆与知识库，并连接消息、提醒与服务恢复，让一次原型能够持续运行。", tools: ["Python / FastAPI", "Dify / Ollama", "RAG / Agent", "Docker", "WebSocket"], evidence: "dafeiyu", proof: "大肥鱼 · 本地伴侣的连续体验设计" },
        { code: "03 / NARRATIVE & FILM", title: "为技术注入情感", text: "从世界观与角色设定，到 AI 图像、配音与视频剪辑，把故事转化为完整的视听体验。", tools: ["多分支叙事", "ComfyUI", "IndexTTS", "ffmpeg / PR / AE"], evidence: "kun", proof: "16 角色叙事与按角色生成的配音" },
        { code: "04 / INTERACTIVE PRODUCTS", title: "连接屏幕与现实", text: "把交互状态落到设备结构、BLE 协议与提醒终端，以硬件实现支撑产品体验。", tools: ["Vue 3 / TypeScript", "ESP32 / STM32", "BLE", "three.js"], evidence: "anyao", proof: "安药 · 独立药格、本人确认与三端联动" }
      ],
      experience: [
        { period: "2026.05 — 至今", kind: "工作室 / AI 产品", title: "腾魄斯特软件开发工作室", role: "负责人 · AI 工程 / 产品落地", text: "交付本地大模型与 IT 故障诊断智能体；搭建「乾坤 token 云」，实现多厂商接入、鉴权、Key 池调度、配额与多租户调用计费。" },
        { period: "2025.07 — 2025.12", kind: "实习 / 工程研发", title: "长盈精密", role: "高速连接器研发助理工程师 · AI 服务器方向", text: "整理 200+ 份技术资料，跟进 5+ 新品研发，采集清洗 1,000+ 实测数据；参与模治具验证、样品测试、工程图纸与 BOM 校对。" },
        { period: "2024.07 — 2025.08", kind: "创业 / 玩家运营", title: "阳明电竞工作室", role: "创始人 · 玩家运营 / 社群策划", text: "组织 SLG 千人级联盟与大型活动，从零搭建游戏电竞服务，累计服务 300+ 客户；将玩家反馈与内容运营连接起来。" },
        { period: "2024.07 — 2025.08", kind: "自由职业 / 技术服务", title: "线上 IT 技术服务", role: "独立技术服务 · 客户交付", text: "独立完成需求确认、工期规划与交付；提供 PC 故障排查、Windows 部署、驱动与软件冲突修复。" }
      ],
      recognition: [
        { kind: "获奖", title: "「罕见·无界」黑客松 · 全国第 5 名 / 十强赛手团队", text: "2026.10 /《安药 AnYao》团队作品 · 团队「重重迷雾」· 负责硬件设计与开发" },
        { kind: "获奖", title: "腾讯云黑客松 · 华东赛区第 5 名", text: "2026 /《元末逐鹿》团队作品 · 华东赛区优胜奖" },
        { kind: "讲师", title: "COSCon'26 第十一届中国开源年会 · 特邀讲师", text: "2026.11 / AI for Healthcare 专题论坛 ·《安药智能药盒》· 兼谈 AI 时代下的 FDE 工程与开源精神", featured: true, evidence: { work: "anyao", label: "查看讲师证书与议程" } },
        { kind: "完赛", title: "翌光计划 Game Jam · 通关双证", text: "2026 / 团队作品 ReBirth ＋ 独立作品《生长档案》· 均已上传 Global Game Jam 官网" },
        { kind: "入围", title: "全球学生创业者大奖（GSEA）· 中国区 50 强", text: "2026.11 / 王乾辉 · 学生创业者", evidence: { file: "assets/certificates/gsea-top50.pdf", preview: "assets/certificates/gsea-top50.webp", label: "查看 GSEA 证书（PDF）" } },
        { kind: "社区", title: "K-Hub 罕见病开源社区 · 共建者", text: "以个人身份参与社区共建；安药已在 K-Hub 社区应用，并获得义务供应链支持。" },
        { kind: "参赛", title: "WaytoAGI 1024 超能 Coding 周末 · 游戏赛道", text: "2026.10 /《鲸鱼魔盗团》独立开发 · 参赛证书 · 同为 WorkBuddy 1024 程序员节作品", evidence: { work: "whale-heist", label: "查看参赛证书" } },
        { kind: "参赛", title: "知乎黑客松 · 校园新锐季", text: "2026.09 /《求真档案局·看山失踪夜》参赛凭证" },
        { kind: "参赛", title: "AdventureX 2026", text: "2026.07 / 情感智能体框架《秘境引擎》· 5 天独立原型" },
        { kind: "认证", title: "阿里云 ACA · 大模型认证", text: "2026 / Alibaba Cloud Certified Associate · LLM" }
      ],
      otherCredentials: ["CET-4", "全国计算机一级", "SYB 创业培训", "CAAC 轻型无人机安全操控资质"]
    },
    links: [
      { label: "邮箱", url: "mailto:3171678809@qq.com" },
      { label: "Gmail", url: "mailto:wangqianhui1314520@gmail.com" },
      { label: "抖音 · 1779807797", url: "https://www.douyin.com/search/1779807797?type=user" },
      { label: "GitHub · wangqianhui1314520-oss", url: "https://github.com/wangqianhui1314520-oss" },
      { label: "手机 · 18361620821", url: "tel:18361620821" }
    ]
  },

  /* 原创诗歌：以作者提供的四张原稿为依据；日期优先采用文末署日期。 */
  poetry: {
    title: "乾元诗集",
    author: "Tem · 王乾辉",
    description: "以古典意象写当下的感受。三十余首原创诗篇，先选四首，记录情感、时光与人生中的思考。",
    totalLabel: "三十余首原创 · 四首精选",
    poems: [
      { id: "san-tan-fu-sheng", title: "三叹浮生", date: "2026-05-28", dateLabel: "2026.05.28 · 原稿记录", theme: "人生与自省", image: "assets/poems/san-tan-fu-sheng.jpg", paragraphs: [
        "幸承顾财东雅邀，临小桥流水，览风物清嘉。三酌琉璃佳酿，百感交集。",
        "一叹情之缘。昔尝叩问苍穹，良缘安在？天有定数，未至秋期，难遇知心之人。自古伤情者多为情殇，天之道损有余而补不足，孽缘萦怀，俗念难泯。然终待花好月圆，得遇佳偶。",
        "二叹仕之途。尝投石问路，仰问苍天。幸而出世入世皆逢贵人相助。但尽人事，安俟天命，坚守本心，循序而行，终可登高致远。",
        "三叹命之数。试问苍穹，命数何如？流光不居，岁不我与，中年多逢困顿灾厄。躲天意，避因果，诸般枷锁困真我；顺天意，承因果，今日方知我是我。断绝俗果，修身守心，方能享天年之乐。",
        "谚云：命里有时终须有，命中无时莫强求。求得三事皆为定数，毋逆天命，顺循因果。沉心守拙，自能众望相扶。"
      ] },
      { id: "wu-ti-si", title: "无题（四）", date: "2025-12-10", dateLabel: "2025.12.10 · 文末署日", theme: "风雨与感怀", image: "assets/poems/wu-ti-si.jpg", paragraphs: [
        "微风细雨育万物，随风飘雪潜人心\n犹记伟人柔似水，只叹苍龙缚长缨"
      ] },
      { id: "meng-jun-ling", title: "梦君令", date: "2025-09-04", dateLabel: "2025.09.04 · 文末署日", theme: "梦境与相思", image: "assets/poems/meng-jun-ling.jpg", paragraphs: [
        "画天酒，醉思梦。重觅仙君难相逢。嫣然一笑解吾愁。吾弹琴瑟君舞凤，恍若海棠飘纱一丝逐天流。",
        "怨郎诗，白龙吟。偏遇文君徒得闻，泣下沾襟添吾恨，吾披简信君喃啼，奈何年华飘逝一世断芳尘。",
        "明月皎，清风拂，凝眸月君常冥思，怅然若失殇吾魂，吾非长卿君非文，只息佳人飘渺一偶惜缘深。"
      ] },
      { id: "ye-ou-ran-si-xu", title: "夜偶然思绪", date: "2021-05-27", dateLabel: "2021.05.27 · 文末署日", theme: "旧事与时光", image: "assets/poems/ye-ou-ran-si-xu.jpg", paragraphs: [
        "昨夜随风巧碰书信，纸砂硬，拨心琴，不免重进相思境。春娇与志明，三年兮，终是分道俩人行。",
        "明日潜梦熟遇旧识，唢呐铃，震耳鸣，怕是初出桃花郡。蕙仙别务观，十纪情，有《钗头凤》消磨尽。"
      ] }
    ]
  },

  /* ---------- 作品列表（按你想展示的顺序排）----------
     sector   沉浸式星域：forge 游戏 / lumen AI影像 / echo 文学 / nexus 技术实训
     type     类型标签，自由填写：游戏 / 参与 / 设备 / 小说 / 视频 ...
     cover    封面图路径，留空显示占位框
     ratio    封面比例，默认 "16 / 9"，竖屏视频用 "9 / 16"
     play     试玩配置：
                { type: "iframe",   url: "..." }  站内弹窗直接玩
                { type: "external", url: "..." }  新窗口打开
                { type: "none",     url: "" }     仅展示
     highlights  亮点条目（可选）
     specs       参数表（可选）
     excerpt     摘录段落（可选，小说类用）
     links       外链按钮（可选）
  */
  works: [
    {
      "id": "dafeiyu",
      "evidence": {"type":"image","src":"assets/images/dafeiyu-dashboard.jpg","caption":"本地伴侣状态可视化 · 历史运行界面局部，私人信息已裁去。"},
      "sector": "nexus",
      "type": "AI 应用 / 本地伴侣",
      "title": "大肥鱼 · 本地伴侣",
      "subtitle": "住在电脑里，通过 QQ 连接日常",
      "cover": "assets/covers/dafeiyu-cover.svg",
      "year": "2026",
      "role": "个人项目",
      "status": "v3.6.2 · 持续迭代",
      "stack": [
        "Node.js",
        "AI Agent",
        "OneBot v11",
        "长期记忆",
        "知识库"
      ],
      "desc": "一个在自己电脑上持续运行的 AI 伴侣。通过 QQ 连接日常对话，把人格、长期记忆、知识库、主动联系与日程提醒整合成有连续性的陪伴体验，并支持识图、语音与多媒体互动。",
      "contribution": {
        "period": "2026.10 — 至今",
        "role": "个人项目 · 产品设计 / Agent 工程",
        "actions": [
          "围绕日常陪伴设计人格、长期记忆与知识库，让多次对话保留上下文与连续性。",
          "以 Node.js 和 OneBot v11 串联 QQ 消息、主动联系、日程提醒及多媒体任务，搭建本地大屏与服务守护。"
        ],
        "outcome": "本机持续运行的个人伴侣项目，围绕日常陪伴持续迭代。"
      },
      "highlights": [
        "人格、长期记忆与知识库连接连续对话",
        "按时间、忙闲与未回复状态调整主动联系",
        "识图、语音与多媒体任务接入 QQ",
        "本地状态大屏、服务守护与会话恢复"
      ],
      "specs": [
        {
          "k": "运行方式",
          "v": "本机常驻服务 · QQ 私聊 / 群聊"
        },
        {
          "k": "消息链路",
          "v": "Node.js · DSH 插件 · OneBot v11"
        },
        {
          "k": "数据与服务",
          "v": "记忆与知识库保存在本机；模型、语音等能力按配置调用外部服务"
        }
      ],
      "play": {
        "type": "none",
        "url": ""
      },
      "links": []
    },
    {
      id: "ming",
      contribution: { period: "2026.08 — 至今", role: "独立开发 · 剧情 / 系统策划", actions: ["搭建 10 角色 × 5 步骤交互框架，组织人物、物品与地点之间的关系。", "设计多分支叙事与 9 档结局，以 Agent、记忆、时间线与一致性约束驱动角色对话。"], outcome: "基于 Godot 持续迭代；腾讯游戏创作大赛参赛作品。" },
      sector: "forge",
      type: "游戏",
      title: "大明王朝 1566：天下棋局",
      subtitle: "Godot 4 · 单机叙事策略",
      cover: "assets/covers/ming-kv.jpg",
      year: "2026",
      role: "主创",
      status: "第 1 章已发布",
      stack: ["Godot 4", "GDScript"],
      desc: "以政治抉择驱动的明代叙事策略游戏。核心承诺：每个选择都产生可理解、角色特有、可持续的后果。",
      highlights: ["10 角色 × 5 步骤 = 50 route steps", "21 人物 / 48 物品 / 33 地点", "11 段教程引导"],
      specs: [],
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "yuanmo",
      contribution: { period: "2026.06 — 2026.07", role: "团队主创 · 产品策划 / 核心玩法设计", actions: ["负责核心玩法、数值框架与商业化逻辑，推进从立项到内测的完整流程。", "参与架构打磨与部署，完成商业逻辑梳理、路演材料及现场展示。"], outcome: "作品已完成；团队获腾讯云黑客松华东赛区第 5 名 / 优胜奖。" },
      sector: "forge",
      type: "游戏",
      title: "元末逐鹿",
      subtitle: "v3.0 · 网页策略",
      cover: "assets/covers/yuanmo-factions.jpg",
      year: "2026",
      role: "产品策划 / 核心玩法设计",
      status: "已完成 · 腾讯云黑客松华东赛区第 5 名 / 优胜奖",
      stack: ["Vue 3", "Canvas2D", "Three.js", "FastAPI"],
      desc: "多派系博弈的元末乱世策略游戏，含局势推演引擎、双结局与三条自定义势力国策路径。自然语言即操控，活的乱世沙盘。",
      highlights: [
        "腾讯云黑客松大赛 · 华东赛区第 5 名 / 优胜奖",
        "自然语言即操控 · 活的乱世沙盘",
        "多派系博弈系统",
        "局势推演引擎",
        "双结局 + 3 条国策路径"
      ],
      specs: [],
      video: "assets/videos/yuanmo.mp4",
      // Previous demo host is not a verified game deployment. Restore only after a new playable URL is confirmed.
      play: { type: "none", url: "" },
      links: [],
      images: [
        { src: "assets/certificates/tencent-hackathon-ec.jpg", caption: "腾讯云黑客松游戏开发挑战赛（华东区）· 优胜奖证书 · 王乾辉（2026.08）" }
      ]
    },
    {
      id: "epoch",
      contribution: { period: "2026.09", role: "独立创作 · 编剧 / AI 视频生成 / 剪辑", actions: ["完成科幻短剧脚本、AI 图像与视频素材生成，组织镜头并剪辑成片。", "以低成本 AI 制作流程，验证从脚本到发布的完整内容生产链路。"], outcome: "已发布两期作品至抖音；pavo0 低成本 AI 短剧创作大赛参赛作品。" },
      sector: "lumen",
      type: "AI 影像",
      title: "机械纪元：人类余烬",
      subtitle: "AI 科幻短剧 · 编剧与剪辑",
      cover: "assets/covers/epoch-cover.jpg",
      year: "2026",
      role: "主创 / 导演",
      status: "已参赛 · Demo 完成",
      stack: ["AI 图像 / 视频生成", "视频剪辑"],
      desc: "以 AI 图像与视频生成、镜头组织和剪辑完成的科幻短剧。两期作品已发布于抖音，探索从脚本到成片的低成本创作流程；参赛 pavo0 AI 短剧创作大赛。",
      highlights: [
        "PAVO 0 成本 AI 短剧创作大赛 · AI 融合创新赛道",
        "两期作品已发布于抖音",
        "独立完成编剧、AI 生成与剪辑",
        "AI 全链路出片"
      ],
      specs: [],
      video: "assets/videos/epoch.mp4",
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "growth",
      contribution: { period: "2026.09", role: "独立开发 · 策划 / 设计 / 实现", actions: ["在 48 小时内设计并实现「线索 → 解谜 → 揭示」的 ARG 核心循环。", "独立完成网页交互、叙事设计与可游玩版本交付。"], outcome: "作品已上传 Global Game Jam 官网并发布于 itch.io；获得翌光计划 Game Jam 通关证书。" },
      sector: "forge",
      type: "游戏",
      title: "生长档案",
      subtitle: "Global Game Jam 2026 · 网页叙事解谜",
      cover: "assets/covers/growth-kv.jpg",
      ratio: "16 / 9",
      year: "2026",
      role: "独立开发",
      status: "已完成 · 已上传 Global Game Jam 官网",
      stack: ["原生 HTML / CSS / JS", "无引擎 · 无依赖"],
      desc: "「有些事，不说出来，就永远没人知道了。」以 2009 年 QQ 空间为入口的叙事互动游戏。玩家扮演「拾光客」，在复古界面的六章中翻相册、听录音、查档案，拼回一位失忆者被偷走的成长，直面五重结局。",
      highlights: [
        "GGJ 2026 · 翌光计划（武汉全球高校游戏创作挑战赛）",
        "核心机制：现实时间 == 游戏时间",
        "六章主线 · 五重结局 · 约 60–90 分钟",
        "QQ 空间 / 医院档案 / 信号监听等多章节叙事"
      ],
      specs: [
        { k: "平台", v: "Web 浏览器直接运行" },
        { k: "技术栈", v: "原生 HTML / CSS / JS" },
        { k: "素材", v: "28 图 / 8 音频 / 8 视频" }
      ],
      video: "assets/videos/growth.mp4",
      play: { type: "external", url: "https://tempestwang.itch.io/growth-archive" },
      links: [{ label: "itch.io 页面", url: "https://tempestwang.itch.io/growth-archive" }],
      images: [
        { src: "assets/certificates/cert-growth.jpg", caption: "2026 翌光计划 · 武汉全球高校游戏创作挑战赛 通关证书 · 队伍「腾魄斯特」· 开发者 王乾辉" }
      ]
    },
    {
      id: "rebirth",
      contribution: { period: "2026.09", role: "团队开发 · 游戏策划 / 测试", actions: ["参与 48 小时 Game Jam，以 RPG Maker MV 搭建科幻解谜原型。", "负责玩法与关卡、异化设施与编号实验体的叙事落地，建立 Playtest 清单并跟进体验缺陷。"], outcome: "团队作品已上传 Global Game Jam 官网并发布于机核 GCORES；获得翌光计划 Game Jam 通关证书。" },
      sector: "forge",
      type: "游戏",
      title: "Rebirth 重生",
      subtitle: "RPG Maker MV · 科幻解谜",
      cover: "assets/covers/rebirth-cg.jpg",
      year: "2026",
      role: "团队开发 · 游戏策划 / 测试",
      status: "已发布 · 已上传 Global Game Jam 官网",
      stack: ["RPG Maker MV", "JavaScript", "nw.js"],
      desc: "你从实验室培养皿中苏醒（系统提示「已唤醒实验对象」），在逐渐异化的设施中探索逃亡：墙壁血字、监控红灯、积液与血管组织逐渐蔓延。沿途遭遇编号实验体——03号（视觉敏锐）、07号、13号（无眼，靠嗅觉）、42号，最终面对模仿你一切的 99号母体。",
      highlights: [
        "实验室逃亡 × 逐步异化的设施叙事",
        "五种编号实验体遭遇战，各具感知特性",
        "最终决战：模仿你一切的 99号母体"
      ],
      specs: [
        { k: "平台", v: "Windows 桌面端 · 816 × 624" },
        { k: "类型", v: "解谜 / 科幻" }
      ],
      video: "assets/videos/rebirth.mp4",
      play: { type: "external", url: "https://www.gcores.com/games/181588" },
      links: [{ label: "机核主页", url: "https://www.gcores.com/games/181588" }],
      images: [
        { src: "assets/certificates/cert-rebirth.jpg", caption: "2026 翌光计划 · 武汉全球高校游戏创作挑战赛 通关证书 · 队伍 Yaozi'team（开发者含 Tempest / 王乾辉）" }
      ]
    },
    {
      id: "kun",
      contribution: { period: "2026.08 — 2026.09", role: "团队创作 · 剧情 / 系统策划 / 音频", actions: ["构建 16 角色设定与多线叙事，将嗜睡症科普融入视觉小说。", "使用本地 IndexTTS 2.5 按角色、按句生成配音，完成叙事音频生产。"], outcome: "作品已完成；作为腾讯游戏创作大赛「小红花作品」参展。" },
      sector: "forge",
      type: "游戏",
      title: "困",
      subtitle: "视觉小说游戏 · 罕见病教育",
      cover: "assets/covers/kun-cover.jpg",
      year: "2026",
      role: "团队创作 · 剧情 / 系统策划 / 音频",
      status: "已完成",
      stack: ["视觉小说", "IndexTTS 2.5", "罕见病科普"],
      desc: "罕见病教育主题视觉小说游戏《困》，聚焦嗜睡症科普与人文关怀。构建 16 个角色完整设定驱动多线叙事，配音由本地 IndexTTS 2.5 按角色 / 按句切片生成；已作为腾讯游戏创作大赛「小红花作品」参展。",
      highlights: [
        "16 角色完整设定 · 多线叙事",
        "嗜睡症等罕见病科普与人文关怀",
        "本地 IndexTTS 2.5 按角色 / 句切片配音",
        "腾讯游戏创作大赛「小红花作品」参展"
      ],
      specs: [
        { k: "类型", v: "视觉小说 / 教育游戏" },
        { k: "角色", v: "16 角色设定" },
        { k: "音频", v: "本地 IndexTTS 2.5 零成本配音" }
      ],
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "novel",
      sector: "echo",
      type: "小说",
      title: "斗修天诀",
      subtitle: "玄幻 · 修炼",
      cover: "assets/covers/douxiu-cover.jpg",
      year: "连载中",
      role: "作者",
      status: "",
      stack: [],
      desc: "玄幻修炼长篇，配套完整的世界观、人物与修炼体系设定。",
      highlights: [],
      specs: [
        { k: "章节长度", v: "2800–3200 字" },
        { k: "星石品阶", v: "白 黄 青 蓝 紫 金 红" }
      ],
      excerpt: "夜色如墨，星辉垂落。少年立于断崖之巅，掌心那枚黯淡的白色星石忽然一颤——一缕比发丝更细的青芒，正沿着石纹缓缓爬升。品阶之别，天壤之分，白阶之上是黄，黄阶之上是青。而传闻中的黑，从来不入谱录。他攥紧星石，听见了体内第一声剑鸣。",
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "zhihu",
      contribution: { period: "2026.09", role: "独立开发 · 玩法 / 系统 / AI 架构", actions: ["设计污染对照、回声证据链、AI 法官辩论与阵营策反四套信息操纵机制。", "实现 10 档结局、8 个角色，以及单人、2–5 人联机与剧本生产工作台。"], outcome: "完成 48 小时开发；获颁知乎黑客松校园新锐季参赛凭证。" },
      sector: "forge",
      type: "游戏",
      title: "求真档案局·看山失踪夜",
      subtitle: "AI 网页剧本杀 · 知乎黑客松参赛作品",
      cover: "assets/covers/zhihu-cover.jpg",
      ratio: "16 / 9",
      year: "2026",
      role: "主创 / AI 叙事",
      status: "知乎黑客松参赛作品",
      stack: ["原生 Web", "LLM 驱动", "自然语言推理"],
      desc: "AI 驱动的网页剧本杀推理游戏。玩家化身「求真档案局」调查员，在「看山失踪夜」事件中通过自由对话与线索推演，逐步还原一桩被掩埋的失踪真相。叙事由 LLM 动态生成，每次推理走向都可能不同。",
      highlights: [
        "知乎黑客松参赛作品",
        "LLM 动态叙事 · 自由对话推理",
        "网页即开即玩 · 零安装",
        "多结局分支 · 线索驱动"
      ],
      specs: [
        { k: "平台", v: "Web 浏览器直接运行" },
        { k: "类型", v: "AI 剧本杀 / 互动推理" }
      ],
      video: "assets/videos/zhihu.mp4",
      play: { type: "none", url: "" },
      links: [],
      images: [
        { src: "assets/certificates/zhihu-hackathon-cert.jpg", caption: "知乎黑客松 · 校园新锐季 参赛凭证 · 王乾辉（2026/9/19）" }
      ]
    },
    {
      id: "yiguang-cert",
      type: "作品证书",
      section: "work",
      title: "2026 翌光计划通关证书",
      subtitle: "武汉全球高校游戏创作挑战赛",
      cover: "assets/certificates/cert-growth.jpg",
      year: "2026",
      role: "参赛者 / 开发者",
      status: "已完赛",
      stack: ["Global Game Jam", "翌光计划"],
      desc: "2026 翌光计划（武汉全球高校游戏创作挑战赛）通关证书。两张证书分别对应《Rebirth 重生》Yaozi'team 队伍与《生长档案》腾魄斯特 / 王乾辉队伍。",
      highlights: [
        "Rebirth 重生 · Yaozi'team",
        "生长档案 · 腾魄斯特 / 王乾辉"
      ],
      specs: [
        { k: "赛事", v: "2026 翌光计划 · 武汉全球高校游戏创作挑战赛" },
        { k: "证书", v: "2 张通关证书" }
      ],
      images: [
        { src: "assets/certificates/cert-rebirth.jpg", caption: "Rebirth 重生 · Yaozi'team" },
        { src: "assets/certificates/cert-growth.jpg", caption: "生长档案 · 腾魄斯特 / 王乾辉" }
      ],
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "poetry",
      sector: "echo",
      collection: "poetry",
      type: "诗集",
      title: "乾元诗集",
      subtitle: "古风现代体 · 原创诗篇",
      cover: "assets/covers/poetry-cover.svg",
      year: "持续创作",
      role: "作者",
      status: "三十余首原创 · 四首精选",
      stack: ["诗歌", "古典意象", "个人表达"],
      desc: "以古典意象写当下的感受。这里先收录《三叹浮生》《无题（四）》《梦君令》《夜偶然思绪》四首代表作品，可阅读全文，也可查看原稿。",
      highlights: ["三十余首原创诗篇", "四首精选全文与原稿", "情感、时光与人生中的思考"],
      play: { type: "none", url: "" },
      links: [{ label: "阅读诗集", url: "poetry.html" }]
    },
    {
      id: "tencent-hackathon-ec",
      type: "作品证书",
      section: "work",
      title: "腾讯云黑客松华东赛区优胜奖",
      subtitle: "游戏开发挑战赛 · 华东区",
      cover: "assets/certificates/tencent-hackathon-ec.jpg",
      year: "2026",
      role: "获奖团队",
      status: "优胜奖",
      stack: ["腾讯云黑客松", "元末逐鹿"],
      desc: "腾讯云黑客松游戏开发挑战赛（华东区）优胜奖。参赛作品《元末逐鹿》在华东赛区评选中荣获优胜奖。",
      highlights: ["参赛作品《元末逐鹿》", "华东赛区优胜奖"],
      specs: [
        { k: "赛事", v: "腾讯云黑客松游戏开发挑战赛（华东区）" },
        { k: "奖项", v: "优胜奖" }
      ],
      images: [
        { src: "assets/certificates/tencent-hackathon-ec.jpg", caption: "腾讯云黑客松华东赛区优胜奖" }
      ],
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "zhihu-hackathon-cert",
      type: "作品证书",
      section: "work",
      title: "知乎黑客松·校园新锐季 参赛凭证",
      subtitle: "ZHIHU HACKATHON · Campus Rising Stars",
      cover: "assets/certificates/zhihu-hackathon-cert.jpg",
      year: "2026",
      role: "参赛者",
      status: "参赛凭证",
      stack: ["知乎黑客松", "求真档案局·看山失踪夜"],
      desc: "知乎黑客松「校园新锐季」参赛凭证（2026/9/19 颁发）。表彰在 48 小时极限开发中以 AI 共创知识社区新可能，参赛作品为 AI 网页剧本杀《求真档案局·看山失踪夜》。",
      highlights: [
        "48 小时极限开发",
        "以 AI 共创知识社区新可能",
        "参赛作品《求真档案局·看山失踪夜》"
      ],
      specs: [
        { k: "赛事", v: "知乎黑客松 · 校园新锐季" },
        { k: "证书", v: "参赛凭证（2026/9/19）" }
      ],
      images: [
        { src: "assets/certificates/zhihu-hackathon-cert.jpg", caption: "知乎黑客松·校园新锐季 参赛凭证 · 王乾辉" }
      ],
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "coscon26-lecturer-cert",
      type: "作品证书",
      section: "work",
      title: "COSCon'26 第十一届中国开源年会 讲师证书",
      subtitle: "开源下一代 · Open Source: The Next Generation",
      cover: "assets/certificates/coscon26-lecturer-cert.jpg",
      year: "2026",
      role: "特邀讲师",
      status: "讲师证书",
      stack: ["COSCon'26", "安药 AnYao"],
      desc: "COSCon'26 第十一届中国开源年会（2026 年 11 月 14—15 日 · 杭州）讲师证书。在「AI for Healthcare」专题论坛分享《安药智能药盒》，并谈 AI 时代下的 FDE 工程与开源精神。",
      highlights: [
        "特邀讲师 ·《安药智能药盒》",
        "AI for Healthcare 专题论坛 · 2026.11.14"
      ],
      specs: [
        { k: "大会", v: "COSCon'26 第十一届中国开源年会 · 主办：开源社、Datawhale" },
        { k: "证书", v: "讲师证书（2026 年 11 月）" }
      ],
      images: [
        { src: "assets/certificates/coscon26-lecturer-cert.jpg", caption: "COSCon'26 第十一届中国开源年会 · 讲师证书 · 王乾辉" },
        { src: "assets/certificates/coscon26-agenda.jpg", caption: "「AI for Healthcare」专题论坛议程（节选）· 15:00—15:30《安药智能药盒》· 王乾辉" }
      ],
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "esp32-learn",
      contribution: { period: "2026.09", role: "独立开发 · 前端 / 课程设计 / 教学产品", actions: ["以 Vue 3 构建交互式教学站，接入 Wokwi 模拟器，实现零硬件在线学习。", "规划 13 模块 / 47 章节，设计交互接线图、自测与结业证书。"], outcome: "实训平台已上线知乎 AIWorks。" },
      sector: "nexus",
      type: "教学 / 实训平台",
      title: "ESP32 嵌入式实训平台",
      subtitle: "零硬件也能学的交互式教程",
      cover: "assets/covers/esp32-learn-cover.jpg",
      year: "2026",
      role: "独立开发",
      status: "已上线 · 知乎 AIWorks",
      stack: ["Vue 3", "Wokwi", "ESP32", "PlatformIO"],
      desc: "面向物联网 / 电子专业学生的交互式 ESP32 学习平台。把开发板装进浏览器——内置 Wokwi 在线模拟器、可交互接线图与实验室模拟台，零硬件、零后端、离线可用，从点亮一颗 LED 一路学到把 ESP32 接上 AI。",
      highlights: [
        "13 模块 / 47 章节 · 约 10.6 小时渐进式学习路线",
        "内置 Wokwi 模拟器 + 交互接线图 · 改代码即时看现象",
        "实验室模拟台 · 24 种元件 + AI 语音控灯",
        "闯关自测 + 结业证书 · 进度本地保存",
        "纯静态 Vue 3 · 零后端 · 离线可用"
      ],
      specs: [
        { k: "平台", v: "Web 浏览器直接运行" },
        { k: "技术栈", v: "Vue 3 / Wokwi / ESP32" },
        { k: "内容", v: "13 模块 · 47 章节 · 24 元件" }
      ],
      play: { type: "external", url: "https://ybqru2c8ouvs.preview.aiworks.site/" },
      links: [{ label: "知乎 AIWorks 预览", url: "https://ybqru2c8ouvs.preview.aiworks.site/" }]
    },
    {
      id: "eufy-petlink",
      contribution: {
        period: "2026.10",
        role: "团队开发 · 端侧硬件与推理服务",
        actions: [
          "负责 eufy 多摄像头取流与 HomeBase 端侧推理链路，让结论卡的判断完整发生在家庭内网。",
          "搭建决策服务与跨摄接力：单一目标在多个摄像头之间交接跟踪；结论带置信度，没把握时明确说「我不确定」。"
        ],
        outcome: "Anker 黑客松参赛作品，智能安防 · PATH A 场景创新赛道。"
      },
      sector: "nexus",
      type: "智能硬件 / 端侧 AI",
      title: "Eufy PetLink Guardian",
      subtitle: "Anker 黑客松 · 智能安防 · 场景创新",
      cover: "assets/covers/eufy-petlink-cover.jpg",
      year: "2026",
      role: "团队开发 · 端侧硬件 / 推理",
      status: "Anker 黑客松 · 参赛作品",
      stack: ["eufy 多摄像头", "HomeBase 端侧推理", "决策服务", "跨摄接力"],
      desc: "复用家庭已有的 eufy 多摄像头与 HomeBase 端侧算力，让首页直接给出一个可核验的结论——「家里都还好」；没把握时，也允许它说「我不确定」。不做疾病标签，不做人脸识别。",
      highlights: [
        "Anker 黑客松 · 智能安防 PATH A 场景创新",
        "端侧推理 · 判断发生在家庭内网",
        "结论卡四态 · 可核验的「家里都还好」",
        "跨摄接力 · 单一目标多摄像头交接跟踪",
        "置信度不足时明确输出「我不确定」"
      ],
      specs: [
        { k: "赛事", v: "Anker 黑客松 · 智能安防赛道" },
        { k: "队伍", v: "草莓味（3 人团队）" },
        { k: "硬件", v: "eufy 多摄像头 + HomeBase" },
        { k: "我的分工", v: "取流 / 端侧推理 / Jev 决策服务 / 跨摄接力" }
      ],
      value: {
        features: [
          "端侧结论卡：首页直接给出「家里都还好」或「我不确定」，替代运动告警",
          "多摄像头取流 + HomeBase 端侧推理：判断完整发生在家庭内网",
          "跨摄接力：单一目标在多个摄像头之间交接跟踪，离开画面不丢失",
          "置信度机制：没把握时明确说「我不确定」，不把模糊判断推给用户",
          "隐私边界：不做疾病标签，不做人脸识别"
        ],
        scenarios: [
          "上班 / 出差期间的宠物看护：远程确认猫狗状态",
          "已装多台 eufy 摄像头的家庭：客厅、阳台、食盆区多点位",
          "老人与幼儿家庭的日常活动安心确认（非医疗诊断）",
          "短时外出（购物、接送）期间的家中概况确认"
        ],
        needs: [
          "用户要的是「我知道家里没事」，不是「检测到运动」",
          "告警噪音与误报训练用户忽略通知，需要的是结论",
          "云端识别带来隐私顾虑，端侧推理让数据不出家门",
          "多摄像头各自为政，缺少跨屏的连续状态"
        ],
        business: [
          "复用存量硬件：不增加摄像头采购，激活已售设备与 HomeBase 算力",
          "从硬件差价转向服务价值：结论卡支撑订阅制安心服务叙事",
          "场景创新差异化：以可核验结论区别于运动检测告警红海",
          "隐私即卖点：端侧处理契合家庭安防数据敏感的产品趋势"
        ]
      },
      play: { type: "none", url: "" },
      links: []
    },
    {
      id: "anyao",
      contribution: {
        period: "2026.10",
        role: "团队硬件设计与开发 · 工程师",
        actions: [
          "负责智能药盒硬件侧：四格独立内盖、提醒终端（屏幕 + 确认键）、BLE 协议对接与低电量提示，让「开盖 − 取药 − 本人确认」在硬件上形成可追溯的记录。",
          "参与三端联动的设备侧实现：药盒端灯光、振动、铃声与屏幕提醒和手机、手表同步；并制作 three.js 三维药盒 / 手表实时镜像，让没有实物硬件时也能完整演示。"
        ],
        outcome: "安药已在 K-Hub 社区应用，在第十一届开源大会上展示，并获得义务供应链支持。团队获「罕见·无界」黑客松全国第 5 名，入选十强赛手团队；代码以 Apache-2.0 开源。"
      },
      sector: "nexus",
      type: "智能硬件 / 无障碍应用",
      title: "安药 AnYao",
      subtitle: "K-Hub 社区应用 · 智能药盒与三端联动",
      cover: "assets/covers/anyao-cover.jpg",
      ratio: "16 / 10",
      year: "2026",
      role: "团队硬件设计与开发 · 工程师",
      status: "K-Hub 社区已应用 · 已开源",
      stack: ["Android", "BLE", "Node.js / WebSocket", "three.js", "Electron"],
      desc: "已在 K-Hub 社区应用的智能药盒系统，面向发作性睡病等睡眠障碍人群。安药用独立药格、本人确认与三端同步，回应「这顿药，到底吃没吃？」的记录查证需求；产品已在第十一届开源大会上展示，并获得义务供应链支持。",
      highlights: [
        "已在 K-Hub 社区应用 · 获得义务供应链支持",
        "「罕见·无界」开源创变嘉年华 · 黑客松 · 全国第 5 名（十强赛手团队）",
        "COSCon'26 第十一届中国开源年会 · AI for Healthcare 专题论坛分享（特邀讲师）",
        "四格独立内盖 + 提醒终端 · 取药不等于服药，只有本人确认才生成记录",
        "手机 / 药盒 / 手表三端联动 · 任意一端处理，三端一起结束",
        "离线扫码登记 · 本地与局域网运行，数据不上云",
        "Apache-2.0 开源 · 提供线上三端实时联动演示"
      ],
      specs: [
        { k: "社区应用", v: "安药已在 K-Hub 社区应用" },
        { k: "供应链支持", v: "获得义务供应链支持" },
        { k: "赛事", v: "「罕见·无界」开源创变嘉年华 · 黑客松" },
        { k: "成绩", v: "全国第 5 名 · 十强赛手团队" },
        { k: "主办", v: "北京病痛挑战公益基金会；联合主办：K-Hub 罕见病开源社区、CHANGE Foundation" },
        { k: "时间地点", v: "2026.10.15—10.17 · 杭州 · 南湖未来科学园" },
        { k: "我与社区", v: "K-Hub 罕见病开源社区共建者之一" },
        { k: "大会分享", v: "COSCon'26 第十一届中国开源年会 · AI for Healthcare 专题论坛《安药智能药盒》（2026.11.14 · 杭州）" },
        { k: "团队", v: "重重迷雾 · 医界工作室" },
        { k: "我的分工", v: "硬件设计与开发 / BLE 协议 / 三端联动与三维镜像" },
        { k: "开源协议", v: "Apache-2.0" }
      ],
      value: {
        features: [
          "四格独立内盖：每一格单独开合，取药动作可被硬件识别",
          "提醒终端：屏幕显示时间与状态，确认键完成本人服药确认",
          "三端同步：手机通知 + 药盒灯光 / 振动 / 铃声 + 手表提醒，任意一端处理即全部结束",
          "库存与余量：按格记录数量与单位，撤销按原单据回滚，不把「100mg」猜测成粒数",
          "离线扫码登记：Camera2 + ZXing 本地识别，扫描图片不上传",
          "三维实时镜像：three.js 复刻药盒与手表，没有实物也能演示完整流程"
        ],
        scenarios: [
          "发作性睡病患者服药后的记忆空白：用可查证的记录替代回忆",
          "家属远程确认：区分「未来计划」「漏服」「跳过」与「补记」，避免未到时间的误报",
          "锁屏状态下的准时提醒：前台服务保证闹钟不被系统延迟",
          "展台与评审演示：三维药盒镜像在无硬件条件下还原三端联动"
        ],
        needs: [
          "用户需要的不是更多提醒，而是「我到底吃没吃」的确证",
          "取药动作不等于服药，记录必须来自患者本人的显式确认",
          "家属端的「全部正常」可能只是时间还没到，需要区分状态而非一律绿灯",
          "罕见病人群对隐私敏感，数据应留在本地与家庭局域网"
        ],
        business: [
          "开源硬件方案降低复制成本，便于公益组织与病友社群二次开发",
          "硬件 + 软件 + 家属端的组合可延伸为长期用药管理服务",
          "以罕见病为切入点的无障碍设计，可迁移到更广泛的慢病用药场景",
          "本地优先的数据边界，契合医疗健康类产品对隐私的要求"
        ]
      },
      images: [
        { src: "assets/certificates/anyao-cert-player.jpg", caption: "「罕见·无界」开源创变嘉年华 · 黑客松 选手证书 · 王乾辉（2026 年 10 月）" },
        { src: "assets/certificates/anyao-cert-top10.jpg", caption: "十强赛手团队证书 · 团队「重重迷雾」（原始翻拍右侧略有裁切）" },
        { src: "assets/certificates/coscon26-lecturer-cert.jpg", caption: "COSCon'26 第十一届中国开源年会 · 讲师证书 · 王乾辉（2026 年 11 月 14—15 日）" },
        { src: "assets/certificates/coscon26-agenda.jpg", caption: "「AI for Healthcare」专题论坛议程（节选）· 11 月 14 日 15:00—15:30《安药智能药盒》· 王乾辉 · K-Hub 智能药盒项目组" }
      ],
      play: { type: "external", url: "https://anyao-link.app.workbuddy.host/" },
      links: [
        { label: "线上体验 · 三端实时联动", url: "https://anyao-link.app.workbuddy.host/" },
        { label: "GitHub 开源地址", url: "https://github.com/wangqianhui1314520-oss/anyao" }
      ]
    },
    {
      id: "whale-heist",
      contribution: {
        period: "2026.10",
        role: "独立开发 · 游戏策划 / 系统设计 / AI 协作开发",
        actions: [
          "独立完成选题、策划与开发，在两天 1024 分钟的赛期内交付可玩版本：把「给 AI 下指令」设计成核心玩法——默认方案与精确限定词的取舍、免费的回声预测、AI Token 资源与返程规划。",
          "与 Codex、WorkBuddy 协作编码、测试与发布：以原生 JavaScript 分层 Canvas 2D 实现五章十三个房间，接入 51 张 AI 生成美术与 46 段音频；赛后修复输入与移动端问题，把部署包从 114 MB 压到 26 MB。"
        ],
        outcome: "WaytoAGI 全国 AI 切磋大会「1024 超能 Coding 周末」游戏赛道参赛作品，获颁参赛证书；也是 WorkBuddy 1024 程序员节作品。已在线发布，32 项脚本回归与 13 项浏览器验收全部通过。"
      },
      sector: "forge",
      type: "游戏",
      title: "鲸鱼魔盗团",
      subtitle: "1024 超能 Coding 周末 · 横版小队动作解谜",
      cover: "assets/covers/whale-heist-cover.jpg",
      ratio: "4 / 3",
      year: "2026",
      role: "独立开发 · 策划 / 系统 / AI 协作开发",
      status: "已上线 · 可在线试玩",
      stack: ["原生 JavaScript", "Canvas 2D", "Web Audio", "AI 生成美术与音频", "Codex / WorkBuddy"],
      desc: "一款把「与 AI 沟通」做成玩法的横版小队动作解谜网页游戏。你操控 DeepSeek 鲸尾少女，带领 Grok、Claude、GLM 潜入海底机房：亲手冲刺破障、搬运资料，也给队友下指令——默认方案省资源却可能波及更多，精确限定词更可控却数量有限。五章主线，最后要在六十秒内全员返航。",
      highlights: [
        "WaytoAGI「1024 超能 Coding 周末」· 游戏赛道参赛作品",
        "WorkBuddy 1024 程序员节作品 · 浏览器在线试玩",
        "提示词即战术：默认方案 / 精确限定词 / 回声预测",
        "五章十三个房间 · 背包三格 · 六十秒限时撤离",
        "原生 JavaScript 零运行依赖 · 电脑键鼠与手机横屏触控"
      ],
      specs: [
        { k: "赛事", v: "WaytoAGI 全国 AI 切磋大会 · 1024 超能 Coding 周末 · 游戏赛道（线上赛区）" },
        { k: "活动", v: "WorkBuddy 1024 程序员节作品" },
        { k: "平台", v: "Web 浏览器 · 电脑键鼠 / 手机横屏触控" },
        { k: "技术栈", v: "原生 JavaScript ES Modules / 分层 Canvas 2D / Web Audio" },
        { k: "内容", v: "5 章 · 13 个房间 · 3 名 AI 队友 · 51 张美术 · 46 段音频" },
        { k: "验证", v: "32 项脚本回归 · 13 项浏览器验收全部通过" }
      ],
      video: "assets/videos/whale-heist.mp4",
      // The film is 16:9 and the cover 4:3, so the player opens on a 16:9 poster of the same artwork.
      videoPoster: "assets/videos/whale-heist-poster.jpg",
      // The contest entry was registered as 《鲸天魔盗团》; the game's own title screen and cover read 《鲸鱼魔盗团》.
      images: [
        { src: "assets/certificates/whale-heist-cert.jpg", original: "assets/certificates/waytoagi-1024.png", caption: "WaytoAGI 全国 AI 切磋大会 · 1024 切磋大会参赛证书 · tem（tem的单人队）· 线上赛区 · 参赛登记名《鲸天魔盗团》（2026 年 10 月 25 日）" }
      ],
      play: { type: "external", url: "https://whale-pirate-crew.app.workbuddy.host/?sharecode=KY5SOZXVTD" },
      links: [
        { label: "在线试玩 · WorkBuddy", url: "https://whale-pirate-crew.app.workbuddy.host/?sharecode=KY5SOZXVTD" },
        { label: "完整制作记录", url: "https://wangqianhui1314520-oss.github.io/whale-heist-1024-devlog/" }
      ]
    }
  ]
};

// International presentation is part of the same editorial source as the Chinese originals.
window.PORTFOLIO_DATA.international = {
  caseMilestones: {
    anyao: {
      zh: ['K-Hub 社区应用','第十一届开源大会展示','义务供应链支持'],
      en: ['In use at K-Hub','11th Open Source Conference','Pro bono supply-chain support']
    }
  },
  featured: [{"id":"yuanmo","zh":{"capability":"游戏系统与 AI 交互","proof":"把自然语言决策变成多派系博弈，负责团队产品与核心玩法策划。"},"en":{"capability":"Game systems & AI interaction","proof":"Natural-language decisions meet multi-faction strategy. Team product and core gameplay design."}},{"id":"anyao","zh":{"capability":"硬件工程与系统交付","proof":"智能药盒已在 K-Hub 社区应用，获得义务供应链支持；我负责硬件设计与开发。"},"en":{"capability":"Hardware & system delivery","proof":"In use in the K-Hub community, with pro bono supply-chain support. I owned hardware design and development."}},{"id":"dafeiyu","zh":{"capability":"Agent 与连续体验","proof":"连接长期记忆、主动联系与本地运行，持续迭代个人伴侣项目。"},"en":{"capability":"Agents & continuous experiences","proof":"Long-term memory, proactive contact, and local operation in an ongoing personal companion project."}}],
  // Reading order of the work archive and of each case study's "next project": game design first,
  // then the strongest evidence; writing comes last.
  order: ['yuanmo', 'growth', 'whale-heist', 'anyao', 'zhihu', 'rebirth', 'kun', 'ming', 'epoch', 'dafeiyu', 'eufy-petlink', 'esp32-learn', 'poetry', 'novel'],
  // Projects whose recognition is an award (see profile.resume.recognition).
  awards: ['yuanmo', 'anyao'],
  // Horizontal focal point of each cover where the narrow ribbon card crops it; unset covers stay centred.
  coverFocus: {growth: '23%', 'whale-heist': '48%', anyao: '25%', zhihu: '69%', rebirth: '37%', kun: '41%', ming: '46%', epoch: '41%', 'eufy-petlink': '21%', 'esp32-learn': '15%', novel: '31%'},
  // The first thing the work archive says: who, what, and the evidence.
  intro: {
    zh: {name: 'Tem · 王乾辉', role: [{label: 'DESIGN', text: '游戏与 AI 产品策划'}, {label: 'BUILD', text: '原型开发 · 硬件实现'}], text: '设计玩法与 AI 交互，亲手把原型推进到可体验的交付。', proof: ['黑客松全国第 5 名 · 华东赛区第 5 名', '作品发布于 itch.io · 机核 · 抖音 · Global Game Jam', 'K-Hub 罕见病开源社区共建者 · 中国开源年会讲师']},
    en: {name: 'Tem · Wang Qianhui', role: [{label: 'DESIGN', text: 'Game & AI Product Designer'}, {label: 'BUILD', text: 'Prototyping · Hardware'}], text: 'I design gameplay and AI interactions, then build prototypes people can experience.', proof: ['Hackathons: 5th nationally, 5th in East China', 'Released on itch.io, GCORES, Douyin, and Global Game Jam', 'K-Hub Rare Disease Open Source Community co-builder · COSCon’26 speaker']}
  },
  // These diagrams explain design intent. Existing media is linked separately;
  // no diagram is presented as a runtime trace, hardware test, or user result.
  caseNarratives: {
    yuanmo: {
      zh: {title:'从一句指令，到一个策略回合',note:'以下是设计流程示意，实际游戏画面见上方演示视频。',steps:[{title:'表达意图',text:'玩家以自然语言提出行动，而不是只能从固定对话选项中选择。'},{title:'回到规则',text:'局势推演把意图放回多派系关系与数值框架，形成行动反馈。'},{title:'承担后果',text:'国策路径与双结局承接长期方向，让决策不止停留在一句回复。'}],verify:'观看演示，留意玩家下达指令后各派系的局势变化。',evidence:'现有作品视频'},
      en: {title:'From an intention to a strategy turn',note:'Design-flow illustration. The demo video above shows the game in action.',steps:[{title:'Express an intention',text:'Players describe an action in natural language instead of choosing only from fixed dialogue options.'},{title:'Apply the rules',text:'The simulation places that intention within faction relationships and balancing systems to produce action feedback.'},{title:'Carry the consequences',text:'Policy paths and two endings give decisions a longer-term direction beyond a single reply.'}],verify:'Watch the demo and follow how the balance between factions changes after a player gives an instruction.',evidence:'Existing project video'}
    },
    anyao: {
      zh: {title:'把取药、确认与同步分开设计',note:'产品已在 K-Hub 社区应用。以下为交互状态示意，不是实物测试记录；流程可查看线上演示。',steps:[{title:'开盖 / 取药',text:'独立药格对应具体动作；开盖与取出不直接等同于已经服药。'},{title:'本人确认',text:'用户显式确认后再生成记录，保留「已取出未确认」的区别。'},{title:'三端同步',text:'手机、药盒与手表共同呈现处理后的状态，结束重复提醒。'}],verify:'在三端联动演示中查看：取药后未确认时如何显示、本人确认后哪些状态同步、提醒何时结束。',evidence:'现有三端联动演示'},
      en: {title:'Separate removal, confirmation, and synchronization',note:'The product is in use in the K-Hub community. This is an interaction-state illustration, not a hardware test record. Explore the online demo to see the flow.',steps:[{title:'Open / remove',text:'Independent compartments map to separate actions. Opening a lid or removing a pill does not mark a dose as taken.'},{title:'Confirm explicitly',text:'Only an explicit user confirmation creates the record, preserving the unconfirmed state.'},{title:'Synchronize devices',text:'Phone, pillbox, and watch reflect the handled state and end duplicate reminders.'}],verify:'In the three-device demo, inspect the unconfirmed state after removal, which states synchronize after confirmation, and when reminders end.',evidence:'Existing three-device demo'}
    },
    dafeiyu: {
      zh: {title:'让下一次对话接得上',note:'系统设计示意，不是跨日对话回放；界面图片来自历史运行记录。',steps:[{title:'分层组织',text:'人格、长期记忆与知识库分别管理，让需要保留的信息有明确位置。'},{title:'续接上下文',text:'日常消息经本地消息桥连接记忆与能力，让多次对话保持连续。'},{title:'控制节奏',text:'主动联系结合时间、忙闲与未回复状态；提醒独立运行，服务支持恢复。'}],verify:'先看历史状态界面，了解消息、记忆与任务如何组织；再从三个问题理解设计：记忆如何查看与删除、何时主动联系、服务中断后如何恢复。',evidence:'查看历史界面局部'},
      en: {title:'Give the next conversation a place to continue',note:'System-design illustration, not a cross-day conversation replay. The image is a crop from an earlier interface.',steps:[{title:'Organize in layers',text:'Persona, long-term memory, and knowledge are managed separately, giving retained information a clear home.'},{title:'Reconnect context',text:'Everyday messages pass through a local bridge to memory and tools, supporting continuity across conversations.'},{title:'Respect the rhythm',text:'Proactive contact considers time, availability, and unanswered messages. Reminders run separately and services support recovery.'}],verify:'Start with the historical dashboard to understand how messages, memory, and tasks are organized. Then examine three design questions: how memory is inspected and deleted, when contact is initiated, and how services recover.',evidence:'View historical interface crop'}
    }
  },
  projectCards: {
    dafeiyu: {zh:{summary:'让日常对话拥有记忆，也让陪伴延伸到主动联系与提醒。',result:'本机持续运行 · 持续迭代'},en:{summary:'Give everyday conversations memory, continuity, and thoughtful check-ins.',result:'Runs on a personal computer · In active development'}},
    growth: {
      zh: {summary:'从 2009 年的 QQ 空间出发，在相册、录音与档案中拼回一段成长记忆。',result:'48 小时独立开发 · 已上传 Global Game Jam 官网 · 发布于 itch.io'},
      en: {summary:'Reconstruct a forgotten life through albums, recordings, and a recreated 2009 Qzone page.',result:'48-hour solo project · On the Global Game Jam site and itch.io'}
    },
    yuanmo: {
      zh: {summary:'用自然语言参与多派系博弈，让每个决策推动乱世沙盘继续演变。',result:'腾讯云黑客松 · 华东赛区第 5 名 / 优胜奖'},
      en: {summary:'Shape a living, multi-faction strategy simulation through natural-language decisions.',result:'Tencent Cloud Hackathon · 5th place, East China'}
    },
    zhihu: {
      zh: {summary:'通过自由对话与线索推演，调查「看山失踪夜」背后被掩埋的真相。',result:'48 小时开发 · 知乎黑客松参赛作品'},
      en: {summary:'Investigate a disappearance through open conversations, evidence, and an AI-driven narrative.',result:'48-hour development · Zhihu Hackathon entry'}
    },
    ming: {
      zh: {summary:'在明代政治叙事中，让人物记忆、系统规则与玩家抉择共同推动故事。',result:'Godot 4 · 持续迭代'},
      en: {summary:'Connect political choices, character memory, and systemic consequences in Ming-era China.',result:'Godot 4 · In active development'}
    },
    epoch: {
      zh: {summary:'独立完成编剧、AI 素材生成与剪辑，探索从科幻脚本到发布的完整流程。',result:'两期作品已发布抖音'},
      en: {summary:'A science-fiction drama shaped from script to release through AI production and editing.',result:'Two episodes published on Douyin'}
    },
    rebirth: {
      zh: {summary:'从实验室中苏醒，在逐渐异化的设施里探索、解谜并寻找逃生路径。',result:'48 小时团队 Game Jam · 已上传 Global Game Jam 官网 · 发布于机核'},
      en: {summary:'Explore a transforming laboratory, solve its mysteries, and find a way out.',result:'48-hour team game jam · On the Global Game Jam site and GCORES'}
    },
    kun: {
      zh: {summary:'围绕嗜睡症展开多线故事，以人物与声音呈现罕见病主题的人文关怀。',result:'腾讯游戏创作大赛「小红花作品」参展'},
      en: {summary:'An educational visual novel about hypersomnia, told through multiple characters and voices.',result:'Exhibited in Tencent’s Little Red Flower showcase'}
    },
    novel: {
      zh: {summary:'一部长篇玄幻小说，以及支撑故事的世界观、人物与修炼体系。',result:'原创文学 · 世界观构建'},
      en: {summary:'A long-form fantasy novel with its own world, characters, and cultivation system.',result:'Original fiction · Worldbuilding'}
    },
    poetry: {
      zh: {summary:'以古典意象记录情感、时光与自省，精选诗篇附作者原稿。',result:'三十余首原创 · 四首精选'},
      en: {summary:'Reflections on time, longing, and life, accompanied by the original Chinese manuscripts.',result:'Over thirty original poems · Four selections'}
    },
    'esp32-learn': {
      zh: {summary:'把 ESP32 开发板装进浏览器，连接课程、模拟实验与交互接线。',result:'13 个模块 / 47 个章节 · 已上线'},
      en: {summary:'Bring the ESP32 into the browser with guided lessons, simulation, and interactive wiring.',result:'13 modules / 47 chapters · Published'}
    },
    'eufy-petlink': {
      zh: {summary:'复用家庭摄像头与端侧算力，提供可核验的宠物与居家状态结论。',result:'Anker 黑客松 · 场景创新赛道参赛作品'},
      en: {summary:'Use existing home cameras and edge compute to offer verifiable updates on pets and home.',result:'Anker Hackathon · Scenario-innovation entry'}
    },
    anyao: {
      zh: {summary:'已在 K-Hub 社区应用的智能药盒，通过独立药格、本人确认与三端同步，让服药记录可以查证。',result:'K-Hub 社区已应用 · 第十一届开源大会展示 · 义务供应链支持'},
      en: {summary:'A smart pillbox in use in the K-Hub community, connecting independent compartments, explicit confirmation, and three-device sync to verifiable dose records.',result:'In use at K-Hub · 11th Open Source Conference showcase · Pro bono supply-chain support'}
    },
    'whale-heist': {
      zh: {summary:'把「给 AI 下指令」做成玩法：带三名 AI 队友潜入海底机房，取回资料，再全员返航。',result:'1024 超能 Coding 周末参赛 · WorkBuddy 1024 程序员节作品'},
      en: {summary:'Giving orders to AI becomes the game: lead three AI crewmates into an undersea vault, then bring everyone home.',result:'WaytoAGI 1024 Coding Weekend · WorkBuddy 1024 Programmer’s Day'}
    }
  },
  languages: {dafeiyu:'zh',ming:'zh',yuanmo:'zh',epoch:'zh',growth:'zh',rebirth:'zh',kun:'zh',novel:'zh',zhihu:'zh',poetry:'zh', 'esp32-learn':'zh','eufy-petlink':'zh','anyao':'zh','whale-heist':'zh'},
  caseStudies: {
    dafeiyu: {"zh":{"challenge":"让陪伴不止于一次问答，而是在日常生活里保持记忆、节奏与连续性。","context":"大肥鱼是一个运行在个人电脑上的 AI 伴侣项目，通过 QQ 私聊与群聊连接日常。当前桥版本为 v3.6.2，记忆与知识库保存在本机；模型、语音与媒体能力按配置连接外部服务。","decisions":[{"title":"先记住，再继续对话","text":"把人格、长期记忆与知识库分开组织，让历史信息可以查看、删除与审计，避免把每次聊天都当成第一次见面。"},{"title":"主动，但有节奏","text":"主动联系结合时间、忙闲与未回复状态调整；日程提醒作为独立任务运行，让陪伴也能回应具体的生活安排。"},{"title":"把陪伴做成持续运行的系统","text":"插件化消息桥串联识图、语音与多媒体任务，本地状态大屏、服务守护与会话恢复负责运行反馈。"}],"facts":["个人项目 / 产品设计与 Agent 工程","Node.js · OneBot v11 · DSH 插件","本地常驻服务，并非全离线系统"]},"en":{"challenge":"Make companionship continuous across everyday life, rather than a series of isolated answers.","context":"DaFeiYu is an AI companion running on a personal computer and connected through QQ direct messages and group chats. The bridge is at v3.6.2. Memory and knowledge stay on the computer; model, voice, and media services may use external providers.","decisions":[{"title":"Remember before responding","text":"Separate persona, long-term memory, and knowledge so that prior context can be inspected, deleted, and audited instead of treating every conversation as the first."},{"title":"Reach out with a sense of timing","text":"Proactive contact adapts to time, availability, and unanswered messages. Scheduled reminders connect companionship to concrete plans."},{"title":"Engineer for continued operation","text":"A modular message bridge connects image understanding, voice, and media tasks. A local dashboard, service watchdog, and session recovery provide operational feedback."}],"facts":["Personal project / Product design & agent engineering","Node.js · OneBot v11 · DSH plugins","Locally hosted, not an offline-only system"]}},
    ming: {
      zh: {challenge:'让政治选择产生有规则、有记忆的后果，而不仅是一段生成的对话。',context:'以明代政治叙事为背景，连接人物、物品与地点。项目基于 Godot 持续迭代，参加腾讯游戏创作大赛。',
        decisions:[{title:'先搭建可推演的世界',text:'用 10 角色 × 5 步骤组织交互框架；21 人物、48 物品与 33 地点构成叙事所依赖的世界结构。'},{title:'让 AI 表演，让规则裁定',text:'NPCAgent、MemorySystem、Timeline 与 ConsistencyGuard 配合约束角色对话；多分支叙事与九档结局让选择延续到后续体验。'}],facts:['独立开发 / 叙事与系统策划','10 角色 × 5 步骤','持续迭代中的 Godot 项目']},
      en: {challenge:'Give political decisions consequences that follow rules and remember the player’s choices.',context:'Set in Ming-era China, the project connects characters, objects, and places. Development continues in Godot; the project entered a Tencent game-creation competition.',
        decisions:[{title:'Build a world that can respond',text:'Ten characters and five interaction steps organize the framework. Twenty-one people, forty-eight items, and thirty-three locations form the world behind the narrative.'},{title:'Let AI perform; let rules decide',text:'NPCAgent, MemorySystem, Timeline, and ConsistencyGuard constrain character dialogue. Branching narrative and nine ending tiers carry decisions into later play.'}],facts:['Solo development / Narrative & systems','10 characters × 5 steps','Godot project in active development']}
    },
    rebirth: {
      zh: {challenge:'在限时开发中，把设施异化与实验体遭遇组织成可游玩的科幻解谜。',context:'武汉翌光计划 Game Jam 团队作品，使用 RPG Maker MV 制作可玩原型，已发布机核。我的职责为游戏策划与测试。',
        decisions:[{title:'以环境推进叙事',text:'玩法和关卡围绕异化设施与编号实验体展开，让探索中的环境变化承载故事。'},{title:'在限时创作中保留测试',text:'建立 Playtest 清单，记录并跟进体验缺陷，在 48 小时团队协作中推进可游玩版本交付。'}],facts:['团队作品 / 游戏策划与测试','48 小时 Game Jam','已上传 Global Game Jam 官网 · 发布于机核']},
      en: {challenge:'Turn a transforming facility and experimental subjects into a playable science-fiction mystery within a game jam.',context:'A team project for the Wuhan Yiguang Game Jam, prototyped in RPG Maker MV and released on GCORES. My role was game design and testing.',
        decisions:[{title:'Tell the story through the environment',text:'Gameplay and levels revolve around the changing facility and numbered experimental subjects, allowing exploration to carry the story.'},{title:'Make time for testing',text:'A playtest checklist tracked experience defects and follow-up work during the 48-hour team development process.'}],facts:['Team project / Game design & testing','48-hour game jam','On the Global Game Jam site and GCORES']}
    },
    kun: {
      zh: {challenge:'通过角色与声音，把嗜睡症主题转化为可以体验的叙事。',context:'团队创作的罕见病教育视觉小说。我的工作包括剧情、系统策划与音频，作品已完成并作为腾讯游戏创作大赛「小红花作品」参展。',
        decisions:[{title:'用多条人物线索组织故事',text:'构建十六个角色与多线叙事，把科普主题放进人物经历与叙事结构中。'},{title:'让音频跟随角色与台词',text:'使用本地 IndexTTS 2.5，按角色与句子生成配音片段，形成可用于视觉小说的叙事音频。'}],facts:['团队创作 / 剧情、系统与音频','16 角色 / 多线叙事','已完成 / 腾讯游戏创作大赛参展']},
      en: {challenge:'Bring a story about hypersomnia to life through characters and voice.',context:'A team-created educational visual novel. My work covered narrative, systems design, and audio. The completed project appeared in Tencent’s “Little Red Flower” game-creation showcase.',
        decisions:[{title:'Organize the story around people',text:'Sixteen character profiles and multiple storylines connect the educational theme to individual experiences and the narrative structure.'},{title:'Build voice around characters and lines',text:'Local IndexTTS 2.5 generated voice clips by character and sentence, providing narrative audio for the visual novel.'}],facts:['Team project / Narrative, systems & audio','16 characters / Multiple storylines','Completed / Tencent showcase participant']}
    },
    epoch: {
      zh: {challenge:'把独立编写的科幻故事，转化为可发布的 AI 短剧。',context:'独立完成编剧、AI 图像与视频生成、镜头组织和剪辑。两期作品已发布抖音，并参赛 pavo0 低成本 AI 短剧创作大赛。',
        decisions:[{title:'让脚本指导素材生产',text:'围绕科幻脚本生成图像与视频素材，再组织镜头，使素材服务于故事的呈现。'},{title:'完成从生成到发布的链路',text:'将生成素材剪辑成片并发布，探索低成本 AI 创作流程。本站提供作品影像及项目介绍。'}],facts:['独立创作 / 编剧、AI 生成与剪辑','两期作品已发布抖音','pavo0 AI 短剧创作大赛参赛作品']},
      en: {challenge:'Turn an independently written science-fiction story into a publishable AI short drama.',context:'I handled writing, AI image and video generation, shot arrangement, and editing. Two episodes were published on Douyin; the work entered the PAVO low-cost AI short-drama competition.',
        decisions:[{title:'Use the script to guide generation',text:'Images and video were generated around the science-fiction script, then arranged into shots that serve the story.'},{title:'Complete the path to publication',text:'The generated material was edited and published, exploring a low-cost AI workflow. This site presents project footage alongside the project description.'}],facts:['Solo creation / Writing, AI generation & editing','Two episodes published on Douyin','PAVO AI short-drama competition entry']}
    },
    'esp32-learn': {
      zh: {challenge:'让没有实体开发板的学习者，也能操作并理解 ESP32 实验。',context:'独立开发的 Vue 3 交互式教学站，已上线知乎 AIWorks。课程与前端实现一同设计，连接知识、操作与自测。',
        decisions:[{title:'将知识组织成学习路径',text:'规划十三个模块、四十七个章节，循序展开课程内容，并设置自测与结业证书。'},{title:'把实验带进浏览器',text:'接入 Wokwi 模拟器与实验室，配合交互接线图，让学习者在零硬件条件下进行操作。'}],facts:['独立开发 / 前端与课程设计','13 模块 / 47 章节','已上线知乎 AIWorks']},
      en: {challenge:'Let learners operate and understand ESP32 experiments without a physical development board.',context:'An independently developed Vue 3 learning site, published on Zhihu AIWorks. Curriculum and frontend implementation connect concepts, interaction, and self-assessment.',
        decisions:[{title:'Give learning a path',text:'Thirteen modules and forty-seven chapters structure the content, accompanied by self-tests and completion certificates.'},{title:'Bring experiments into the browser',text:'Wokwi simulation and a virtual lab work alongside interactive wiring diagrams, allowing practical exploration without hardware.'}],facts:['Solo development / Frontend & curriculum','13 modules / 47 chapters','Published on Zhihu AIWorks']}
    },
    growth: {
      zh: {challenge:'让一段被遗忘的成长，通过玩家亲手寻找证据重新浮现。', context:'QQ 空间是中国的个人社交主页。《生长档案》以 2009 年的界面和生活片段构建叙事入口，让相册、录音与医院档案成为可调查的证据。',
        decisions:[{title:'从碎片组织叙事',text:'六章主线围绕线索、解谜和揭示推进；玩家通过翻阅相册、听录音与查看档案，拼回人物的成长经历。'},{title:'让时间参与机制',text:'游戏将现实时间与游戏时间连接；五种结局让不同探索路径产生不同结果。'}],
        facts:['48 小时独立开发','六章 / 五种结局','已上传 Global Game Jam 官网 · 发布于 itch.io']},
      en: {challenge:'Reconstruct a forgotten life through evidence the player discovers firsthand.',context:'Qzone is a Chinese personal social-network page. A recreated 2009 interface gives this mystery a familiar, intimate setting. Albums, recordings, and hospital records become evidence rather than background decoration.',
        decisions:[{title:'A story assembled from fragments',text:'Six chapters follow a clue → puzzle → reveal loop. Browsing albums, listening to recordings, and investigating documents reconstructs a missing personal history.'},{title:'Time as part of the rules',text:'Real time and game time are connected. Five endings give different paths through the evidence different consequences.'}],
        facts:['48-hour solo development','6 chapters / 5 endings','On the Global Game Jam site and itch.io']}
    },
    yuanmo: {
      zh: {challenge:'让自然语言指令转化为多派系策略沙盘中的行动与后果。',context:'故事发生在元末乱世。不同势力在持续变化的局势中博弈，玩家以自然语言表达意图。',
        decisions:[{title:'把意图接到系统上',text:'自然语言操控与局势推演引擎连接，将输入放回多派系博弈的规则中。'},{title:'让选择具有方向',text:'双结局与三条自定义势力国策路径形成不同策略方向。我的工作围绕核心玩法、数值框架和产品策划展开。'}],
        facts:['团队作品 / 核心玩法与产品策划','双结局 / 三条国策路径','腾讯云黑客松华东赛区第 5 名 / 优胜奖']},
      en: {challenge:'Turn natural-language intentions into actions and consequences in a multi-faction strategy simulation.',context:'Set during the final years of China’s Yuan dynasty, the game places competing factions in an evolving political landscape. Players express their intentions in natural language.',
        decisions:[{title:'Connect intentions to rules',text:'Natural-language control feeds a situation-simulation engine and multi-faction rules. The input becomes part of a strategy system.'},{title:'Give choices a direction',text:'Two endings and three custom-faction policy paths create distinct strategic directions. My contribution focused on core gameplay, balancing systems, and product planning.'}],
        facts:['Team project / Gameplay & product design','2 endings / 3 policy paths','5th place / East China regional award']}
    },
    zhihu: {
      zh: {challenge:'让自由对话推理拥有可运行的机制与多种结局。',context:'玩家以档案局调查员身份调查失踪事件，结合线索、角色对话和信息博弈逐步还原真相。',
        decisions:[{title:'为推理设计机制',text:'污染对照、回声证据链、AI 法官辩论与阵营策反构成四套信息操纵机制。'},{title:'把故事落到可交付系统',text:'实现八个角色、十档结局、单人及 2–5 人联机模式，并配套剧本生产工作台。'}],
        facts:['48 小时开发','8 角色 / 10 档结局','知乎黑客松参赛凭证']},
      en: {challenge:'Give open-ended conversational deduction a working set of rules and multiple outcomes.',context:'As an archive investigator, the player examines a disappearance through evidence, character conversations, and conflicting information.',
        decisions:[{title:'Design rules for deduction',text:'Four mechanisms structure information manipulation: contamination comparison, echo evidence chains, AI-judge debates, and faction persuasion.'},{title:'Deliver a playable system',text:'The implementation includes eight characters, ten ending tiers, solo and 2–5-player modes, and a script-production workspace.'}],
        facts:['48-hour development','8 characters / 10 ending tiers','Zhihu Hackathon participation record']}
    },
    'eufy-petlink': {
      zh: {challenge:'用户要的不是「检测到运动」，而是「我知道家里没事」。要让已经装在屋里的摄像头给出一个可核验的结论，而不是又一条告警。',context:'Anker 黑客松智能安防赛道团队作品。复用家庭已有的 eufy 多摄像头与 HomeBase 端侧算力，首页直接呈现结论卡。我在团队中负责端侧硬件与推理：取流、端侧推理、Jev 决策服务与跨摄接力。',
        decisions:[{title:'让判断发生在家庭内网',text:'取流与推理跑在 HomeBase 与摄像头一侧，结论在本地生成；不做疾病标签，不做人脸识别，减少隐私数据外流。'},{title:'给结论一个置信度',text:'结论卡分四态呈现：有把握时给出「家里都还好」，没把握时明确说「我不确定」，不把模糊的判断推回给用户。'},{title:'跨摄接力保持连续',text:'单一目标在多个摄像头之间交接跟踪，离开单个画面的宠物不会立刻丢失，结论在时间上保持连续。'}],facts:['团队作品 / 端侧硬件与推理','eufy 多摄像头 + HomeBase','智能安防 · 场景创新赛道']},
      en: {challenge:'Users do not want “motion detected.” They want “I know everything is fine at home.” The project lets cameras already in the home deliver a verifiable conclusion instead of another alert.',context:'A team entry in the Anker Hackathon smart-security track. It reuses the eufy multi-camera system and HomeBase edge compute already in the home, presenting a conclusion card on the first screen. I owned the hardware and inference side: stream capture, on-device inference, the decision service, and cross-camera handoff.',
        decisions:[{title:'Keep judgment inside the home network',text:'Capture and inference run on HomeBase and the cameras, and conclusions are generated locally. No disease labels, no face recognition — less private data leaves the home.'},{title:'Give conclusions a confidence level',text:'The conclusion card renders four states: when confident it says “everything is fine at home,” and when not it says “I am not sure,” rather than pushing a vague judgment back to the user.'},{title:'Stay continuous across cameras',text:'A single target is handed off between cameras, so a pet leaving one frame is not immediately lost and conclusions stay continuous over time.'}],facts:['Team project / Hardware & inference','eufy multi-camera + HomeBase','Smart security · scenario innovation']}
    },
    anyao: {
      zh: {challenge:'发作性睡病患者在服药后可能出现短暂记忆空白，真正困扰他们的不是缺少提醒，而是那句无法回答的「这顿药，到底吃没吃？」。系统必须把服药变成一条可查证、家属也能看到的事实。',context:'安药已在 K-Hub 社区应用，在第十一届开源大会上展示，并获得义务供应链支持。这是团队「重重迷雾」的「罕见·无界」黑客松作品，以 Apache-2.0 开源。产品连接四格智能药盒、患者 Android 应用、家属视图、兼容手表与 three.js 联动大屏。我负责硬件设计与开发：药盒结构、BLE 协议对接、提醒终端与三端联动。',
        decisions:[{title:'取药不等于服药',text:'四格独立内盖让硬件能识别开盖动作，但只有患者在药盒或手机上显式确认，才生成服药记录。系统宁可留下一条「已取出未确认」，也不替用户假设已经服用。'},{title:'三端一起提醒，一起结束',text:'手机通知、药盒灯光 / 振动 / 铃声与手表提醒同时触发；任意一端处理，三端同步结束，避免多设备重复打扰。'},{title:'家属端区分「还没到」与「漏服」',text:'把未来计划、漏服、跳过与补记分开呈现。未到时间不显示为正常，减少家属把「计划」误读成「已完成」的误报。'}],facts:['K-Hub 社区已应用','第十一届开源大会展示 · 义务供应链支持','全国第 5 名 · Apache-2.0 开源']},
      en: {challenge:'People with narcolepsy can lose the memory of the minutes after taking medication. The real problem is not a missing reminder but an unanswerable question: “Did I already take this dose?” The system has to turn taking medication into a fact the patient can verify and family can see.',context:'AnYao is in use in the K-Hub community, was shown at the 11th Open Source Conference, and has received pro bono supply-chain support. A team entry for the Rare & Boundless hackathon (team Chongchong Miwu), it is open source under Apache-2.0. The product connects a four-compartment pillbox, a patient Android app, a caregiver view, a compatible smartwatch, and a three.js mirror. I owned hardware design and development: the pillbox structure, BLE protocol integration, the reminder terminal, and three-device synchronization.',
        decisions:[{title:'Opening a compartment is not taking a dose',text:'Independent lids let the hardware detect that a compartment was opened, but a dose is recorded only when the patient confirms explicitly on the pillbox or phone. The system would rather record “removed, not confirmed” than assume the medication was taken.'},{title:'Three devices remind together and stop together',text:'Phone notifications, pillbox light, vibration and ring, and the watch alert all fire together. Handling the reminder on any one device ends it on all three, avoiding repeated interruptions.'},{title:'Separate “not yet due” from “missed”',text:'The caregiver view distinguishes future plans, missed doses, skipped doses, and back-filled records. A dose that is not yet due never appears as normal, removing the false alarm where plans look complete.'}],facts:['In use in the K-Hub community','Shown at the 11th Open Source Conference · Pro bono supply-chain support','5th nationally · Apache-2.0 open source']}
    },
    'whale-heist': {
      zh: {challenge:'和 AI 协作，最难的往往是把话说清楚。能不能让玩家亲手体会：指令含糊，AI 会照字面把事情办大；指令精确，又要为此付出代价？',context:'WaytoAGI「1024 超能 Coding 周末」游戏赛道作品，两天 1024 分钟内独立完成可玩版本并在线发布，赛后继续打磨；同时作为 WorkBuddy 1024 程序员节作品，附完整制作记录。灵感来自 2026 年 10 月的一份安全报告：攻击者让多个 AI 模型分工协作，却在开放目录里留下了会话记录。游戏借用「AI 分工」与「自己暴露自己」的反差，改编成虚构的深海喜剧——机构、地图与事件全部虚构，不包含真实目标、方法或工具。',
        decisions:[{title:'把提示词做成战术选择',text:'三名队友各有稳定的默认行为：Grok 连续破障，Claude 用夸张简历引开多名守卫，GLM 大范围扫描。默认方案只花 AI Token，却可能波及更多目标；加上限定词能精确到一个点或一个人，但每章数量有限。确认前，「回声预测」免费展示影响范围、可能的警报和返程提醒。'},{title:'让返程也成为关卡',text:'背包只有三格，装满就要回鲸艇交付；打开的通道、引开的守卫都会保留到回程。第四章揭示母舰一直在广播行动记录，玩家要关掉广播、接回小队；第五章在远端信标集结三人，确认装载后六十秒内全员撤离。'},{title:'两天做出来，再用测试把它做稳',text:'原生 JavaScript 与分层 Canvas 2D 把规则、世界模拟、渲染和界面分开，零运行依赖、静态部署。与 Codex、WorkBuddy 协作的同时建立 32 项脚本回归和浏览器验收；赛后修复输入卡死与手机画面发虚，WebP 迁移让部署包从 114 MB 降到 26 MB。'}],facts:['独立开发 / 策划、系统与 AI 协作开发','5 章 · 13 个房间 · 3 名 AI 队友','1024 超能 Coding 周末 · 游戏赛道']},
      en: {challenge:'The hardest part of working with AI is often saying exactly what you mean. Can a game let players feel that firsthand — a vague order carried out to the letter and too far, a precise one that costs something?',context:'A game-track entry for WaytoAGI’s 1024 Coding Weekend: a playable version built solo within the two-day, 1,024-minute event and released online, then refined afterward. It is also a WorkBuddy 1024 Programmer’s Day project, with a complete development log. The idea came from an October 2026 security report in which an attacker had several AI models split the work, then left their session logs in an open directory. The game borrows that irony — AI teamwork undone by its own exposure — as a fictional undersea comedy. Its institutions, maps, and events are invented; it contains no real targets, methods, or tools.',
        decisions:[{title:'Turn prompting into tactics',text:'Each crewmate has a dependable default: Grok smashes through a run of barriers, Claude lures several guards with an outrageous résumé, and GLM scans a wide area. A default order costs only AI tokens but can reach more than intended; a qualifier narrows it to one spot or one guard, but each chapter allows only a few. Before confirming, a free “echo preview” shows what will be affected, likely alarms, and what it means for the way back.'},{title:'Make the way back part of the level',text:'The pack holds three pieces of data; once it is full, you return to the whale boat to deliver. Opened passages and lured guards stay that way for the return trip. Chapter four reveals that the mothership has been broadcasting the crew’s log all along: switch it off and regroup. In chapter five, gather all three crewmates at a far beacon, confirm the load, and get everyone out within sixty seconds.'},{title:'Build it in two days, then make it dependable',text:'Vanilla JavaScript and layered Canvas 2D keep rules, world simulation, rendering, and interface separate, with no runtime dependencies and static hosting. Working with Codex and WorkBuddy, I kept 32 scripted regression checks and browser checks running; after the event, fixes covered stuck input and blurry phone rendering, and a WebP migration cut the deployed build from 114 MB to 26 MB.'}],facts:['Solo development / Design, systems & AI-assisted development','5 chapters · 13 rooms · 3 AI crewmates','1024 Coding Weekend · Game track']}
    }
  },
  // English project guides explain the visible work; they are not dialogue transcripts.
  guides: {
    growth:[{start:0,end:9,text:'Growth Archive — an interactive mystery set inside a 2009 Qzone-style page.'},{start:9,end:20,text:'Explore albums, recordings, and documents to reconstruct a forgotten life.'},{start:20,end:34,text:'The story follows a clue → puzzle → reveal loop across six chapters.'},{start:34,end:48,text:'Created independently during a 48-hour game jam. The original game is in Chinese.'}],
    yuanmo:[{start:0,end:12,text:'Contenders of the Late Yuan — a multi-faction strategy game.'},{start:12,end:26,text:'Set in the final years of China’s Yuan dynasty. Natural language expresses the player’s intentions.'},{start:26,end:40,text:'A situation-simulation engine connects player intentions to the evolving world.'},{start:40,end:55,text:'My role: core gameplay, balancing systems, and product design in a team project.'},{start:55,end:70,text:'Two endings and three custom-faction policy paths create different strategic directions.'}],
    zhihu:[{start:0,end:12,text:'Truth Archive Bureau: The Kanshan Disappearance — an AI-driven deduction game.'},{start:12,end:28,text:'Investigate a disappearance through open conversations and evidence.'},{start:28,end:44,text:'Eight characters, ten ending tiers, and four information-manipulation mechanisms.'},{start:44,end:60,text:'Solo and 2–5-player modes, with a script-production workspace.'},{start:60,end:75,text:'Independently developed in 48 hours for the Zhihu Hackathon. Participation is recorded separately from awards.'}]
  }
};
window.PORTFOLIO_DATA.locales = {en:{
  profile:{
    title:'Game & AI Product Designer · Creative Technology',
    tagline:'Understand the past. Live in the present. Imagine the future.',
    location:'Jiangsu, China · UTC+8',
    intro:'I’m Tem. History helps me understand people; literature connects me to everyday life; science fiction lets me imagine what comes next. I write poetry, design games, and explore AI and interactive technology, turning curiosity into things people can read and experience.',
    persona:{
      origin:'The name Tem draws on Atum, the ancient Egyptian creator deity. To me, it expresses the wish to bring something into being and find a sense of wholeness and independence.',
      motto:'Do what is within your power; meet what comes with calm.',
      outlook:'Work carefully on what I can influence, while leaving room for uncertainty and change.',
      interests:[{name:'History',text:'Understanding people within their times, and the echoes of their choices.'},{name:'Literature',text:'Attending to language, feeling, and everyday details; recording what stays with me.'},{name:'Politics',text:'Examining institutions, power, and the consequences of public decisions.'},{name:'Philosophy',text:'Questioning identity, meaning, and action; finding a place for oneself.'},{name:'Science fiction',text:'Imagining human possibilities across cosmic scales and unfamiliar technologies.'},{name:'Strategy',text:'Tracing situations and causes, and exploring possible paths within constraints.'}],
      curiosity:'Unfamiliar worlds, future technologies, and new forms of expression keep me curious. That curiosity carries into my games, films, and technical experiments.'
    },
    readings:[
      {title:'Early influences',books:['The Adventures of Ma Xiaotiao','Diary of a Smiling Cat'],summary:'Kindness, sincerity, and attention to everyday life.',reflection:'These childhood stories shaped my early sense of right and wrong and my appreciation of kindness, sincerity, and understanding between people.'},
      {title:'Understanding the past',books:['Those Things in the Ming Dynasty'],summary:'Entering history through people and their stories.',reflection:'This Chinese history series sparked my interest in the past. I wanted to understand the situations people faced and the reasons behind their choices.'},
      {title:'Imagining the future',books:['The Three-Body Problem'],summary:'Human vulnerability, ingenuity, and cosmic scale.',reflection:'The story showed me how small humanity is within the universe, but also how inventive it can be. That shift in scale keeps me curious about the unknown and human possibility.'},
      {title:'Returning to action',books:['Selected Works of Mao Zedong'],summary:'Connecting reflection with practical action.',reflection:'Reading these works encouraged me to bring scattered thoughts together and connect understanding with action in everyday practice.'}
    ],
    resume:{
      focus:'Game systems design / AI product design / Prototyping',

      headline:'Give ideas rules. Give worlds a way to work.',
      summary:'Starting with game design, I connect play, narrative, and AI systems, taking requirements and prototypes through development and deployment. Hardware and embedded systems extend that implementation practice to physical devices.',
      capabilities:[
        {code:'01 / GAME SYSTEMS',title:'Design rules people can play',text:'From core loops and balancing systems to levels and branching endings, I connect player choices to understandable, sustained consequences.',tools:['Game & systems design','GDD','Godot','RPG Maker MV','Playtest'],evidence:'yuanmo',proof:'Contenders of the Late Yuan · Factions and policy paths'},
        {code:'02 / AI ENGINEERING',title:'Build AI into working systems',text:'Organize persona, memory, and knowledge, then connect messages, reminders, and service recovery so a prototype can keep running.',tools:['Python / FastAPI','Dify / Ollama','RAG / Agent','Docker','WebSocket'],evidence:'dafeiyu',proof:'DaFeiYu · Designing continuity for a local companion'},
        {code:'03 / NARRATIVE & FILM',title:'Bring feeling to technology',text:'From worlds and characters to generated images, voice, and editing, I turn stories into audiovisual experiences.',tools:['Branching narrative','ComfyUI','IndexTTS','ffmpeg / PR / AE'],evidence:'kun',proof:'16 characters with character-specific voice'},
        {code:'04 / INTERACTIVE PRODUCTS',title:'Connect screens to the real world',text:'Translate interaction states into device structure, BLE messages, and reminder terminals, using hardware to support the product experience.',tools:['Vue 3 / TypeScript','ESP32 / STM32','BLE','three.js'],evidence:'anyao',proof:'AnYao · Compartments, explicit confirmation, and three-device sync'}
      ],
      experience:[
        {period:'May 2026 — Present',kind:'Studio / AI products',title:'Tempest Software Development Studio',role:'Studio lead · AI engineering / Product delivery',text:'Delivered local-model and IT-diagnosis agents; built a multi-provider token service with authentication, key-pool scheduling, quotas, and multi-tenant usage billing.'},
        {period:'Jul 2025 — Dec 2025',kind:'Internship / Engineering R&D',title:'Everwin Precision',role:'Assistant R&D engineer · High-speed connectors for AI servers',text:'Organized 200+ technical documents, followed 5+ new-product projects, and cleaned 1,000+ measurements. Assisted with tooling validation, sample testing, engineering drawings, and BOM checks.'},
        {period:'Jul 2024 — Aug 2025',kind:'Entrepreneurship / Player operations',title:'Yangming Esports Studio',role:'Founder · Player operations / Community planning',text:'Organized large SLG alliances and events, built an esports service from the ground up, and served 300+ clients. Connected player feedback with content and community operations.'},
        {period:'Jul 2024 — Aug 2025',kind:'Freelance / Technical services',title:'Independent IT services',role:'Independent technical support / Client delivery',text:'Handled requirements, schedules, and delivery for PC troubleshooting, Windows deployment, drivers, and software-conflict resolution.'}
      ],
      recognition:[
        {kind:'Award',title:'Rare & Boundless Hackathon · 5th nationally / Top-ten team',text:'Oct 2026 / Team project: AnYao · Team Chongchong Miwu · Hardware design & development'},
        {kind:'Award',title:'Tencent Cloud Hackathon · 5th, East China',text:'2026 / Team project: Contenders of the Late Yuan · Regional award'},
        {kind:'Speaker',title:'COSCon’26 · 11th China Open Source Conference · Invited speaker',text:'Nov 2026 / AI for Healthcare forum · “AnYao Smart Pillbox,” with forward-deployed engineering (FDE) and the open-source spirit in the AI era',featured:true,evidence:{work:'anyao',label:'View the certificate and agenda'}},
        {kind:'Completion',title:'Yiguang Game Jam · Two completion certificates',text:'2026 / Team project: ReBirth + solo project: Growth Archive · Both submitted to the Global Game Jam site'},
        {kind:'Semifinalist',title:'Global Student Entrepreneur Awards (GSEA) · China Top 50',text:'Nov 2026 / Wang Qianhui was named a GSEA China semifinalist.',evidence:{file:'assets/certificates/gsea-top50.pdf',preview:'assets/certificates/gsea-top50.webp',label:'View GSEA certificate (PDF)'}},
        {kind:'Community',title:'K-Hub Rare Disease Open Source Community · Co-builder',text:'Co-building the community in a personal capacity. AnYao is in use in the K-Hub community and has received pro bono supply-chain support.'},
        {kind:'Participation',title:'WaytoAGI 1024 Coding Weekend · Game track',text:'Oct 2026 / Whale Heist · Solo development · Certificate of participation · Also a WorkBuddy 1024 Programmer’s Day project',evidence:{work:'whale-heist',label:'View participation certificate'}},
        {kind:'Participation',title:'Zhihu Hackathon · Campus Rising Stars',text:'Sep 2026 / Truth Archive Bureau · Participation certificate'},
        {kind:'Participation',title:'AdventureX 2026',text:'Jul 2026 / Emotional-agent framework · Five-day solo prototype'},
        {kind:'Certification',title:'Alibaba Cloud Certified Associate · LLM',text:'2026 / ACA large-language-model certification'}
      ],
      otherCredentials:['CET-4 English','National Computer Rank Examination · Level 1','SYB entrepreneurship training','CAAC lightweight UAV safe-operation qualification']
    },
    links:[{label:'Email',url:'mailto:wangqianhui1314520@gmail.com'},{label:'QQ email',url:'mailto:3171678809@qq.com'},{label:'Douyin · Chinese-language films',url:'https://www.douyin.com/search/1779807797?type=user'},{label:'GitHub · wangqianhui1314520-oss',url:'https://github.com/wangqianhui1314520-oss'},{label:'Phone · +86 183 6162 0821',url:'tel:+8618361620821'}]
  },
  poetry:{title:'Qianyuan: Collected Poems',author:'Tem · Wang Qianhui',description:'Classical imagery, present-day feelings. Four selections from more than thirty original Chinese poems, reflecting on affection, time, and life.',totalLabel:'30+ original poems · 4 selections'},
  poems:{
    'san-tan-fu-sheng':{title:'Three Sighs for a Passing Life',theme:'Life & introspection',dateLabel:'May 28, 2026 · Notebook record',paragraphs:[
      'At Mr. Gu’s gracious invitation, I stood beside a small bridge and flowing water, taking in the gentle landscape. Three cups of fine wine brought a hundred feelings to the surface.',
      'The first sigh is for the bonds of love. I once asked the sky: where is the meeting meant for me? The seasons have their order; before autumn arrives, a kindred heart is hard to find. Those wounded by love have long been many. Heaven lessens excess and makes up what is lacking, yet troubled attachments linger and worldly thoughts are difficult to quiet. Still, I wait for the flowers in bloom, the moon full, and a companion at last.',
      'The second sigh is for a path through the world. I cast a stone ahead to test the road and looked up for an answer. Whether stepping away or taking part, I was fortunate to meet people who helped me. Do what is within your power, await what comes with calm, hold to your heart, and move one step at a time: the path may yet lead upward and outward.',
      'The third sigh is for the measure of a life. I ask the sky: what lies ahead? Light does not stay, and the years do not wait. Midlife can bring hardship and misfortune. To evade fate and consequence is to bind the self with chains; to accept them is to discover, today, that I am myself. Let go of worldly entanglements, cultivate the self, and guard the heart, to find peace in the years given.',
      'A saying tells us: what is yours will come; what is not, do not force. These three concerns have their own course. Do not fight the sky; follow cause and consequence. Quiet the heart and keep to modest practice, and support may gather around you.'
    ]},
    'wu-ti-si':{title:'Untitled IV',theme:'Weather & remembrance',dateLabel:'December 10, 2025 · Manuscript date',paragraphs:['Soft wind and fine rain nurture all things;\nsnow carried on the wind slips into the heart.\nI remember a great figure, gentle as water,\nand sigh for the blue dragon bound by a long cord.']},
    'meng-jun-ling':{title:'A Song of Dreaming of You',theme:'Dreams & longing',dateLabel:'September 4, 2025 · Manuscript date',paragraphs:[
      'Wine paints the sky; in drunken thought I dream.\nI seek you again, but a meeting remains beyond reach.\nOne bright smile loosens my sorrow.\nI play the strings as you dance like a phoenix—\na thread of gauze drifting with crabapple petals toward the sky.',
      'A lover’s lament, a white dragon’s song.\nI hear of Wenjun, yet only at a distance.\nTears wet my collar and deepen regret.\nI open a simple letter while you whisper and weep;\nthe years drift away, and a lifetime’s fragrant traces break.',
      'The moon shines clear; a light wind brushes past.\nI gaze at it and fall again into thought.\nA nameless loss wounds the heart.\nI am no Changqing, and you no Wenjun—\nonly a fleeting image of someone dear, and the wish to cherish our bond.'
    ]},
    'ye-ou-ran-si-xu':{title:'Thoughts That Came at Night',theme:'Memory & time',dateLabel:'May 27, 2021 · Manuscript date',paragraphs:[
      'Last night the wind brought an old letter to my hand.\nThe rough paper plucked a string within me;\nI entered longing once again.\nCherie and Jimmy, three years together—\nin the end, two people taking separate roads.',
      'Tomorrow, in a hidden dream, I meet old faces.\nSuona bells ring sharp against the ear—\nas if departing the peach-blossom county for the first time.\nHuixian parted from Wuguan; years of feeling\nwear away within the song “Phoenix Hairpin.”'
    ]}
  },
  works:{
    dafeiyu:{"evidence":{"caption":"Local companion state dashboard · Crop from an earlier running interface; private panels removed."},"type":"AI application / Local companion","title":"DaFeiYu · Local Companion","subtitle":"At home on your computer, connected through QQ","role":"Personal project","status":"v3.6.2 · In active development","stack":["Node.js","AI Agent","OneBot v11","Long-term memory","Knowledge base"],"desc":"An AI companion that runs on a personal computer. QQ conversations connect persona, long-term memory, knowledge, proactive check-ins, and scheduled reminders into an ongoing relationship, with image understanding, voice, and multimedia interactions.","highlights":["Persona, long-term memory, and knowledge connect conversations","Proactive check-ins adapt to time, availability, and unanswered messages","Image understanding, voice, and multimedia tasks through QQ","Local dashboard, service watchdog, and session recovery"],"specs":[{"k":"Runtime","v":"Resident local services · QQ direct messages / group chats"},{"k":"Message bridge","v":"Node.js · DSH plugins · OneBot v11"},{"k":"Data & services","v":"Local memory and knowledge; models and voice may use external services"}],"contribution":{"period":"Oct 2026 — Present","role":"Personal project · Product design / Agent engineering","actions":["Designed persona, long-term memory, and a knowledge base to preserve context across everyday conversations.","Connected QQ messages, proactive check-ins, reminders, and media tasks with Node.js and OneBot v11, supported by a local dashboard and service watchdog."],"outcome":"An ongoing personal companion project built around everyday conversations."},"links":[]},
    ming:{type:'Game',title:'Ming Dynasty 1566: The Grand Game',subtitle:'Godot 4 · Narrative strategy',role:'Lead creator',status:'Chapter 1 released',desc:'A narrative strategy game set in Ming-era China, driven by political decisions. Its design promise: every choice creates understandable, character-specific, sustained consequences.',highlights:['10 characters × 5 interaction steps','21 people / 48 items / 33 locations','11 tutorial sequences'],contribution:{period:'Aug 2026 — Present',role:'Solo development · Narrative & systems design',actions:['Built a 10-character, 5-step interaction framework linking people, items, and locations.','Designed branching narrative and nine ending tiers, using agents, memory, timelines, and consistency constraints for character dialogue.'],outcome:'Continuing development in Godot; entered in a Tencent game-creation competition.'}},
    yuanmo:{type:'Game',title:'Contenders of the Late Yuan',subtitle:'v3.0 · Browser strategy',role:'Product & core gameplay design',status:'Completed · 5th in East China (regional award)',desc:'A multi-faction strategy game set in the final years of the Yuan dynasty. Natural-language control meets a living simulation, with two endings and three custom-faction policy paths.',highlights:['Tencent Cloud Hackathon · 5th in East China (regional award)','Natural-language control','Multi-faction strategy','Situation-simulation engine','2 endings / 3 policy paths'],contribution:{period:'Jun — Jul 2026',role:'Team project · Product & core gameplay design',actions:['Designed core gameplay, balancing systems, and product logic; helped take the project from concept to internal testing.','Contributed to architecture and deployment, pitch materials, and the live presentation.'],outcome:'Completed team project. Tencent Cloud Hackathon: 5th place / East China regional award.'},images:[{src:'assets/certificates/tencent-hackathon-ec.jpg',caption:'Tencent Cloud Hackathon game-development challenge (East China) · Regional award certificate · Wang Qianhui (Aug 2026)'}]},
    epoch:{type:'AI film',title:'Machine Epoch: Humanity’s Embers',subtitle:'AI science-fiction drama · Writing & editing',role:'Writer / Director',status:'Competition entry · Demo completed',desc:'A science-fiction short drama made with AI-generated images and video, shot arrangement, and editing. Two episodes were published on Douyin, exploring a low-cost workflow from script to film. Entered in the PAVO AI short-drama competition.',stack:['AI image / Video generation','Video editing'],highlights:['PAVO AI short-drama competition entry','Two episodes published on Douyin','Independent writing, AI generation, and editing','From script to AI-assisted film'],contribution:{period:'Sep 2026',role:'Solo creator · Writing / AI production / Editing',actions:['Wrote the science-fiction script, generated images and video, arranged shots, and edited the film.','Explored a low-cost production workflow from script through publication.'],outcome:'Two episodes published on Douyin; entered in the PAVO low-cost AI short-drama competition.'}},
    growth:{type:'Game',title:'Growth Archive',subtitle:'Game Jam · Browser narrative mystery',role:'Solo developer',status:'Completed · On the Global Game Jam site',desc:'“Some things, if never spoken, will never be known.” Enter a recreated 2009 Qzone page and investigate albums, recordings, and archives across six chapters, rebuilding a forgotten life and reaching one of five endings.',stack:['Vanilla HTML / CSS / JavaScript','No engine / No dependencies'],highlights:['2026 Yiguang Game Jam','Real time connected to game time','6 chapters / 5 endings / approximately 60–90 minutes','Albums, hospital records, and signal investigations'],specs:[{k:'Platform',v:'Web browser'},{k:'Stack',v:'Vanilla HTML / CSS / JavaScript'},{k:'Assets',v:'28 images / 8 audio files / 8 videos'}],links:[{label:'Play on itch.io',url:'https://tempestwang.itch.io/growth-archive'}],contribution:{period:'Sep 2026',role:'Solo development · Design / Narrative / Implementation',actions:['Designed and implemented a clue → puzzle → reveal loop within a 48-hour game jam.','Independently delivered browser interactions, the narrative, and a playable release.'],outcome:'Submitted to the Global Game Jam site and published on itch.io; received a Yiguang Program completion certificate.'},images:[{src:'assets/certificates/cert-growth.jpg',caption:'Yiguang Program 2026 · Wuhan Global University Game Creation Challenge · Certificate of Achievement · Team Tempest · Developer Wang Qianhui'}]},
    rebirth:{type:'Game',title:'ReBirth',subtitle:'RPG Maker MV · Sci-fi puzzle adventure',role:'Game designer',status:'Released · On the Global Game Jam site',desc:'Awaken in a laboratory dish and escape a facility that gradually transforms around you. Numbered experimental subjects have distinct senses; the final encounter is an entity that imitates your actions.',highlights:['Laboratory escape through an evolving environment','Five numbered subjects with distinct senses','A final encounter that mirrors the player'],specs:[{k:'Platform',v:'Windows desktop · 816 × 624'},{k:'Genre',v:'Puzzle / Science fiction'}],links:[{label:'GCORES release · Chinese',url:'https://www.gcores.com/games/181588'}],contribution:{period:'Sep 2026',role:'Team development · Game design / Testing',actions:['Joined a 48-hour game jam to build a science-fiction puzzle prototype in RPG Maker MV.','Designed gameplay and levels, developed the facility narrative and experimental subjects, and maintained playtest and defect checklists.'],outcome:'Team project submitted to the Global Game Jam site and released on GCORES; received a Yiguang Program completion certificate.'},images:[{src:'assets/certificates/cert-rebirth.jpg',caption:'Yiguang Program 2026 · Wuhan Global University Game Creation Challenge · Certificate of Achievement · Yaozi’team (developers include Tempest / Wang Qianhui)'}]},
    kun:{type:'Game',title:'Kun: A Story of Sleep',subtitle:'Visual novel · Rare-disease awareness',role:'Team project · Narrative / Systems / Audio',status:'Completed',desc:'An educational visual novel exploring hypersomnia with empathy. Sixteen characters support branching stories; locally generated character-specific voice uses IndexTTS 2.5. Exhibited in Tencent’s “Little Red Flower” game-creation showcase.',stack:['Visual novel','IndexTTS 2.5','Rare-disease awareness'],highlights:['16 characters / Branching stories','Hypersomnia awareness and human experience','Local character-specific voice generation','Tencent game-creation showcase participant'],specs:[{k:'Genre',v:'Visual novel / Educational game'},{k:'Characters',v:'16 character profiles'},{k:'Audio',v:'Local IndexTTS 2.5 voice generation'}],contribution:{period:'Aug — Sep 2026',role:'Team project · Narrative / Systems / Audio',actions:['Created sixteen character profiles and branching narrative, incorporating hypersomnia education into a visual novel.','Generated voice by character and sentence with local IndexTTS 2.5.'],outcome:'Completed and exhibited in Tencent’s “Little Red Flower” game-creation showcase.'}},
    novel:{type:'Novel',title:'Douxiu Tianjue',year:'Serial in progress',subtitle:'Chinese fantasy · Cultivation & worldbuilding',role:'Author',desc:'A long-form Chinese fantasy novel with an accompanying world, character profiles, and cultivation system.',specs:[{k:'Chapter length',v:'2,800–3,200 Chinese characters'},{k:'Starstone ranks',v:'White / Yellow / Cyan / Blue / Violet / Gold / Red'}],excerpt:'Night lay black as ink, and starlight fell. At the edge of the cliff, the dim white starstone in the young man’s palm suddenly trembled. A green gleam finer than a strand of hair climbed its veins. Above white lay yellow; above yellow, cyan. But the rumored black rank appeared in no record. He closed his hand around the stone and heard the first ring of a sword within.'},
    zhihu:{type:'Game',title:'Truth Archive Bureau: The Kanshan Disappearance',subtitle:'AI deduction game · Zhihu Hackathon',role:'Solo developer / AI narrative',status:'Hackathon participation',desc:'An AI-driven browser mystery. As an archive investigator, use open conversations and evidence to unravel a disappearance. LLM-generated narrative supports different paths through the investigation.',stack:['Vanilla Web','LLM-driven narrative','Natural-language deduction'],highlights:['Zhihu Hackathon participation','LLM narrative / Open conversations','Browser-based / No installation','Branching endings / Evidence-led investigation'],specs:[{k:'Platform',v:'Web browser'},{k:'Genre',v:'AI mystery / Interactive deduction'}],contribution:{period:'Sep 2026',role:'Solo development · Gameplay / Systems / AI architecture',actions:['Designed contamination comparison, echo evidence chains, AI-judge debates, and faction persuasion.','Implemented ten ending tiers, eight characters, solo and 2–5-player modes, and a script-production workspace.'],outcome:'Completed 48-hour development; received a Zhihu Hackathon Campus Rising Stars participation certificate.'},images:[{src:'assets/certificates/zhihu-hackathon-cert.jpg',caption:'Zhihu Hackathon · Campus Rising Stars · Participation certificate · Wang Qianhui (Sep 19, 2026)'}]},
    poetry:{type:'Poetry',title:'Qianyuan: Collected Poems',subtitle:'Classical imagery · Original poetry',year:'Ongoing',role:'Author',status:'30+ originals / 4 selections',stack:['Poetry','Classical imagery','Personal expression'],desc:'Four selections from my original Chinese poetry: reflections on life, weather, longing, and memory. Read the complete poems alongside the original manuscripts.',highlights:['More than thirty original poems','Four complete selections with manuscripts','Affection, time, and reflections on life'],links:[{label:'Read the collection',url:'en/poetry/'}]},
    'esp32-learn':{type:'Interactive learning',title:'ESP32 Learning Lab',subtitle:'Learn embedded systems without hardware',role:'Solo developer',status:'Published on Zhihu AIWorks',desc:'An interactive ESP32 learning platform for IoT and electronics learners. A browser-based board, Wokwi simulation, wiring diagrams, and a virtual lab connect first LEDs to AI-enabled experiments.',highlights:['13 modules / 47 chapters / approximately 10.6 hours','Wokwi simulation and interactive wiring','Virtual lab with 24 components','Self-tests, completion certificates, and locally saved progress','Static Vue 3 implementation'],specs:[{k:'Platform',v:'Web browser'},{k:'Stack',v:'Vue 3 / Wokwi / ESP32'},{k:'Content',v:'13 modules / 47 chapters / 24 components'}],links:[{label:'Open the learning lab · Chinese',url:'https://ybqru2c8ouvs.preview.aiworks.site/'}],contribution:{period:'Sep 2026',role:'Solo development · Frontend / Curriculum / Learning product',actions:['Built an interactive Vue 3 site with Wokwi simulation for learning without physical hardware.','Planned thirteen modules and forty-seven chapters, interactive wiring, self-tests, and completion certificates.'],outcome:'Published on Zhihu AIWorks.'}},
    'eufy-petlink':{type:'Smart hardware / Edge AI',title:'Eufy PetLink Guardian',subtitle:'Anker Hackathon · Smart security',role:'Team project · Edge hardware / Inference',status:'Anker Hackathon entry',desc:'Reuse the eufy multi-camera system and HomeBase edge compute already in the home, and let the first screen state a verifiable conclusion — “everything is fine at home” — while allowing “I am not sure” when confidence is low. No disease labels, no face recognition.',stack:['eufy multi-camera','HomeBase edge inference','Decision service','Cross-camera handoff'],highlights:['Anker Hackathon · Smart security, scenario innovation','On-device inference · judgment stays on the home network','Four-state conclusion card · a verifiable “all is well”','Cross-camera handoff · one target tracked across cameras','An explicit “I am not sure” when confidence is low'],specs:[{k:'Event',v:'Anker Hackathon · Smart-security track'},{k:'Team',v:'Team Strawberry (3 members)'},{k:'Hardware',v:'eufy multi-camera + HomeBase'},{k:'My role',v:'Stream capture / On-device inference / Decision service / Cross-camera handoff'}],
    value:{features:['On-device conclusion card: the home screen states “everything is fine at home” or “I am not sure” instead of a motion alert','Multi-camera capture and HomeBase edge inference: judgment completes inside the home network','Cross-camera handoff: a single target is tracked across cameras and is not lost between frames','Confidence mechanism: an explicit “I am not sure” when the system is not sure','Privacy by design: no disease labels, no face recognition'],scenarios:['Pet care while at work or traveling: confirm the cat or dog is fine remotely','Homes with several eufy cameras: living room, balcony, feeding area','Everyday reassurance about elderly or young family members — explicitly not medical diagnosis','Quick outings: a glance that confirms the home is all right'],needs:['Users want “I know everything is fine at home,” not “motion detected”','Alert noise and false positives train users to ignore notifications — they need conclusions','Cloud recognition raises privacy concerns; edge inference keeps data at home','Cameras work in isolation, with no continuous state across screens'],business:['Reuses installed hardware: no new camera purchases, activating sold devices and HomeBase compute','Shifts value from hardware margin to service: the conclusion card supports a subscription narrative','Differentiation through scenario innovation: a verifiable conclusion versus the motion-alert red ocean','Privacy as a selling point: on-device processing fits the sensitivity of home security data']},
    contribution:{period:'Oct 2026',role:'Team project · Edge hardware & inference',actions:['Owned eufy multi-camera stream capture and the HomeBase on-device inference pipeline, so the conclusion card is decided entirely inside the home network.','Built the decision service and cross-camera handoff: a single target is tracked across cameras, and conclusions carry confidence — “I am not sure” when it is not sure.'],outcome:'Anker Hackathon entry in the smart-security scenario-innovation track.'}},
    anyao:{type:'Smart hardware / Accessibility',title:'AnYao',subtitle:'K-Hub community application · Smart pillbox and three-device sync',role:'Team hardware design & development · Engineer',status:'In use in the K-Hub community · Open source',desc:'A smart pillbox system in use in the K-Hub community, designed for people with narcolepsy and other sleep disorders. Independent compartments, explicit confirmation, and three-device sync make dose records verifiable. The product was shown at the 11th Open Source Conference and has received pro bono supply-chain support.',stack:['Android','BLE','Node.js / WebSocket','three.js','Electron'],highlights:['In use in the K-Hub community · Pro bono supply-chain support','Rare & Boundless open-source hackathon · 5th nationally (top-ten team)','Presented at COSCon’26, the 11th China Open Source Conference · AI for Healthcare forum (invited speaker)','Four independent lids plus a reminder terminal · removing a pill is not taking it; only the patient’s confirmation creates a record','Phone, pillbox, and watch synchronize · handling any one ends all three','Offline barcode registration · runs locally and on the LAN, no cloud','Apache-2.0 open source · public three-device live demo'],specs:[{k:'Community use',v:'AnYao is in use in the K-Hub community'},{k:'Supply-chain support',v:'Pro bono supply-chain support'},{k:'Event',v:'Rare & Boundless open-source hackathon'},{k:'Result',v:'5th nationally · Top-ten hacker team'},{k:'Organizers',v:'Illness Challenge Foundation (Beijing); co-organized by the K-Hub Rare Disease Open Source Community and CHANGE Foundation'},{k:'Date & venue',v:'Oct 15–17, 2026 · Nanhu Future Science Park, Hangzhou'},{k:'Community',v:'I am one of the K-Hub community’s co-builders'},{k:'Conference talk',v:'COSCon’26, the 11th China Open Source Conference · AI for Healthcare forum · “AnYao Smart Pillbox” (Nov 14, 2026 · Hangzhou)'},{k:'Team',v:'Chongchong Miwu · Medical Realm Studio'},{k:'My role',v:'Hardware design & development / BLE protocol / Three-device sync and 3D mirror'},{k:'License',v:'Apache-2.0'}],links:[{label:'Live demo · three-device sync',url:'https://anyao-link.app.workbuddy.host/'},{label:'GitHub repository',url:'https://github.com/wangqianhui1314520-oss/anyao'}],contribution:{period:'Oct 2026',role:'Team hardware design & development · Engineer',actions:['Owned the hardware side: four independent inner lids, the reminder terminal with screen and confirm button, BLE protocol integration, and low-battery alerts — so open, remove, and confirm form a traceable record in hardware.','Contributed to the device side of three-device synchronization: pillbox light, vibration, ring, and screen alert alongside phone and watch; built the three.js real-time mirror of pillbox and watch so the full flow can be demonstrated without physical hardware.'],outcome:'AnYao is in use in the K-Hub community, was shown at the 11th Open Source Conference, and has received pro bono supply-chain support. The team placed 5th nationally at the Rare & Boundless hackathon, among the top-ten teams; the code is open source under Apache-2.0.'},images:[{src:'assets/certificates/anyao-cert-player.jpg',caption:'Rare & Boundless open-source hackathon · Participant certificate · Wang Qianhui (Oct 2026)'},{src:'assets/certificates/anyao-cert-top10.jpg',caption:'Top-ten hacker team certificate · Team Chongchong Miwu (the original photo is slightly cropped on the right)'},{src:'assets/certificates/coscon26-lecturer-cert.jpg',caption:'COSCon’26, the 11th China Open Source Conference · Lecturer certificate · Wang Qianhui (Nov 14–15, 2026)'},{src:'assets/certificates/coscon26-agenda.jpg',caption:'AI for Healthcare forum agenda (excerpt) · Nov 14, 15:00–15:30 · “AnYao Smart Pillbox” · Wang Qianhui, K-Hub smart-pillbox project group'}]},
    'whale-heist':{type:'Game',title:'Whale Heist',subtitle:'1024 Coding Weekend · Side-scrolling squad action puzzle',role:'Solo developer · Design / Systems / AI-assisted development',status:'Released · Playable online',desc:'A side-scrolling squad action-puzzle game for the browser that turns talking to AI into play. As DeepSeek, a whale-tailed heroine, you lead Grok, Claude, and GLM into an undersea server vault: dash through barriers and haul data yourself, and give your crew orders. A default order saves resources but can reach more than you meant; a precise qualifier keeps control but is limited. Five chapters end with a sixty-second evacuation.',stack:['Vanilla JavaScript','Canvas 2D','Web Audio','AI-generated art & audio','Codex / WorkBuddy'],highlights:['WaytoAGI 1024 Coding Weekend · Game-track entry','WorkBuddy 1024 Programmer’s Day project · Playable in the browser','Prompts as tactics: default orders, precise qualifiers, echo previews','5 chapters / 13 rooms · a three-slot pack · a 60-second evacuation','Vanilla JavaScript with no runtime dependencies · keyboard or landscape touch'],specs:[{k:'Event',v:'WaytoAGI National AI Sparring Contest · 1024 Coding Weekend · Game track (online division)'},{k:'Program',v:'WorkBuddy 1024 Programmer’s Day project'},{k:'Platform',v:'Web browser · keyboard and mouse / landscape touch'},{k:'Stack',v:'Vanilla JavaScript ES modules / layered Canvas 2D / Web Audio'},{k:'Content',v:'5 chapters · 13 rooms · 3 AI crewmates · 51 artworks · 46 audio clips'},{k:'Verification',v:'All 32 scripted regression checks and 13 browser checks pass'}],links:[{label:'Play online · WorkBuddy (Chinese)',url:'https://whale-pirate-crew.app.workbuddy.host/?sharecode=KY5SOZXVTD'},{label:'Full development log (Chinese)',url:'https://wangqianhui1314520-oss.github.io/whale-heist-1024-devlog/'}],contribution:{period:'Oct 2026',role:'Solo development · Game design / Systems / AI-assisted development',actions:['Took the project from concept and design to a playable version within the two-day, 1,024-minute event, making “giving orders to AI” the core mechanic: default orders versus precise qualifiers, free echo previews, an AI-token budget, and planning the way back.','Built, tested, and released it with Codex and WorkBuddy: five chapters and thirteen rooms in vanilla JavaScript with layered Canvas 2D, 51 AI-generated artworks, and 46 audio clips. After the event, I fixed input and mobile issues and cut the deployed build from 114 MB to 26 MB.'],outcome:'Game-track entry for WaytoAGI’s 1024 Coding Weekend, with a certificate of participation, and a WorkBuddy 1024 Programmer’s Day project. Released online; all 32 scripted regression checks and 13 browser checks pass.'},images:[{src:'assets/certificates/whale-heist-cert.jpg',original:'assets/certificates/waytoagi-1024.png',caption:'WaytoAGI National AI Sparring Contest · 1024 contest certificate of participation · tem (solo team) · Online division · Entered under the name 鲸天魔盗团 (Oct 25, 2026)'}]},
    'coscon26-lecturer-cert':{type:'Project certificate',title:'COSCon’26 Lecturer Certificate',subtitle:'11th China Open Source Conference · Open Source: The Next Generation',role:'Invited speaker',status:'Lecturer certificate',stack:['COSCon’26','AnYao'],desc:'Lecturer certificate from COSCon’26, the 11th China Open Source Conference (Nov 14–15, 2026, Hangzhou). I presented “AnYao Smart Pillbox” in the AI for Healthcare forum, along with forward-deployed engineering (FDE) and the open-source spirit in the AI era.',highlights:['Invited speaker · “AnYao Smart Pillbox”','AI for Healthcare forum · Nov 14, 2026'],specs:[{k:'Conference',v:'COSCon’26, the 11th China Open Source Conference · Hosted by KAIYUANSHE and Datawhale'},{k:'Record',v:'Lecturer certificate (Nov 2026)'}],images:[{src:'assets/certificates/coscon26-lecturer-cert.jpg',caption:'COSCon’26 · Lecturer certificate · Wang Qianhui'},{src:'assets/certificates/coscon26-agenda.jpg',caption:'AI for Healthcare forum agenda (excerpt) · 15:00–15:30 · “AnYao Smart Pillbox” · Wang Qianhui'}]},
    'yiguang-cert':{type:'Project certificate',title:'Yiguang Game Jam Completion Certificates',subtitle:'Wuhan global university game-creation challenge',role:'Participant / Developer',status:'Completed',stack:['Game Jam','Yiguang'],desc:'Two completion certificates for team project ReBirth and solo project Growth Archive.',highlights:['ReBirth · Team project','Growth Archive · Solo project'],specs:[{k:'Event',v:'2026 Yiguang game-creation challenge'},{k:'Record',v:'2 completion certificates'}],images:[{src:'assets/certificates/cert-rebirth.jpg',caption:'ReBirth · Team completion certificate'},{src:'assets/certificates/cert-growth.jpg',caption:'Growth Archive · Solo completion certificate'}]},
    'tencent-hackathon-ec':{type:'Project certificate',title:'Tencent Cloud Hackathon: East China Regional Award',subtitle:'Game-development challenge · East China',role:'Awarded team',status:'Regional award',stack:['Tencent Cloud Hackathon','Contenders of the Late Yuan'],desc:'Regional award for team project Contenders of the Late Yuan in the Tencent Cloud Hackathon game-development challenge.',highlights:['Team project: Contenders of the Late Yuan','East China regional award'],specs:[{k:'Event',v:'Tencent Cloud Hackathon · East China'},{k:'Record',v:'Regional award'}],images:[{src:'assets/certificates/tencent-hackathon-ec.jpg',caption:'Tencent Cloud Hackathon · East China regional award'}]},
    'zhihu-hackathon-cert':{type:'Project certificate',title:'Zhihu Hackathon Participation Certificate',subtitle:'Campus Rising Stars',role:'Participant',status:'Participation record',stack:['Zhihu Hackathon','Truth Archive Bureau'],desc:'Participation certificate dated September 19, 2026, for the AI browser mystery Truth Archive Bureau. A record of participation, distinct from an award.',highlights:['48-hour development','AI-powered interactive deduction','Project: Truth Archive Bureau'],specs:[{k:'Event',v:'Zhihu Hackathon · Campus Rising Stars'},{k:'Record',v:'Participation certificate · September 19, 2026'}],images:[{src:'assets/certificates/zhihu-hackathon-cert.jpg',caption:'Zhihu Hackathon participation certificate · Wang Qianhui'}]}
  }
}};

// SAIG is an individual points result, not an award for a single case study.
// Keep the entrant number, registration work and certificate ID distinct.
(function addSAIG(data) {
  const result = {
    id: 'saig', featured: true, date: '2026-12-20', score: 1141.7, place: 3,
    entrant: 'SAIG-044', certificate: 'SAIG-OFF-003', listedWork: '江城来信',
    totals: {competitors: 108, orders: 32, submissions: 1115},
    evidence: {
      file: 'assets/certificates/saig-2026-wang-qianhui.pdf',
      preview: 'assets/certificates/saig-2026-wang-qianhui.png',
      sources: {
        players: 'https://www.dlife.love/players/',
        results: 'https://www.rmzxw.com.cn/c/2026-12-23/4029719.shtml',
        brandReport: 'https://baijiahao.baidu.com/s?id=1885334701115368594',
        event: 'https://tc.wuhan.gov.cn/sy/gzdt/202612/t20261221_2899392.shtml',
        entries: 'https://www.cnfin.com/hg-lb/detail/20261222/4512315_1.html'
      }
    }
  };
  const zh = {
    kind: '获奖', short: 'SAIG 线下赛季军',
    competition: '首届数命SPU全球AI大赛（SAIG）',
    rank: '线下赛积分第三名', scoreLabel: result.score + ' 分',
    period: '2026.12.18–20 · 武汉江岸',
    text: `2026 年 12 月，我在武汉参加首届数命SPU全球AI大赛，以 ${result.score} 分获线下赛积分第三名。`,
    context: '在武汉平和打包厂，我从真实订单中自主选题，在两天共 16 小时的赛程内独立开发并交付。线下赛按订单累计积分排名。',
    statLabels: {competitors:'参赛选手',orders:'真实订单',submissions:'全场作品'},
    registration: `官网登记作品《${result.listedWork}》 · 选手编号 ${result.entrant}`,
    detail: '证书为个人电子转录件，按纸质原件整理。',
    label: '查看证书 PDF', alt: '王乾辉的 SAIG 线下赛积分第三名荣誉证书，个人电子转录件',
    labels: {players:'官网选手名单',results:'人民政协网',brandReport:'《中国名牌》',event:'武汉市赛事简报',entries:'新华财经'}
  };
  const en = {
    kind: 'Award', short: 'SAIG · 3rd Place (On-site)',
    competition: 'Digital Life SPU AI International Games (SAIG)',
    rank: '3rd in the on-site points standings', scoreLabel: result.score + ' points',
    period: '18–20 Dec 2026 · Wuhan, China',
    text: `I placed third in the on-site round of the inaugural Digital Life SPU AI International Games in Wuhan with ${result.score} points.`,
    context: 'At Wuhan’s Pinghe Packing Factory, I worked independently on real client briefs. I had 16 hours over two days to build and deliver my solutions. Points from each order counted toward my ranking.',
    statLabels: {competitors:'Competitors',orders:'Client briefs',submissions:'Total entries'},
    registration: `Roster entry: ${result.listedWork} · Competitor ${result.entrant}`,
    detail: 'Personal transcription of the original paper certificate.',
    label: 'View certificate PDF', alt: 'Personal transcription of Wang Qianhui’s SAIG certificate for third place in the on-site round',
    labels: {players:'Official roster',results:'Results report',brandReport:'China Top Brands',event:'Wuhan city brief',entries:'Xinhua Finance'}
  };
  for (const [locale,profile,copy] of [['zh',data.profile,zh],['en',data.locales.en.profile,en]]) {
    const title = locale==='zh' ? copy.competition+copy.rank : 'SAIG 2026 · 3rd place in the on-site points standings';
    profile.resume.recognition.unshift({...result,...copy,title});
    profile.award = title + ' · ' + copy.scoreLabel;
    data.international.intro[locale].proof.unshift(copy.short);
  }
})(window.PORTFOLIO_DATA);
