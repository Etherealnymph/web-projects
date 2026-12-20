# OrbitPix

作者：[Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

[使用说明与 API 协议](./使用说明.md) · [双端压缩包](../tools/OrbitPix-1.1-Windows-Android.zip)

双击 [app/index.html](./app/index.html) 或解压后的 `OrbitPix.html` 即可离线运行。两个入口均已内嵌 3D 引擎。修改界面时请编辑 `app/editor.html.in` 和对应的 JS、CSS 源文件，再运行 `node scripts/bundle.mjs` 生成网页。Windows 和 Android 封装同一份页面。所有命令以当前工程目录为基准。

## 对话管理

图像编辑和云端建模各自支持多对话、独立草稿、取消请求和确认删除。窗口关闭后不保留聊天记录。详见[使用说明](./使用说明.md)。重新打包网页后运行 python tests/conversations.py，使用模拟接口验证对话切换、删除及延迟响应。

## 构建

Windows 构建机需要 PowerShell 7、Node.js、Python 3、.NET Framework 4.8。要自行配置 Android 工具链，可设置 JAVA_HOME 指向 JDK 17 或更高版本，ANDROID_HOME 指向带 Android 36 和 Build Tools 36.0.0 的 SDK。未设置时脚本使用工程内已准备好的工具。

```powershell
New-Item -ItemType Directory -Force -Path ./build/tmp, ./build/vendor, ./release
$env:TEMP = $env:TMP = (Resolve-Path ./build/tmp).Path
$env:npm_config_cache = (Join-Path (Get-Location) 'build/npm')
npm.cmd install --prefix ./build/vendor --ignore-scripts --no-audit --no-fund three@0.160.1 esbuild@0.25.5 '@mediapipe/tasks-vision@0.10.22-rc.20250304'
New-Item -ItemType Directory -Force -Path ./build/models
Invoke-WebRequest -Uri 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite' -OutFile ./build/models/selfie_multiclass_256x256.tflite
node scripts/bundle.mjs
pwsh -NoProfile -File ./scripts/windows.ps1
python scripts/android.py
python scripts/release.py
```

初次构建需要联网下载依赖。Windows 脚本会校验 WebView2 SDK 包哈希。Android 第一次构建自动创建签名证书和随机密码，保存在 `build/android/private/`。请单独安全备份该目录，更新安装包时继续使用原证书。禁止公开签名材料。发布脚本只收集软件、说明与第三方许可，支持 `--copy-to` 指定已有的分发目录，复制后比对 SHA-256。

人像分割使用本地 MediaPipe 模型，打包时校验模型的 SHA-256。图像工作区使用 app/lab.html、app/photo-tools.js 和 app/pixels.js。超分滤波器保存在 app/sr-model.json，可用 NumPy、OpenCV 执行 python scripts/train_sr.py 从合成信号重新训练。训练过程无需用户素材。

## 验证

- python tests/lab.py 检查离线图片工作区、三种格式导出、透明通道、选区修复、撤销、两种接口协议和配对建模。

- `python tests/workflow.py` 使用本机 Chrome、Python Playwright 和 Pillow，覆盖上传、角度、离线重建、API 模拟响应、配置持久化及导出回读。
- `python tests/layout.py` 检查桌面、移动、夜间和生成后页面，截图保存在 `build/`。
- `python tests/projection.py` 检查多视角投影，`python tests/fox.py` 检查内置示例。
- `python tests/gif_check.py` 检查动画编码器与无 Worker 条件下的兼容性。
- `pwsh -NoProfile -File ./scripts/windows.ps1 -Check` 运行独立配置目录下的 WebView2 测试，随后编译正式程序。
- `python scripts/android.py` 同时执行 APK 签名验证、对齐和页面比对。
- `python scripts/icon.py` 可用 Pillow 和 NumPy 重建 PNG 和多尺寸 ICO。

## 示例与窗口

Android 版设置中的工具面板宽度提供紧凑、标准、宽大三档。弹窗打开时保留上一帧，关闭后重绘预览。Windows 仍可设置下次启动的窗口尺寸。

更新小狐狸示例模型后，可在完成一次构建后运行 `python scripts/demo.py`，使用 Playwright 和 Chrome 重新生成 6 张示例照片和 3 张缩略图，再运行 `node scripts/bundle.mjs`。这些内置图片来自本地 3D 模型，无需读取个人照片。
