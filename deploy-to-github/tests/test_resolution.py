"""Isolated file-only Git remotes. Never use an external repository for these tests."""
import os
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch

from deploy_git import git

APP = runpy.run_path(str(Path(__file__).resolve().parents[1] / "deploy-to-github.py"))


class ResolveTests(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, {
            "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.invalid",
            "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.invalid",
            "GIT_ALLOW_PROTOCOL": "file",
        })
        env.start()
        self.addCleanup(env.stop)
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.remote = root / "remote.git"
        self.site = root / "local"
        self.peer = root / "peer"
        git(root, "init", "--bare", "-b", "main", str(self.remote))
        git(root, "clone", str(self.remote), str(self.peer))
        git(root, "init", "-b", "main", str(self.site))
        self.dest = APP["Destination"](str(self.remote), "main")
        self.all = APP["Selection"].from_ui([], ["private.txt"], True)

    def peer_publish(self, **items):
        for name, text in items.items():
            (self.peer / name).write_text(text, encoding="utf8")
        git(self.peer, "add", "-A")
        git(self.peer, "commit", "-m", "peer")
        git(self.peer, "push", "origin", "main")

    def local(self, **items):
        for name, text in items.items():
            (self.site / name).write_text(text, encoding="utf8")

    def preview(self, decision=None):
        return APP["create_preview"](self.site, self.all, self.dest, decision=decision, interactive=True)

    def publish(self, p):
        commit, warning = APP["publish"](self.site, p, "test")
        self.assertIsNone(warning)
        return commit

    def conflicts(self):
        self.peer_publish(**{"a.txt": "remote", "b.txt": "theirs", "private.txt": "private", "extra": "ok"})
        self.local(**{"a.txt": "mine", "b.txt": "mine", "private.txt": "secret", "new.txt": "new"})
        plan = self.preview()
        self.assertEqual([item.path for item in plan.conflicts], ["a.txt", "b.txt"])
        return plan

    def test_mixed_choices_keep_history_local_files_and_exclusions(self):
        plan = self.conflicts()
        old = git(self.remote, "rev-parse", "main")
        with self.assertRaises(ValueError):
            plan.resolve({"a.txt": "local"})
        p = self.preview(plan.resolve({"a.txt": "local", "b.txt": "remote"}))
        self.assertEqual(set(p.changes), {("修改", "a.txt"), ("新增", "new.txt")})
        self.assertEqual((p.overrides, p.skipped), (1, 1))
        self.assertEqual(git(self.remote, "rev-parse", "main"), old)
        self.publish(p)
        self.assertEqual(git(self.remote, "rev-parse", "main^"), old)
        self.assertEqual(git(self.remote, "show", "main:a.txt"), b"mine")
        self.assertEqual(git(self.remote, "show", "main:b.txt"), b"theirs")
        self.assertEqual(git(self.remote, "show", "main:private.txt"), b"private")
        self.assertEqual(git(self.remote, "show", "main:extra"), b"ok")
        self.assertEqual((self.site / "b.txt").read_text(), "mine")
        self.assertEqual(git(self.site, "ls-files"), b"")

    def test_all_local_or_remote_only_affects_conflicts(self):
        plan = self.conflicts()
        remote = self.preview(plan.resolve({i.path: "remote" for i in plan.conflicts}))
        self.assertEqual(remote.changes, (("新增", "new.txt"),))
        local = self.preview(plan.resolve({i.path: "local" for i in plan.conflicts}))
        self.assertEqual(len(local.changes), 3)
        self.assertNotIn("extra", {p for _,p in local.changes})
        self.assertNotIn("private.txt", {p for _,p in local.changes})
        with self.assertRaises(RuntimeError):
            APP["create_preview"](self.site, self.all, self.dest)

    def test_reject_stale_choices_and_stale_push(self):
        plan = self.conflicts()
        chosen = plan.resolve({i.path: "local" for i in plan.conflicts})
        p = self.preview(chosen)
        self.local(**{"a.txt": "changed"})
        with self.assertRaisesRegex(RuntimeError, "重新预览"):
            self.preview(chosen)
        self.local(**{"a.txt": "mine"})
        self.peer_publish(**{"b.txt": "newer"})
        with self.assertRaisesRegex(RuntimeError, "重新预览"):
            self.preview(chosen)
        with self.assertRaisesRegex(RuntimeError, "重新预览"):
            self.publish(p)
        self.assertEqual(git(self.remote, "show", "main:b.txt"), b"newer")

    def migrated(self):
        self.peer_publish(unrelated="keep")
        (self.site / "pages").mkdir()
        self.local(**{"pages/index.html":"old", "pages/old.txt":"old", "pages/stay.txt":"same"})
        origin = APP["Selection"].from_ui([], [], True, "pages")
        self.publish(APP["create_preview"](self.site, origin, self.dest, True))
        (self.site / "pages/index.html").rename(self.site / "index.html")
        (self.site / "pages/stay.txt").rename(self.site / "stay.txt")
        (self.site / "pages/old.txt").unlink()
        (self.site / "pages").rmdir()
        self.local(**{"index.html": "new"})
        return self.preview()

    def test_move_mapping_requires_consent_and_records_after_publish(self):
        plan = self.migrated()
        self.assertEqual(plan.migration, (("pages/", 3, 1),))
        ignored = self.preview(plan.adopt(False))
        self.assertEqual([c.path for c in ignored.conflicts], ["index.html"])
        p = self.preview(plan.adopt(True))
        self.assertEqual(set(p.changes), {("删除", "old.txt"), ("修改", "index.html")})
        file, data = APP["read_receipts"](self.site,self.dest)
        self.assertEqual(data["stay.txt"][2], "pages/")
        self.publish(p)
        self.assertEqual(APP["read_receipts"](self.site,self.dest)[1]["stay.txt"][2], "")
        self.assertEqual(git(self.remote, "show", "main:unrelated"), b"keep")
        self.assertEqual(self.preview().changes, ())
        revert = APP["undo_preview"](self.site,self.dest)
        self.publish(revert)
        self.assertEqual(git(self.remote, "show", "main:old.txt"), b"old")

    def test_migration_does_not_override_changed_remote(self):
        self.migrated()
        git(self.peer, "pull", "--ff-only", "origin", "main")
        self.peer_publish(**{"index.html": "someone else"})
        plan = self.preview()
        self.assertEqual(plan.migration, (("pages/", 2, 1),))
        review = self.preview(plan.adopt(True))
        self.assertEqual([c.path for c in review.conflicts], ["index.html"])
        p = self.preview(review.resolve({"index.html":"remote"}))
        self.assertEqual(p.changes, (("删除","old.txt"),))
        self.assertEqual(p.skipped, 1)

    def test_local_deletion_conflict_is_explicit(self):
        self.peer_publish(**{"a.txt":"base"})
        git(self.site, "fetch", str(self.remote), "main")
        git(self.site, "checkout", "-B", "main", "FETCH_HEAD")
        (self.site/"a.txt").unlink()
        self.peer_publish(**{"a.txt":"modified"})
        plan = self.preview()
        self.assertEqual(plan.conflicts[0].effect, "删除远端文件")
        self.assertFalse(self.preview(plan.resolve({"a.txt":"remote"})).changes)
        self.assertEqual(self.preview(plan.resolve({"a.txt":"local"})).changes, (("删除","a.txt"),))
