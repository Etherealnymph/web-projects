"""Parse public website addresses and persist only the domain portion."""
from contextlib import contextmanager
import ipaddress
import json
import msvcrt
import os
from pathlib import Path
import re
import tempfile
from urllib.parse import urlsplit

STATE = Path(os.environ["LOCALAPPDATA"]) / "SakuraCat-Rules"
SITE_FILE = "sites.json"
DIRECT_DOMAINS = """localhost local lan home.arpa internal qq.com qpic.cn qlogo.cn
weixin.com weixin.qq.com wechat.com wechatapp.com wechatpay.com weixinbridge.com
wxapp.tc.qq.com tenpay.com gtimg.com idqqimg.com"""
LABEL = re.compile(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?")


class InvalidSite(ValueError):
    pass


def parse(text, children=False):
    text = text.strip()
    if not text or len(text) > 8192 or any(ord(c) < 32 for c in text):
        raise InvalidSite("请输入一个完整的网址或域名")
    try:
        if text.count(":") > 1 and "/" not in text and not text.startswith("["):
            # Bare IPv6; URLs require literal IPv6 hosts to be bracketed.
            try:
                text = f"[{ipaddress.IPv6Address(text)}]"
            except ValueError:
                pass
        parts = urlsplit(text if re.match(r"^(?:[a-zA-Z][\w+.-]*:)?//", text) else "//" + text)
        host = parts.hostname
        port = parts.port
    except ValueError:
        raise InvalidSite("请检查域名、端口和方括号") from None
    if parts.scheme not in ("", "http", "https") or not host or port == 0 or "\\" in parts.netloc:
        raise InvalidSite("请使用 HTTP、HTTPS 网址或裸域名")
    if "@" in parts.netloc:
        raise InvalidSite("请去掉网址中的用户名和密码")
    if host.startswith("*."):
        host, children = host[2:], True
    host = host.removesuffix(".").lower()
    if "%" in host:
        raise InvalidSite("请使用完整的域名或公网 IP")
    try:
        addr = ipaddress.ip_address(host)
    except ValueError:
        addr = None
    if addr is not None:
        if not addr.is_global or addr.is_multicast or addr.is_loopback or addr.is_link_local:
            raise InvalidSite("本机、内网和保留地址不参与网站分流")
        return str(addr), False
    try:
        host = host.encode("idna").decode("ascii").lower()
    except UnicodeError:
        raise InvalidSite("请输入有效的域名") from None
    labels = host.split(".")
    if (len(labels) < 2 or len(host) > 253 or labels[-1].isdigit() or
            any(not LABEL.fullmatch(label) for label in labels)):
        raise InvalidSite("请填写完整域名，例如 example.com")
    if any(host == d or host.endswith("." + d) for d in DIRECT_DOMAINS.split()):
        raise InvalidSite("微信、QQ 相关域名和本地地址已固定直连")
    return host, bool(children)


def validated(items):
    if not isinstance(items, list):
        raise InvalidSite("网站规则文件格式异常，已保留原文件")
    result, used = [], set()
    for item in items:
        if (not isinstance(item, dict) or type(item.get("host")) is not str
                or type(item.get("children")) is not bool or type(item.get("enabled")) is not bool
                or item.get("route") not in ("proxy", "direct")):
            raise InvalidSite("网站规则内容异常，已保留原文件")
        host, children = parse(item["host"], item["children"])
        key = host, children
        if key in used:
            raise InvalidSite("已有相同域名和范围的规则，请编辑原规则")
        used.add(key)
        result.append(dict(host=host, children=children, route=item["route"], enabled=item["enabled"]))
    return result


def read():
    path = STATE / SITE_FILE
    if not path.exists():
        return []
    try:
        return validated(json.loads(path.read_bytes()))
    except (UnicodeError, json.JSONDecodeError):
        raise InvalidSite("无法读取网站规则，原文件已保留") from None


def write_json(name, data):
    STATE.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=STATE, prefix="save-") as tmp:
        path = Path(tmp) / name
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(path, STATE / name)


@contextmanager
def lock():
    STATE.mkdir(exist_ok=True, parents=True)
    with (STATE / "sites.lock").open("a+b") as f:
        f.seek(0)
        try:
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            raise RuntimeError("正在同步，请稍后重试") from None
        yield


def save(records, previous):
    value = validated(records)
    with lock():
        if read() != previous:
            raise RuntimeError("规则已在其他窗口更新，请先刷新")
        write_json(SITE_FILE, value)
    return value


def compile_rules(records, group):
    result = []
    # Exact hosts first. For overlapping suffixes the most specific one wins.
    for item in sorted(validated(records), key=lambda x: (x["children"], -x["host"].count("."), x["host"])):
        if not item["enabled"]:
            continue
        host = item["host"]
        dest = group if item["route"] == "proxy" else "DIRECT"
        try:
            addr = ipaddress.ip_address(host)
        except ValueError:
            kind = "DOMAIN-SUFFIX" if item["children"] else "DOMAIN"
            result.append(f"{kind},{host},{dest}")
        else:
            kind = "IP-CIDR6" if addr.version == 6 else "IP-CIDR"
            result.append(f"{kind},{host}/{addr.max_prefixlen},{dest},no-resolve")
    return result
