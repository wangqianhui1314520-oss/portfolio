# TEM 3 · 引力创作宇宙

预览分支 codex/tem3-helix，基于 65d34bf2，未推送。站点根目录仍为 docs/。
本机请在该目录下用 Node 26 执行 npm run build、npm run dev；PORT 可选，默认 4173。
npm test 前把 TEM_PRIVATE_RESUME 指向工作区外原始简历 PDF，本地文件只用于路径存在性检查，禁止部署。
素材审核为 npm run audit。新增模型、动画、跨页面切换和静态链接测试在 tests/tem3.test.mjs。

## 阅读路径

- templates/universe.html 保留现有全景、展厅、星图、声音和自选创作宇宙。templates/helix.html 的中英标签由 scripts/build-international.mjs 输出到四条首页路径；编辑模板而不是生成的 HTML。
- scripts/build-launch-css.mjs 汇总整套样式；首屏使用原始 landing-polish.css 与 tem3.css 自动内联。按钮、网页链接、WebP 海报和关键文字先于 GLB。CSS、JS、模板在检出时使用 LF，避免内容哈希跨系统漂移。
- 设计来自用户提供的 75 秒参考片。0–6s 的金属记号对应星核，6–8s 展开穿越，8–18s 和 40–57s 片段对应前后交错的案例；24–38s 可逆，58–62s 为实验室的红光和悬浮晶体。没有将录屏制成背景或作为站点资产。录屏长度不是网页播放时长。
- assets/js/tem3.js 用原生滚动在 0–4 幕之间插值，提供拖动、方向键、滑杆及直接案例链接。回退时还原滚动及焦点。动态预览只使用现有的《元末逐鹿》静音素材。其他两个案例展示真实图片和独立模型。
- assets/js/tem3-space.js 提供独立 Three r161 舞台、程序化环境反射、双股光带和 GPU 星尘。Ultra/High/Medium 分别为高、中、低模型；Lite 使用同源透明海报。减少动态、WebGL 不可用、丢失上下文时可用普通链接。主动进入旧宇宙时释放首页场景。恢复画质可从右下选择。
- assets/js/tem3-exhibits.js 为主动查看的观测站外景、沙盘、药盒、记忆网络。关闭释放资源，WebGL 失败改静态。安药为外观概念复原，不表示硬件内部工程结构。原 v21 宇宙中具备特定锚点的内舱保持不变。
- 全站双语作品库、案例页、关于和诗集由模板加载 tem3-reading 与现有专页样式。保留原公开演讲页、历史独立打印页面及全部原项目。沿用网站资料规范，未补写未公开的教育资料、奖项或职业数据。
- 可编辑工程与生成命令在 blender/tem3-core、blender/tem3-exhibits。网页资产在 docs/assets/models/tem3 和 exhibits3，前者另有兼容作品带及个人档案的 badge.glb。批量生成使用后台独立 Blender 5.3。模型源工程不放进 Pages 的 docs 根。
- 部署仍是 GitHub Pages 的 main /docs。合并前复核上游与本地未提交差异，勿直接覆盖本地旧 main。正式发布须待预览确认。回滚优先通过 git revert 还原独立升级提交。
