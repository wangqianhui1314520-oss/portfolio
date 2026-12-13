# TEM 5 / Living Universe · 本机预览

在 TEM 4 的提交 9ffc654 上重做开场、穿环过渡和 14 件作品的空间展示。原网格、紧凑索引、双语静态详情、实验室、全景与个人信息保留。未发布。

## 体验与验收

在此仓库的根目录打开 PowerShell：

```powershell
cd docs
npm run build
$env:PORT='4505'
npm run dev
```

- http://127.0.0.1:4505/zh/ 和 http://127.0.0.1:4505/en/ 。拖动玻璃 T，松开回正。点击或向下滚动穿环，反向滚动返回。鼠标移动影响反射、散点、尾迹和悬浮卡片。
- 在轨道中用滚轮、左右拖动、左右方向键或下方刻度选择作品。前景封面可直接打开，部分项目有静音悬停预览。项目详情通过 Esc 或返回关闭。
- 右下角「全部作品」直接到 #works。网格和列表左侧的轨道按钮可以回到筛选结果的第一件作品。画质「轻量」、减少动态和 WebGL 不可用时使用场景静帧与作品直链。
- 本轮非整站重新建模。首页标志及水晶柱是实时程序几何和自定义着色器，未把概念图或录屏当作交互背景。详情页和实验室沿用已验证的模型与内容。

## 实现

编辑 docs/templates/helix.html、universe.html，再构建静态入口。tem3.js 是现有的启动与浏览状态入口，tem5-orbit.js 管原生滚动位置、CSS 透视层和双语作品链接。tem5-space.js 只建一个渲染器，按需加载本地 Three.js；tem5-sigil.js、tem5-flux.js、tem5-spine.js 共用同一投影与动画进度。粒子主流按档位为 21,500、76,000、156,000 点，另有局部激活的尾迹与冲击波。移动端以 30Hz 为目标，桌面以 60Hz 为目标，后台或舞台不可见时暂停。粒子随项目插值换色，部分项目有独立螺距。并非 14 套独立物理模拟。

## 回归

保持服务运行，另开 PowerShell，在根目录执行：

```powershell
node output/tem5/check.cjs TEM5
python -B output/tem5/qa.py
python -B output/tem5/record.py
cd docs
node scripts/build-launch-css.mjs --check
npm test
```

浏览器测试依赖 Python Playwright 与本机 Chrome；录屏还需 ffmpeg。需本地私有简历的测试从 TEM_PRIVATE_RESUME 读取已存在的文件，不将其打包。qa.json 与录屏为本机输出，不提交。poster.py 从空 UI 的 WebGL 画面生成 WebP 后备图，仅调整美术后需要重跑。手机为 Chrome 触控模拟，非真机结果。

外置 ROLLBACK.sh 仅在对应版本的干净 Git 检出根目录运行，不适用于无 Git 历史的 ZIP。
