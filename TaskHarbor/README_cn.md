<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#taskharbor"><img src="art/icon.svg" alt="TaskHarbor" width="106"></a>
</p>

<h1 align="center">TaskHarbor</h1>

<p align="center">
  <strong>把今天的应用时长、流量和内存放在一张设备面板上。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#taskharbor"><img src="../.github/readme/download-cn.svg" alt="下载中心"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#taskharbor"><img src="https://img.shields.io/badge/%E5%8F%91%E5%B8%83%E7%89%88-v1.0.2-296bd7" alt="1.0.2"></a>
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#taskharbor"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Android-067998" alt="Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/TaskHarbor) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

[APK](https://etherealnymph.github.io/web-projects/portal/assets/downloads/TaskHarbor-1.0.2.apk) · [ZIP](https://etherealnymph.github.io/web-projects/tools/TaskHarbor-1.0.2.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

## 从这里开始

在 Android 8 或更新版本先看设备内存，再切到今日活动对照各应用。进程快照在本机处理，部分数据需要额外授权。

[原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **TaskHarbor · 工程工具<br>`scripts`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](scripts/README_cn.md) · [EN](scripts/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/TaskHarbor/scripts) |
| **TaskHarbor · Android 清单<br>`app/src/main`** | 把今天的应用时长、流量和内存放在一张设备面板上。 本目录保存平台入口和相关资源。 | [中文](app/src/main/README_cn.md) · [EN](app/src/main/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/TaskHarbor/app/src/main/AndroidManifest.xml) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

1.0.2 于 2026-12-26 发布。设置页新增版本号和更新日期，保留三种主题、字号、窗口大小和作者主页入口。

[作者 Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

在 Android 8.0 及以上版本查看设备内存、今日活动和驻留进程。应用本身没有联网权限。它读取当前用户安装包以显示图标并核对身份，统计和进程快照只在本机处理。

## 软件更新

在设置中点「检查更新」。Android 版会读取发布清单，确认下载后检查文件、签名、包名和版本，再打开系统安装面板。也可以用「选择本地 APK」导入已下载的包。首次更新时按系统提示允许此来源安装应用。先保存手头的工作，无需卸载旧版。更新不会上传个人数据。

## 使用

1. 安装 `dist/TaskHarbor-1.0.2.apk`。首页显示设备已用及可用内存。
2. 点「开启使用统计」，允许使用情况访问权，再返回。今日活动记录从本地零点起算。前台时间按系统活动事件估算，跨日、分屏和系统记录缺失可能有偏差。网络流量来自系统对 UID 的汇总，可能延迟，相同 UID 的应用共享流量。
3. 如需实际进程，按 [Shizuku 官方指南](https://shizuku.rikka.app/zh-hans/guide/setup/) 安装并启动 Shizuku。回到 TaskHarbor，点「连接 Shizuku」并在系统弹窗选择是否授权。重启设备后可能需要重新启动该服务。
4. 在「驻留进程」点应用查看进程号、内存、存活时间和流量。缓存进程可能被冻结。内存为匹配到的同用户应用进程 RSS 合计，包含共享页。存活时长取最早启动的匹配进程。隔离进程、特殊名称进程和厂商私有进程可能不在列表中。
5. 需要结束时先保存工作。点「结束任务」并确认才会强行停止该应用。操作会核对包名、进程号和 UID。系统应用、前台应用、默认桌面、输入法、服务自身和共享身份应用仅提供系统详情入口。系统可能阻止部分操作或随后重启服务。
6. 在设置中可以断开进程服务，在 Shizuku 内撤销授权。可选日间、夜间或跟随系统，调整字号、窗口宽度、刷新周期和系统应用显示。默认手动刷新。

[Android 14 的进程限制](https://developer.android.com/about/versions/14/behavior-changes-all#kill-background-processes)使普通应用无法直接结束其他应用的进程。没有 Shizuku 时仍可查看今日活动和流量，前往系统应用详情手动操作。短横线表示当前不可用。

## 构建

在 Windows 上配置 JDK 17、Python 3、Android SDK 平台 34、Build Tools 34.0.0，设置 JAVA_HOME 和 ANDROID_HOME，运行 `./scripts/build.ps1`。首次构建从 Maven Central 下载并校验固定版本的 [Shizuku API 13.1.5](https://github.com/RikkaApps/Shizuku-API)。许可见应用内「数据说明与开源许可」。签名材料由当前 Windows 账户保护，保留 `.signing` 以签发可覆盖更新的 APK。源码包不含签名。可传入 `-Unsigned` 自行签名。

## 验证

在独立的 Android 14 测试设备上分别检查无授权、单项授权、两项授权。确认今日记录与驻留进程分开，断开连接后不再展示旧进程。仅用已保存数据的测试应用检查取消及确认按钮，观察选中进程与其他进程是否相应保持、结束。重启后检查主题和授权状态。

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
