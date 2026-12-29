# 发布静态网站

> **当前发布方式** 请按[四站发布指南](SITES.md)操作。下文记录拆分之前的单站流程。

这套工程含桌面和 Android 构建工具、网页源码与发行包。发布站点时使用一份独立的静态副本，保留开发目录和原仓库的历史。下面的命令只做本机检查和导出，不会提交或推送。

## 生成前

从含 `.git` 的开发目录运行，使用 Git 和 Python 3.11 以上版本。

```powershell
python SuiteKit/pages.py
python SuiteKit/check-pages.py
git ls-remote github refs/heads/main
```

第一条列出可发布内容的体积，不会另存大文件。第二条检查页面、真实文件名的大小写、21 份软件更新清单、下载包和校验值。最后一条只读取主站的公开提交号。如果本机远程名为 `origin`，请把命令中的 `github` 换成 `origin`。

GitHub 对[已发布网站的体积](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)和[单文件大小](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)有限制。脚本按十进制 1 GB 预留网站上限，并拦下大小达到 100 MiB 的文件。不建议把本地工作区直接当网站根目录。

## 本次主站的保留项

2026-12-26 核对的公开 `main` 为 `b88d509b904424385a13cf1b8781610ef973d073`。它包含本地根目录没有的「集创赛」目录。要保留该目录的 115 个文件，可在有此 Git 提交的本地工作区执行以下命令。输出目录必须是一个尚不存在的目录。

```powershell
$commit = 'b88d509b904424385a13cf1b8781610ef973d073'
python SuiteKit/pages.py --published-commit $commit --keep '集创赛' --export ../web-projects-pages
```

- 如果远端已更新，先检查变动并改用对应的完整公开提交号。如果本机缺少该提交，可用 `git fetch github main` 获取对象，再核对 `git rev-parse FETCH_HEAD`。脚本只从本机的 Git 对象读取选定目录，原工作区、索引和分支保持原状。
- 只导出本地已有文件时，可用 `python SuiteKit/pages.py --export ../web-projects-pages`。这种用法不会把远端独有的目录带入副本。
- `--published-commit` 只适用于这里的公开仓库。带这个参数时，部分文档截图、演示素材和独立模型压缩包在副本的 Markdown 中引用同一公开提交里的相同文件，按 Git 对象逐个比对。网页的运行资源、实际下载入口和软件更新文件仍由网站本身提供。
- 新建顶层项目后，检查 `SuiteKit/pages.py` 的 `PUBLIC` 发布清单。开发缓存、签名凭据、测试配置、原始参考档案和服务端代码不应出现在发布结果里。

导出后脚本从副本启动临时 HTTP 服务，用 `/web-projects/` 前缀检查实际页面，并逐个读取下载文件比对 SHA-256。导出副本会额外占用约 1 GB 空间，平时使用不带 `--export` 的体积检查即可。

## 浏览器复测

完整副本通过路径与下载校验后，可以用 Chrome 打开各个站内入口。安装了 Python Playwright 的开发机在仓库根目录执行以下两条命令。本次测试使用 Playwright 1.58.0。

```powershell
python SuiteKit/check-browser.py ../web-projects-pages
python SuiteKit/check-browser.py ../web-projects-pages --mobile
```

这两项测试用导出目录提供静态内容，模拟正式主站的域名和路径。测试会屏蔽外部请求，不登录账号，也不会操作个人浏览器窗口。通过后仍需在真正发布后确认线上访问。

## 发布和复核

1. 先复核导出内容和需要保留的线上目录。将导出目录的**内容**放在专门的网站分支根目录，例如 `gh-pages`。保留隐藏的 `.nojekyll` 和文件名大小写。首页应位于根目录，不要再套一层 `web-projects` 文件夹。开发分支继续保存源码和历史。
2. 由仓库所有者按 [GitHub Pages 发布源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)选择已发布的分支和 `/ (root)`。需要沿用 `main` 时，先确认发布内容和体积，勿用副本覆盖包含开发文件的工作区。
3. 保留站点前缀 `https://etherealnymph.github.io/web-projects/`。发布后运行 `python SuiteKit/check-published.py --published --full`。这会从公开地址读取 42 个下载并校验文件，建议在稳定网络下执行。省略 `--full` 可先检查下载大小。独立软件仓库的更新包另见[清单维护](../SuiteKit/updates/README_cn.md)。

| 发布后入口 | 路径 |
| --- | --- |
| [首页](https://etherealnymph.github.io/web-projects/index.html) | `index.html` |
| [FolioNest](https://etherealnymph.github.io/web-projects/FolioNest/index.html) | `FolioNest/index.html` |
| [InkRun](https://etherealnymph.github.io/web-projects/inkrun-online/index.html) | `inkrun-online/index.html` |
| [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) | `portal/downloads.html` |
| [更新清单示例](https://etherealnymph.github.io/web-projects/portal/updates/FolioNest.json) | `portal/updates/FolioNest.json` |

[使用软件更新](../SuiteKit/README_cn.md) · [已完成的测试](../SuiteKit/VERIFICATION.md) · [源码仓库协作](DEPLOY.md)
