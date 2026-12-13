"""Offline integration tests for the portable wrapper and its extension points."""
import argparse
from contextlib import chdir, redirect_stdout
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

import bridge
import guest
import lite
import plugins


class LabTest(unittest.TestCase):
    def test_cli_coverage(self):
        info=lite.compatibility()
        self.assertEqual(len(info['commands']),27)
        self.assertEqual(len(info['checks']),39)
        for command in ['init','install-daemon']:
            self.assertEqual(info['checks'][command],'unchanged')
        self.assertEqual(lite.cli_args(['eval','x','--env=a'],Path("b")),['eval','x','--env=a'])
        self.assertEqual(lite.cli_args(['status'],Path("a")),['status','--env','a'])

    def test_cli_help(self):
        for verb in ('gui','install-daemon','init'):
            result=subprocess.run([sys.executable,'-B','bridge.py','vb',verb,'--help'],capture_output=True)
            self.assertEqual(result.returncode,0,result.stderr)
            self.assertIn(verb.encode(),result.stdout)

    def test_original_files(self):
        with zipfile.ZipFile("dependencies/lite.zip") as arc:
            self.assertEqual(len(arc.namelist()),515)
            for file in arc.namelist():
                self.assertEqual((lite.source()/file).read_bytes(),arc.read(file))

    def test_python_api(self):
        lite.activate()
        from virtuoso_bridge import VirtuosoClient
        from virtuoso_bridge.spectre.runner import SpectreSimulator
        from virtuoso_bridge.spectre.waveform import read_transient_window
        from virtuoso_bridge.virtuoso.maestro import monte_carlo
        for item in [VirtuosoClient.from_env,SpectreSimulator.run_parallel,read_transient_window]:
            self.assertTrue(callable(item))

    def test_mcp(self):
        payload=''.join(json.dumps(dict(jsonrpc="2.0",id=i,method=m,params=p))+'\n'
                        for i,m,p in [(1,"initialize",{"protocolVersion":"2025-11-25",
                        "clientInfo":{"name":"test","version":"1"},"capabilities":{}}),(2,"tools/list",{})])
        result=subprocess.run([sys.executable,'-B','bridge.py','mcp'],input=payload.encode(),
                              capture_output=True,timeout=40,check=True)
        response=[json.loads(line) for line in result.stdout.splitlines()]
        self.assertEqual(len(response[1]["result"]["tools"]),26)

    def test_nested_model_invalidation(self):
        with tempfile.TemporaryDirectory() as temp:
            f=Path(temp)/"model.scs"
            f.write_text('include "sub.scs"\n')
            self.assertFalse(guest.model_digest(f)[1])
            sub=f.with_name("sub.scs")
            sub.write_text('include "model.scs"\n')
            initial, known=guest.model_digest(f)
            self.assertTrue(known)
            sub.write_text('include "model.scs"\n// revised\n')
            self.assertNotEqual(guest.model_digest(f)[0],initial)

    def test_profiles(self):
        with tempfile.TemporaryDirectory() as tmp, chdir(tmp):
            try:
                bridge.select_node('demo')
                bridge.init(argparse.Namespace(host="ic618.example",user="icuser",port=22,
                            auto=False,share_var=None,share=None,local_port=26543,
                            identity=None, known_hosts=None))
                self.assertIn('StrictHostKeyChecking yes',bridge.SSH_CONFIG.read_text())
                self.assertFalse(Path(".local/ssh.conf").exists())
                self.assertIn(".local/nodes/demo/ssh.conf",bridge.VB_ENV.read_text())
            finally:
                bridge.select_node("default")

    def test_data_plugins(self):
        with tempfile.TemporaryDirectory() as tmp:
            for quick,expected in [(True,4),(False,180)]:
                out=Path(tmp)/str(expected)
                plugins.prepare(argparse.Namespace(output=out,plugin='modules',quick=quick))
                self.assertEqual(len(guest.read_jobs(out)),expected)

    def test_sweep(self):
        with tempfile.TemporaryDirectory() as tmp:
            outputs=[Path(tmp)/n for n in ('a','b')]
            for path in outputs:
                plugins.sweep(argparse.Namespace(output=path,config=Path("example/sweep/spec.json")))
                self.assertEqual(len(guest.read_jobs(path)),12)
            self.assertEqual(*[(p/'manifest.json').read_bytes() for p in outputs])

    def test_window(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            folder=root/'one'
            (folder/'raw').mkdir(parents=True)
            (folder/'test.scs').touch()
            (root/'jobs.txt').write_text("one\n")
            file=folder/'raw'/ 'step.tran'
            file.write_bytes(Path('example/step.tran').read_bytes())
            guest.atomic_json(folder/'success.json',{'key':'a','files':{'raw/step.tran':guest.sha(file)}})
            s=io.StringIO()
            with redirect_stdout(s):
                guest.window(root,dict(job="one",signals=["op","on"],start=1.8e-7,stop=5e-7,limit=50))
            info=json.loads(s.getvalue())
            self.assertGreater(info['matched'],50)
            self.assertLessEqual(len(info['points']),50)
            self.assertTrue(all(1.8e-7<=row[0]<=5e-7 for row in info['points']))


if __name__=='__main__':
    with chdir(Path(__file__).parent):
        unittest.main(verbosity=2)
