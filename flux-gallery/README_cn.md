<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/flux-gallery/"><img src="../.github/readme/guanlan.svg" alt="Flux 动效画廊" width="106"></a>
</p>

<h1 align="center">Flux 动效画廊</h1>

<p align="center">
  <strong>用方向键翻看实时渲染的 WebGL 动效。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/flux-gallery/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/flux-gallery/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-WebGL-067998" alt="WebGL"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/flux-gallery) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/flux-gallery/"><img src="preview.jpg" alt="Flux 动效画廊 · 界面预览" width="860"></a><br>
  <sub>Flux 动效画廊 · 界面预览</sub>
</p>

## 从这里开始

用左右键选效果，按空格定格画面。单文件可离线打开，实时渲染需要 WebGL 2，未开启硬件加速时可看静态预览。

[原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **Flux 渲染界面** | 查看画廊如何装配效果、参数与播放控件。 | [中文](src/README_cn.md) · [EN](src/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |
| **Threads** | 在画面上移动指针，观察交织的光丝怎样弯曲。 | [中文](guides/Threads/README_cn.md) · [EN](guides/Threads/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |
| **Aurora** | 左右移动指针，改变极光的走向。 | [中文](guides/Aurora/README_cn.md) · [EN](guides/Aurora/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |
| **Orb** | 靠近光球，点击让光晕向外脉动。 | [中文](guides/Orb/README_cn.md) · [EN](guides/Orb/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |
| **Silk** | 在绸面上点击，观察涟漪沿褶皱散开。 | [中文](guides/Silk/README_cn.md) · [EN](guides/Silk/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |
| **Lightfall** | 按住画面让星雨加速，松开后比较下落速度。 | [中文](guides/Lightfall/README_cn.md) · [EN](guides/Lightfall/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |
| **Gradient Blinds** | 移动光源，点击让光栅泛起波纹。 | [中文](guides/GradientBlinds/README_cn.md) · [EN](guides/GradientBlinds/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/flux-gallery/) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

双击 `index.html` 即可离线使用。它包含脚本、样式、预览图和许可声明，可单独复制。浏览器需要 WebGL 2 才能实时渲染。若硬件加速不可用，页面显示静态预览。

点击缩略图或按左右方向键切换效果。空格控制播放，焦点位于按钮时按空格会激活该按钮。F 切换沉浸模式，Esc 退出或关闭面板。各场景独立保留当前会话的参数，主题偏好使用浏览器本地存储。开启系统“减少动态效果”时，页面默认暂停。

## 源码

本页集成了离线图册 `source/react-bits.zip` 中 `src/content/Backgrounds` 的六个 React Bits 组件。

| 编号 | 组件 | 互动 |
|---|---|---|
| 227 | Threads | 移动指针拨动光丝 |
| 210 | Aurora | 移动指针牵引极光 |
| 234 | Orb | 悬停或点击光球 |
| 200 | Silk | 点击绸面产生涟漪 |
| 194 | Lightfall | 按住画面加速星雨 |
| 214 | Gradient Blinds | 移动光源或点击光栅 |

`src/scenes.js` 定义场景和滑块范围，`src/main.jsx` 负责播放、切换和偏好设置。组件适配了统一的暂停与减少动态效果逻辑，Threads 还调整了曲线和混色。预览图取自本页场景的渲染画面。

修改后在本目录执行 `npm ci` 和 `npm run build`。构建使用 React 19 和 esbuild。仅在缺少依赖缓存时需要联网安装，浏览无需 Node.js。

React Bits © 2026 David Haz，许可见 [React-Bits-LICENSE.md](./React-Bits-LICENSE.md)。请保留许可声明，不要将组件拆出后作为组件包分发。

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

[React-Bits-LICENSE.md](React-Bits-LICENSE.md)

[↑ 回到顶部](#top)
