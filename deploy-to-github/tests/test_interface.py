"""Offline UI checks. No user settings, network calls or repository writes."""
import json
import re
import runpy
import tempfile
import tkinter as tk
from pathlib import Path
from string import Formatter
import unittest
from unittest.mock import patch

import deploy_git as repo
import deploy_ui as ui
from deploy_i18n import MESSAGES, tr, code, set_language
from deploy_collab import CollaborationWindow, TABS
from deploy_conflicts import ResolveDialog, Decision, Conflict, Review

app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'deploy-to-github.py'))
DeployWindow = app['DeployWindow']


def widgets(root):
    for w in root.winfo_children():
        yield w
        yield from widgets(w)


class InterfaceTests(unittest.TestCase):
    def test_confirmation_geometry(self):
        root = tk.Tk()
        self.addCleanup(root.destroy)
        root.attributes("-alpha", 0)
        left, top, right, bottom = ui._work_area(root)
        w, h = min(850, right-left-80), min(600, bottom-top-100)
        root.geometry(f"{w}x{h}+{left+40}+{top+30}")
        root.update()
        ui.set_fonts(root, 10)
        prompt = tr('upload_prompt', 5, 'https://github.com/example/demo.git/main',
                    'projects/AnalogIC', tr('keep_prefix'), '新增 1 · 修改 4 · 删除 0')
        results = []

        def inspect():
            win = root.grab_current()
            if not win:
                root.after(30, inspect)
                return
            try:
                text = next(w for w in widgets(win) if isinstance(w, tk.Text))
                scroll = next(w for w in widgets(win) if isinstance(w, ui.ttk.Scrollbar))
                dx = win.winfo_rootx() + win.winfo_width()/2 - root.winfo_rootx() - w/2
                dy = win.winfo_rooty() + win.winfo_height()/2 - root.winfo_rooty() - h/2
                results.append((win.winfo_height(), dx, dy, scroll.winfo_ismapped(), text.yview()))
            finally:
                win.destroy()

        for message in (prompt, '示例内容\n' * 200):
            root.after(180, inspect)
            self.assertFalse(ui.askyesno(tr('confirm_upload'), message, parent=root))
        short, long = results
        self.assertLess(short[0], long[0])
        self.assertLessEqual(long[0], (bottom-top)*.6)
        self.assertLess(abs(short[1]), 20)
        self.assertLess(abs(short[2]), 40)
        self.assertFalse(short[3])
        self.assertEqual(short[4], (0., 1.))
        self.assertTrue(long[3])
        self.assertLess(long[4][1], 1.)

    def test_catalog(self):
        def fields(text):
            return sorted((n, spec) for _, n, spec, _ in Formatter().parse(text) if n is not None)
        for key, (zh, en) in MESSAGES.items():
            self.assertTrue(zh and en, key)
            self.assertNotRegex(en, r'[\u4e00-\u9fff]', key)
            self.assertEqual(fields(zh), fields(en), key)

    def test_preferences(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)/'prefs.json'
            path.write_text('{"dark":true,"font_size":500,"language":null}')
            self.assertEqual(ui.load_preferences(path), dict(ui.DEFAULTS,theme='dark'))
            ui.save_preferences(path, dict(ui.DEFAULTS,language='en',geometry='960x720'))
            self.assertEqual(ui.load_preferences(path)['language'], 'en')

    def assert_english(self, win):
        win.update_idletasks()
        strings = [win.title()]
        for w in widgets(win):
            if 'text' in w.keys():
                strings.append(str(w.cget('text')))
            if isinstance(w, tk.Text):
                strings.append(w.get('1.0', 'end'))
            if isinstance(w, ui.ttk.Treeview):
                strings.extend(w.heading(c, 'text') for c in w['columns'])
                strings.extend(str(w.item(i, 'values')) for i in w.get_children())
        self.assertNotRegex('\n'.join(strings), r'[\u4e00-\u9fff]')

    def test_ui(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder)/'prefs.json'
            g = DeployWindow.__init__.__globals__
            win = tk.Tk()
            win.attributes('-alpha', 0.0)
            self.addCleanup(set_language,'zh')
            self.addCleanup(win.destroy)
            callbacks = []
            win.report_callback_exception = lambda *error: callbacks.append(error)
            with patch.dict(g, PREFERENCES=path, system_dark=lambda:False):
                owner = DeployWindow(win,Path(folder),'')
                win.update()
                self.assertTrue(owner.settings_button.winfo_viewable())
                self.assertTrue(owner.push_button.winfo_viewable())
                owner.message.set('用户输入')
                preview = app['Preview'](None,'tree',((code('added'),'file.md'),),app['Destination']())
                owner.show_preview(tr('whole'),preview)
                owner.log_lines.put(tr('check_record'))
                owner.append_log()
                owner.change_preference('language','en')
                self.assertEqual(owner.message.get(),'用户输入')
                self.assertEqual(win.title(),tr('app'))
                self.assertEqual(owner.output.item(owner.output.get_children()[0],'values')[0], 'Added')
                self.assert_english(win)
                owner.change_preference('theme','light')
                g['system_dark'] = lambda:True
                owner.apply_theme()
                self.assertFalse(owner.dark)
                owner.change_preference('theme','dark')
                g['system_dark'] = lambda:False
                owner.apply_theme()
                self.assertTrue(owner.dark)
                owner.change_preference('theme','system')
                self.assertFalse(owner.dark)
                g['system_dark'] = lambda:True
                owner.apply_theme()
                self.assertTrue(owner.dark)
                owner.change_preference('geometry','960x720')
                owner.change_preference('font_size',12)
                win.update()
                self.assertTrue(owner.settings_button.winfo_viewable())
                self.assertEqual(ui.load_preferences(path),owner.preferences)
                self.assertEqual(ui.font.nametofont('TkDefaultFont').cget('size'),12)
                def check_modal(settings=False):
                    dialog = win.grab_current()
                    try:
                        self.assert_english(dialog)
                        if settings:
                            self.assertEqual(tr("author"), "Author")
                            line = next(b for b in widgets(dialog) if b.winfo_name() == "release_info")
                            self.assertEqual(line.cget("text"), "Version  1.0.1      Last updated  2026-12-26")
                            updates = next(b for b in widgets(dialog) if b.winfo_name() == "check_updates")
                            self.assertEqual(updates.cget("text"), "Check for updates")
                            self.assertLessEqual(line.winfo_rootx()+line.winfo_width(), updates.winfo_rootx())
                            with patch.object(ui.suite_update, "open_updates") as check:
                                updates.invoke()
                                check.assert_called_once_with("GitHubDeploy", "1.0.1")
                            author = next(b for b in widgets(dialog) if isinstance(b, ui.ttk.Button)
                                          and "Etherealnymph" in str(b.cget("text")))
                            with patch.object(ui.webbrowser, "open_new_tab") as open_tab:
                                author.invoke()
                                open_tab.assert_called_once_with("https://etherealnymph.github.io/web-projects/index.html")
                    finally:
                        dialog.destroy()
                win.after(150,check_modal,True)
                ui.settings(owner)
                win.after(150,check_modal)
                owner.add_rules(0, (' ',))
                with patch.object(CollaborationWindow,'refresh'):
                    collab=CollaborationWindow(owner)
                b=repo.Branch('main','123','origin','main','',False,(('heads/main','123'),),'')
                collab.view=repo.Status(b,((code('untracked'),'a'),),((code('modified'),'b'),),(),(),(),((code('both'),'c'),),0,0,'',b'')
                collab.update_header()
                for key in TABS:
                    collab.tab.set(key)
                    collab.redraw()
                    self.assert_english(collab.win)
                collab.close()
                identity = (Path(folder),None,app['Destination'](),False,'123')
                for review in [Review(Decision(identity),conflicts=(Conflict('a', None, None),)),
                               Review(Decision(identity),migration=(('',1,1),))]:
                    dialog=ResolveDialog(win,review)
                    dialog.window.deiconify()
                    if review.conflicts:
                        dialog.choose('remote',True)
                    self.assert_english(dialog.window)
                    dialog.window.destroy()
                owner.change_preference('language','zh')
                self.assertEqual(win.title(),'GitHub Deploy')
                self.assertEqual(owner.message.get(),'用户输入')
                self.assertEqual(owner.preview,preview)
                self.assertFalse(callbacks,callbacks)
