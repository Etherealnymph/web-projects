# ClipNest

[中文](README.md) · [Downloads](../../portal/downloads.html#clipnest) · [Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

ClipNest 1.1.3 keeps a searchable clipboard history on one device. The Android launcher icon has a white background. The app starts in dark mode by default and remembers theme changes. The interface is in Chinese. Each device has a separate library and there is no account or cloud sync.

## Install and update

| Platform | How to get started |
| --- | --- |
| Windows 10 or 11, x64 | Extract the ZIP and run `ClipNest/dist/ClipNest.exe`. You need .NET Framework 4.8 and the Microsoft Edge WebView2 Runtime. The app stays in the tray when you close its window. |
| Android 10 or later | Install the APK. Switch back to ClipNest to save the latest clipboard entry, or share text and photos directly to ClipNest. Android restricts clipboard access while the app is in the background. |

For 1.1.1 or earlier, first download the new version from [Downloads](../../portal/downloads.html#clipnest). From 1.1.2, open Settings → About ClipNest → Check for updates. To change the release feed, select 配置更新源, choose the GitHub mirror or enter a trusted HTTPS manifest URL, then save. 恢复默认 restores the official feed. All downloads open the official download center. Exit the Windows tray app before replacing it. On Android, install over the existing app to retain your library.

## Edit a saved clip

On Android and Windows, open a text entry and select 编辑正文 (Edit text). In the reader, open the entry’s … menu first. 保存 (Save) updates the existing entry, preserving its capture time and favorites. 保存并复制 (Save and copy) also puts the updated text on the system clipboard. Photos support note edits only.

## Find a clip

On Windows press **Ctrl + Alt + V** to open the history. Type a keyword, select an entry with the arrow keys and press **Enter** to copy it. Return to the original app and paste. **Shift + Enter** opens the reader. The reader can display Markdown or plain text without changing what you copy.

Combine keywords with a date, time, category or favorites folder. Photo searches match notes. Export selected entries to a ZIP with text, JSON and any attached photos.

**Privacy** — Automatic capture is on by default. Pause it in the sidebar before copying sensitive information. Local history and exported files are unencrypted. Export important records before uninstalling the Android app.
