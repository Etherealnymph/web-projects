<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#deploy"><img src="../portal/assets/downloads/deploy.png" alt="GitHub Deploy" width="106"></a>
</p>

<h1 align="center">GitHub Deploy</h1>

<p align="center">
  <strong>先看协作者改了什么，再挑出自己准备提交的文件。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#deploy"><img src="../.github/readme/download-cn.svg" alt="下载中心"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#deploy"><img src="https://img.shields.io/badge/%E5%8F%91%E5%B8%83%E7%89%88-v1.0.1-296bd7" alt="1.0.1"></a>
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#deploy"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Windows-067998" alt="Windows"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/deploy-to-github) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

[ZIP](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/deploy-to-github.zip) · [Windows ZIP](https://etherealnymph.github.io/web-projects/deploy-to-github/deploy-to-github-windows.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

## 从这里开始

在 Windows 上选定仓库后，先核对远端和分支。打开提交列表与本地差异，确认上传清单中只有计划发布的文件。

[原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **GitHub Deploy · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/deploy-to-github/tests) |
| **GitHub Deploy · 更新客户端** | 检查程序版本、清单和更新助手之间的文件关系。 | [中文](UpdateClient/README_cn.md) · [EN](UpdateClient/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/deploy-to-github/UpdateClient/build-client.cmd) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

1.0.1 于 2026-12-26 发布。中英文设置页显示版本号、更新日期和作者主页，切换界面语言后立即更新。在设置里选择「检查更新」。Windows 版会校验发布签名和安装包，点击「退出后安装」后请保存工作并正常退出。也可在「本地更新清单」中选择随桌面安装包提供的 JSON 文件。此操作不上传工作目录或 Git 仓库信息。

作者：[Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

<img src="icon.png" width="72" height="72" alt="蓝紫渐变的上传箭头和分支">

在 Windows 上管理 Git 分支、同步队友的提交，或只上传指定文件。

**[下载 Windows 完整版 ZIP](./deploy-to-github-windows.zip)** · [返回项目首页](../index.html#git-tool)

## 快速开始

1. 安装 [Git for Windows](https://git-scm.com/download/win)，在 PowerShell 中用 `git --version` 确认可以调用 Git。
2. 解压整个 ZIP，保留同级的 `deploy-to-github-runtime` 运行库目录。双击 `deploy-to-github.exe`，点「更改目录」选择本地仓库。已打包的版本无需另装 Python。
3. 团队项目点「仓库协作」。发布网站中的部分文件可直接使用主窗口的名单和预览。

使用本地 Git 已配置的提交身份和凭据。请通过 Git 凭据管理器或 SSH 密钥登录，避免把密码、令牌写进地址。

在主窗口右上角打开「设置」，选择「语言」切换简体中文或英语。英文界面可从 **Settings → Language → Simplified Chinese** 切回中文。语言、字号、日间、夜间或跟随系统主题立即生效，设置自动保存。默认窗口大小在下次启动时生效。原始 Git 输出、文件名和已输入的提交说明保持原样。

在工具所在目录运行下面的命令，可以直接打开指定仓库的协作窗口。

```powershell
.\deploy-to-github.exe --collab ".."
```

## 指定协作仓库和分支

默认显示当前本地分支和它跟踪的上游。首次打开读取的是本地缓存，点击「获取远端更新」可以更新比较结果。

1. 在「远端名或仓库地址」填写已有远端名（如 `origin`）、HTTPS 地址、SSH 地址或本地仓库路径。
2. 在「目标分支」填写远端分支名，例如 `main` 或 `feature/docs`。使用分支名本身，省略 `origin/` 和 `refs/heads/` 前缀。
3. 点「应用并获取」。核对窗口中的仓库地址和分支，再查看「待拉取」「待推送」「远端文件」和「重叠路径」。获取操作不会合并文件。
4. 需要换回仓库的默认目标时点「恢复自动」。手动目标仅在当前协作窗口和本地分支有效，关闭窗口或切换分支后自动恢复。它不会改写原来的 Git 远端地址和上游设置。

例如，本地检出 `main`，手动指定 `https://github.com/example/team.git` 与 `review/docs` 后，快进拉取会将该远端分支的提交应用到**当前本地 main**。推送会把当前本地分支的历史发布到**指定的 review/docs**。若该远端分支不存在，确认推送后会创建它。只想比较时，完成第 3 步即可。

## 协作流程

| 操作 | 影响范围 |
| --- | --- |
| 获取远端更新 | 更新远端信息，保留工作区和暂存区。 |
| 快进拉取 | 更新整个本地仓库。仅在单纯落后并且通过重叠路径检查时可用。 |
| 暂存选中 | 在「工作区」用 Ctrl 或 Shift 多选文件，把完整改动放入 Git 暂存区。 |
| 提交全部已暂存项 | 在「已暂存」中填写说明，提交所有已暂存内容，包括被筛选条件隐藏的项。提交保留在本地。 |
| 推送提交 | 核对目标后发布已提交历史，未提交的文件不会一起推送。 |
| 新建或切换分支 | 在「分支」页从当前提交创建本地分支，或切换到本地、远端跟踪分支。 |

协作操作面向整个仓库，主窗口的名单不参与筛选。提交列表显示最近 100 条，文件列表可以搜索和分批加载。遇到分叉、重叠路径或远端已更新时，先核对差异，按需在 Git 中合并或变基，再刷新。程序不会自动强制推送。

## 预览时遇到同名冲突

从主窗口点「预览变更」。如果本地和远端都改了同一个文件，软件会打开「解决冲突」。这里的选择只对本次预览有效。已有的 Git 合并冲突需要先在本地解决。

1. 双击一行或点「查看差异…」。红色减号表示远端内容，绿色加号表示本地内容。大文件和二进制文件只显示版本标识。
2. 按住 Ctrl 或 Shift 选中多行，点「选中用本地」或「选中保留远端」。如果要让全部冲突文件采用本地版本，点「全部用本地」。本地已经删除的文件会明确标为「删除远端文件」。
3. 选择「保留远端」时会跳过该文件，本地文件保持原样。下次两边仍有分歧时可能再次提示。
4. 点「重新预览」，核对目标、分支以及新增、修改和删除的路径。此时尚未上传。取消窗口可放弃整次选择。
5. 在主窗口填写提交说明，点「上传到 GitHub」，最后点「是」。软件会在远端当前版本上新增一条提交，保留历史。如果远端又有新提交，请重新预览。

「全部用本地」只对列出的冲突生效。白名单、黑名单、未跟踪文件的 Git 忽略规则继续生效，远端无关的文件会保留。上传不会把远端内容写回本地。

### 更换了网站目录

例如之前从 `pages/` 发布到远端根目录，现在把网站移到了项目根目录。先确认来源是当前项目根目录，目标仓库、分支与上次一致，勾选「整个来源目录（仍排除黑名单）」，再点「预览变更」。

如果本机有可核验的旧记录，且来源之间存在重合文件，软件会列出旧来源、匹配数量及缺失数量。

- 确实迁移了同一个网站时，点「接续旧记录并预览」。只有和上次发布内容相符的记录能接续。原来源发布过、新来源中缺少的文件会列入删除预览，请核对路径。
- 如果是两个独立项目，点「忽略旧记录」。需要处理的同名文件可在下一步逐个选择版本。

接续记录在成功上传后保存。没有变更、取消预览或上传失败时不会提前修改记录。

## 按名单上传

在主窗口确认来源目录、远端和分支。白名单指定要发布的路径，黑名单优先排除。勾选「整个来源目录」会忽略白名单，仍排除黑名单和 Git 忽略的未跟踪文件。点击「预览变更」，检查新增、修改和删除内容，再确认上传。

此模式通过临时索引创建上传提交，保留本地分支和暂存区。若要让本地分支也记录提交，请使用「仓库协作」。

### 把网站直接发布到仓库根目录

如果本地仓库是 `..`，网站文件放在 `pages` 子目录，请按下面的方式发布。

1. 点击「选择整个文件夹」，选择 `..\pages`。先确认这里的 `index.html` 可以独立打开，引用的样式和资源也都在这个目录里。
2. 在主窗口填写目标 Git 仓库地址和分支，例如 `main`。勾选「整个来源目录」和「将子目录内容直接发布到远端根目录」。
3. 点击「预览变更」，核对远端相对路径。首页应显示为 `index.html`，项目应显示为 `项目名/index.html`。取消第二个勾选后会保留 `pages/` 前缀。
4. 核对新增、修改和删除内容，填写提交说明并确认上传。若工具放在仓库根目录下的 `deploy-to-github` 文件夹里，成功上传后会记住本仓库的来源目录。

根目录映射保留子目录内部的结构，遵守 Git 忽略规则和名单。已存在的无关远端文件不会自动清除。首次从旧目录结构迁移时，先检查同名文件和旧网址，避免把本地工作区的私有数据一起发布。

启用 GitHub Pages 时，打开仓库的 **Settings → Pages**，在 **Build and deployment** 下把 **Source** 设为 **Deploy from a branch**，选择 `main` 和 `/ (root)`，再点 **Save**。在 **Actions** 中查看部署结果。[GitHub 官方说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 撤回上一次提交

- **主窗口**中选择上次上传使用的本地仓库、远端和分支，点击「撤回上次上传…」。核对整条提交的恢复、还原和删除列表，再点「确认撤回…」。工具会推送一条反向提交，保留本地文件和远端历史。撤回首次提交会清空该分支当前版本中的文件。远端有新提交或本地上传记录不完整时会停止。
- **仓库协作 → 待推送** 中点击「撤回上次本地提交…」。先处理已跟踪文件的改动和暂存内容。确认后会还原当前分支最近一次提交的文件变化，并在本地生成反向提交。需要同步到远端时，再核对并推送。

撤回操作针对整条提交，当前筛选条件和名单不会缩小范围。合并提交需要在 Git 中手动指定主线。撤回不会从历史中清除已发布的数据。

## 源码与构建

在此文件夹中使用 Python 3.13（含 Tkinter）和 PyInstaller 6.16 构建。先关闭正在运行的 EXE。

```powershell
python -m pip install pyinstaller==6.16.0
python -B -m unittest discover -s tests -v
.\build.ps1
```

- `deploy-to-github.py` 提供主窗口、预览和按名单上传。
- `deploy_ui.py` 管理字体、窗口大小、主题、设置和提示框，`deploy_i18n.py` 集中保存简体中文与英语文案。
- `deploy_collab.py` 提供协作窗口，`deploy_git.py` 负责 Git 操作与目标检查。
- `deploy_conflicts.py` 提供版本选择、差异预览和旧来源接续窗口。
- `tests/test_deploy_git.py` 和 `tests/test_resolution.py` 使用本地临时仓库测试，不连接真实远端。
- `tests/test_interface.py` 使用临时设置检查双语文案、主题切换、窗口和冲突对话框。
- `icon.ico` 用于 Windows 可执行文件，`icon.png` 用于应用窗口和网页。[图标提示词](./icon-prompt.txt) 可用于复现设计。
- `deploy-to-github.bat` 优先启动 EXE，找不到 EXE 时使用 Python 源码启动。

工具放在仓库根目录下的 `deploy-to-github` 文件夹时，首次启动默认选择该仓库根目录。未放入仓库时，默认使用 EXE 所在目录。原站点根目录的 BAT 入口仍可使用。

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
