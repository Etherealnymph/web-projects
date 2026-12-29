"""Plan or export the public static site. Never stage, commit, sync or publish anything."""
from __future__ import annotations
import argparse
from html import escape
import hashlib
import posixpath
import re
import shutil
import stat
import subprocess
import sys
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, quote, urlsplit, urlunsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://etherealnymph.github.io/web-projects/'
RAW = 'https://raw.githubusercontent.com/Etherealnymph/web-projects/'
MAX_FILE = 100 * 1024**2
MAX_SITE = 1_000_000_000
# This is a publication allowlist. New unrelated folders are private by default.
PUBLIC = set("""
.nojekyll index.html 404.html site.webmanifest favicon.ico README_CN.md README_EN.md
FolioNest InkRun OrbitPix PocketArcade SakuraRoute SuiteKit TaskHarbor ai-tools analog-atlas
bilingual-dictionary blog-platform breakwater campus-market cat-playground cellarium circuit-lab
cosmic-history courses deploy-to-github digital-filter-lab docs ds-2000 ecosystem-simulator
emberfall emc-filter-lab esp32c3-panel field-drift flux-gallery fourier-contour gm-id-studio hemt
humanbench ic-faculty inkrun-online insight-space invoice-studio island-command life-guide
light-scattering-lab logic-loom lucky-slots lunar-descent math-competition mini-world neon-rush-3d
number-sense-trainer pid-control-lab pn-junction-lab portal poteto-prompts recruitment riftwing
seawar semiconductor-devices signal-journey silicon-notes simquest skills-main skyarc soundscape
spice-rf-calculator starbloom stock-quote-api stock-trading-simulator streamharbor tide-rush
tools vendor virworld vocabulary-quiz-180 war-simulator
""".split())
EXCLUDE = (
    'docs/UI-Archive/', 'FolioNest/dist/', 'deploy-to-github/deploy-to-github-runtime/',
    'hemt/outputs/', 'math-competition/_work/', 'portal/assets/originals/', 'portal/drafts/',
    'riftwing/windows/', 'SakuraRoute/windows/', 'virworld/previews/', 'humanbench/outputs/',
    'campus-market/supabase/', 'insight-space/supabase/', 'insight-space/proxy/',
    'campus-market/src/', 'blog-platform/views/', 'stock-trading-simulator/backend/',
    'FolioNest/src/', 'InkRun/app/', 'PocketArcade/platform/', 'TaskHarbor/app/',
    'PocketArcade/tablet/platform/', 'FolioNest/windows/', 'FolioNest/android/', 'OrbitPix/android/', 'OrbitPix/windows/',
    'SakuraRoute/android/', 'streamharbor/android/', 'streamharbor/windows/',
)
# Public files whose URL is used by the portal, an application or the release guides.
REQUIRED = {
    'humanbench/outputs/20261222-humanbench/Humanbench.html',
    'humanbench/outputs/20261222-humanbench/00-项目概览.md',
    'field-drift/docs/spatial.jpg', 'simquest/assets/board.jpg', 'campus-market/docs/desktop.png',
    'SuiteKit/check-pages.py',
    'SuiteKit/check-published.py', 'SuiteKit/pages.py', 'starbloom/tests/journey.py',
    'starbloom/tests/earth.py', 'starbloom/tests/siege.py',
}
ARCHIVED = {
    'lunar-descent/media/rescue.mp4', 'riftwing/media/Riftwing.mp4',
    'deploy-to-github/deploy-to-github-windows.zip', 'riftwing/Riftwing-Windows.zip'
}
PRIVATE = {'.pem','.pfx','.p12','.jks','.key','.keystore','.dpapi','.idsig','.env','.sqlite','.db',
           '.log','.pyc','.psd','.bak','.part','.user','.dmp','.token','.crt','.pdb','.tmp','.map'}
DENY = {'node_modules','__pycache__','private','secrets','build','target','out','coverage'}
MEDIA = {'.jpg','.png','.jpeg','.webp','.wav','.mp4','.webm','.gif','.zip'}
MD_LINK = re.compile(r'(\]\()([^()\n]+)(\))')

def git(*args):
    return subprocess.check_output(['git',*args],cwd=ROOT)

def allowed(name):
    parts = name.split('/')
    if name == '.nojekyll':
        return True
    if (not all(parts) or '\\' in name or ':' in name or any(x.startswith('.') or x.endswith((' ','.'))
            or x.casefold() in DENY for x in parts) or any(ord(c) < 32 for c in name)):
        return False
    return (PurePosixPath(name).suffix.casefold() not in PRIVATE and
            not re.search(r'(^|/)(?:auth|credentials|tokens?|private[-_]?key|secret|passwords?|cookies?)\.(?:json|txt|xml|ini|yml)$',name,re.I))

def include(name):
    if not allowed(name) or name.split('/')[0] not in PUBLIC:
        return False
    if name.startswith('blog-platform/'):
        return name.startswith('blog-platform/README') and name.endswith('.md')
    if name.startswith('campus-market/'):
        return name.startswith('campus-market/docs/') or name in ('campus-market/README_cn.md','campus-market/README_en.md')
    if name in REQUIRED:
        return True
    if name in ARCHIVED or name.startswith(EXCLUDE) or '/tests/' in name or '/test/' in name:
        return False
    path = PurePosixPath(name)
    if path.suffix.lower() in {'.exe','.dll','.sys','.pyd','.bat','.cmd','.vbs','.ps1','.cs','.java',
                                '.psm1','.csproj','.py','.pyw','.sln','.sql','.kt','.gradle','.rs'}:
        return False
    if path.name in {'package.json','package-lock.json','CLAUDE.md','AGENTS.md','server.js','server.mjs'}:
        return False
    # Keep library downloads and don't include arbitrary archives in new locations.
    if path.suffix.lower() in {'.zip','.apk','.msi'}:
        return name.startswith(('tools/','portal/assets/downloads/')) or name in {
            'inkrun-online/py/python_stdlib.zip', 'island-command/models.zip'}
    return True

def linked(p):
    info=p.lstat()
    return stat.S_ISLNK(info.st_mode) or bool(getattr(info,'st_file_attributes',0)&0x400)

def local_files():
    names = git('ls-files','-c','-o','--exclude-standard','-z').decode('utf8').split('\0')
    files, dirs = {}, set()
    for name in sorted(set(names)-{''}):
        if not include(name):
            continue
        p=ROOT/name
        for d in reversed(p.relative_to(ROOT).parents):
            if d in dirs:
                continue
            if (ROOT/d).exists() and linked(ROOT/d):
                raise ValueError('Linked folder: '+str(d))
            dirs.add(d)
        if p.is_symlink() or (p.exists() and linked(p)):
            raise ValueError('Linked file: '+name)
        if p.is_file():
            files[name]=p.stat().st_size
    if not {'index.html','.nojekyll','tools/SHA256SUMS','portal/downloads.html'} <= files.keys():
        raise ValueError('Missing homepage, marker or downloads')
    return files

def tree(commit):
    """Only read the named, already-public snapshot from the local Git object store."""
    if not commit:
        return {}
    if not re.fullmatch('[a-f0-9]{40}',commit) or git('cat-file','-t',commit).strip()!=b'commit':
        raise ValueError('Use a full public commit ID already present in this Git checkout')
    result = {}
    for row in git('ls-tree','-rz',commit).decode('utf8').split('\0'):
        if row:
            info,path=row.split('\t',1)
            mode,kind,object_id = info.split()
            if kind=='blob' and mode in {'100644','100755'}:
                result[path]=object_id
    return result

def retained(old, names):
    keep=set()
    for project in names:
        if (project in PUBLIC or '/' in project or not allowed(project) or (ROOT/project).exists()
                or not any(p.startswith(project+'/') for p in old)):
            raise ValueError('Expected a public remote-only project directory: '+project)
        keep.add(project)
    files={}
    if keep:
        with subprocess.Popen(['git','cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,cwd=ROOT) as proc:
            try:
                for p,oid in old.items():
                    if p.split('/')[0] not in keep:
                        continue
                    if not allowed(p) or PurePosixPath(p).suffix.lower() not in {
                        '.html','.css','.js','.mjs','.jpg','.png','.webp','.svg','.txt','.json','.md','.s2p','.docx','.pdf'}:
                        raise ValueError('Review this extra file manually: '+p)
                    proc.stdin.write((oid+'\n').encode('ascii'))
                    proc.stdin.flush()
                    obj,kind,size=proc.stdout.readline().split()
                    if obj.decode()!=oid or kind!=b'blob' or int(size)>=MAX_FILE:
                        raise ValueError('Invalid blob: '+p)
                    files[p]=proc.stdout.read(int(size))
                    if len(files[p])!=int(size) or proc.stdout.read(1)!=b'\n':
                        raise ValueError('Incomplete Git object: '+p)
            finally:
                proc.stdin.close()
    return files

def public_media(p):
    # Never relocate a game asset, app bundle, preview used by the portal or its downloads.
    return ((p not in REQUIRED and p not in ARCHIVED and '/docs/' in p and
            not p.startswith(('portal/docs/compare/','math-competition/','life-guide/'))) or
            p.startswith(('tide-rush/previews/','island-command/previews/')) or
            p=='island-command/models.zip') and PurePosixPath(p).suffix.lower() in MEDIA

def matches(p,oid):
    data=(ROOT/p).read_bytes()
    return hashlib.sha1(b'blob %d\0'%len(data)+data).hexdigest()==oid

def markdown(files,links):
    result={}
    for page in files:
        if not page.endswith('.md'):
            continue
        text=(ROOT/page).read_text('utf-8')
        def replace(m):
            url=urlsplit(m[2])
            if url.netloc or url.scheme or not url.path:
                return m[0]
            path=posixpath.normpath(posixpath.join(posixpath.dirname(page),unquote(url.path)))
            if path not in links:
                return m[0]
            target=urlsplit(links[path])
            link=urlunsplit((target.scheme,target.netloc,target.path,url.query,url.fragment))
            return m[1]+link+m[3]
        updated=MD_LINK.sub(replace,text)
        if updated!=text:
            result[page]=updated.encode('utf8')
    return result

def chapter_directory(files):
    """Pages has no directory listing for the book/ links on the Life Guide page."""
    names=sorted(n for n in files if re.fullmatch(r'life-guide/book/[^/]+\.md',n))
    links='\n'.join(f'<li><a href="{quote(PurePosixPath(n).name)}">{escape(PurePosixPath(n).stem)}</a></li>' for n in names)
    return ('''<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>章节目录 · Life Guide</title>
<style>
body{font:1rem/1.65 system-ui,sans-serif;max-width:46rem;margin:auto;padding:2rem 1.25rem}
a{color:inherit;text-underline-offset:.2em}
a:focus-visible{outline:.18rem solid #548dde;outline-offset:.1rem}
ul{list-style:none;padding:0}li a{display:block;padding:.72rem 0;border-bottom:1px solid #8886}
</style></head><body><main>
<a href="../index.html">← 返回 Life Guide</a>
<h1>章节目录</h1><p>选择章节打开 Markdown 原文。</p><ul>
'''+links+'\n</ul></main></body></html>\n').encode('utf8')

def plan(args):
    files=local_files()
    old=tree(args.published_commit)
    extra=retained(old,args.keep)
    if old:
        prior={p.split('/')[0] for p in old if '/' in p and allowed(p)}
        missing=sorted(n for n in prior if n not in PUBLIC and not (ROOT/n).exists() and n not in args.keep)
        if missing:
            print('Remote-only public projects not exported. Inspect and add --keep NAME as appropriate:',*missing)
    # A named public snapshot may supply byte-identical README media. Change links only
    # in generated Markdown. Never change client code or redirect any update download.
    links={'riftwing/Riftwing-Windows.zip':SITE+'tools/Riftwing-Windows.zip',
           'deploy-to-github/deploy-to-github-windows.zip':SITE+'tools/deploy-to-github.zip'}
    for p in set(files)|ARCHIVED:
        if p in old and (public_media(p) or (p.endswith('.mp4') and p in ARCHIVED)) and matches(p,old[p]):
            links[p]=RAW+args.published_commit+'/'+quote(p)
            files.pop(p,None)
    changes=markdown(files,links)
    if "life-guide/index.html" in files and "life-guide/book/index.html" not in files:
        changes["life-guide/book/index.html"]=chapter_directory(files)
    for p,data in changes.items():
        files[p]=len(data)
    for p,data in extra.items():
        files[p]=len(data)
    changes.update(extra)
    total=sum(files.values())
    print('Public content:',len(files),'files,',f'{total:,}','bytes,',f'{MAX_SITE-total:,}','bytes spare')
    print('Existing Git blobs retained:',len(extra),' | public README assets reused:',len(links)-2)
    if len({n.casefold() for n in files})!=len(files):
        raise ValueError('Path collision on case-insensitive filesystems')
    if total>=MAX_SITE or any(s>=MAX_FILE for s in files.values()):
        raise ValueError('Over the Pages site or Git file limit. Inspect large outputs before release.')
    return files,changes

def export(out,files,changes):
    dest=out.absolute()
    if dest.exists() or dest.is_symlink() or not dest.parent.is_dir():
        raise ValueError('Use a NEW folder under an existing directory')
    for folder in dest.parents:
        if linked(folder):
            raise ValueError('Refusing an output path with linked parents')
    dest=dest.resolve()
    if dest.is_relative_to(ROOT) and not dest.is_relative_to(ROOT/'SuiteKit'/'.work'):
        raise ValueError('Use a sibling folder or SuiteKit/.work to avoid recursive publishing')
    if shutil.disk_usage(dest.parent).free<sum(files.values())+64*1024**2:
        raise ValueError('Insufficient free space for the export')
    print('Creating a separate static site in',dest,flush=True)
    dest.mkdir()
    for name,size in sorted(files.items()):
        target=dest/name
        target.parent.mkdir(parents=True,exist_ok=True)
        if not target.resolve().is_relative_to(dest) or target.is_symlink():
            raise ValueError('Unexpected destination: '+name)
        with target.open('xb') as dst:
            if name in changes:
                dst.write(changes[name])
            else:
                with (ROOT/name).open('rb') as src:
                    shutil.copyfileobj(src,dst,1024*1024)
        if target.stat().st_size!=size:
            raise ValueError('Source changed during export: '+name)
    subprocess.run([sys.executable, str(ROOT/'SuiteKit/check-pages.py'),'--root',str(dest)],check=True)
    subprocess.run([sys.executable, str(ROOT/'SuiteKit/check-published.py'),'--full','--local-dir',str(dest)],check=True)
    print('Local static export verified. No files were published.')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--published-commit',help='Full, locally available web-projects commit already public on GitHub')
    parser.add_argument('--keep',action='append',default=[],metavar='DIR',help='Carry forward an explicitly selected remote-only folder')
    parser.add_argument('--export',type=Path,help='Create a new directory and run the local HTTP release checks')
    args=parser.parse_args()
    files,changes=plan(args)
    if args.export:
        export(args.export,files,changes)
    else:
        print('Size check only. No files written.')

if __name__=='__main__':
    main()
