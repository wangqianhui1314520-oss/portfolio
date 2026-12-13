# TEM 4 · Continuum

独立预览分支 `codex/tem4-continuum`，基于 TEM 3 的 `a3b3673`。静态发布目录仍是 `docs/`。预览包不含私人简历、浏览器录屏或本地缓存。

## 体验路线

- 中英文入口：`/zh/`、`/en/`。拖动星核旋转，直接滚动或点「浏览全部作品」到 `#works`。14 个真实作品链接都在首页 HTML 中，默认不筛选；7 个游戏、1 个影像、2 个文学、4 个技术项目。右侧列表开关切换紧凑索引。
- 作品卡直达 `/{语言}/work/{标识}/`。支持原生跨文档转场的浏览器用封面衔接详情；其他浏览器走同一条普通链接。方向键切换作品，Esc 或返回键回到打开作品的位置。直接访问详情也有返回入口。
- 实验室 `#lab` 里可以看观测站，或进入原宇宙探索。想直接阅读和看作品不需要启动全景。个人信息和联系方式在 `#about`、`#contact`。
- 推荐试用：安药 → 右方向键 → 大肥鱼 → Esc；《乾元诗集》→ 打开书封 → 翻页；ESP32 → 分层展示 → 点亮信号。

## 本地预览（PowerShell，在仓库根目录运行）

```powershell
cd docs
npm run build
$env:PORT='4404'
npm run dev
```

访问 http://127.0.0.1:4404/zh/ 。另一终端在根目录运行：

```powershell
node output/tem4/check.cjs TEM4
python -B output/tem4/qa.py
python -B output/tem4/record.py
cd docs
node scripts/build-launch-css.mjs --check
npm run audit
npm test
```

浏览器检查需 Python Playwright 和本地 Chrome，录屏另需 ffmpeg。完整的私有资料路径检查使用环境变量 `TEM_PRIVATE_RESUME` 指向本机原始 PDF，不把文件放进发布目录。浏览器测试默认重新跑全部场景，结果在 `output/tem4/results.json`；带参数运行只替换所选场景。手机是触控视口模拟，非真机；本机回环地址的绘制数据不代表公网首访。

## 维护

- 首页：`docs/templates/helix.html` 和 `universe.html`；样式及行为：`assets/css/tem3.css`、`assets/js/tem3*.js`，路径沿用 3.0。先改模板，再从 docs 重新构建中英文静态页。首页与作品索引共用项目内容，增加项目时也要更新数量断言。
- 星核目标刷新上限桌面 60、手机 30 次/秒。离屏暂停；降低动态效果时保留静态封面。展品按需选取低、中、高三档 GLB。模型源工程和复导记录在 `blender/tem3-core`、`tem3-exhibits`、`tem4-pcb`、`tem4-book`，不需要 Blender 即可运行网页。
- 预览以 Git 提交为准，未推送。生成包之外的 `ROLLBACK.sh` 用于对应提交的干净 Git 检出，不在解压包内执行。
