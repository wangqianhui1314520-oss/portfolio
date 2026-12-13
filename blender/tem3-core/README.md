# TEM 4 · Arc Instruments

本轮重制星核与阅读页徽章。分段机械环采用双色定位桥、十二点内圈刻度与倾斜光轨。T 字正面是定制微刻字、分面金星、中心冷光棱镜；背面设独立回流槽。低档保留核心造型，省略微刻字、刻度与背面槽。水晶柱与实验室沿用 3.0 资产。

三个独立的可编辑工程，均使用 Blender 5.3、Cycles、节点材质与自建几何；不依赖外部 HDRI、字体或纹理。前视图在 `../../docs/assets/models/tem3/`，侧面与背面在当前目录。首屏的 T 和四芒星延续网站页头的原始几何轮廓。

| 工程 | GLB 分级 | 三角面 | 文件字节 | 单遍渲染 primitive 数 |
|---|---|---:|---:|---:|
| 星核 core | low / mid / high | 7,004 / 16,572 / 24,108 | 267,956 / 595,744 / 848,580 | 17 / 18 / 19 |
| 水晶柱 helix | low / mid / high | 5,256 / 10,788 / 16,272 | 253,928 / 507,000 / 784,704 | 10 |
| 实验室 lab | low / mid / high | 8,876 / 16,000 / 39,484 | 363,928 / 625,096 / 1,447,336 | 16 |

上列 primitive 数仅是单模型单遍的理论提交数；完整页面实测以浏览器统计为准。`badge.glb` 使用与 `core-low.glb` 完全一致的二进制数据，多一个兼容旧展示页的 `T_IDENTITY_V19` 父节点。

## 编辑与复现

- 单独打开各自的 `.blend` 文件，播放第 1–181 帧。离线工程包含摄影棚灯光、相机和更高细分的结构，发光体材质前缀为 `Flux`。网站以运行时状态驱动同名节点；不需要同时播放文件中的动画。
- GLB 采用 Y 向上、+Z 正面。星核和实验室旋转件为 `RotorA`、`RotorB`，中心分别为 `Sigil`、`Nucleus`。水晶柱绕 Y 轴旋转 `StrandA` 和 `StrandB`。运动轴均在结构中心。
- 生成器在独立进程中重建全部资产，会替换同名输出。先备份手动修改的工程；需要永久复现的编辑应同步到生成器。以下命令从工作副本的根目录运行：

```powershell
& 'D:/Blender 5.3/blender.exe' -b --factory-startup --python-exit-code 1 -P docs/scripts/tem3-core.py
& 'D:/Blender 5.3/blender.exe' -b --factory-startup --python-exit-code 1 -P blender/tem3-core/verify.py
```

只更新单个模型可在第一条命令末尾附加 `-- --only core`、`-- --only helix` 或 `-- --only lab`。第二条命令在独立进程重新打开 3 个工程、读取 9 张 WebP 并逐项导入 10 个 GLB；检查结构、文件哈希、三角面与 badge 的 BIN 一致性，再写入 `verification.json`。记录中的 GLB 文件字节与哈希以本次导出为准。
