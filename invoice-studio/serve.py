"""Optional, loopback-only path access for the static invoice organizer."""
import argparse
import html
import io
import json
import re
import secrets
import subprocess
import sys
import threading
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PREFERENCE = ROOT / 'name.local.txt'
TOKEN = secrets.token_hex(24)
PDFS = {}
LOCK = threading.Lock()
TYPES = {'.html':'text/html; charset=utf-8', '.css':'text/css', '.mjs':'text/javascript', '.js':'text/javascript',
         '.svg':'image/svg+xml', '.bcmap':'application/octet-stream', '.md':'text/plain; charset=utf-8'}


def absolute(raw):
    path = Path(raw.strip().strip('"'))
    if not path.is_absolute():
        raise ValueError('请输入完整的绝对路径。')
    return path.resolve()


def scan(path):
    if not path.is_dir():
        raise ValueError('读取文件夹不存在。')
    files = []
    index = {}
    for p in path.iterdir():
        if p.suffix.lower() != '.pdf' or p.is_symlink() or not p.is_file():
            continue
        key = secrets.token_hex(16)
        index[key] = p
        files.append(dict(id=key, name=p.name))
    with LOCK:
        PDFS.clear()
        PDFS.update(index)
    return dict(path=str(path), name=path.name, files=files)


def safe_name(s):
    return (s and s == s.strip() and not s.endswith('.') and len(s) <= 160
            and not re.search(r'[/\\:*?"<>|\x00-\x1f]', s)
            and not re.match(r'(?i)^(con|nul|aux|prn|com\d|lpt\d)(\.|$)', s))


def preference(value=None):
    with LOCK:
        if PREFERENCE.is_symlink():
            raise ValueError('无法使用链接文件保存本机设置。')
        if value is None:
            if not PREFERENCE.is_file():
                return ''
            saved = PREFERENCE.read_text(encoding='utf-8-sig').strip()
            return saved if len(saved) <= 20 and safe_name(saved) else ''
        if not isinstance(value, str) or len(value) > 20 or (value and not safe_name(value)):
            raise ValueError('请使用 20 个字符以内的有效代号，或留空清除。')
        PREFERENCE.write_text(value, encoding='utf-8')
        return value


def save(parent, data):
    folders = {}
    names = set()
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for item in archive.infolist():
            parts = item.filename.split('/')
            if (len(parts) != 2 or not all(map(safe_name, parts))
                    or not parts[1].lower().endswith(('.pdf', '.csv'))
                    or item.compress_type != zipfile.ZIP_STORED
                    or item.filename.casefold() in names):
                raise ValueError('导出文件名或格式无效。')
            names.add(item.filename.casefold())
            folders.setdefault(parts[0], []).append(item)
        if not 1 <= len(folders) <= 2:
            raise ValueError('输出目录数量无效。')
        created = []
        try:
            parent.mkdir(exist_ok=True, parents=True)
            for name, items in folders.items():
                dest = parent / name
                serial = 1
                while True:
                    try:
                        dest.mkdir()
                        break
                    except FileExistsError:
                        serial += 1
                        dest = parent / f'{name} ({serial})'
                created.append(dest)
                for item in items:
                    with (dest / item.filename.split('/')[1]).open('xb') as f:
                        f.write(archive.read(item))
        except OSError as exc:
            raise ValueError('写入失败，请检查权限、路径长度及已创建的目录。') from exc
        return {'folders': [p.name for p in created]}


def save_csv(parent, name, data):
    if not re.fullmatch(r'(?:发票清单|未报销组合-\d+-\d+)\.csv', name) or len(name) > 150:
        raise ValueError('无效的清单名。')
    parent.mkdir(exist_ok=True, parents=True)
    serial = 1
    dest = parent / name
    while True:
        try:
            with dest.open('xb') as f:
                f.write(data)
            return {'filename': dest.name}
        except FileExistsError:
            serial += 1
            dest = parent / f'{name[:-4]} ({serial}).csv'


def choose():
    from tkinter import Tk, filedialog
    win = Tk()
    win.withdraw()
    win.attributes('-topmost', True)
    path = filedialog.askdirectory(parent=win, title='选择文件夹')
    win.destroy()
    print(json.dumps(path, ensure_ascii=True))


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def respond(self, data, type_='application/json; charset=utf-8', status=200):
        if not isinstance(data, bytes):
            data = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', type_)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(data)

    def valid_host(self):
        return self.headers.get('Host') == f'127.0.0.1:{self.server.server_port}'

    def do_GET(self):
        name = self.path.split('?', 1)[0].removeprefix('/') or 'index.html'
        file = (ROOT / name).resolve()
        if not self.valid_host() or not file.is_relative_to(ROOT) or file.suffix not in TYPES or not file.is_file():
            return self.respond({}, status=404)
        data = file.read_bytes()
        if name == 'index.html':
            data = data.replace(b'name="local-session" content=""', f'name="local-session" content="{TOKEN}"'.encode())
            try:
                code = html.escape(preference())
            except (OSError, ValueError):
                code = ''
            if code:
                data = data.replace(b'id="code"', f'id="code" value="{code}"'.encode())
        self.respond(data, TYPES[file.suffix])

    def do_POST(self):
        if (not self.valid_host() or self.headers.get('X-Session') != TOKEN
                or self.headers.get('Origin') != 'http://' + self.headers.get('Host')):
            return self.respond({'error':'请刷新本地页面。'}, status=403)
        try:
            n = int(self.headers['Content-Length'])
            if not 0 < n <= 512*1024*1024:
                raise ValueError('单次导出限 512 MB，请分批处理。')
            data = self.rfile.read(n)
            if self.path in ('/api/save', '/api/csv'):
                meta, data = data.split(b'\n',1)
                args = json.loads(meta)
                parent = absolute(args['path'])
                if self.path == '/api/csv':
                    return self.respond(save_csv(parent, args['name'], data))
                return self.respond(save(parent,data))
            params = json.loads(data)
            if self.path == '/api/preference':
                preference(params['code'])
                return self.respond({'saved':True})
            if self.path == '/api/list':
                return self.respond(scan(absolute(params['path'])))
            if self.path == '/api/pdf':
                with LOCK:
                    pdf = PDFS[params['id']]
                if pdf.is_symlink():
                    raise ValueError('PDF 已变动，请重新读取。')
                return self.respond(pdf.read_bytes(), 'application/pdf')
            if self.path == '/api/pick':
                proc = subprocess.run([sys.executable, str(Path(__file__).resolve()), '--pick'],
                                      stdout=subprocess.PIPE, check=True)
                return self.respond({'path':json.loads(proc.stdout)})
            self.respond({}, status=404)
        except ValueError as e:
            self.respond({'error':str(e) if type(e) is ValueError else '无效的请求。'}, status=400)
        except (OSError, zipfile.BadZipFile, KeyError, subprocess.SubprocessError):
            self.respond({'error':'操作失败，请检查目录、文件及访问权限。'}, status=400)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--pick', action='store_true')
    parser.add_argument('--no-browser', action='store_true')
    parser.add_argument('--port', default=0, type=int)
    args = parser.parse_args()
    if args.pick:
        choose()
    else:
        with ThreadingHTTPServer(('127.0.0.1', args.port), Handler) as server:
            url = f'http://127.0.0.1:{server.server_port}/'
            print('Invoice Studio   ' + url + '   Ctrl+C to stop', flush=True)
            if not args.no_browser:
                webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
