"""Export verified wave summaries, parameter sweeps, or the complete op-amp report."""
from pathlib import Path
import csv
import html
import json
import subprocess
import sys
import numpy as np
from psf import read_psf_ascii
from guest import read_jobs, valid


def export(folder,out):
    jobs = read_jobs(folder)
    meta = folder/'manifest.json'
    spec = json.loads(meta.read_text(encoding="utf-8")) if meta.is_file() else {}
    out.mkdir(parents=True,exist_ok=False)
    metrics = out/'results'
    metrics.mkdir()
    if "cases" in spec:
        subprocess.run([sys.executable,'opamp/sim/spectre_pvt.py','collect','--batch',folder,
                        '--output',metrics,'--waveforms'],check=True)
        if (metrics/'mismatch.csv').exists() and (metrics/'reference_by_corner.csv').exists():
            subprocess.run([sys.executable,'opamp/sim/spectre_plots.py','--results',metrics,
                            '--figures',out/'figures'],check=True)
            subprocess.run([sys.executable,'opamp/sim/spectre_report.py','--directory',out,
                            '--provenance','Bridge Lab 2 / Spectre / RF018'],check=True)
            print("Report",out)
            return
        path = metrics/'pvt.csv'
        rows = list(csv.DictReader(path.open(encoding='utf-8')))
    else:
        params = {entry['job']:entry['parameters'] for entry in spec.get('points',[])}
        rows=[]
        for job in jobs:
            base=folder/job
            marker=base/'success.json'
            if not marker.is_file():
                rows.append(dict(job=job,status='FAILED'))
                continue
            info=json.loads(marker.read_text())
            if not valid(base,info['key']):
                raise ValueError("Invalid local receipt for "+job)
            for filename in sorted(info["files"]):
                if not filename.startswith('raw/'):
                    continue
                data=read_psf_ascii(base/filename)
                for key,values in data.items():
                    vector=np.asarray(values)
                    if vector.dtype.kind not in 'uifc' or not vector.size:
                        continue
                    mag=np.iscomplexobj(vector)
                    if mag:
                        vector=np.abs(vector)
                    rows.append(dict(job=job,status='OK',analysis=Path(filename).suffix[1:],
                                     signal=key,quantity='magnitude' if mag else 'value',
                                     samples=vector.size,minimum=float(vector.min()),maximum=float(vector.max()),
                                     last=float(vector.flat[-1]),**{'param_'+k:v for k,v in params.get(job,{}).items()}))
        path=metrics/'signals.csv'
        with path.open("w",newline="",encoding="utf-8") as stream:
            writer=csv.DictWriter(stream,list(dict.fromkeys(k for row in rows for k in row)))
            writer.writeheader()
            writer.writerows(rows)
    if not rows:
        raise ValueError("No rows to report")
    keys=list(dict.fromkeys(k for row in rows for k in row))
    text='''<!doctype html><html lang="zh"><meta charset="utf-8">
<title>Bridge Lab · 仿真汇总</title><style>body{font:15px system-ui;color:#132c38;margin:3%}
table{border-collapse:collapse;font-variant-numeric:tabular-nums}td,th{padding:10px;border-bottom:1px solid #ccd}
th{background:#12494a;color:white;position:sticky;top:0}tr:nth-child(even){background:#eef6f4}</style>
<h1>仿真结果汇总</h1><p>复数列显示幅值。OK 表示分析完成，电路达标情况需对照设计指标。</p>'''
    text+='<a href="results/'+path.name+'">CSV ↓</a><table><thead><tr>'+''.join('<th>'+html.escape(k)+'</th>' for k in keys)+'</tr></thead><tbody>'
    for row in rows:
        text+='<tr>'+''.join('<td>'+html.escape(str(row.get(k,"")))+'</td>' for k in keys)+'</tr>'
    (out/'index.html').write_text(text+'</tbody></table></html>',encoding='utf-8')
    print(len(rows),"rows",out)
