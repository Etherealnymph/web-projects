"""Integration tests. All remotes are temporary repositories on the local disk."""

import os
from pathlib import Path
import runpy
import tempfile
import unittest
from unittest.mock import patch

import deploy_git as repo
from deploy_git import git


class CollaborationTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name)
        env = patch.dict(os.environ, {
            "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_AUTHOR_NAME": "Local", "GIT_AUTHOR_EMAIL": "local@example.invalid",
            "GIT_COMMITTER_NAME": "Local", "GIT_COMMITTER_EMAIL": "local@example.invalid",
            "GIT_ALLOW_PROTOCOL": "file",
        })
        env.start()
        self.addCleanup(env.stop)
        self.remote = base / "remote.git"
        self.me = base / "me"
        self.peer = base / "peer"
        git(base, "init", "-b", "main", "--bare", str(self.remote))
        git(base, "clone", str(self.remote), str(self.me))
        self.add_commit(self.me, "base.txt", "base")
        git(self.me, "push", "-u", "origin", "main")
        git(base, "clone", str(self.remote), str(self.peer))
        token = repo.GIT_LOG.set(lambda _: None)
        self.addCleanup(repo.GIT_LOG.reset, token)

    @staticmethod
    def add_commit(root, path, text):
        (root / path).write_text(text, encoding="utf-8")
        git(root, "add", "--", path)
        git(root, "commit", "-m", text)

    def peer_update(self, path="next.txt", text="peer"):
        self.add_commit(self.peer, path, text)
        git(self.peer, "push", "origin", "main")
        repo.fetch(self.me, repo.branch_info(self.me))
        return repo.status(self.me)

    def test_fetch_and_fast_forward_preserve_unrelated_local_files(self):
        self.assertEqual(repo.default_target(self.me), ("origin", "main", "main"))
        pdf = self.me / "中文 [1].pdf"
        pdf.write_bytes(b"local")
        view = self.peer_update()
        self.assertEqual((view.ahead, view.behind), (0, 1))
        self.assertEqual(view.risks, ())
        self.assertEqual(view.work, (("未跟踪", pdf.name),))
        self.assertEqual(view.files, (("新增", "next.txt"),))
        self.assertFalse((self.me / "next.txt").exists())
        repo.fast_forward(self.me, view)
        self.assertEqual(repo.status(self.me).behind, 0)
        self.assertEqual(pdf.read_bytes(), b"local")

    def test_file_overlap_and_divergence_stop_sync(self):
        (self.me / "base.txt").write_text("uncommitted")
        view = self.peer_update("base.txt")
        self.assertEqual(view.risks[0][1], "base.txt")
        with self.assertRaises(RuntimeError):
            repo.fast_forward(self.me, view)
        self.assertEqual((self.me / "base.txt").read_text(), "uncommitted")
        self.add_commit(self.me, "base.txt", "mine")
        view = repo.status(self.me)
        self.assertEqual((view.ahead, view.behind), (1, 1))
        with self.assertRaises(RuntimeError):
            repo.fast_forward(self.me, view)
        with self.assertRaises(RuntimeError):
            repo.push_branch(self.me, view)

    def test_only_selected_paths_are_staged_committed_and_pushed(self):
        a, b = "记录 [a].txt", "记录 a.txt"
        for name in (a, b):
            (self.me / name).write_text("test")
        repo.stage(self.me, repo.status(self.me), [a])
        view = repo.status(self.me)
        self.assertEqual(view.staged, (("新增", a),))
        repo.stage(self.me, view, [a], undo=True)
        self.assertFalse(repo.status(self.me).staged)
        repo.stage(self.me, repo.status(self.me), [a])
        repo.commit_staged(self.me, repo.status(self.me), "只提交所选文件")
        view = repo.status(self.me)
        self.assertEqual(view.ahead, 1)
        self.assertEqual(view.outgoing[0][-1], "只提交所选文件")
        repo.push_branch(self.me, view)
        self.assertEqual(git(self.remote, "rev-parse", "main").decode().strip(), view.branch.head)
        self.assertEqual(repo.status(self.me).work, (("未跟踪", b),))

    def test_switch_and_publish_feature_branch(self):
        main = repo.status(self.me)
        repo.switch_branch(self.me, main, new="feature/board")
        self.add_commit(self.me, "board.txt", "board")
        feature = repo.status(self.me)
        self.assertEqual(feature.ahead, 1)
        self.assertFalse(feature.branch.tracked)
        self.assertIsNone(repo.push_branch(self.me, feature))
        view = repo.status(self.me)
        self.assertTrue(view.branch.tracked)
        self.assertEqual(view.branch.label, "origin/feature/board")
        repo.switch_branch(self.me, view, ref="heads/main")
        self.assertEqual(repo.status(self.me).branch.head, main.branch.head)
        repo.fetch(self.peer, repo.branch_info(self.peer))
        repo.switch_branch(self.peer, repo.status(self.peer), ref="remotes/origin/feature/board")
        self.assertEqual(repo.status(self.peer).branch.head, feature.branch.head)

    def test_stale_index_and_changed_remote_are_rejected(self):
        self.add_commit(self.me, "file.txt", "local")
        view = repo.status(self.me)
        self.add_commit(self.peer, "remote.txt", "remote")
        git(self.peer, "push", "origin", "main")
        with self.assertRaisesRegex(RuntimeError, "远端分支"):
            repo.push_branch(self.me, view)
        (self.me / "file.txt").write_text("stage-1")
        git(self.me, "add", "file.txt")
        staged = repo.status(self.me)
        (self.me / "file.txt").write_text("stage-2")
        git(self.me, "add", "file.txt")
        with self.assertRaisesRegex(RuntimeError, "暂存区"):
            repo.commit_staged(self.me, staged, "must not commit")
        self.assertEqual(repo.status(self.me).branch.head, view.branch.head)

    def test_ignored_file_is_never_overwritten_by_pull(self):
        (self.me / ".git" / "info" / "exclude").write_text("ignored.txt\n")
        path = self.me / "ignored.txt"
        path.write_text("keep")
        view = self.peer_update(path.name)
        with self.assertRaises(RuntimeError):
            repo.fast_forward(self.me, view)
        self.assertEqual(path.read_text(), "keep")

    def test_overlap_at_directory_boundary(self):
        result = repo.overlaps(["doc/a", "doc/b", "dir/c", "file"],
                               [("新增", "doc/a"), ("新增", "dir"), ("新增", "file/sub")])
        self.assertEqual({path for _, path in result}, {"doc/a", "dir/c", "file"})

    def test_original_upload_preserves_local_branch_and_index(self):
        app = runpy.run_path(str(Path(__file__).resolve().parents[1] / "deploy-to-github.py"))
        (self.me / "selected.txt").write_text("publish")
        (self.me / "unrelated.txt").write_text("local only")
        git(self.me, "add", "unrelated.txt")
        before = repo.status(self.me)
        selection = app["Selection"].from_ui(["selected.txt"], [], False)
        preview = app["create_preview"](self.me, selection, app["Destination"]("origin", "main"))
        self.assertEqual(preview.changes, (("新增", "selected.txt"),))
        _, warning = app["publish"](self.me, preview, "selected")
        self.assertIsNone(warning)
        after = repo.status(self.me)
        self.assertEqual(after.branch.head, before.branch.head)
        self.assertEqual(after.index, before.index)
        self.assertEqual(git(self.remote, "show", "main:selected.txt"), b"publish")
        self.assertNotIn(b"unrelated.txt", git(self.remote, "ls-tree", "-r", "main"))

    def test_stale_branch_and_untracked_collision(self):
        path = self.me / "file.txt"
        path.write_text("keep")
        view = self.peer_update(path.name)
        with self.assertRaises(RuntimeError):
            repo.fast_forward(self.me, view)
        self.assertEqual(path.read_text(), "keep")
        git(self.me, "switch", "-c", "feature")
        with self.assertRaises(RuntimeError):
            repo.stage(self.me, view, [path.name])
        self.assertFalse(repo.status(self.me).staged)

    def test_manual_address_and_branch_preserve_configured_upstream(self):
        other = self.me.parent / "second remote.git"
        git(self.me.parent, "init", "-b", "review/docs", "--bare", str(other))
        before = repo.branch_info(self.me)
        config = self.me / ".git" / "config"
        saved = config.read_bytes()
        self.add_commit(self.peer, "peer.txt", "remote change")
        git(self.peer, "push", str(other), "main:refs/heads/review/docs")
        target = repo.manual_target(self.me, other.as_uri(), "review/docs")
        view = repo.status(self.me, target)
        self.assertEqual(view.behind, 1)
        self.assertEqual(view.branch.label, other.as_uri() + "/review/docs")
        repo.fast_forward(self.me, view)
        self.add_commit(self.me, "mine.txt", "change for second remote")
        repo.push_branch(self.me, repo.status(self.me, target))
        self.assertEqual(git(other, "rev-parse", "review/docs"), git(self.me, "rev-parse", "HEAD"))
        self.assertEqual(git(self.remote, "rev-parse", "main").decode().strip(), before.head)
        self.assertEqual(repo.branch_info(self.me).label, "origin/main")
        self.assertEqual(config.read_bytes(), saved)

    def test_manual_alias_creates_branch_and_detects_remote_race(self):
        new = repo.manual_target(self.me, "origin", "feature/new")
        self.assertFalse(new.commit)
        view = repo.status(self.me, new)
        repo.push_branch(self.me, view)
        self.assertEqual(git(self.remote, "rev-parse", "feature/new"), git(self.me, "rev-parse", "HEAD"))
        with self.assertRaisesRegex(RuntimeError, "远端分支"):
            repo.push_branch(self.me, view)
        refreshed = repo.manual_target(self.me, "origin", "feature/new")
        self.assertEqual(repo.status(self.me, refreshed).ahead, 0)
        self.assertEqual(repo.branch_info(self.me).label, "origin/main")

    def test_invalid_manual_inputs(self):
        for address, name in [("origin", ""), ("origin", "--all"), ("origin", "bad..name"),
                              ("-f", "main"), ("ext::bad", "main"), ("https://token@host/x", "main")]:
            with self.subTest(address=address, name=name), self.assertRaises((ValueError, RuntimeError)):
                repo.manual_target(self.me, address, name)

    def test_publish_subdirectory_to_root_and_undo_without_touching_local_files(self):
        app = runpy.run_path(str(Path(__file__).resolve().parents[1] / "deploy-to-github.py"))
        selection = app["Selection"].from_ui([], ["private.txt"], True, "out/pages")
        dest = app["Destination"]("origin", "main")
        site = self.me / "out" / "pages"
        (site / "PaperDB").mkdir(parents=True)
        (site / "index.html").write_text("one")
        (site / "PaperDB" / "index.html").write_text("subpage")
        (site / "private.txt").write_text("do not upload")
        (self.me / "index.html").write_text("local only")
        initial = git(self.me, "rev-parse", "HEAD")
        normal = app["create_preview"](self.me, selection, dest)
        self.assertIn(("新增", "out/pages/index.html"), normal.changes)
        submit = lambda: app["create_preview"](self.me, selection, dest, True)
        first = submit()
        self.assertEqual({p for _, p in first.changes}, {"index.html", "PaperDB/index.html"})
        app["publish"](self.me, first, "publish site")
        self.assertFalse(submit().changes)
        self.assertEqual(git(self.remote, "show", "main:index.html"), b"one")
        tree = git(self.remote, "rev-parse", "main^{tree}")
        (site / "index.html").write_text("two")
        (site / "PaperDB" / "index.html").unlink()
        second = submit()
        self.assertIn(("删除", "PaperDB/index.html"), second.changes)
        self.assertNotIn(("删除", "base.txt"), second.changes)
        app["publish"](self.me, second, "update")
        undo = app["undo_preview"](self.me, dest)
        self.assertIn(("恢复", "PaperDB/index.html"), undo.changes)
        app["publish"](self.me, undo, "undo")
        self.assertEqual(git(self.remote, "rev-parse", "main^{tree}"), tree)
        self.assertEqual(git(self.remote, "rev-parse", "main^").decode().strip(), undo.base)
        self.assertEqual(git(self.me, "rev-parse", "HEAD"), initial)
        self.assertEqual((site / "index.html").read_text(), "two")
        self.assertEqual(submit().changes, second.changes)

    def test_upload_undo_rejects_others_and_a_stale_preview(self):
        app = runpy.run_path(str(Path(__file__).resolve().parents[1] / "deploy-to-github.py"))
        dest = app["Destination"]("origin", "main")
        with self.assertRaises(RuntimeError):
            app["undo_preview"](self.me, dest)
        (self.me / "site.txt").write_text("mine")
        selection = app["Selection"].from_ui([], [], True)
        preview = app["create_preview"](self.me, selection, dest)
        app["publish"](self.me, preview, "new")
        undo = app["undo_preview"](self.me, dest)
        git(self.peer, "pull", "--ff-only")
        self.peer_update()
        with self.assertRaises(RuntimeError):
            app["publish"](self.me, undo, "stale undo")
        with self.assertRaises(RuntimeError):
            app["undo_preview"](self.me, dest)

    def test_first_upload_undo_and_unborn_head(self):
        app = runpy.run_path(str(Path(__file__).resolve().parents[1] / "deploy-to-github.py"))
        root = self.me.parent / "no-commits"
        git(self.me.parent, "init", "-b", "main", str(root))
        (root / "pages").mkdir()
        (root / "pages" / "index.html").write_text("first")
        dest = app["Destination"](str(self.remote), "preview")
        selection = app["Selection"].from_ui([], [], True, "pages")
        first = app["create_preview"](root, selection, dest, True)
        app["publish"](root, first, "first")
        undo = app["undo_preview"](root, dest)
        self.assertEqual(undo.changes, (("删除", "index.html"),))
        app["publish"](root, undo, "undo")
        self.assertFalse(git(self.remote, "ls-tree", "preview"))
        self.assertTrue((root / "pages" / "index.html").is_file())
        self.assertEqual(app["create_preview"](root, selection, dest, True).changes, first.changes)

    def test_local_revert_preserves_remote_and_refuses_dirty_worktree(self):
        self.add_commit(self.me, "base.txt", "modified")
        view = repo.status(self.me)
        self.assertEqual(repo.local_revert_plan(self.me, view)[0], "modified")
        (self.me / "base.txt").write_text("unfinished")
        with self.assertRaises(RuntimeError):
            repo.revert_local(self.me, view)
        (self.me / "base.txt").write_text("modified")
        repo.revert_local(self.me, view)
        self.assertEqual((self.me / "base.txt").read_text(), "base")
        self.assertEqual(git(self.me, "rev-parse", "HEAD^").decode().strip(), view.branch.head)
        self.assertEqual(git(self.remote, "rev-parse", "main").decode().strip(), view.branch.upstream)


if __name__ == "__main__":
    unittest.main()
