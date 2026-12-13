"""Offline regression tests. No active SSH session, simulator or PDK required."""
import argparse
from contextlib import chdir
import io
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch

import numpy as np

import bridge
import guest
from layout.physical import report
from benchmark import compare
from psf import WaveStore, load_wave
from reference_reader import read_reference


class ToolkitTests(unittest.TestCase):
    def test_reject_unsafe_result(self):
        with tempfile.TemporaryDirectory(dir=".") as tmp:
            root = Path(tmp)
            archive = root / "results.tgz"
            with tarfile.open(archive, "w:gz") as stream:
                stream.addfile(tarfile.TarInfo("../unexpected"))
            with self.assertRaises(ValueError):
                bridge.extract_files(archive, root / "stage")
            self.assertFalse((root / "unexpected").exists())

    def test_physical_findings(self):
        with tempfile.TemporaryDirectory(dir=".") as tmp:
            root = Path(tmp)
            (root / "TG.gds").write_bytes(b"test")
            (root / "strmout.log").write_text("Translation completed. '0' error(s) and '0' warning(s)")
            (root / "checks.exit").write_text("drc_exit=0\nlvs_exit=0\n")
            (root / "lvs.rep").write_text("   CORRECT  TG    TG\n")
            (root / "DRC.rep").write_text("RULECHECK M1.R.1 ... TOTAL Result Count = 1 (1)\n"
                                        "TOTAL DRC Results Generated:    1 (1)\n")
            self.assertFalse(report(root, "TG")["clean"])
            self.assertEqual(report(root, "TG")["rules"], {"M1.R.1": 1})
            (root / "DRC.rep").write_text("TOTAL DRC Results Generated: 0 (0)\n")
            self.assertTrue(report(root, "TG")["clean"])
            (root / "lvs.rep").write_text("INCORRECT  TG  TG\n")
            self.assertFalse(report(root, "TG")["clean"])

    def test_sample_data(self):
        for file in Path("example").iterdir():
            if not file.is_file() or file.suffix not in (".ac",".dc",".tran"):
                continue
            compare(read_reference(file), load_wave(file))

    def test_delta_and_complex(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "example.ac"
            path.write_text('HEADER\nSWEEP\n"freq" "sweep"\nTRACE\n"a" "V"\n"b" "I"\n'
                            'VALUE\n"freq" 1\n"a" (3 4)\n"b" 5\n"freq" 2\n"b" 7\nEND\n')
            wave = load_wave(path)
            np.testing.assert_array_equal(wave["a"], [3+4j, 3+4j])
            np.testing.assert_array_equal(wave["b"], [5, 7])

    def test_carry_forward(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "delta.tran"
            path.write_text('HEADER\nSWEEP\n"time" "sweep"\nTRACE\n"a" "V"\n"b" "V"\n'
                            'VALUE\n"time" 0\n"a" 1\n"b" 2\n"time" 1\n"a" 3\nEND\n')
            wave = load_wave(path)
            np.testing.assert_array_equal(wave["b"], [2, 2])

    def test_cache(self):
        with tempfile.TemporaryDirectory() as temp:
            file = Path(temp) / "sample.tran"
            shutil.copyfile("example/step.tran", file)
            store = WaveStore()
            wave = store.read(file)
            self.assertIs(wave, store.read(file))
            with self.assertRaises(ValueError):
                wave["time"][0] = 1
            shutil.copyfile("example/ref.dc", file)
            self.assertNotIn("time", store.read(file))
            file.write_bytes(b"HEADER\nVALUE\n")
            with self.assertRaises(ValueError):
                store.read(file)

    def test_relative_profile(self):
        for path in ("work/batch", "../shared folder/bridge"):
            self.assertIsInstance(bridge.relative(path), Path)
        for path in (chr(47) + "root", "X" + ":\\private", "~", "input\nx"):
            with self.assertRaises(argparse.ArgumentTypeError):
                bridge.relative(path)

    def test_batch_worker(self):
        def fake_spectre(cmd, cwd, **kwargs):
            folder = Path(cwd)
            (folder / "raw").mkdir()
            shutil.copyfile("example/ref.dc", folder / "raw/op.dc")
            (folder / "spectre.log").write_text("spectre completes with 0 errors, 0 warnings")
            return subprocess.CompletedProcess(cmd, 0)

        with tempfile.TemporaryDirectory(dir=".") as temp:
            root = Path(temp) / "pilot"
            job = root / "tt"
            job.mkdir(parents=True)
            (job / "test.scs").write_text("simulator lang=spectre")
            (root / "jobs.txt").write_text("tt\n")
            with patch.object(guest.subprocess, "check_output", return_value=b"test"), \
                    patch.object(guest.subprocess, "run", side_effect=fake_spectre):
                self.assertEqual(guest.run(root, None, 2)["completed"], 1)
                self.assertEqual(guest.run(root, None, 2)["reused"], 1)
                (job / "raw/op.dc").write_bytes(b"corrupt")
                self.assertEqual(guest.run(root, None, 2)["completed"], 1)
                (job / "test.scs").write_text("updated")
                self.assertEqual(guest.run(root, None, 2)["completed"], 1)
            package = Path(temp) / "results.tgz"
            with package.open("wb") as sink, patch.object(guest.sys, "stdout") as stdout:
                stdout.buffer = sink
                guest.pack(root)
            target = Path(temp) / "validated"
            self.assertEqual(bridge.unpack_verified(package, target)["phase"], "complete")
            self.assertTrue((target / "tt/raw/op.dc").exists())

    def test_deck(self):
        with tempfile.TemporaryDirectory(dir=".") as temp:
            folder = Path(temp) / "pilot"
            subprocess.run([sys.executable, "opamp/sim/spectre_pvt.py", "prepare", "--pilot",
                            "--batch", str(folder)], check=True)
            buffer = io.BytesIO()
            self.assertEqual(bridge.prepare_archive(folder, buffer), 18)
            buffer.seek(0)
            with tarfile.open(fileobj=buffer) as archive:
                src = archive.extractfile("pvt/tt_27C_1.8V/icmr/test.scs").read()
                self.assertIn(b"Vcmd (cmd 0) vsource dc=0 mag=1", src)
                self.assertIn(b'include "rf018.scs" section=tt', src)
                self.assertFalse(any("private" in name for name in archive.getnames()))


if __name__ == "__main__":
    with chdir(Path(__file__).parent):
        unittest.main(verbosity=2)
