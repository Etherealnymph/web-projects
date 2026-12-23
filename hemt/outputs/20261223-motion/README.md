# 晶圆工坊 · 自动旁观与风淋室验收

[打开实验室](../../index.html)　[操作说明](../../README.md)

## 两段旁观录像

| 录像 | 可核对的动作 |
| --- | --- |
| [第一人称，34.8 秒](watch-first-person.webm) | GAA 从更衣开始。7.5 秒两侧喷嘴送风，12.7 秒样片托盘抽出，15.5 秒前往清洗站。28.7 秒关闭玻璃舱门，29.9 秒开始交替外延 SiGe 和 Si。 |
| [竖屏原子层沉积，10.2 秒](watch-ald-portrait.webm) | 从 GAA 沉积工位进入旁观。装片后关门，依次演示三轮吸附、吹扫、反应和再次吹扫，最后开门收片。 |

两段录像均取自本地网页的实际渲染画面。测试中选择 2× 旁观，用固定的帧时钟逐帧采集浏览器窗口，每秒 15 帧。录像展示动作顺序，不能用来推断电脑的实时帧率。附有[第一人称时间点](watch-first-person.json)和[竖屏时间点](watch-ald-portrait.json)。

## 风淋室

![第一人称录像第 7.93 秒，风淋室两侧的四列喷嘴同时送风](watch-shower.jpg)

| 视角 | 桌面 | 竖屏 |
| --- | --- | --- |
| 送风时的第一人称 | [1280 × 720](shower-1280-first-jets.jpg) | [390 × 844](shower-390-first-jets.jpg) |
| 回风时的第一人称 | [1280 × 720](shower-1280-first-filter.jpg) | [390 × 844](shower-390-first-filter.jpg) |
| 送风时的第三人称 | [1280 × 720](shower-1280-third-jets.jpg) | [390 × 844](shower-390-third-jets.jpg) |

[风淋室测试记录](shower-views.json)覆盖 7 种窗口、2 个视角和 2 个送回风阶段。测试将每个喷口中心投影到屏幕，检查两侧各 10 个喷口都落在标题和控制条之间。另从内门前 0.38 米处启动风淋，检查人物走到距内门 2.62 米的标记位置，结束后穿过内门前往样品柜。三维和二维共用门禁与行走逻辑。

另以每秒 8 帧、4× 旁观测试风淋室和出口的四道门。每道门都有 5 帧处于打开途中，人物中心在每个门槛范围内都有 2 帧，门区相邻两帧间移动不超过 0.324 米。记录中的 `doors-webgl` 和 `doors-plan` 分别对应三维和二维模式。

## 加工与测量

在本机 Chrome 以自动画质、4× 旁观从更衣区走到报告页。按工位记录设备实际绘制的工艺阶段，原子层沉积的三次循环分别计数。风淋、取样和两次扫描均计入设备周期。装卸片及开关舱门单独测试，不计入下表的工艺阶段。

| 路线 | 编号步骤 | 设备周期 | 工艺阶段 |
| --- | ---: | ---: | ---: |
| HEMT | 23 | 20 | 92 |
| 180 RF MOS | 41 | 38 | 179 |
| FinFET | 44 | 41 | 211 |
| GAA | 49 | 46 | 239 |
| 合计 | 157 | 145 | 721 |

- [取片](watch-stock.jpg)、[涂胶](watch-wash.jpg)、[曝光](watch-expose.jpg)、[剥离](watch-strip.jpg)和[退火](watch-anneal.jpg)。
- [蒸镀](watch-deposit.jpg)、[交替外延](watch-stack.jpg)、[选择性释放](watch-release.jpg)、[抛光](watch-cmp.jpg)和[输出扫描](watch-probe-out.jpg)。
- [屏幕可见性记录](visibility.json)对比设备窗口内部的多帧像素，排除界面文字、进度条和右侧器件图。检查中先通过「全程旁观」到达目标设备，再暂停到相同的工艺时点，便于复查。
- [HEMT 行走记录](hemt-walk.json)、[180 RF MOS 行走记录](mos-walk.json)、[FinFET 行走记录](fin-walk.json)和[GAA 行走记录](gaa-walk.json)记录从更衣区到分析电脑的连续旁观过程。每份记录含工位、坐标、各阶段帧数、双扫描状态和结算结果。

## 复查

在项目根目录运行，需 Node.js、Python、Playwright 和本机 Chrome。浏览器测试关闭外网访问。本地 HTTP 测试只使用回环地址。`WAFERLAB_OUTPUT` 可指定测试输出目录。

```powershell
node hemt/tests/core.cjs
node hemt/tests/paths.cjs
python -B hemt/tests/observer_actions.py
python -B hemt/tests/airlock.py
python -B hemt/tests/visibility.py
python -B hemt/tests/check.py --native controls mobile hemt mos fin gaa
python -B hemt/tests/inspection.py
python -B hemt/tests/recovery.py
python -B hemt/tests/route.py
python -B hemt/tests/hosting.py
python -B hemt/tests/render.py
```

`--native` 使用 Chrome 的默认图形后端和自动画质。去掉该选项可用 SwiftShader 复查低性能环境。`observer_actions.py` 用可重复的帧时钟模拟每帧 125 至 250 毫秒的慢设备，并在禁用 WebGL 后以 4× 旁观跑完四条路线。`route.py` 在禁用 WebGL 的环境中逐个确认工位，快进单次设备周期，验证手动操作、参数、报告和 CSV。
