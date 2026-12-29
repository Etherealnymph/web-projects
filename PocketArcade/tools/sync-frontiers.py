"""Copy the canonical four-site game files into the two self-contained clients."""
from pathlib import Path
import shutil,sys
root=Path(__file__).resolve().parents[1]
site=root.parents[1]/'web-games'
clients=[root/'web']
if (root/'tablet/web').is_dir():clients.append(root/'tablet/web')
shared=['frontiers/core.js','frontiers/frontiers.css','frontiers/sound.js',
        'frontiers/music/quay.mp3','frontiers/music/surge.mp3','frontiers/music/pennant.mp3',
        'mistport/docks.js','cloudbanner/isles.js','frostblade/snow.js']
for name in ('mistport','frostblade','cloudbanner'):
    shared.extend((name+'/game.js',name+'/keyart.webp'))
for web in clients:
    for file in shared:
        dest=web/'extra'/file
        source=site/file
        if '--check' not in sys.argv and source.is_file():
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(source,dest)
        assert dest.is_file() and dest.stat().st_size>0,dest
        if site.exists():assert dest.read_bytes()==source.read_bytes(),file
    assert (web/'extra/simquest/vendor/three.min.js').is_file()
    if site.exists():
        assert (web/'extra/simquest/vendor/three.min.js').read_bytes()==(site/'simquest/vendor/three.min.js').read_bytes()
    print(web,len(shared),'offline resources verified')
