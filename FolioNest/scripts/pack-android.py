from pathlib import Path
import sys,zipfile
stage=Path(sys.argv[1]);base=Path('build')
with zipfile.ZipFile(stage/'base.apk') as src,zipfile.ZipFile(base/'site.zip') as site,zipfile.ZipFile(stage/'assembled.apk','w',compression=zipfile.ZIP_DEFLATED,compresslevel=8) as out:
    for i in src.infolist():out.writestr(i.filename,src.read(i),compress_type=i.compress_type)
    out.write(stage/'dex/classes.dex','classes.dex')
    for i in site.infolist():out.writestr('assets/'+i.filename,site.read(i))
with zipfile.ZipFile(stage/'assembled.apk') as z:assert not z.testzip()
