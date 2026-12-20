"""Fetch pinned Shizuku libraries from Maven Central for the optional process inspector."""
from pathlib import Path
import hashlib,io,zipfile,urllib.request
deps={
    "api":"4def9bde498ef8626614c2fc5db9af4749c86f16f6c33e3f5658d35e70bab59b",
    "provider":"b0f18cd9812464ec171c53cac93a819fe411718a3965c311f01eb4de265381b3",
    "shared":"4659642c9339be0a26e9c65bb8648f7ad6d8f4a465f557993ccbc78802381635",
    "aidl":"33fe7191cdd69fcb66d649264f3b0c47acb2f3d6343afc05b98dbbff6f221963"
}
base=Path(__file__).resolve().parents[1]/".work"/"aar"
base.mkdir(parents=True,exist_ok=True)
for name,digest in deps.items():
    dest=base/(name+".aar")
    if not dest.exists() or hashlib.sha256(dest.read_bytes()).hexdigest()!=digest:
        url=f"https://repo.maven.apache.org/maven2/dev/rikka/shizuku/{name}/13.1.5/{name}-13.1.5.aar"
        with urllib.request.urlopen(url,timeout=40) as response: data=response.read()
        if hashlib.sha256(data).hexdigest()!=digest:raise ValueError(name)
        dest.write_bytes(data)
    with zipfile.ZipFile(dest) as a:
        dest.with_suffix(".jar").write_bytes(a.read("classes.jar"))
