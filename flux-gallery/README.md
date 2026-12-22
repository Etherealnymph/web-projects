# Flux 动效画廊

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
