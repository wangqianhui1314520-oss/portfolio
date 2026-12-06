# Tem v21.23 · 星轨与展厅

- 首页星轨和展厅共用作品 ID 与案例链接。默认展示元末逐鹿；只有切换作品时才请求其它封面。入口使用静态海报，用户主动选择沉浸体验才启动图形引擎。
- 新 T 晶体在作品档案与关于页的 3D 查看器使用。现场打开 Blender 工程可精修，也可以从 `scripts/build-orbital-identity.py` 重新导出；旧模型继续服务旧场景和历史记录。
- 不支持 WebGL 时保留可操作的静态场景；若自动画质明确识别到软件光栅器，则在加载 3D 场景模型前切换到静态表示。用户显式选择完整画质时仍可尝试 3D。
- 集显和平衡／轻量画质限制实际渲染像素、阴影贴图和反射预算，停止高开销的泛光与重复体积探针更新；完整档保留这两项效果。旁路浏览不发起音频请求，三张仅沉浸场景使用的样式表不阻塞入口。
- `node scripts/build-international.mjs` 生成双语文件。测试用本地素材不是 GitHub Pages 的发布输入。

## 浏览器验证

在仓库根目录运行（需要 Python 的 Playwright 和 Chrome）：

```powershell
python -X utf8 docs/scripts/browser-stress.py --rounds 30 --expect-silent-standby --software-fallback --require-webgl --report output/browser-local.json
python -X utf8 docs/scripts/browser-stress.py --url https://wqh-tempest.cn/ --rounds 30 --expect-silent-standby --software-fallback --report output/browser-live.json
```

测试逐场景操作浏览器界面，不对服务器发起并发压力流量。硬件 3D 数据只代表当前浏览器和设备。
