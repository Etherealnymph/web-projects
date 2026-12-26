# 更新与数据保留测试

2026-12-26 · Windows x64、Chrome、Android 14 模拟器。所有书籍、笔记、代码、对话和测试账户均为自制样本。

[所有软件](../tools/README.md) · [使用更新](README.md) · [更新清单维护](updates/README.md) · [阅读器测试与检索性能](../FolioNest/VERIFICATION.md)

## Android

- 针对主站公开提交 `b88d509b` 中的 10 个 APK，逐个比对新版的应用标识、签名证书和版本码。10 个新版全都沿用旧签名和包名，且版本码更高。FolioNest 是本次新增的应用。
- 11 个应用均在 Android 14 上完成同签名覆盖安装并实际打开设置中的[更新页面](previews/android-update.png)。另用隔离包在系统安装界面取消、重试，成功更新后读取升级前保存的测试标识。拒绝了低版本、其他应用和签名不匹配的安装包。
- **FolioNest 1.0.0 → 1.0.1**　将一份自制 TXT 从下载目录移动到「我的书房」。核验原书内容后，在第 69 页写笔记并加书签。覆盖安装后首次安装时间不变。原书、Markdown 笔记和结构化副本的 SHA-256 都未变化。点「继续阅读」回到第 69 页，仍可读出原笔记并将第二条[笔记写回原目录](previews/folionest-update.png)。
- **InkRun 1.3.0 → 1.3.1**　先保存文件，再追加一段草稿。升级后安装时间、原文件、工作区和草稿均保留。再次保存时仍可[写回原文件](previews/inkrun-update.png)，已读取文件内容确认。
- Android 的覆盖升级仍需系统同意。不同签名、设备管理限制和系统安装策略可能阻止升级。未在 HarmonyOS 实机测试。

## Windows

15 个应用都用实际发行 ZIP 和嵌入公钥执行了隔离目录升级。检查每个允许写入的运行文件与签名包内对应文件一致，模拟的设置、中文目录笔记、进度和数据库均保持原样。SakuraRoute 额外检查脚本安装方式。检查 DshPetHud 两种发布包的便携版本和 MSI 清单签名、内容摘要及安装载荷，未实际安装 MSI。本次环境无法执行 WiX 的 Windows Installer ICE 检查。

使用独立测试身份验证了[升级窗口](previews/windows-update.png)、原程序仍在运行时拦截、文件被占用时回滚、篡改拒绝和阻止降级。桌面 15 个快捷方式的目标与发行包相符。没有启动权限变更操作或切换个人 Codex 账户。

## 网站

- 在本机用大小写敏感的 `/web-projects/` 前缀检查正式页面、发布清单和 42 个下载路径。7 个网页版分别验证了 360 像素深色和 1330 像素浅色窗口，覆盖当前版本提示和模拟发现新版后的确认刷新。
- 模拟正式域名后，在 Windows Chrome 中分别以 1250 × 810 和 390 × 844 视口打开 73 个本地入口。两轮均通过，分别收到 1,011 和 952 个资源响应。检查非空首屏、未处理的页面异常和站内资源请求。测试屏蔽了外部服务，未验证第三方网站和账户状态。
- 对照独立仓库的远端提交并回读安装包，核验其 SHA-256。主站未推送，主站新网址和在线更新仍需[部署](../docs/PAGES.md)。发布后应重新检查远端 HTTP 内容。
- AI 测试使用模拟兼容接口，未上传个人书籍、密钥或聊天记录。阅读器的速度数据来自本机测试，不能推出相对其他产品的倍率。

## 复测发行文件

在完整开发工作区的根目录执行，使用 PowerShell 7、Windows .NET Framework 编译器、Python 3.11 以上版本、Android SDK 和 JDK。Python 依赖见[更新清单维护](updates/README.md)。第二条命令只将发行包解到独立临时目录。它不会运行任何包内程序，也不会安装 MSI。

```powershell
python SuiteKit/updates/verify.py
pwsh -NoProfile -File SuiteKit/updates/check-install.ps1
python SuiteKit/check-pages.py
python SuiteKit/check-published.py --full
python SuiteKit/check-packages.py tools
```
