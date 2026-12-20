"""Geometry-only checks. No credentials, git operations or network involved."""
import tkinter as tk
import unittest
from unittest.mock import patch
import deploy_ui as ui


class PopupLayout(unittest.TestCase):
    def test_monitors(self):
        cases = [(-1920, -120, 0, 920), (0, 0, 1366, 720), (120, -900, 1320, 0),
                 (0, 0, 800, 560), (2560, 0, 6400, 2120)]
        for area in cases:
            l, t, r, b = area
            for anchor in ((l, t), (r, t), (l, b), (r, b), ((r+l)//2, (b+t)//2)):
                for size in ((360, 125), (1100, 775), (8000, 4000)):
                    w, h, x, y = ui._popup_bounds(area, anchor, size, (16, 42))
                    self.assertGreaterEqual(x, l+12)
                    self.assertGreaterEqual(y, t+12)
                    self.assertLessEqual(x+w+16, r-12)
                    self.assertLessEqual(y+h+42, b-12)
                    if anchor==((r+l)//2, (b+t)//2):
                        self.assertLessEqual(abs(x+(w+16)/2-anchor[0]), 1)
                        self.assertLessEqual(abs(y+(h+42)/2-anchor[1]), 1)

    def test_owner_at_screen_edges(self):
        root = tk.Tk()
        self.addCleanup(root.destroy)
        root.attributes("-alpha", 0)
        root.update()
        l, t, r, b = ui._work_area(root)
        for x, y in ((l+2,t+2),(r-324,t+3),(l+2,b-234),(r-324,b-234)):
            root.geometry(f"302x185+{x}+{y}")
            root.update()
            win = tk.Toplevel(root)
            win.withdraw()
            win.transient(root)
            ui.show_popup(win, root, 550, 345)
            win.update()
            handle, (dw,dh) = ui._native_info(win)
            if handle:
                import ctypes
                from ctypes import wintypes
                rect = wintypes.RECT()
                ctypes.windll.user32.GetWindowRect(wintypes.HWND(handle),ctypes.byref(rect))
                self.assertGreaterEqual(rect.left,l+8)
                self.assertGreaterEqual(rect.top,t+8)
                self.assertLessEqual(rect.right,r-8)
                self.assertLessEqual(rect.bottom,b-8)
            win.destroy()

    def test_client_ready_at_reveal(self):
        root = tk.Tk()
        self.addCleanup(root.destroy)
        root.attributes("-alpha", 0)
        root.geometry("600x460+51+44")
        root.update()
        states = []
        original = tk.Toplevel.grab_set
        def inspect(win):
            body, = win.pack_slaves()
            text = next(w for w in body.winfo_children() if isinstance(w, tk.Text))
            states.append((win.winfo_height(), body.winfo_height(), text.yview()))
            original(win)
            win.after_idle(win.destroy)
        with patch.object(tk.Toplevel, "grab_set", inspect):
            for size in (10, 14, 9, 12):
                ui.set_fonts(root, size)
                ui.askyesno("GitHub Deploy", "示例文本与路径\n"*7+"确认上传吗？", parent=root)
        self.assertEqual(len(states), 4)
        for height, body_height, fraction in states:
            self.assertEqual(height, body_height)
            self.assertEqual(fraction, (0., 1.))

    def test_small_desktop(self):
        root = tk.Tk()
        self.addCleanup(root.destroy)
        root.attributes("-alpha", 0)
        root.geometry("420x310+120+94")
        root.update()
        saved=ui.font.nametofont("TkDefaultFont",root).cget("size")
        self.addCleanup(ui.set_fonts,root,saved)
        ui.set_fonts(root,14)
        measured=[]
        def measure():
            modal=root.grab_current()
            if not modal:
                root.after(30,measure)
                return
            def all_widgets(w):
                for c in w.winfo_children():
                    yield c
                    yield from all_widgets(c)
            area=next(w for w in all_widgets(modal) if isinstance(w,tk.Text))
            measured.append((modal.winfo_width(),modal.winfo_height(),area.yview()))
            modal.destroy()
        with patch.object(ui, "_work_area", return_value=(0,0,760,520)):
            for msg in ("请先检查目录。\n保存后继续吗？", "Directory/" * 120):
                root.after(180,measure)
                ui.askyesno("GitHub Deploy",msg,parent=root)
        self.assertEqual(measured[0][2],(0.0,1.0))
        self.assertLess(measured[1][2][1],1.)
        self.assertTrue(all(w<760 and h<=312 for w,h,_ in measured))


if __name__=="__main__":
    unittest.main()
