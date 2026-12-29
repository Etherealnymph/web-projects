<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/OrbitPix/app/"><img src="app/assets/icon-256.png" alt="OrbitPix · 影像工作室" width="106"></a>
</p>

<h1 align="center">OrbitPix · 影像工作室</h1>

<p align="center">
  <strong>让照片里的字变成文本，让视频里的字变成带时间戳的字幕。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/OrbitPix/app/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/OrbitPix/app/"><img src="https://img.shields.io/badge/%E5%8F%91%E5%B8%83%E7%89%88-v2.1.1-296bd7" alt="2.1.1"></a>
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/OrbitPix/app/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web%20%2B%20Win%20%2B%20Android-067998" alt="Web + Win + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/OrbitPix) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

[APK](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/OrbitPix-2.1.1.apk) · [ZIP](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/OrbitPix-2.1.1-Windows-Android.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/OrbitPix/app/"><img src="../.github/readme/view-OrbitPix.jpg" alt="用示例素材查看不同拍摄角度" width="860"></a><br>
  <sub>用示例素材查看不同拍摄角度</sub>
</p>

## 从这里开始

用示例照片试试多角度查看，再导入一段带字幕的短片。校对识别结果后导出 SRT。画面识字可离线使用，语音转写另需服务。

[视频剪辑](https://etherealnymph.github.io/web-projects/OrbitPix/app/index.html#video) · [使用说明](%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E.md) · [原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **OrbitPix 网页工作台** | 导入一组多角度照片，切换到图片处理、文字识别或视频剪辑。 | [中文](app/README_cn.md) · [EN](app/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/OrbitPix/app/index.html) |
| **OrbitPix · Android 端** | 让照片里的字变成文本，让视频里的字变成带时间戳的字幕。 本目录保存平台入口和相关资源。 | [中文](android/README_cn.md) · [EN](android/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/OrbitPix/app/) |
| **OrbitPix · Windows 端** | 让照片里的字变成文本，让视频里的字变成带时间戳的字幕。 本目录保存平台入口和相关资源。 | [中文](windows/README_cn.md) · [EN](windows/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/OrbitPix/app/) |
| **OrbitPix · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/OrbitPix/tests) |
| **OrbitPix · 工程工具<br>`scripts`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](scripts/README_cn.md) · [EN](scripts/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/OrbitPix/scripts) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

作者：[Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

[使用说明与 API 协议](./使用说明.md) · [双端压缩包](../tools/OrbitPix-2.1.1-Windows-Android.zip)

双击 [app/index.html](./app/index.html) 或解压后的 `OrbitPix.html` 即可离线运行。两个入口均已内嵌 3D 引擎。修改界面时请编辑 `app/editor.html.in` 和对应的 JS、CSS 源文件，再运行 `node scripts/bundle.mjs` 生成网页。Windows 和 Android 封装同一份页面。所有命令以当前工程目录为基准。

## 软件更新

在设置中点「检查更新」。Android 版会读取发布清单，确认下载后检查文件、签名、包名和版本，再打开系统安装面板。也可以用「选择本地 APK」导入已下载的包。首次更新时按系统提示允许此来源安装应用。先保存手头的工作，无需卸载旧版。更新不会上传个人数据。

## 影像工作室 2.1.1

更新日期 2026-12-26。新增本机中英文照片识字、视频画面抽取、现有字幕整理、原声转写、校对与 TXT、Markdown、SRT、VTT 导出。

[打开视频剪辑](./app/index.html#video) · [图片工作室](./app/index.html) · [下载中心](../portal/downloads.html#orbitpix)

- 导入多个视频或照片，在播放头处拆分、排序、裁切入点和出点。支持 0.25× 到 8× 变速，插入封面、章节页和片尾。
- 可以添加中英文或双语字幕、导入导出 SRT 和 VTT、导入音频、生成旁白。内置三种普通话声音处理和两种英语音色。普通话由单字拼接，建议先试听。
- 可以接入兼容的识别、翻译和语音合成服务，边播放边翻译字幕，或生成译制配音后关闭原声。已有双语字幕可直接在本机配音。接口地址和密钥只在当前窗口内使用。
- 可导出 MP4、WebM、MOV、MKV、MP3、WAV、PNG，按片段或时长批量打包。支持保存和重新打开工程 ZIP，设置像素尺寸、帧率、码率、目标大小。编码能力取决于设备。Android 单次保存上限为 256 MiB。
- 视频源代码在 `app/video/`，入口为 `main.js`。时间线按素材时间存储剪辑点和字幕，预览和导出使用相同的绘制与混音函数。Android 的 H.264 备用编码器在 `FrameEncoder.java`。单文件页面预先内嵌本地资源，不需要部署额外的脚本、模型或跨域隔离响应头。

## 对话管理

图像编辑和云端建模各自支持多对话、独立草稿、取消请求和确认删除。窗口关闭后不保留聊天记录。详见[使用说明](./使用说明.md)。重新打包网页后运行 python tests/conversations.py，使用模拟接口验证对话切换、删除及延迟响应。

## 构建

Windows 构建机需要 PowerShell 7、Node.js、Python 3、.NET Framework 4.8。要自行配置 Android 工具链，可设置 JAVA_HOME 指向 JDK 17 或更高版本，ANDROID_HOME 指向带 Android 36 和 Build Tools 36.0.0 的 SDK。未设置时脚本使用工程内已准备好的工具。

```powershell
New-Item -ItemType Directory -Force -Path ./build/tmp, ./build/vendor, ./release
$env:TEMP = $env:TMP = (Resolve-Path ./build/tmp).Path
$env:npm_config_cache = (Join-Path (Get-Location) 'build/npm')
npm.cmd install --prefix ./build/vendor --ignore-scripts --no-audit --no-fund --save-exact three@0.160.1 esbuild@0.25.5 '@mediapipe/tasks-vision@0.10.22-rc.20250304' mediabunny@1.66.8 '@mediabunny/aac-encoder@1.66.8' '@mediabunny/mp3-encoder@1.66.8' fflate@0.8.4 pinyin-pro@3.29.5 tesseract.js-core@6.1.2 '@tesseract.js-data/eng@1.0.0' '@tesseract.js-data/chi_sim@1.0.0'
npm.cmd install --prefix ./build/voice --ignore-scripts --no-audit --no-fund --save-exact '@hanzikite/pinyin-mp3@1.0.0'
$env:PIP_CACHE_DIR = (Join-Path (Get-Location) 'build/pip')
python -m pip install --target ./build/voice/python av==19.1.0 numpy ziglang==0.13.0
$env:PYTHONPATH = (Resolve-Path ./build/voice/python).Path
python scripts/mandarin.py
python scripts/english.py --zig (Resolve-Path ./build/voice/python/ziglang/zig.exe).Path
New-Item -ItemType Directory -Force -Path ./build/models
Invoke-WebRequest -Uri 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite' -OutFile ./build/models/selfie_multiclass_256x256.tflite
node scripts/bundle.mjs
pwsh -NoProfile -File ./scripts/windows.ps1
python scripts/android.py
python scripts/release.py
```

语音资源仅首次构建或更新素材时需要生成。脚本会校验指定版本的 CMU Flite 源码归档并编译两个英语音色。使用公开的普通话录音构建单字库。之后重新打包网页时可以复用 `build/voice/` 内的语音文件和许可说明。视频依赖和重建方式见 `scripts/video-notices.mjs` 以及完整包中的 `ThirdPartyNotices.txt`。

初次构建需要联网下载依赖。Windows 脚本会校验 WebView2 SDK 包哈希。Android 第一次构建自动创建签名证书和随机密码，保存在 `build/android/private/`。请单独安全备份该目录，更新安装包时继续使用原证书。禁止公开签名材料。发布脚本只收集软件、说明与第三方许可，支持 `--copy-to` 指定已有的分发目录，复制后比对 SHA-256。

提取文字使用 `app/text/` 中的界面、图像预处理和单独的识别 Worker。Tesseract.js Core LSTM、简体中文和英文模型均在构建时核对校验值。模型只在识别时解包，任务完成或取消后释放工作线程。程序保存对话与发送请求的范围见使用说明。

人像分割使用本地 MediaPipe 模型，打包时校验模型的 SHA-256。图像工作区使用 app/lab.html、app/photo-tools.js 和 app/pixels.js。超分滤波器保存在 app/sr-model.json，可用 NumPy、OpenCV 执行 python scripts/train_sr.py 从合成信号重新训练。训练过程无需用户素材。

## 验证

视频测试需安装 Python Playwright、Pillow、NumPy、PyAV 和本机 Chrome。运行测试前，确保 `PYTHONPATH` 包含上面的依赖目录。

- 在 Windows 上运行 `python tests/text_fixtures.py` 和 `python tests/text.py`，用原创测试图、视频和模拟服务检查识字、框选、重复字幕合并、时间码、导出、授权与取消。可用 `ORBIT_TEXT_FONT` 指定本机中文字体。
- 打包后运行 `python tests/video_sample.py` 可用发布版离线生成《远山来信》双语样片。脚本将工程保存为 `release/OrbitPix-Letter.orbitpix.zip`，重新打开后生成 `release/OrbitPix-Letter.mp4`，校验 330 帧和三段英语配音。在视频工作室点文件夹图标，选择「打开工程 ZIP」即可继续编辑，不要先将工程解压。

- `python tests/video_fixtures.py` 生成独立的横竖屏视频、纯音和字幕。
- `python tests/video.py` 解码成片并核对画面、时长、音调、字幕、跨剪辑点配音、取消操作和工程重开。网络请求使用模拟接口。
- `python tests/video_layout.py` 检查不同屏幕、主题和 GitHub Pages 子目录下的视频链接。测试在本地拦截站点请求。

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

</details>

<a name="stars"></a>

## ⭐ Star 趋势与认可

如果这个项目对你有用，欢迎[⭐ 给 web-projects 点 Star](https://github.com/Etherealnymph/web-projects)。

下图和头像来自主站 web-projects，统计范围为整个仓库。

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="主站仓库 Star 历史">
    </picture>
  </a>
</p>

### 感谢贡献者

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="观澜主站贡献者"></a>
</p>

[贡献记录](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [提交反馈](https://github.com/Etherealnymph/web-projects/issues) · [项目维护者](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 许可证

本目录未声明统一的开源许可证。复用前请核对各文件的授权，未注明的部分请先联系作者。

[↑ 回到顶部](#top)
