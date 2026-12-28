# 观澜门户

[首页](../index.html) · [分区索引](docs/sections/README.md) · [全站搜索](search.html) · [下载中心](downloads.html)

从仓库根目录运行 `python ../web-education/courses/serve.py`，然后打开[本地首页](http://127.0.0.1:8123/)。

[景点](sights.html) 收录三所校园和四幅画，均可双击离线打开。按 G 预约站点缓停，Y 切换天气，N 切换循环或单圈。每个项目有独立的入口、封面和收藏。三所学校分别维护场景，画卷共用 [Virworld](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md)，七处景点共用 [campus-ride](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README.md) 的行驶与天气逻辑。详见[游览说明](docs/sections/sights/README_CN.md)。

## 更新入口

- 在 [catalog.js](assets/catalog.js) 维护卡片。首页、分区、搜索和收藏共用第一条链接作为项目标识。
- [首页](../index.html) 的 `#recentAdditions` 决定「最近收录」的顺序。前三个入口同时显示在上方的三张推荐卡中。早先的项目仍可通过目录或搜索访问。同步更新分区 HTML 中的无脚本入口、分区指南和仓库 README 的统计。
- [下载中心](downloads.html) 直接引用 [tools](../tools/README.md) 的 ZIP。替换包后同步更新文件名、大小和 [校验清单](../tools/SHA256SUMS)。单独提供的 APK、MSI 和便携包保存在 [assets/downloads](assets/downloads/)。

安装 Python Playwright 并准备好 Chrome 后，在仓库根目录运行 `python portal/tests/portal.py` 检查链接、下载包和浏览器布局。更多细节见[门户维护说明](assets/README_CN.md)。
