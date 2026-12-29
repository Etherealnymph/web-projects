<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../../.github/readme/guanlan.svg" alt="门户界面构建" width="106"></a>
</p>

<h1 align="center">门户界面构建</h1>

<p align="center">
  <strong>维护首页和分区页共享的样式、字体与离线资源。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Node.js-067998" alt="Node.js"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/portal/ui) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../docs/guanlan-day.jpg" alt="门户界面构建 · 界面预览" width="860"></a><br>
  <sub>门户界面构建 · 界面预览</sub>
</p>

## 从这里开始

先核对构建清单，再运行带 --check 的命令检查产物。切换宽窄窗口确认搜索与卡片布局。

[原项目说明](#reference)

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[拖动对比八组改版前后截图](../docs/compare/index.html) · [直接体验首页](../../index.html)

[首页截图](../docs/voyage-home.jpg) · [手机版](../docs/voyage-mobile.jpg) · [芯片工作台](../docs/voyage-workbench.jpg) · [森林场景](../docs/voyage-forest.jpg) · [改版前首页](../docs/ui-home.jpg)

双击根目录的 `index.html` 即可体验星际漫游、流光和观潮。可用鼠标或触屏拨动光带，暂停按钮控制首屏装饰动画。系统开启减少动态效果时默认暂停。门户初次打开使用深色，应用内主题和手动选择优先。项目目录和各分区共用卡片与列表视图偏好。

门户与 Flux 画廊使用同一个 WebGL2 渲染器。首页缺少 WebGL2 时自动改用 Canvas 2D 曲线。首页第一组海报保留 HTML 链接，其他两组在 `portal/assets/home.js` 维护。分区图标来自 `portal/assets/covers/orbit-icons.webp`，每行四个，共三行，坐标见 `voyage.css`。

| 图册编号 | 组件 | 页面适配 |
| --- | --- | --- |
| 012 | BlurText | 标题分两段聚焦，保留原始可选中文本 |
| 051 | GlareHover | 构建时采样 streak 渐变曲线，主要操作获得焦点或悬停时扫光一次 |
| 057 | ClickSpark | 门户插画与收藏按钮点击时短暂显示放射线 |
| 072 | StarBorder | 按钮边缘用 CSS 遮罩绘制流光，见构建脚本的 TRACES |
| 110 | SpotlightCard | 门户、课件与工具卡片的指针聚光，仅在指针移动时更新 |
| 226 | DotGrid | 课程页的点阵信号曲线，随指针距离改变半径、亮度和相位 |
| 227 | Threads | 首屏和 Flux 共用光丝渲染、指针交互和暂停控制 |

许可见 [React Bits 声明](../assets/React-Bits-LICENSE.md)。独立网页保留内嵌许可。门户、课程和 AI 工具页引用 `portal/assets/optics.css` 与 `optics.js`，移动这些页面时保留相对路径。未增加运行时 CDN。

## 修改和检查

在仓库根目录运行。修改独立页面的标题或按钮选择器时，编辑 `portal/ui/build.py` 的 `targets`，再执行 `python portal/ui/build.py`。生成器只替换标记之间的内容。对有独立构建流程的项目，应同时使用项目自身的构建脚本更新发布件。Flux 使用 `npm --prefix flux-gallery run build`。

七个使用 Tailwind 的旧页面各自加载同目录的 `utilities.css`。修改这些页面的工具类后，先在 `portal/ui` 安装锁定的开发依赖，再运行 `npm --prefix portal/ui run utilities`。部署时保留对应 CSS。

在仓库根目录运行 `node portal/ui/vendor.cjs` 可重建 `portal/assets/offline`。该目录提供部分实验室与工具页的西文字体、Font Awesome、师资库使用的 Lucide 图标、生态模拟器使用的 Three.js 和 Chart.js。中文字体由系统提供。字体和脚本的授权说明在同目录或对应脚本文件头。Flux 的构建命令会同时更新画廊单文件和门户的 `portal/assets/threads.js`，源文件位于 `flux-gallery/src/effects/threads-engine.js`。

```sh
python portal/ui/build.py --check
node portal/ui/utilities.cjs --check
node portal/ui/vendor.cjs --check
python portal/tests/portal.py
python portal/tests/ui_effects.py
```

后两项使用 Python Playwright 和 Chrome。测试覆盖门户导航、快速搜索、卡片聚光、减少动态效果、课程暗色主题、词汇过滤、AI 工具检索和窄屏布局。需要上传课件时使用原有的 `python courses/serve.py`。本地双击课程详情页时，课件入口指向对应文件夹。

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
