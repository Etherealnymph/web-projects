# 地理数据来源与使用边界

## 洛神世界

[原卷图像](assets/luoshen.png) 为用户提供的 5003 × 250 PNG，直接复制到项目中。SHA-256 为 `fafe1b01c864ae388fd1226ddcd1505be8bd12fe13c992cc82144727a854aace`。原卷模式直接显示这份文件，适窗与全卷按屏幕比例缩放，1∶1 对应一个源像素占一个 CSS 像素。原图上的人物、服饰、树木、水纹、文字、题跋、接缝与印章均保留。钤印只写入本机的收藏记录。

[入画漫游](luoshen.html) 以原图横坐标安排十二景，沿洛水展开。人物从画中重复出现的形象分别建模，包含衣裙、宽袖、发饰、披帛等。纵深、背面、具体树形、地貌、水面运动、光线和音效由游戏推演。3D 世界不具备逐像素或逐树复原的依据。

图意参考[故宫博物院《顾恺之洛神赋图卷（宋摹）》](https://www.dpm.org.cn/collection/paint/234597.html)。赋文选自曹植[《洛神赋》](https://zh.wikisource.org/zh-hans/洛神賦)，字形按简体显示。景名和赏画提示为游戏编写，十二处配句依画中形象选取，不代表原作分章、题字或对所附图片版本的鉴定。

## 默认地图布局

[十张地图总览](docs/atlas-geography.jpg) · [九处 3D 场景](docs/atlas.jpg) · [校园地图](docs/atlas-campus.jpg)

在“沙盒世界”里选择“地理布局与历史复原”。按 P 可查看北向地图，向右为东。点击地名会把玩家放在地标旁可站立的地面。标记点和落脚点可以相差数十米。旧地图从“经典沙盒 · 旧存档”进入。两种布局分别保存，导入已有完整地图会保留文件中的布局。

### 街道、水体和建筑轮廓

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，经 © [OpenMapTiles](https://openmaptiles.org/) 和 [OpenFreeMap](https://openfreemap.org/) 提供。街区数据库 [js/atlas-streets.js](js/atlas-streets.js) 在 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 下提供。文件内含一条可直接读取的数据赋值语句。来源为 [OpenFreeMap Planet](https://tiles.openfreemap.org/planet) 矢量瓦片，打包时使用 20261122_124456_pt 版本。构建过程合并使用 79 张瓦片，以地图中心纬度换算经度距离，向东为正 X，向南为正 Z。

| 地图 | 局部原点，东经为正 | 核心区东西 × 南北 | 布局参考 |
| --- | --- | --- | --- |
| 北京 | 116.39400°, 39.91200° | 4.60 × 7.80 km | [北京中轴线](https://whc.unesco.org/en/list/1714/) |
| 华盛顿 | −77.03530°, 38.88950° | 5.50 × 3.80 km | [美国国家公园管理局国家广场地图](https://home.nps.gov/nama/planyourvisit/maps.htm) |
| 东京 | 139.75640°, 35.67100° | 4.52 × 5.56 km | [东京观光地图](https://www.gotokyo.org/jp/tourists/attractions/attraction/documents/j_all.pdf#page=2) |
| 故宫 | 116.39090°, 39.91635° | 1.12 × 1.40 km | [故宫博物院](https://www.dpm.org.cn/Visit.html) |
| 电子科技大学清水河校区 | 103.92940°, 30.75342° | 2.20 × 1.80 km | [电子科技大学清水河校区平面图](https://www.gla.uestc.edu.cn/__local/7/E7/39/B87356E6A6DDBB229F9151A964F_3CF4AC39_B4C02.pdf?e=.pdf#page=5) |
| 珠海一中梅华西路校本部 | 113.52273°, 22.28290° | 0.92 × 0.92 km | [珠海一中](https://zhdyzx.cn/) |

核心区使用第 14 级瓦片，按米换算，轮廓简化并量化到半米。城市核心区外的 32.768 km 见方范围使用第 11 级主路和水系，缺少逐栋模型。建筑轮廓按瓦片边缘裁剪，有时会分成多块。舍弃小碎片、部分小建筑和悬空构件。建筑高度来自可用的渲染字段，缺失时取近似高度。道路采用分类宽度，未逐层复原立交和隧道。城市核心区地面做了平整处理。

地图、3D 地表、近处建筑碰撞共享矢量轮廓。可进入的教学楼、宫门、殿堂等重点模型替换了对应部分的外壳。两所学校保留了院落和教学区的相对位置，楼名、用途及入口有推定成分，课堂、楼梯和电梯使用游戏布局。其他建筑多为外壳。地面、室内道具、交通工具与任务区均经过游戏化调整。不能据此判断现实中的房间分布或通行条件。

### 区域、世界大陆和唐长安

- 日本列岛水平缩尺 1∶450，台湾区域 1∶100。采用 Natural Earth 的 [1∶1000 万陆地轮廓](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) 与 [主要道路](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/)。地图包含范围内的周边陆地。离岛会被边界裁切或因简化而省略，城市按位置放置示意建筑群。两图均夸大山地垂直比例。
- 世界大陆采用同一版陆地数据，轮廓简化容差为 0.018°。全球高程网格为 1025 × 513，赤道附近间距约 39 km，超过南北纬 85° 的高程采样限于边缘。营地与活动区为游戏内容。
- [js/atlas-relief.js](js/atlas-relief.js) 包含上述三张图的海岸与 [Mapzen Terrarium 高程](https://registry.opendata.aws/terrain-tiles/)。全球使用第 3 级瓦片，日本和台湾分别用第 6 级、第 8 级，并重采样为 513 × 513。高程来源包括 USGS、GMTED2010、SRTM 与 NOAA ETOPO1，详见下文。
- 唐长安按 1∶5 展示，参考[唐长安城复原资料](https://www.hainanmuseum.org/hnbwgcms/info/3286)和[长安城考古资料](https://szzy.7lue.cn/read/534b9b583763f827d3c33bbbad3848d5/d26610cfe2350007e88c0f768ee352e5.md)。以约 9721 × 8651 米的外郭城为参考，表现朱雀大街、宫城、皇城、东西市、大明宫和曲江池的相对位置。大明宫中轴参考[《陕西省志·建设志》古代建筑篇](https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsz/szdylpdf/201404/P020240923623109161543.pdf#page=111)，按缩尺将含元殿放在丹凤门北约 120 个游戏米处，宣政殿再向北约 60 米。坊内房屋为程序化推演，未锁定某一年的全部建筑。

### 重新构建离线数据

游戏可直接离线运行。重建数据才需要 Python 3、mapbox-vector-tile、pyshp、Shapely 2、Pillow、NumPy 和 requests。在本目录运行 `python tools/atlas.py 路径到缓存目录 --fetch` 下载并生成两份离线文件。使用已有完整缓存时去掉 `--fetch`。只重建一类时加 `--only streets` 或 `--only relief`。使用空缓存时会取当前上游版本，结果可能与打包数据不同。

## 经典沙盒的 Natural Earth 陆地轮廓

- 项目：[Natural Earth](https://www.naturalearthdata.com/)
- 数据集：`ne_110m_land`，1:110 million 的全球陆地轮廓。
- 获取日期：2026-11-04。
- 数据来源：[Natural Earth vector / ne_110m_land.geojson](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)。
- 原始数据地址：<https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson>。
- 使用许可：[Natural Earth Terms of Use](https://www.naturalearthdata.com/about/terms-of-use/)。Natural Earth 数据属于公共领域。

本项目读取 Polygon 的外环，保留 127 个环、5,091 个坐标点，将经纬度四舍五入至小数点后四位，嵌入 `js/geography.js`。轮廓随页面离线运行，不依赖在线地图服务或 API Key。将高纬度图形用于平面展示会出现投影形变；原始数据比例尺决定了小岛、狭窄海湾和海岸细节的精度上限。

## 全球底图

[Blue Marble](https://science.nasa.gov/svs/blue-marble-a-seamless-image-mosaic-of-the-earth-wms/) 由 Reto Stöckli 制作，来源为 NASA Goddard Space Flight Center。项目随附 [2048 × 1024 原始合成影像](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a002900/a002915/bluemarble-2048.png)，保存在 `assets/blue-marble-2048.png`。地球远征地图缩放小于 3 倍时显示该离线底图，放大后切换到本地地形图。全球大陆使用等距圆柱投影，地球平均半径取 6,371,008.8 米。高纬度东西向距离有形变，合成图与简化矢量海岸可能有偏差。经典沙盒的大陆高程与营地由游戏生成。

## 三座城市的高程

北京、华盛顿、东京各覆盖 32,768 × 32,768 米。使用 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 [Terrarium 编码](https://github.com/tilezen/joerd/blob/master/docs/formats.md)，通过 AWS Open Data 获取第 10 级瓦片。高程数据署名见 [Tilezen 来源说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。

> Elevation data from Mapzen, including USGS 3DEP (formerly NED), GMTED2010 and SRTM, and NOAA ETOPO1.

`tools/terrain.py` 给出每座城市投影原点，用当地纬度缩放经度。每隔 128 米采样，按米取整，编码为 257 × 257 个小端有符号 16 位数，保存在 `js/elevation.js`。如需重新生成，在安装 Pillow 且可联网的环境下运行 `python tools/terrain.py`。游戏运行时无需联网获取瓦片。采样间距并不代表测量精度。

地形采样器抑制局部异常尖峰，双线性插值后将平坦的中心街区逐渐过渡到外围起伏。道路、水岸、建筑、商店和可通行范围均经过玩法调整。缺少高程文件或导入未指定该数据的旧世界时保留程序地形。世界存档只保存配置和编辑数据，跨机器还原需携带相应版本的游戏文件。

## 场景造型参考

- 北京中轴与环路参考 [NASA 的北京卫星图](https://science.nasa.gov/earth/earth-observatory/bustling-beijing-153285/)，桥梁排列参考 [故宫博物院](https://www.dpm.org.cn/explore/building/236439.html)。
- 东京湾岸参考 [JAXA 的东京地区观测](https://www.eorc.jaxa.jp/en/earthview/2010/tp100203.html)。[东京塔](https://www.tokyotower.co.jp/index.html) 的全高和两层观景台高度分别采用 333、150 和 250 米。经典沙盒的日本小地图保留缩比版本，并参考 [NASA 富士山影像](https://science.nasa.gov/earth/earth-observatory/mount-fuji-bare-again-after-fleeting-snow-153593/) 处理放射状山脊和雪线。
- 华盛顿纪念碑高度参考 [美国国家公园管理局](https://home.nps.gov/wamo/faqs.htm)，轴线与倒影池参考 [The Cultural Landscape Foundation](https://www.tclf.org/sites/default/files/microsites/wot-guide-dc/index.html)。

这些场景为艺术化模型，未逐栋配准，不能用于导航或测绘。飞行群岛为虚构地形。主界面封面为原创生成插画，其余九张地区预览图和 `docs/windward.jpg` 均为游戏实机截图。游戏内声音由 Web Audio 在本地合成。
