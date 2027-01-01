"""Verify packaged updates without signing privileges, installation, or changing any profile."""
from pathlib import Path
from xml.etree import ElementTree as ET
from base64 import b64decode
import argparse, hashlib, json, zipfile
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from cryptography.hazmat.primitives import hashes
from release import WINDOWS, ANDROID, WEB, ROOT, HERE, pe_version, digest

def public_key():
    root=ET.parse(HERE/'update-public.xml').getroot()
    assert {x.tag for x in root}=={'Exponent','Modulus'}
    e,n=[int.from_bytes(b64decode(root.findtext(f),validate=True),'big') for f in ('Exponent','Modulus')]
    assert n.bit_length()==3072
    return rsa.RSAPublicNumbers(e,n).public_key()

def verify_record(doc,k,path):
    assert doc['schema']==1
    a=doc[k]
    assert path.name==a['file'] and path.stat().st_size==a['size'] and digest(path)==a['sha256'], path
    record="\n".join(["Etherealnymph/Windows/v1", doc['app'], a['version'], doc['published'], path.name,
                        str(path.stat().st_size), digest(path), ""]).encode('ascii')
    public_key().verify(b64decode(a["signature"],validate=True), record, padding.PKCS1v15(), hashes.SHA256())

def verify_hud(folder):
    doc=json.loads((folder/'update.json').read_text('utf-8'))
    assert doc['app']=='DshPetHud'
    for k in ('windows','installer'):
        verify_record(doc,k,folder/doc[k]['file'])
    with zipfile.ZipFile(folder/doc['windows']['file']) as f:
        assert f.testzip() is None and json.loads(f.read('DshPetHud/config.json'))=={}
        assert pe_version(f.read('DshPetHud/PetHud.exe'))==doc['windows']['version']==doc['installer']['version']
    print("Verified standalone DshPetHud ZIP and MSI signatures")

def verify(stage):
    updates=stage/'portal/updates'
    ids=ANDROID|WINDOWS.keys()
    assert {f.stem for f in updates.glob('*.json')}==ids
    for name in sorted(ids):
        doc=json.loads((updates/(name+'.json')).read_text('utf-8'))
        assert doc["schema"]==1 and doc["app"]==name
        dl=stage/'portal/assets/downloads'
        versions=set()
        if 'web' in doc: versions.add(doc['web']['version'])
        if name in ANDROID:
            a=doc['android']
            from apk_release import app_entry
            assert a==app_entry(name,dl/a['file'])
            versions.add(a['versionName'])
        if name in WINDOWS:
            a=doc['windows']
            f=stage/'tools'/a['file']
            verify_record(doc,'windows',f)
            pattern,entry=WINDOWS[name]
            assert f.match(pattern) and f.stat().st_size < 100*1024*1024
            with zipfile.ZipFile(f) as z:
                exe=z.read(entry)
                assert pe_version(exe)==a['version'],name
                if name in ('Inkdeck','GitHubDeploy'):
                    assert any(n.endswith('/UpdateClient/UpdateAgent.exe') for n in z.namelist())
                elif name=="ClipNest":
                    # Manual-upgrade package. Compare the release metadata
                    # embedded in the EXE with the web assets inside the APK.
                    from io import BytesIO
                    with zipfile.ZipFile(BytesIO(z.read("ClipNest/dist/ClipNest.apk"))) as apk:
                        metadata=apk.read("assets/release.json")
                        assert metadata in exe and json.loads(metadata)["version"]==a["version"]
                elif name=="SakuraRoute":
                    assert "SakuraRoute/src/UpdateClient/UpdateAgent.exe" in z.namelist()
                else:
                    assert b'Suite.Updates' in exe and (HERE/'update-public.xml').read_bytes() in exe,entry
            versions.add(a['version'])
            if name=='DshPetHud':
                a=doc['installer']
                verify_record(doc,'installer',dl/a['file'])
                versions.add(a['version'])
        assert (name in WEB)==('web' in doc) and len(versions)==1
        print('Verified',name,*versions,flush=True)
    print(f"PASS {len(ids)} releases: {len(ANDROID)} Android, {len(WINDOWS)} Windows, {len(WEB)} web")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--stage",type=Path,default=ROOT)
    p.add_argument("--hud",type=Path)
    args=p.parse_args()
    if args.hud:verify_hud(args.hud)
    else:verify(args.stage)
