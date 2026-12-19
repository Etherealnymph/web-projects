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
                def check_modal():
                    dialog = win.grab_current()
                    try:
                        self.assert_english(dialog)
                    finally:
                        dialog.destroy()
                win.after(150,check_modal)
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
                self.assertEqual(win.title(),'GitHub 上传')
                self.assertEqual(owner.message.get(),'用户输入')
                self.assertEqual(owner.preview,preview)
                self.assertFalse(callbacks,callbacks)
