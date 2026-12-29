<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/invoice-studio/"><img src="../.github/readme/guanlan.svg" alt="票匣 · 发票工作台" width="106"></a>
</p>

<h1 align="center">票匣 · 发票工作台</h1>

<p align="center">
  <strong>从一叠 PDF 里找出能凑到指定金额的那几张发票。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/invoice-studio/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/invoice-studio/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/invoice-studio) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/invoice-studio/"><img src="../.github/readme/view-invoice-studio.jpg" alt="票匣 · 发票工作台 · 界面预览" width="860"></a><br>
  <sub>票匣 · 发票工作台 · 界面预览</sub>
</p>

## 从这里开始

选择一份测试目录，先预览识别后的文件名。用「凑票模式」给出限额，再用「寻宝模式」按已报销金额反查组合。

[原项目说明](#reference)

在工程目录中运行

```sh
python serve.py
```

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[项目首页](../index.html) · [GitHub Pages 入口](https://etherealnymph.github.io/web-projects/invoice-studio/) · [页面源码](index.html)

票匣在本机识别 PDF 发票。可以批量改名、按限额拆成两组，或用上交的整批发票和实际报销金额查找遗漏。导出只创建副本，原始文件保持不变。

## 打开

| 使用场景 | 入口 | 目录操作 |
| --- | --- | --- |
| 网页版 | 通过 GitHub Pages 或本机静态服务器访问 | 在桌面 Chrome、Edge 中选择授权目录，可在路径框输入其下的相对路径。其他浏览器可选文件并下载 ZIP。 |
| Windows 本地版 | 双击 [start.cmd](start.cmd)，需要 Python 3.10 或更高版本 | 可以选择文件夹，也可以粘贴输入和输出的完整路径。 |
| 其他系统 | 在本目录运行 `python serve.py` | 只使用 Python 标准库，图形选择框需要 Tk。可直接输入绝对路径。 |

本地版只监听 `127.0.0.1`，启动后会自动打开浏览器。在终端按 Ctrl+C 停止。网页和本地版都使用同一套浏览器代码解析 PDF。页面没有远程识别、数据上传或统计服务。重新导入和刷新会清除本页的调整。

首次使用可以点 **载入示例**。7 张演示 PDF 共 120.00 元，均标有演示字样。

右上角的 **外观主题** 可以选择 **跟随系统**、**浅色** 或 **暗色**。默认跟随系统，系统外观变化时页面会立即更新。浏览器按站点地址记住手动选择，切换主题不会清空已导入的发票或计算结果。

## 整理与核对

1. 选择或拖入一个文件夹，也可以选择多张 PDF。只读取第一层 PDF，跳过截图、表格和子文件夹。
2. 检查清单。票匣优先读取价税合计的小写金额，并提取项目名称、规格型号、开票日期、票号和销售方。仅保留能与票面商品匹配的文件名简写。点品名可查看原件，修正商品名或金额。
3. 票号或文件内容重复时默认只选第一张。仅同名同金额、票号不同的发票会分别保留。缺少文字层、票面与文件名不一致等情况需人工核对，默认不计入合计。计算前请确认已选张数及总额。
4. 填写批次和日期。姓名或代号选填，留空时自动省略这一段。导入目录只带出数字批次和日期，金额按已选发票重新计算。可直接编辑完整目录名，点 **恢复自动** 回到模板。
5. 选择输出位置，或留空下载 ZIP。每个文件夹附带 UTF-8 编码的 `发票清单.csv`，包含原件标识、新文件名和合计。单独导出的 CSV 也会使用所选位置，留空则直接下载。已有同名文件夹会追加编号。

**本机偏好**　只有本地版提供 **保存到本机**。可填写代号后保存，下次启动会自动填入并用于命名。清空输入框再保存即可清除。设置以明文存放在本机的 `name.local.txt`，已加入 Git 忽略规则。网页版不读取或存储这份设置。

**隐私范围**　页面隐藏目录路径，清单和组合 CSV 用原件编号代替原文件名。原始 PDF 内容保持不变，查看原件或分享副本时仍可看到票面信息。系统文件选择框由操作系统负责显示。

单张发票按 `品名-金额.pdf` 命名，例如 `电源模块-12.50.pdf`、`电源模块-12.50-2.pdf`。多件商品以顿号分隔。以下示例使用同一批模拟数据。

| 模式 | 目录名示例 |
| --- | --- |
| 发票整理 | `发票1-120.00-11.3` |
| 凑票 A 组 | `发票1A-52.50-11.3` |
| 凑票 B 组 | `发票1B-67.50-11.3` |
| 寻宝 | `发票1（未报销）-20.00-11.3` |

## 凑票

输入限额，勾选一项或多项规则，点 **计算凑票方案**。选择方案后同时导出 A、B 两个文件夹，两组可以独立改名。A 组不超过限额，B 组包含其余已选发票。

- **大金额优先** 从高到低尝试放入 A 组，放不下的跳过。
- **小金额优先** 从低到高尝试。
- **接近度优先** 在不超过限额的所有组合中找最高总额。与大额或小额同时勾选时，还会用所选顺序打破同额组合之间的平局，保留顺序方案供比较。

## 寻宝

选择当时上交的发票文件夹，单独输入**实际已报销金额**。计算按分进行，未报销差额等于已选发票总额减去实际已报销金额。目录标注金额不参与这个计算。假定每张发票要么整张报销，要么整张未报销。部分报销、扣款或缺票可能导致无法匹配。

示例中输入 100 元，未报销差额是 20 元。有两种可能，一张 20 元的温度传感器，或一张 12.50 元的电源模块加一张 7.50 元的连接线。金额相符只说明存在这种可能，请再核对报销记录。

- 结果按组展示，每页 10 组。通过编号可以直接跳转，展开明细能查看原件标识和票号。
- **导出组合 CSV** 每行一组，可指定任意连续编号范围。后台分块生成文件，每份最多 100 万组、128 MB。较大的结果请分段导出。
- 选择一组，再点 **导出所选组合**，只复制该组未报销发票和清单。

## 部署与验证

仓库根目录已有 `.nojekyll`。在 GitHub Pages 的发布目录中保留 `invoice-studio/` 的 HTML、CSS、`theme.js`、所有运行时 `.mjs` 模块、`static/` 和本说明。资源均为相对路径，支持项目子目录，无需构建、CDN 或 Python 服务。不要把个人配置、真实票据或导出文件加入发布目录。双击 HTML 时浏览器会限制 ES 模块加载。

在仓库根目录执行 `python -m http.server 8123 --bind 127.0.0.1`，访问 [静态预览](http://127.0.0.1:8123/invoice-studio/)。在本目录使用 Node.js 24 执行 `node tests.mjs` 检查 PDF 解析、金额、命名、分组、组合索引及 ZIP 回读。

**范围**　优先支持带文字层的中文电子 PDF 发票，每文件一张，正数金额最多两位小数。图片、OFD 和 OCR 暂未支持。未识别的 PDF 可打开原件手工录入。大批次、金额跨度很大时可能超过浏览器内存，程序会提示缩小计算范围。本地路径服务单次写入上限 512 MB。

**随附依赖**　PDF.js 4.10.38（[许可证](static/pdfjs-LICENSE.txt)，[简体中文 CMap 许可证](static/cmaps/LICENSE)）和 fflate 0.8.2（[许可证](static/fflate-LICENSE.txt)）。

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
