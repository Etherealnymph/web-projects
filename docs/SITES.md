# 观澜四站发布

在四个仓库的上级目录运行 `python -B web-projects/.github/publish.py --push`。上传程序会检查四个仓库，提交各自目录中未忽略的改动和删除，依次推送有变动的站点，并等待 GitHub Pages 的结果。请先保存所有希望发布的内容。暂时不想公开的源文件请移出四个站点或加入对应的 `.gitignore`。

| 本地目录 | GitHub 与网站 | 放置内容 |
| --- | --- | --- |
| `web-projects` | [主站](https://etherealnymph.github.io/web-projects/) | 首页、门户、软件、工具、下载中心 |
| `web-games` | [游戏](https://etherealnymph.github.io/web-games/) | 游戏项目及其运行资源 |
| `web-education` | [教学](https://etherealnymph.github.io/web-education/) | 课程、芯片实验、题库、竞赛资料 |
| `web-assets` | [景点与资源](https://etherealnymph.github.io/web-assets/) | 校园、画卷、共享模型和媒体 |

四个目录名与 GitHub 上的仓库名一致。新增项目放进对应目录，入口需要出现在门户时，在 `web-projects/portal/assets/catalog.js` 添加卡片。统一入口按所在目录发布，不会自动移动源码。单独打开某一个仓库的 Git 客户端推送只会影响该仓库。

## 预览与链接

- 双击 `web-projects/index.html` 可以浏览首页，大部分静态页面也可直接打开。涉及模块、WebAssembly、课件或网络请求时，用下方第三条命令，它会自动打开浏览器。关闭命令行窗口或按 Ctrl+C 可停止本地服务。
- 路径从文件所在位置计算。例如从 `web-projects/index.html` 进入游戏可写 `../web-games/skyarc/index.html`，从 `web-games/skyarc/index.html` 返回游戏分区可写 `../../web-projects/portal/games.html`。门户目录内的卡片数据统一相对于主站根目录。
- 各站均使用 `main` 和 GitHub Actions。主站会给已迁移的 HTML 文件生成跳转页，并保留原查询参数和锚点。直接请求图片、脚本和数据文件时要使用新地址。

## 安装包

把待发布的独立下载文件放在 `web-projects/tools/` 或 `web-projects/portal/assets/downloads/` 的第一层。保持网页中的相对链接，并更新相应版本号、更新清单和校验值。

- ZIP、APK、MSI、EXE、7Z、RAR、DMG、TAR、GZ、AAB 文件达到 5,000,000 字节后，统一入口会将新内容传到 [GitHub Releases](https://github.com/Etherealnymph/web-projects/releases)，核对 SHA-256，并在发布的 HTML 中替换下载地址。已发布的相同内容复用已有附件。本地文件原样保留。
- 旧版应用的自动更新器还会使用主仓库的 Raw 地址。对应的当前版本安装包在普通 Git 单文件限制内时保留兼容副本，Pages 不再打包它们。超过 100 MiB 的独立下载可以发布到 Releases，但仍依赖 Raw 的旧客户端需要通过下载中心手动更新。
- Releases 单个附件必须小于 2 GiB。运行时直接读取的模型、视频、网页脚本等仍属于所在站点，普通 Git 单文件不超过 100 MiB。每个站点预留空间，发布检查上限为 980 MB。

## 命令与故障排查

在四个站点共同的上级目录运行以下命令。需要 Git、Python 3.11 或更高版本、requests 和已登录的 Git Credential Manager。

```powershell
python -B web-projects/.github/publish.py
python -B web-projects/.github/publish.py --push
python -B web-education/courses/serve.py --port 0 --open
```

第一行只做本地检查，第二行执行完整发布，第三行启动预览。四个仓库的推送彼此独立。若一处网络中断，已成功的站点保持在线。再次运行发布入口即可重试未完成的步骤。远端有新提交时应先查看对应仓库的差异，不要强制覆盖。部署失败时查看控制台给出的 Actions 链接。

在其他电脑上可将四个仓库分别克隆到同级目录，统一使用名为 `github` 的 HTTPS 远端。使用 `git clone -o github https://github.com/Etherealnymph/web-games.git` 的形式，依次替换仓库名。只存于 Releases 的附件需要从 `web-projects/.github/releases.json` 指定的网址下载后，才能在没有网络的情况下直接打开本地安装包。
