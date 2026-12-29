<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#sakura"><img src="../portal/assets/downloads/sakuraroute.svg" alt="SakuraRoute" width="106"></a>
</p>

<h1 align="center">SakuraRoute</h1>

<p align="center">
  <strong>把域名与规则放在一起核对，改配置之前先看匹配结果。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#sakura"><img src="../.github/readme/download-cn.svg" alt="下载中心"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#sakura"><img src="https://img.shields.io/badge/%E5%8F%91%E5%B8%83%E7%89%88-v1.0.2-296bd7" alt="1.0.2"></a>
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#sakura"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Win%20%2B%20Android-067998" alt="Win + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/SakuraRoute) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

[APK](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SakuraRoute-1.0.2.apk) · [ZIP](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/SakuraRoute.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

## 从这里开始

在手机端导入一份规则副本，选择一个域名查看匹配结果，再将修改后的配置另存。Windows 版另有本地同步功能。

[原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **SakuraRoute · Android 端** | 把域名与规则放在一起核对，改配置之前先看匹配结果。 本目录保存平台入口和相关资源。 | [中文](android/README_cn.md) · [EN](android/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/SakuraRoute/android) |
| **SakuraRoute · Windows 端** | 把域名与规则放在一起核对，改配置之前先看匹配结果。 本目录保存平台入口和相关资源。 | [中文](windows/README_cn.md) · [EN](windows/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/SakuraRoute/windows) |
| **SakuraRoute · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/SakuraRoute/tests) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

1.0.2 于 2026-12-26 发布。Windows 与 Android 的设置页新增版本号和更新日期，保留三种主题、字号、窗口大小和作者主页入口。

[作者 Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

Windows 版沿用已有 SakuraCat 的本地分流和同步功能。Android 版提供本机规则管理、匹配预览、文件导入和配置副本导出。两端都能查询网址指向的公网 IP 属地。

## 软件更新

Windows 版会校验发布签名和安装包，点击「退出后安装」后请保存工作并正常退出。也可在「本地更新清单」中选择随桌面安装包提供的 JSON 文件。导入的分流规则保留。

在设置中点「检查更新」。Android 版会读取发布清单，确认下载后检查文件、签名、包名和版本，再打开系统安装面板。也可以用「选择本地 APK」导入已下载的包。首次更新时按系统提示允许此来源安装应用。先保存手头的工作，无需卸载旧版。更新不会上传个人数据。

## 使用

- Windows 运行 `SakuraRoute.exe`。可设置代理、直连、子域名范围和启用状态。在顶栏打开「IP 属地」。未安装对应客户端时仍可进行独立查询。
- Android 8.0 及以上安装 `SakuraRoute-1.0.2.apk`。选择「分流规则」添加、停用或编辑条目。输入域名时可查看当前匹配。精确域名优先，子域名范围按更具体的后缀优先。
- 两端互通使用 `sites.json`。手机通过「文件工具 → 导入 JSON」合并或明确确认替换。Windows 的规则文件位于本地应用数据目录的 SakuraCat-Rules 文件夹。需要手动恢复时请先备份原文件并关闭软件。
- 安卓端在「文件工具」内填写目标客户端配置使用的代理组名。可以复制规则，导出 YAML 片段，或选择 UTF-8、4 MiB 内、含独立 `rules:` 列表的 Clash / Mihomo 配置。合并只更新带 SakuraRoute 标记的规则区块，经系统选择器另存副本。请在客户端打开副本后核对代理组和规则。移动版不会直接写其他应用的私有数据，也不提供 VPN 连接。导出的完整配置可能包含敏感信息，请留在自己的设备上。
- 「IP 属地」支持域名、完整 HTTP(S) 网址和公网 IP。主动查询时仅提取主机名，公网 DNS 使用阿里 DNS 的 HTTPS 接口，也可选系统 DNS。代理可能改变解析结果。属地查询只把目标 IP 发往 [ipwho.is](https://ipwhois.io/) 或备用 [IP.SB](https://ip.sb/api/)。多个地址可以切换。归属地反映服务器或 CDN 节点的估计位置。
- 设置里可选跟随系统、日间、夜间，调整字号和默认窗口尺寸。查属地不会自动新增规则。

## 从源码构建

Windows 需 Python 3、PySide6、PyYAML、PyInstaller。运行 `./build-windows.ps1`，产物在 `dist`。运行 `python tests/geo_test.py` 验证解析和隐私规则。加 `--live` 或运行 `python tests/ui.py` 将查询公共测试域名。
Android 需 JDK 17、Python 3、Android SDK 34、Build Tools 34.0.0。设置 JAVA_HOME 和 ANDROID_HOME，运行 `./android/scripts/build.ps1`。另可运行 `./android/tests/unit.ps1` 检验解析、优先级与合并。私有签名材料只保存在本机，源码包不携带签名。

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
