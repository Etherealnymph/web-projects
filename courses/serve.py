"""Serve the existing site and keep course files on the local filesystem."""
from __future__ import annotations

import argparse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import os
import re
import shutil
from tempfile import NamedTemporaryFile
from threading import RLock
from urllib.parse import parse_qs, unquote, urlsplit

COURSES = Path(__file__).resolve().parent
ROOT = COURSES.parent
MATERIALS = COURSES / "materials"
SLUG = re.compile(r"[a-z][a-z0-9-]{0,47}\Z")
PRESENTATIONS = {".ppt", ".pptx"}
METADATA_LIMIT = 128 * 1024
UPLOAD_LIMIT = 100 * 1024 * 1024
LOCK = RLock()


def legacy_routes():
    # The same static map is used by the GitHub Pages fallback and saved favorites.
    source = ROOT / "portal" / "assets" / "legacy.js"
    if not source.exists():
        return {}
    return json.loads(source.read_text(encoding="utf-8").split("window.PORTAL_ROUTES = ", 1)[1].strip().rstrip(";"))


REDIRECTS = legacy_routes()


class CourseError(ValueError):
    pass


def safe_course(slug: str) -> Path:
    if not isinstance(slug, str) or not SLUG.fullmatch(slug):
        raise CourseError("课程编号须以英文字母开头，只用小写字母、数字或连字符。")
    course = MATERIALS / slug
    if course.resolve() != course or MATERIALS.resolve() != MATERIALS:
        raise CourseError("课程目录须位于 materials 下。")
    return course


def clean_text(value, maximum, field, *, required=False):
    if not isinstance(value, str) or len(value) > maximum or (required and not value.strip()):
        raise CourseError(f"{field}的长度或格式无效。")
    return value.strip()


def normalize_terms(terms):
    if not isinstance(terms, list) or len(terms) > 250:
        raise CourseError("最多录入 250 条专业词汇。")
    result = []
    for term in terms:
        if not isinstance(term, list) or len(term) != 3:
            raise CourseError("每条词汇需有三列：中文、英文或缩写、解释。")
        result.append([
            clean_text(term[0], 80, "中文术语", required=True),
            clean_text(term[1], 140, "英文或缩写", required=True),
            clean_text(term[2], 500, "词汇解释", required=True),
        ])
    return result


def read_course(path: Path):
    metadata = path / "course.json"
    if metadata.is_symlink() or not metadata.is_file() or metadata.stat().st_size > METADATA_LIMIT:
        raise CourseError("课程资料文件无效。")
    obj = json.loads(metadata.read_text(encoding="utf-8-sig"))
    if not isinstance(obj, dict):
        raise CourseError("无法识别课程资料。")
    return {
        "id": path.name,
        "title": clean_text(obj.get("title"), 100, "课程名称", required=True),
        "description": clean_text(obj.get("description", ""), 600, "课程简介"),
        "terms": normalize_terms(obj.get("terms", [])),
    }


def catalog():
    records = []
    with LOCK:
        for path in sorted(MATERIALS.iterdir(), key=lambda item: item.name):
            if not SLUG.fullmatch(path.name) or path.is_symlink() or not path.is_dir():
                continue
            try:
                course = read_course(safe_course(path.name))
                ppt = path / "ppt"
                course["files"] = [
                    {"name": file.name, "bytes": file.stat().st_size}
                    for file in sorted(ppt.iterdir(), key=lambda item: item.name.casefold())
                    if file.suffix.lower() in PRESENTATIONS and not file.is_symlink() and file.is_file()
                ] if ppt.is_dir() and not ppt.is_symlink() else []
                records.append(course)
            except (CourseError, OSError, UnicodeError, json.JSONDecodeError) as error:
                print(f"Skipping {path.name}: {error}", flush=True)
    return {"version": 1, "courses": records}


def write_json(path, obj):
    with NamedTemporaryFile(mode="w", encoding="utf-8", newline="\n", dir=path.parent, delete=False) as stream:
        temp = Path(stream.name)
        try:
            json.dump(obj, stream, ensure_ascii=False, indent=2)
            stream.write("\n")
        except BaseException:
            stream.close()
            temp.unlink(missing_ok=True)
            raise
    try:
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


def create_course(obj):
    course = safe_course(obj.get("id"))
    data = {
        "title": clean_text(obj.get("title"), 100, "课程名称", required=True),
        "description": clean_text(obj.get("description", ""), 600, "课程简介"),
        "terms": normalize_terms(obj.get("terms", [])),
    }
    with LOCK:
        if course.exists():
            raise CourseError("该课程编号已存在。")
        course.mkdir()
        try:
            (course / "ppt").mkdir()
            write_json(course / "course.json", data)
        except BaseException:
            ppt = course / "ppt"
            if ppt.exists():
                ppt.rmdir()
            course.rmdir()
            raise
    return {"id": course.name, "created": True}


def update_terms(obj):
    course = safe_course(obj.get("id"))
    terms = normalize_terms(obj.get("terms"))
    with LOCK:
        data = read_course(course)
        write_json(course / "course.json", {**data, "terms": terms})
    return {"id": course.name, "updated": True}


def upload_presentation(slug: str, name: str, source, size: int):
    course = safe_course(slug)
    read_course(course)
    ppt = course / "ppt"
    name = clean_text(name, 180, "课件文件名", required=True)
    if (Path(name).suffix.lower() not in PRESENTATIONS or
            re.search(r'[<>:"/\\|?*\x00-\x1f]', name) or name.startswith(".") or
            Path(name).stem.split(".")[0].upper() in {"CON", "PRN", "AUX", "NUL", *[f"COM{i}" for i in range(1, 10)], *[f"LPT{i}" for i in range(1, 10)]}):
        raise CourseError("请选择文件名有效的 .ppt 或 .pptx 文件。")
    if ppt.is_symlink() or not ppt.is_dir() or ppt.resolve() != ppt:
        raise CourseError("课程的 ppt 目录不可用。")
    target = ppt / name
    if target.exists() or target.is_symlink():
        raise CourseError("已存在同名课件，请更改文件名后上传。")
    with NamedTemporaryFile(mode="wb", dir=ppt, prefix=".upload-", delete=False) as stream:
        temp = Path(stream.name)
        try:
            remaining = size
            while remaining:
                block = source.read(min(remaining, 256 * 1024))
                if not block:
                    raise CourseError("上传提前结束。")
                stream.write(block)
                remaining -= len(block)
        except BaseException:
            stream.close()
            temp.unlink(missing_ok=True)
            raise
    try:
        os.link(temp, target)
    except FileExistsError as error:
        raise CourseError("已存在同名课件，请更改文件名后上传。") from error
    finally:
        temp.unlink(missing_ok=True)
    return {"name": name, "bytes": size}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, result, status=HTTPStatus.OK):
        body = json.dumps(result, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def public_path(self):
        path = Path(self.translate_path(self.path))
        return path.resolve().is_relative_to(ROOT) and all(
            not part.startswith(".") and part not in {"node_modules", "__pycache__"}
            for part in path.relative_to(ROOT).parts
        )

    def redirect_legacy(self):
        url = urlsplit(self.path)
        target = REDIRECTS.get(unquote(url.path.removeprefix("/")))
        if not target:
            return False
        self.send_response(HTTPStatus.PERMANENT_REDIRECT)
        self.send_header("Location", "/" + target + ("?" + url.query if url.query else ""))
        self.send_header("Content-Length", "0")
        self.end_headers()
        return True

    def do_GET(self):
        if self.redirect_legacy():
            return
        path = urlsplit(self.path).path
        if path == "/courses/api/catalog":
            self.send_json(catalog())
        elif self.public_path():
            super().do_GET()
        else:
            self.send_error(HTTPStatus.NOT_FOUND)

    def do_HEAD(self):
        if self.redirect_legacy():
            return
        if self.public_path():
            super().do_HEAD()
        else:
            self.send_error(HTTPStatus.NOT_FOUND)

    def do_POST(self):
        origin = self.headers.get("Origin", "")
        host = self.headers.get("Host", "")
        allowed = {f"localhost:{self.server.server_port}", f"127.0.0.1:{self.server.server_port}"}
        if host not in allowed or origin != "http://" + host or self.headers.get("X-Course-Workspace") != "1":
            self.send_json({"error": "请从当前本地课程网页操作。"}, HTTPStatus.FORBIDDEN)
            return
        request = urlsplit(self.path)
        try:
            length = int(self.headers.get("Content-Length", "0"))
            max_length = UPLOAD_LIMIT if request.path == "/courses/api/ppt" else METADATA_LIMIT
            if not 0 < length <= max_length:
                raise CourseError("请求为空或超出大小限制，PPT 单文件最多 100 MB。")
            if request.path == "/courses/api/ppt":
                params = parse_qs(request.query)
                result = upload_presentation(params.get("course", [""])[0], params.get("file", [""])[0], self.rfile, length)
            elif request.path in {"/courses/api/courses", "/courses/api/glossary"}:
                obj = json.loads(self.rfile.read(length).decode("utf-8"))
                if not isinstance(obj, dict):
                    raise CourseError("课程资料格式无效。")
                result = create_course(obj) if request.path.endswith("/courses") else update_terms(obj)
            else:
                self.send_json({"error": "未知课程操作。"}, HTTPStatus.NOT_FOUND)
                return
            self.send_json(result)
        except (CourseError, ValueError) as error:
            self.send_json({"error": str(error)}, HTTPStatus.BAD_REQUEST)
        except OSError as error:
            self.log_error("Course file operation failed: %s", error)
            self.send_json({"error": "无法写入课程目录，请检查文件权限。"}, HTTPStatus.INTERNAL_SERVER_ERROR)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8123)
    parser.add_argument("--build-catalog", action="store_true", help="生成静态课件目录")
    args = parser.parse_args()
    if args.build_catalog:
        write_json(MATERIALS / "catalog.json", catalog())
        return
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        print(f"http://127.0.0.1:{server.server_port}/courses/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
