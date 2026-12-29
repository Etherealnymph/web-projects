<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/"><img src="../.github/readme/guanlan.svg" alt="观澜门户" width="106"></a>
</p>

<h1 align="center">观澜门户</h1>

<p align="center">
  <strong>从一个关键词出发，在课程、工具和作品之间跳转。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/portal) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/"><img src="../.github/readme/view-portal.jpg" alt="观澜首页 · 从顶部搜索进入项目" width="860"></a><br>
  <sub>观澜首页 · 从顶部搜索进入项目</sub>
</p>

## 从这里开始

按 Ctrl + K 或 ⌘ K 输入“电路”，用方向键选择项目。把常用入口加入收藏，下次从「我的空间」继续。

[十二个分区](docs/sections/README_CN.md) · [全站搜索](https://etherealnymph.github.io/web-projects/portal/search.html) · [AnalogIC](https://etherealnymph.github.io/analogic/) · [原项目说明](#reference)

[返回观澜首页](https://etherealnymph.github.io/web-projects/)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **主题分区** | 按主题进入 12 个分区，查看各分区的站内项目和外部资料。 | [中文](docs/sections/README_CN.md) · [EN](docs/sections/README_EN.md) | [打开](https://etherealnymph.github.io/web-projects/index.html) |
| **网站改版对照** | 拖动分隔线或按方向键，对照首页与工具界面改版前后的布局。 | [中文](docs/compare/README_cn.md) · [EN](docs/compare/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/portal/docs/compare/index.html) |
| **全站搜索** | 输入项目名或关键词，选择搜索结果进入相应工程。 | [中文](docs/search/README_cn.md) · [EN](docs/search/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/portal/search.html) |
| **本地服务指南** | 查阅知集、博客和行情接口的运行环境与本机入口。 | [中文](docs/local-services/README_cn.md) · [EN](docs/local-services/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/portal/local-services.html) |
| **软件下载与校验** | 按设备挑选 APK、MSI 或 ZIP，下载后核对相应的 SHA-256。 | [中文](docs/downloads/README_cn.md) · [EN](docs/downloads/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/portal/downloads.html) |
| **应用更新记录** | 按应用查阅版本、更新日期、文件名和校验信息。 | [中文](updates/README_cn.md) · [EN](updates/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/portal/updates) |
| **Guanlan Portal · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/portal/tests) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[首页](../index.html) · [分区索引](docs/sections/README_CN.md) · [全站搜索](search.html) · [下载中心](downloads.html)

从仓库根目录运行 `python ../web-education/courses/serve.py`，然后打开[本地首页](http://127.0.0.1:8123/)。

[景点](sights.html) 收录六座校园和四幅画，均可双击离线打开。按 G 预约站点缓停，Y 切换天气，N 切换循环或单圈。校园按 C 选联游线路，J 更改时段，H 更改季节，M 指路，V 沿路走。每个项目有独立的入口、封面和收藏。校园按校区分别维护场景，画卷共用 [Virworld](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md)，十处景点共用 [campus-ride](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README_cn.md) 的行驶与天气逻辑。详见[游览说明](docs/sections/sights/README_CN.md)。

## 更新入口

- 在 [catalog.js](assets/catalog.js) 维护卡片。首页、分区、搜索和收藏共用第一条链接作为项目标识。
- [首页](../index.html) 的 `#recentAdditions` 决定「最近收录」的顺序。前三个入口同时显示在上方的三张推荐卡中。早先的项目仍可通过目录或搜索访问。同步更新分区 HTML 中的无脚本入口、分区指南和仓库 README 的统计。
- [下载中心](downloads.html) 直接引用 [tools](../tools/README_cn.md) 的 ZIP。替换包后同步更新文件名、大小和 [校验清单](../tools/SHA256SUMS)。单独提供的 APK、MSI 和便携包保存在 [assets/downloads](assets/downloads/)。

安装 Python Playwright 并准备好 Chrome 后，在仓库根目录运行 `python portal/tests/portal.py` 检查链接、下载包和浏览器布局。更多细节见[门户维护说明](assets/README_CN.md)。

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

[assets/React-Bits-LICENSE.md](assets/React-Bits-LICENSE.md)

[↑ 回到顶部](#top)
