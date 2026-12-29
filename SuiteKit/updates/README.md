# 软件更新清单

[简体中文](README_cn.md) · [English](README_en.md) · [查阅资料 / View files](https://github.com/Etherealnymph/web-projects/tree/main/portal/updates)

[使用更新功能](../README.md) · [软件清单](../../tools/README.md) · [下载中心](../../portal/downloads.html)

更新由设置页手动触发，不安装常驻服务。网页版按本站相对路径读取 `portal/updates/<App>.json`。Android 和 Windows 客户端优先查对应独立仓库的 `release/update.json`（如有），其余使用 Etherealnymph 的 `web-projects` 项目 GitHub Pages 地址和 main 分支原始文件。主站软件的 APK 放在 `portal/assets/downloads/`，Windows 包位于 `tools/`。保留各文件名的大写和小写。

## 更新前

1. 每次发布都提高应用的三段版本号，填写实际发布日期。Android 还要提高 versionCode，保留原 applicationId 和签名。旧版签名不兼容时，保留用户现有的安装和数据。
2. 检查本次涉及的源码，独立仓库的客户端更新代码由本目录的公开源码生成。用 `android_update.py`、`web_update.py`、`windows_update.py` 比较，需要同步时才加 `--write`。前者的 `--checkouts` 指向独立项目父目录，后者的 `--desktop` 包含本机构建器和桌面项目。
3. 分别构建并验证发行包。安装更新使用的 Windows 验证公钥在 `update-public.xml`。各客户端通过 `build-client.cmd` 将更新器编译为独立组件。应用安装目录、个人设置、书库、游戏进度和对话均不作为检查参数。
4. **保留原发布身份。** 签名工作站单独存放受当前 Windows 用户保护的 `updates-v1.dpapi`，默认在桌面工具目录 `1101/_tools/ReleaseSigning`，可通过 `SUITE_RELEASE_IDENTITY` 指定同一身份的绝对目录。保留应用原有的 Android 签名材料和帐户恢复方式。请勿将私有文件、日志、个人设置或构建缓存提交仓库。仅公钥参与软件打包。已有发行版请勿重新初始化公钥。换机前先在原签名环境做好安全迁移，单独复制加密文件不保证能在另一账户解密。

## 生成与验证

### 单独发布 PocketArcade

在四站工作区的 web-projects 目录生成两版安装包后，用独立暂存目录组装更新。通用版和平板版各用一份清单。九个网页客户端中，PocketArcade 的两个入口分别读取对应版本。更新 web 资源后要重新打包，检查结果以最终安装包为准。

~~~powershell
python -B PocketArcade/tools/links.py --check
python -B PocketArcade/tools/sync-frontiers.py --check
python -B SuiteKit/updates/web_update.py
python -B SuiteKit/updates/android_update.py --only PocketArcade PocketArcadeTablet
$env:SUITE_STAGE = "SuiteKit/.work/pocket-release"
python -B PocketArcade/tools/pack-source.py
python -B SuiteKit/assemble.py pocket
python -B SuiteKit/updates/release.py --stage $env:SUITE_STAGE --date (Get-Date -Format yyyy-MM-dd) --only PocketArcade PocketArcadeTablet
Remove-Item Env:SUITE_STAGE
~~~

将新版本的 ZIP、APK 与两份 JSON 同步到发布目录并更新下载页和校验值后，运行 `python -B SuiteKit/updates/verify.py --stage .`。发布入口还会将超过阈值的附件送到 GitHub Releases。目录拆分和推送方式见工作区的《发布说明》。

### 全套发布

在完整发布工作区的项目根目录执行。使用 Windows .NET Framework 4.8、Python 3.11+、pefile、cryptography、Android SDK build-tools 和 JDK。先准备干净的 `SuiteKit/.work/release` 暂存区。本地发布环境中 `assemble.py` 使用各项目的构建成品、已检出的独立仓库、桌面软件和技能包。更新单独的软件时可传 `--only` 和软件标识，只重建其清单并保留其他应用原有日期。日期参数应为本次实际发布日期。

```powershell
pwsh -NoProfile -File SuiteKit/updates/build.ps1
pwsh -NoProfile -File SuiteKit/updates/test-windows.ps1
python SuiteKit/assemble.py
python SuiteKit/catalog.py
python SuiteKit/updates/release.py --date 2026-12-26
python SuiteKit/updates/verify.py --stage SuiteKit/.work/release
pwsh -NoProfile -File SuiteKit/updates/check-install.ps1 -FeedDirectory SuiteKit/.work/release/portal/updates
python SuiteKit/check-packages.py SuiteKit/.work/release/tools
```

独立 Android 仓库将本项目生成的对应 JSON 与**同名、同哈希**的 APK 一起放入 `release/`，清单名为 `update.json`。DshPetHud 的独立 ZIP、MSI 有专用的发布清单。在打包机上给 `release.py` 加 `--hud` 并传入独立 ZIP 的路径，命令会在同一目录查找 MSI，输出 `update.json`。独立 ZIP 与主站内含 MSI 的完整 ZIP 结构不同，请使用各自清单。

核实暂存内容后将本次发行文件和清单同步到要部署的目录。注意网站目录和桌面副本不同。部署主站时发布 `portal/updates/`、`portal/assets/downloads/`、`tools/` 和相应网页。Windows 桌面离线清单位于 `Etherealnymph/Packages/updates/`，对应 ZIP 位于上一级，单独的 MSI 紧邻清单。发布前执行 `python SuiteKit/check-published.py --full` 进行本地 HTTP 检查，发布后加 `--published` 复核线上文件。上述构建和核验均不会执行推送。

在主站发布前做[静态导出和容量检查](../../docs/PAGES.md)。参见[覆盖升级实测](../VERIFICATION.md)。

## 验证方式

- Android 会检查真实安装包的应用标识、签名证书、版本码，以及在线下载的大小和 SHA-256。覆盖安装使用系统确认流程。Android 对应用签名和升级有明确的[签名要求](https://developer.android.com/studio/publish/app-signing)。
- Windows 使用 RSA-3072 和 SHA-256 验证产品、版本、发布日期、文件名、大小和包摘要。发布签名仅用于应用内更新。下载地址由本地客户端构造。解包按产品白名单挑选运行文件，检查路径和重复名称，程序退出后才提交，更换前保留同盘备份。无法还原的文件保留在提示的备份目录。
- 测试脚本用临时身份验证升级、降级拒绝、文件锁回滚和配置保留。测试签名不能用于正式客户端。Windows 测试截图中的示例大小仅用于演示操作。
