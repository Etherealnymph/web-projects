"""Keep the standalone web clients usable outside the main site."""
from pathlib import Path
import sys
here = Path(__file__).resolve().parent
root = here.parents[1]
for path in [
    'FolioNest/src/check-updates.js', 'InkRun/app/web/check-updates.js',
    'PocketArcade/web/check-updates.js', 'OrbitPix/app/check-updates.js',
    'riftwing/src/check-updates.js', 'starbloom/check-updates.js', 'field-drift/flight/check-updates.js','simquest/check-updates.js'
]:
    source = (here/('check-v2.js' if path.split('/')[0] in ('FolioNest','InkRun','field-drift','simquest') else 'check.js')).read_bytes()
    target = root/path
    if '--write' in sys.argv:
        target.write_bytes(source)
    if target.read_bytes() != source:
        raise ValueError('Missing or stale browser update client in '+path)
print('Verified 8 browser clients')
