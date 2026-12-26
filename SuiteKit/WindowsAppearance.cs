// Shared by the two standalone .NET Framework builders. No app data belongs here.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyVersion("1.0.1.0")]
[assembly: AssemblyFileVersion("1.0.1.0")]
[assembly: AssemblyMetadata("Released-1.0.1", "2026-12-26")]

namespace SuiteAppearance
{
    internal sealed class DisplayOptions
    {
        readonly string path, product;
        readonly Func<bool> systemDark;
        readonly Form owner;
        readonly Size[] sizes;
        readonly Action apply;
        int theme, size = 1, type = 1;
        bool lastDark;
        Form dialog;
        Action refreshDialog;
        Font regular, mono, heading;
        public bool Dark { get { return theme == 0 ? systemDark() : theme == 2; } }
        public float Points { get { return new float[] { 8.5f, 9.5f, 11f }[type]; } }
        public bool Editing { get { return dialog != null; } }
        public bool Follow { get { return theme == 0; } }
        public Font Body { get { return regular; } }
        public Font ConsoleFont { get { return mono; } }
        public Font Heading { get { return heading; } }

        public DisplayOptions(Form window, string name, Func<bool> isDark, Size[] defaults, Action change)
        {
            product = name;
            owner = window;
            systemDark = isDark;
            sizes = defaults;
            apply = change;
            path = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                "Etherealnymph", product, "appearance.txt");
            try
            {
                string[] fields = File.ReadAllText(path).Trim().Split(',');
                if (fields.Length == 3)
                {
                    theme = ReadChoice(fields[0], 0);
                    type = ReadChoice(fields[1], 1);
                    size = ReadChoice(fields[2], 1);
                }
            }
            catch (IOException) { }
            catch (UnauthorizedAccessException) { }
            SetFonts();
            lastDark = Dark;
            SystemEvents.UserPreferenceChanged += SystemChanged;
            owner.Disposed += delegate {
                SystemEvents.UserPreferenceChanged -= SystemChanged;
                regular.Dispose(); mono.Dispose(); heading.Dispose();
            };
        }

        static int ReadChoice(string s, int fallback)
        {
            int n;
            return Int32.TryParse(s, out n) && n >= 0 && n <= 2 ? n : fallback;
        }

        void SetFonts()
        {
            regular = new Font("Microsoft YaHei UI", Points, FontStyle.Regular);
            mono = new Font("Consolas", Points);
            heading = new Font("Microsoft YaHei UI", Points + 1, FontStyle.Bold);
        }

        public void RestoreSize()
        {
            var work = Screen.FromPoint(Cursor.Position).WorkingArea;
            int maxWidth = Math.Max(300, work.Width - 24), maxHeight = Math.Max(220, work.Height - 24);
            var min = owner.MinimumSize;
            owner.MinimumSize = new Size(Math.Min(min.Width, maxWidth), Math.Min(min.Height, maxHeight));
            owner.Size = new Size(Math.Min(sizes[size].Width, maxWidth), Math.Min(sizes[size].Height, maxHeight));
            owner.StartPosition = FormStartPosition.Manual;
            owner.Location = new Point(work.Left + (work.Width - owner.Width) / 2,
                                        work.Top + (work.Height - owner.Height) / 2);
        }

        void SystemChanged(object sender, UserPreferenceChangedEventArgs args)
        {
            if (owner.IsDisposed || !owner.IsHandleCreated) return;
            try { owner.BeginInvoke(new Action(CheckSystem)); }
            catch (InvalidOperationException) { }
        }

        public void CheckSystem()
        {
            if (owner.IsDisposed || !Follow || Dark == lastDark) return;
            Refresh();
        }

        void Refresh()
        {
            lastDark = Dark;
            Font old = null, oldMono = null, oldHeading = null;
            if (Math.Abs(regular.SizeInPoints - Points) > 0.01f)
            {
                old = regular; oldMono = mono; oldHeading = heading; SetFonts();
            }
            apply();
            if (refreshDialog != null) refreshDialog();
            if (old != null) { old.Dispose(); oldMono.Dispose(); oldHeading.Dispose(); }
        }

        void Save()
        {
            string dir = Path.GetDirectoryName(path);
            Directory.CreateDirectory(dir);
            string temp = Path.Combine(dir, "appearance-" + Guid.NewGuid().ToString("N") + ".tmp");
            try
            {
                File.WriteAllText(temp, String.Join(",", theme, type, size));
                if (File.Exists(path)) File.Replace(temp, path, null);
                else File.Move(temp, path);
            }
            finally { if (File.Exists(temp)) File.Delete(temp); }
        }

        public Button Entry()
        {
            var button = MakeButton("显示设置", "DisplaySettings");
            button.AccessibleDescription = "调整主题、字体和启动窗口，查看版本及作者";
            button.Click += delegate { Show(); };
            return button;
        }

        public static void StyleEntry(Button b, LinkLabel author, bool dark)
        {
            StyleButton(b, dark, false);
            author.LinkColor = dark ? Color.FromArgb(139, 202, 255) : Color.FromArgb(25, 77, 158);
            author.ActiveLinkColor = dark ? Color.White : Color.MidnightBlue;
            author.VisitedLinkColor = author.LinkColor;
        }

        static Button MakeButton(string caption, string name)
        {
            var b = new Button { Name = name, Text = caption, AutoSize = true, AutoSizeMode = AutoSizeMode.GrowAndShrink,
                FlatStyle = FlatStyle.Flat, Padding = new Padding(10, 4, 10, 4), Margin = new Padding(5, 1, 0, 1),
                UseVisualStyleBackColor = false, Cursor = Cursors.Hand, Anchor = AnchorStyles.Right };
            b.FlatAppearance.BorderSize = 0;
            return b;
        }

        static void StyleButton(Button b, bool dark, bool primary)
        {
            b.BackColor = primary ? (dark ? Color.FromArgb(139, 202, 255) : Color.FromArgb(35, 86, 172))
                                  : (dark ? Color.FromArgb(41, 54, 76) : Color.FromArgb(229, 236, 248));
            b.ForeColor = primary ? (dark ? Color.FromArgb(10, 28, 55) : Color.White)
                                  : (dark ? Color.FromArgb(230, 239, 255) : Color.FromArgb(20, 43, 78));
        }

        static Label Caption(string text)
        {
            return new Label { Text = text, AutoSize = true, Anchor = AnchorStyles.Left,
                Margin = new Padding(0, 3, 0, 3), TextAlign = ContentAlignment.MiddleLeft };
        }

        [DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);
        static string Release()
        {
            Assembly a = typeof(DisplayOptions).Assembly;
            string version = a.GetName().Version.ToString(3), date = "待确认";
            foreach (AssemblyMetadataAttribute info in a.GetCustomAttributes(typeof(AssemblyMetadataAttribute), false))
                if (info.Key == "Released-" + version) date = info.Value;
            return "版本号  " + version + "      更新日期  " + date;
        }

        // Show a live preview, including dialogs, but only save on explicit confirmation.
        public void Show()
        {
            if (dialog != null) { dialog.Activate(); return; }
            int oldTheme = theme, oldType = type, oldSize = size;
            using (var form = new Form {
                Name = "Appearance", Text = product + " · 显示设置", Font = Body,
                Icon = owner.Icon, Size = new Size(512, 474), MinimizeBox = false, MaximizeBox = false,
                StartPosition = FormStartPosition.Manual, AutoScaleMode = AutoScaleMode.None, ShowInTaskbar = false
            })
            {
                dialog = form;
                var scroll = new Panel { AutoScroll = true, Dock = DockStyle.Fill, Padding = new Padding(20, 12, 20, 16) };
                var stack = new TableLayoutPanel { AutoSize = true, Dock = DockStyle.Top, ColumnCount = 1,
                    Margin = Padding.Empty, GrowStyle = TableLayoutPanelGrowStyle.AddRows };
                stack.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));
                scroll.Controls.Add(stack);
                var bar = new FlowLayoutPanel { FlowDirection = FlowDirection.RightToLeft, AutoSize = true,
                    Dock = DockStyle.Bottom, Padding = new Padding(14, 10, 20, 14), WrapContents = true };
                var save = MakeButton("保存", "Apply");
                var cancel = MakeButton("取消", "Cancel");
                var updates = MakeButton("检查更新", "CheckForUpdates");
                updates.Click += delegate { BuilderUpdates.Open(product); };
                cancel.DialogResult = DialogResult.Cancel;
                var notice = Caption("");
                notice.ForeColor = Color.IndianRed; notice.AutoSize = true;
                bar.Controls.AddRange(new Control[]{ save, cancel, updates, notice });
                form.Controls.Add(scroll);
                form.Controls.Add(bar);
                form.AcceptButton = save; form.CancelButton = cancel;

                string[] headings = { "主题", "字体大小", "默认窗口大小" };
                string[][] labels = {
                    new string[] { "跟随系统", "日间", "夜间" },
                    new string[] { "小", "标准", "大" },
                    new string[] { "紧凑", "标准", "宽屏" }
                };
                int[] picked = { theme, type, size };
                var options = new RadioButton[3,3];
                for (int row = 0; row < 3; row++)
                {
                    stack.Controls.Add(Caption(headings[row]));
                    var group = new TableLayoutPanel { AccessibleName = headings[row], RowCount = 1, ColumnCount = 3,
                        Dock = DockStyle.Fill, AutoSize = true, Margin = new Padding(0, 2, 0, 11) };
                    for (int col = 0; col < 3; col++)
                    {
                        int r = row, i = col;
                        group.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100f / 3));
                        var choice = new RadioButton { Appearance = Appearance.Button, FlatStyle = FlatStyle.Flat,
                            Text = labels[r][i], Checked = i == picked[r], TextAlign = ContentAlignment.MiddleCenter,
                            Name = "Option" + r + i, AccessibleName = headings[r] + "，" + labels[r][i],
                            Margin = new Padding(i == 0 ? 0 : 3, 0, i == 2 ? 0 : 3, 0),
                            Dock = DockStyle.Fill, AutoSize = true, MinimumSize = new Size(0, 36),
                            Cursor = Cursors.Hand, UseVisualStyleBackColor = false };
                        options[r,i] = choice;
                        choice.FlatAppearance.BorderSize = 1;
                        choice.CheckedChanged += delegate {
                            if (!choice.Checked) return;
                            if (r == 0) theme = i;
                            if (r == 1) type = i;
                            if (r == 2) size = i;
                            Refresh();
                        };
                        group.Controls.Add(choice, i, 0);
                    }
                    stack.Controls.Add(group);
                }
                var hint = Caption("下次打开时使用所选窗口大小。");
                var release = Caption(Release());
                release.Name = "ReleaseInfo";
                var author = MakeButton("作者  Etherealnymph  ↗", "Author");
                author.Margin = new Padding(0, 7, 0, 1); author.Anchor = AnchorStyles.Left;
                author.Click += delegate {
                    try { Process.Start(new ProcessStartInfo("https://etherealnymph.github.io/web-projects/index.html")
                          { UseShellExecute = true }); }
                    catch (System.ComponentModel.Win32Exception) { notice.Text = "请检查默认浏览器"; }
                    catch (InvalidOperationException) { notice.Text = "浏览器不可用"; }
                };
                stack.Controls.Add(hint); stack.Controls.Add(release); stack.Controls.Add(author);
                refreshDialog = delegate {
                    form.SuspendLayout();
                    bool dark = Dark;
                    form.Font = Body;
                    form.BackColor = dark ? Color.FromArgb(20, 28, 42) : Color.FromArgb(250, 252, 255);
                    form.ForeColor = dark ? Color.FromArgb(230, 239, 255) : Color.FromArgb(22, 38, 65);
                    hint.ForeColor = release.ForeColor = dark ? Color.FromArgb(184, 201, 225) : Color.FromArgb(67, 85, 111);
                    notice.ForeColor = dark ? Color.LightSalmon : Color.DarkRed;
                    StyleButton(save, dark, true); StyleButton(cancel, dark, false); StyleButton(author, dark, false); StyleButton(updates, dark, false);
                    foreach (var choice in options)
                    {
                        bool active = choice.Checked;
                        choice.ForeColor = active ? save.ForeColor : cancel.ForeColor;
                        choice.BackColor = active ? save.BackColor : cancel.BackColor;
                        choice.FlatAppearance.CheckedBackColor = save.BackColor;
                        choice.FlatAppearance.BorderColor = choice.BackColor;
                        choice.FlatAppearance.MouseOverBackColor = active ? save.BackColor :
                            (dark ? Color.FromArgb(55, 74, 104) : Color.FromArgb(213, 226, 248));
                    }
                    if (form.IsHandleCreated)
                    {
                        try {
                            int flag = dark ? 1 : 0;
                            if (DwmSetWindowAttribute(form.Handle, 20, ref flag, 4) != 0)
                                DwmSetWindowAttribute(form.Handle, 19, ref flag, 4);
                        } catch (DllNotFoundException) { } catch (EntryPointNotFoundException) { }
                    }
                    form.ResumeLayout(true);
                };
                save.Click += delegate {
                    try { Save(); form.DialogResult = DialogResult.OK; }
                    catch (IOException) { notice.Text = "未保存，请检查写入权限"; }
                    catch (UnauthorizedAccessException) { notice.Text = "没有写入权限"; }
                };
                form.Load += delegate {
                    refreshDialog();
                    Rectangle area = Screen.FromControl(owner).WorkingArea;
                    var parent = owner.WindowState == FormWindowState.Minimized ? area : owner.Bounds;
                    int width = Math.Min(Math.Max(496, TextRenderer.MeasureText(release.Text, Body).Width + 80), area.Width - 20);
                    int h = Math.Min(Math.Max(478, stack.GetPreferredSize(new Size(width-80, 0)).Height
                        + bar.Height + form.Height - form.ClientSize.Height + 48), area.Height - 20);
                    form.MinimumSize = new Size(Math.Min(405, width), Math.Min(342, h));
                    form.Bounds = new Rectangle(
                        Math.Max(area.Left + 10, Math.Min(area.Right - width - 10, parent.Left + (parent.Width - width)/2)),
                        Math.Max(area.Top + 10, Math.Min(area.Bottom - h - 10, parent.Top + (parent.Height - h)/2)), width, h);
                };
                refreshDialog();
                try { form.ShowDialog(owner); }
                finally
                {
                    dialog = null;
                    refreshDialog = null;
                    if (form.DialogResult != DialogResult.OK && !owner.IsDisposed)
                    {
                        theme = oldTheme; type = oldType; size = oldSize; Refresh();
                    }
                }
            }
        }
    }
}
