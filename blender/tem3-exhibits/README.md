# TEM 4 · Object studies

四个独立艺术展品。安药依据项目封面制作外形，不代表量产或内部结构；《元末逐鹿》是博弈主题沙盘，不是游戏实录；大肥鱼用程序化节点表现记忆关系，不含实际用户数据。环轨观测站为可交互外景设定，未替换原宇宙具有特定语义锚点的 v21 内舱。

本次细化了安药充电底座与扣件、沙盘飞檐与河谷聚落、记忆枢纽之间的光带和观测站光伏阵列及信标。保持原运动轴。低档 238–473 kB，中档 463–608 kB，高档 633–784 kB（单模型），按需加载。

## 重新生成

在仓库根目录执行：

```powershell
& 'D:/Blender 5.3/blender.exe' --background --factory-startup --python-exit-code 1 --python docs/scripts/tem3-objects.py
```

此命令会重新生成本目录 4 个 .blend、manifest.json 和 docs/assets/models/exhibits3/ 的 12 个 GLB。若在 Blender 中手工调整，先另存，避免被生成器覆盖。Blender 文件为高精度版本；每个独立联动部件下按材质合并静态几何，编辑模式下可用 L 选择连通零件。无外链贴图，采用自带 PBR、发光通道和运行时生成的环境光。时间轴为 1–192 帧，可在 Blender 播放；网页按独立节点状态直接驱动，以可逆地响应手动控制。开启时默认仅请求单个 GLB。

- anyao：TravelCover 及 Flap1–4 绕 X 轴转动，Timer / Caddy 控制结构分解。
- yuanmo：Dynasties 抬升棋子；俯视切换调整镜头方向。
- dafeiyu：Memories 纵深展开；Chronograph 独立反向旋转，网页另加一批点光脉冲。
- observatory：Habitat 轮舱旋转，Solar 光伏翼倾转。

manifest.json 统计原始 GLB 的三角面、材质、动画片段、字节和图元批次数；primitives 不等同于实际渲染器全帧调用总量。不含其他场景、预处理或额外绘制的脉冲点。

使用独立 Blender 进程运行 `blender -b --factory-startup --python-exit-code 1 -P blender/tem3-exhibits/verify.py` 可重新打开工程、导入 12 个 GLB、核对节点和面数、检查透明封面，写入 `verification.json`。

## 预览及测试证据

- 同名 PNG：本地 Chrome 1366×910 展品弹窗，独立组件；-motion.png 为各自交互后姿态。mobile.png 为 320×568 安药预览。
- 以下为 TEM 3 历史记录，不是新首页截图。case-zh.png / case-en.png：站内已生成的中英文安药页。lab-zh.png / lab-en.png：站内主页 Lab 观测站实测截图。
- case-browser.json：中英各三个实际案例的本地预览结果。Chrome 无头模式，中文 1440×900 与英文 375×812 视口，后者是桌面浏览器模拟尺寸而非真机。每次先检查未预载 Three 或 GLB；点击后检查 canvas；执行方向键、第二项交互和 Esc，检查焦点恢复。最后主动拦截一次 GLB，确认静态 WebP 有效；该故障测试的模拟网络失败是预期行为。
- 重新生成本组静态 WebP：从仓库根目录执行 `python blender/tem3-exhibits/posters.py`，要求本机可用 Chrome 和 Playwright。仅该预览采集过程启用 preserveDrawingBuffer；正式运行时关闭。
