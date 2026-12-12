# 地理数据来源与使用边界

## Natural Earth 陆地轮廓

- 项目：[Natural Earth](https://www.naturalearthdata.com/)
- 数据集：`ne_110m_land`，1:110 million 的全球陆地轮廓。
- 获取日期：2026-11-04。
- 数据来源：[Natural Earth vector / ne_110m_land.geojson](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)。
- 原始数据地址：<https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson>。
- 使用许可：[Natural Earth Terms of Use](https://www.naturalearthdata.com/about/terms-of-use/)。Natural Earth 数据属于公共领域。

本项目读取 Polygon 的外环，保留 127 个环、5,091 个坐标点，将经纬度四舍五入至小数点后四位，嵌入 `js/geography.js`。轮廓随页面离线运行，不依赖在线地图服务或 API Key。将高纬度图形用于平面展示会出现投影形变；原始数据比例尺决定了小岛、狭窄海湾和海岸细节的精度上限。

## 全球底图

[Blue Marble](https://science.nasa.gov/svs/blue-marble-a-seamless-image-mosaic-of-the-earth-wms/) 由 Reto Stöckli 制作，来源为 NASA Goddard Space Flight Center。项目随附 [2048 × 1024 原始合成影像](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a002900/a002915/bluemarble-2048.png)，保存在 `assets/blue-marble-2048.png`。地球远征地图缩放小于 3 倍时显示该离线底图，放大后切换到本地地形图。全球大陆使用等距圆柱投影，地球平均半径取 6,371,008.8 米。高纬度东西向距离有形变，合成图与简化矢量海岸可能有偏差。大陆模式的高程与营地由游戏生成。

## 三座城市的高程

北京、华盛顿、东京各覆盖 32,768 × 32,768 米。使用 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 [Terrarium 编码](https://github.com/tilezen/joerd/blob/master/docs/formats.md)，通过 AWS Open Data 获取第 10 级瓦片。高程数据署名见 [Tilezen 来源说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。

> Elevation data from Mapzen, including USGS 3DEP (formerly NED), GMTED2010 and SRTM, and NOAA ETOPO1.

`tools/terrain.py` 给出每座城市投影原点，用当地纬度缩放经度。每隔 128 米采样，按米取整，编码为 257 × 257 个小端有符号 16 位数，保存在 `js/elevation.js`。如需重新生成，在安装 Pillow 且可联网的环境下运行 `python tools/terrain.py`。游戏运行时无需联网获取瓦片。采样间距并不代表测量精度。

地形采样器抑制局部异常尖峰，双线性插值后将平坦的中心街区逐渐过渡到外围起伏。道路、水岸、建筑、商店和可通行范围均经过玩法调整。缺少高程文件或导入未指定该数据的旧世界时保留程序地形。世界存档只保存配置和编辑数据，跨机器还原需携带相应版本的游戏文件。

## 场景造型参考

- 北京中轴与环路参考 [NASA 的北京卫星图](https://science.nasa.gov/earth/earth-observatory/bustling-beijing-153285/)，桥梁排列参考 [故宫博物院](https://www.dpm.org.cn/explore/building/236439.html)。
- 东京湾岸参考 [JAXA 的东京地区观测](https://www.eorc.jaxa.jp/en/earthview/2010/tp100203.html)。[东京塔](https://www.tokyotower.co.jp/index.html) 的全高和两层观景台高度分别采用 333、150 和 250 米。独立的日本小地图保留缩比版本，并参考 [NASA 富士山影像](https://science.nasa.gov/earth/earth-observatory/mount-fuji-bare-again-after-fleeting-snow-153593/) 处理放射状山脊和雪线。
- 华盛顿纪念碑高度参考 [美国国家公园管理局](https://home.nps.gov/wamo/faqs.htm)，轴线与倒影池参考 [The Cultural Landscape Foundation](https://www.tclf.org/sites/default/files/microsites/wot-guide-dc/index.html)。

这些场景为艺术化模型，未逐栋配准，不能用于导航或测绘。飞行群岛为虚构地形。主界面封面为原创生成插画，其余九张地区预览图和 `docs/windward.jpg` 均为游戏实机截图。游戏内声音由 Web Audio 在本地合成。
