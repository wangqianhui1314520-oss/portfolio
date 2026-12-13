# TEM 4 · Airwave

《ESP32 嵌入式实训平台》的互动艺术展品。深海绿基板、镀金刻度和双波形屏幕用来表达嵌入式教学主题。仅为概念视觉，不是实物照片、线路图或运行数据。

- `esp32-learn.blend`：Blender 5.3 可编辑工程，材质按联动部件分组，时间轴 1–144 帧；在编辑模式中用 L 可选中单个连通零件。
- `exploded.webp`：拆层视角。合拢视角与三档 GLB 位于 `docs/assets/models/exhibits3/esp32-learn*`。
- `verification.json`：重新导入三档 GLB 后核验的文件大小、三角面和渲染图元数。
- 动作约定：glTF Y 向上。分层时 ChipShield 位移 0.68，Carrier 位移 0.26；PulseLights 显隐控制 LED 灯带和第二条波形。

仓库根目录复现命令（覆盖本展品，若有手改请另存）：

```powershell
& 'D:/Blender 5.3/blender.exe' -b --factory-startup --python-exit-code 1 -P docs/scripts/tem4-pcb.py
```

复用同目录 `tem3-objects.py` 的基础几何函数，无需贴图与第三方字体。
