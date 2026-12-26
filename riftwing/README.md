# Riftwing

1.0.2 于 2026-12-26 发布。设置中可查看本版版本号、更新日期和作者主页。网站、离线 HTML 与 Windows 程序共用同一界面。

在设置中选择「检查更新」。Windows 版会校验发布签名和安装包，点击「退出后安装」后请保存工作并正常退出。也可在「本地更新清单」中选择随桌面安装包提供的 JSON 文件。网页版会在你确认刷新后载入新版本，请先保存未提交的内容。

作者：[Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

一款离线单人太空射击游戏。坐进战机驾驶舱，在行星环、熔岩星轨道和黑洞附近追击敌机，拦截鱼雷，最终摧毁旗舰。

## 开始游戏

- **网页版**　用支持 WebGL 的新版 Chrome 或 Edge 打开 [Riftwing.html](Riftwing.html)。游戏的代码、字体和画面资源都在这一个文件中，可以单独复制。
- **Windows x64**　双击 [Riftwing.exe](windows/Riftwing.exe)。移动到另一台电脑时请复制整个 [windows](windows/) 文件夹，保留里面的 DLL 和授权说明。需要 .NET Framework 4.6.2 或更高版本及 Microsoft Edge WebView2 运行时。应用本身无需安装，未作数字签名。
- **便携包**　[下载 Windows 压缩包](Riftwing-Windows.zip)，完整解压后启动。包内也有一个可独立运行的网页副本。
- **触屏**　打开网页版后建议横屏。左手拖动摇杆平移或推进，推到底可以加速。右手在空白处拖动转向，也可以按住机炮按钮同时拖动和射击。

![第一人称交火画面](media/battle.jpg)

[观看一场完整战役](media/Riftwing.mp4) · [查看机库](media/hangar.png) · [查看旗舰战](media/flagship.jpg)

预览由测试飞行员使用正常的瞄准、移动和武器输入完成，关间立即选择改装。游戏内的敌机、弹道、伤害、画面和音效都来自同一组代码。实际游玩时由你控制战机。

## 第一次出击

先选 **新兵 · 突袭战役**。开局有一架截击机在正前方。按住左键扫射，击毁后点按 Q 转向下一个目标，配合 A、D 横移躲开来袭炮火。当锁定框变成金色，右键发射追踪导弹。准星下方是热量，松开扳机可以散热。

| 操作 | 键鼠 |
| --- | --- |
| 瞄准与转向 | 移动鼠标或按方向键 |
| 向前、后退 | W、S |
| 向左、向右 | A、D |
| 上升、下降 | R、F |
| 向前加速 | Shift |
| 机炮 | 左键或 J，可按住 |
| 导弹 | 右键或 K，按住会在锁定后发射，轻点可快速发射 |
| 转向敌人 | 点按 Q |
| 闪避 | 空格，可配合 A、D、R、F 指定方向 |
| 电磁脉冲 | E，蓄满后可用 |
| 改装选择 | 点击卡片或按 1、2、3 |
| 暂停 | Esc 或 P，离开窗口也会暂停 |
| 静音 | M 或机库音量按钮 |
| 回放 | 结算页点回看，空格暂停或播放，Esc 返回 |

如果浏览器不允许锁定鼠标，移动准星到画面边缘仍可转向。按 Q 能快速把目标拉回视野。全屏按钮在机库右上角。

## 战术

1. **突破封锁**　击毁 9 架敌机。连续击毁的间隔小于 5 秒可提高得分倍率，最高 5 倍。每击毁一个目标恢复 5 点护盾。连续约 4 秒没有受击，护盾开始自动恢复。
2. **清剿轰炸机群**　击毁 14 个目标。粉色鱼雷会追踪你，可以用机炮拦截。来袭炮弹足够近时闪避，能够反击并获得额外分数与脉冲能量。小行星能挡住双方炮火，撞上去也会受损。
3. **旗舰决战**　先击毁左右两翼和上方的橙色护盾发生器。中央蓝紫色护罩消失后，持续攻击反应堆。主炮预警从「主炮锁定」切换到「立即闪避」时做侧向机动。

对目标造成伤害可以给脉冲充能。释放脉冲会清除敌方弹头、重创范围内的目标，并解除机炮过热。主炮光束需要单独躲避。

每次过关可以改装战机。电弧弹链会攻击附近第二个目标，蜂群导弹会追加两枚导弹，超频炮管能提高持续火力。回收装甲、相位引擎和脉冲反应堆分别强化修复、反击与脉冲。无尽战区会在旗舰战后进入下一轮，保留改装，逐步增强敌人。已取得全部改装后可选全面维修。

结算页能回看当前关卡最后 12 秒，支持拖动、半速、正常和两倍速。游戏会按原始输入重新计算这一段战斗。粒子和镜头震动会重新生成。回放只留在本局内存中，返回机库或重新出击后释放。

## 设置与存档

- 从机库右上角或暂停菜单打开设置。可调整字体、默认窗口大小、主题、画面质量、灵敏度、音量、驾驶舱显示和镜头震动。
- 默认大小用于下次启动桌面窗口，并限制在屏幕工作区内。网页版设置里的「在新窗口打开」会请求所选大小，最终尺寸受浏览器限制。
- 主题可选日间、夜间或跟随系统。手动选择后保持不变。跟随系统模式会实时响应系统外观变化。
- 设置和各模式、难度的最高分保存在本机。网页版使用浏览器本地存储，移动文件、无痕模式或清理浏览器数据可能影响存档。桌面版写入 `windows/.riftwing/`，请把程序放在可写目录。两个版本各自保存。
- 画面卡顿时先选择「流畅」，再缩小窗口。无法初始化三维图形时，请检查浏览器的 WebGL 和硬件加速是否可用。

## 工程复现

下面的命令均在本目录执行。只玩游戏不需要开发工具。

| 位置 | 内容 |
| --- | --- |
| [index.html](index.html) | 开发版入口，直接读取本地资源 |
| [src/combat.js](src/combat.js) | 每秒 120 次固定步长的飞行、伤害、武器与敌机逻辑 |
| [src/cosmos.js](src/cosmos.js)、[src/fleet.js](src/fleet.js)、[src/cockpit.js](src/cockpit.js) | 星空着色器、程序化舰船与座舱 |
| [src/renderer.js](src/renderer.js)、[src/effects.js](src/effects.js)、[src/hud.js](src/hud.js) | 三维场景、粒子、火控和雷达 |
| [src/audio.js](src/audio.js)、[src/replay.js](src/replay.js)、[src/app.js](src/app.js) | 合成音频、回放、输入与界面流程 |
| [src/Host.cs](src/Host.cs) | WinForms 宿主，仅提供内置游戏页面 |
| [tests/pilot.js](tests/pilot.js) | 用于通关测试和生成预览的飞行控制器 |

### 构建与检查网页版

需要支持内置测试框架的 Node.js 20 或更高版本。浏览器测试另外需要 Python 3、Playwright 和本机 Chrome。

```powershell
node ./tools/icon.cjs
node ./tools/build.cjs
node --test ./tests/combat.test.cjs
node ./tests/variety.cjs
python ./tests/browser.py
python ./tests/keyboard.py
```

`python ./tests/browser.py --source` 检查开发版。浏览器测试会离线运行，截图保存在 `.work/screens/`。浏览器流程测试在部分关卡中注入伤害以快速检查界面。战斗测试用飞行与武器指令打通战役和两轮无尽模式。随机测试覆盖 60 个战役和 10 组机动输入。独立的键盘测试会点击进入新兵战役，随后只发送按键，因敌人动作和改装选项存在随机性，各局战果会有差异。

### 构建 Windows x64

需要 Windows 上的 .NET Framework 64 位 C# 编译器。默认复用随附的 WebView2 组件，可以离线重新编译。如需补齐 DLL，将 [Microsoft.Web.WebView2 1.0.2903.40](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2903.40) 的 NuGet 包解压到 `.work/webview/`，并为构建脚本传入 `-SdkPath ./.work/webview`。

```powershell
& ./tools/windows.ps1
python ./tests/distribution.py
python ./tools/pack.py
Start-Process -FilePath ./windows/Riftwing.exe -ArgumentList '--self-test' -WindowStyle Hidden -Wait
Start-Process -FilePath ./windows/Riftwing.exe -ArgumentList '--test-restore' -WindowStyle Hidden -Wait
```

桌面自测使用 `.work/smoke/` 内的独立配置，报告为 `start.txt` 和 `restore.txt`。构建后的程序包含网页版资源及六个尺寸的图标。打包请排除 `.work/` 与 `.riftwing/`。

### 生成预览

安装 Python 的 Playwright 并准备 Chrome、带有 H.264 编码器的 FFmpeg。运行 `python ./tools/capture.py` 会从游戏代码导出 1600 × 900、60 帧每秒的战役预览，覆盖同名的 `media/Riftwing.mp4`。可以用 `--ffmpeg` 指定编码器。

## 第三方组件

- Three.js r160 使用 [MIT 许可](assets/THREE-LICENSE.txt)。
- Space Grotesk 数字及拉丁字形使用 [SIL 开放字体许可](assets/OFL.txt)。中文使用设备系统字体。
- Windows 宿主随附 [WebView2 授权说明](windows/WebView2-LICENSE.txt) 和 [第三方声明](windows/WebView2-NOTICE.txt)。

游戏中的飞船、行星、星云、战斗效果、机舱、图标和声音均由本工程代码生成。游戏无需连接服务器。
