# 星图装帧 · 乾元诗集

`poetry.blend` 为可编辑的 Blender 5.3 工程，`verse.webp` 是翻页视角。深蓝封面、金线和朱红书签与文字均为几何体。诗题与正文节选自《梦君令》。网页分别控制书封与诗页，以书脊为轴旋转，保留 Qianyuan、FrontLeaf 和 PoemLeaf 节点名。

若需要重建，在仓库根目录运行 `blender --background --factory-startup --python docs/scripts/tem4-book.py`。脚本复用相邻的展品工具，制字阶段需要 Windows 的 simkai.ttf；网页不加载该字体。脚本输出三档 GLB 与封面到 `docs/assets/models/exhibits3/`，并在重新导入检查后更新本目录的 `verification.json`。
