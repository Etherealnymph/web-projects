# 观澜门户

[首页](../index.html) · [分区索引](docs/sections/README.md) · [全站搜索](search.html) · [下载中心](downloads.html)

从仓库根目录运行 `python -m http.server 8123 --bind 127.0.0.1`，然后打开[本地首页](http://127.0.0.1:8123/)。

## 更新入口

- 在 [catalog.js](assets/catalog.js) 维护卡片。首页、分区、搜索和收藏共用第一条链接作为项目标识。
- [首页](../index.html) 的 `#recentAdditions` 决定「最近收录」的顺序。前三个入口同时显示在上方的三张推荐卡中。早先的项目仍可通过目录或搜索访问。同步更新分区 HTML 中的无脚本入口、分区指南和仓库 README 的统计。
- [下载中心](downloads.html) 直接引用 [tools](../tools/README.md) 的 ZIP。替换包后同步更新文件名、大小和 [校验清单](../tools/SHA256SUMS)。单独提供的 APK、MSI 和便携包保存在 [assets/downloads](assets/downloads/)。

安装 Python Playwright 并准备好 Chrome 后，在仓库根目录运行 `python portal/tests/portal.py` 检查链接、下载包和浏览器布局。更多细节见[门户维护说明](assets/README_CN.md)。
