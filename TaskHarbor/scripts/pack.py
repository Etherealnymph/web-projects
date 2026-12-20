"""Insert the Android application classes before alignment and signing."""
import sys, zipfile
from pathlib import Path
base=Path(sys.argv[1])
with zipfile.ZipFile(base/'base.apk') as base_apk, zipfile.ZipFile(base/'assembled.apk','w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as apk:
    # Normalize DOS timestamps in both the local and central headers before alignment.
    for info in base_apk.infolist():
        entry=zipfile.ZipInfo(info.filename,(2025,1,1,0,0,0))
        apk.writestr(entry,base_apk.read(info),compress_type=info.compress_type)
    apk.writestr(zipfile.ZipInfo('classes.dex',(2025,1,1,0,0,0)),(base/'dex/classes.dex').read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
