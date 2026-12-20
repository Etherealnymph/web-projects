"""Apply local split routing to this SakuraCat installation. No subscription requests."""
import argparse
from functools import lru_cache
import hashlib
import http.client
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse
import yaml

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))
import sites

HOME = Path.home() / ".config" / "com.vortex.helper"
CONFIG = HOME / "config.yaml"
APP = Path(os.environ["APPDATA"]) / "sakuracat" / "vortex.json"
CORE = HOME / "com.vortex.helper.exe"
SHA = "703c706f925afa756a404136ce2cbea856763969d241280ce55345519dc9332f"
PROVIDER = "MainlandDomains"
FILENAME = "mainland-" + SHA[:12] + ".list"
DATA = next((x for x in (BASE / "mainland.list", sites.STATE / "mainland.list", HOME / FILENAME)
             if x.is_file()), HOME / FILENAME)
ORIGINAL = "d58b70033fd89564b9bfa06335041063d7f377bade18243ef127d9e81eec107e"
GROUP = "节点选择"
RETRY = "FailedDirect"
RETRY_FILE = "sakura-retry.list"
EMPTY = b"# SakuraCat temporary direct failures\n"


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def make_rules():
    rules = []

    def add(kind, items, via="DIRECT", flag=""):
        rules.extend(f"{kind},{x},{via}{flag}" for x in items.split())

    # Direct apps take precedence even for embedded browsers and overseas contacts.
    add("PROCESS-NAME", """
        Weixin.exe WeixinExt.exe WeixinUpdate.exe WeChat.exe WeChatAppEx.exe
        WeChatApp.exe WeChatPlayer.exe WeChatUtility.exe WeChatOCR.exe
        WeChatUpdate.exe WeChatBrowser.exe WeChatWeb.exe WeChatRender.exe
        QQ.exe QQNT.exe QQEX.exe QQApp.exe QQProtect.exe QQExternal.exe
        QQScLauncher.exe QQScreenshot.exe TXPlatform.exe
    """)
    add("DOMAIN-SUFFIX", sites.DIRECT_DOMAINS)
    add("IP-CIDR", "0.0.0.0/8 127.0.0.0/8 10.0.0.0/8 100.64.0.0/10 169.254.0.0/16 172.16.0.0/12 192.168.0.0/16 224.0.0.0/4 255.255.255.255/32", flag=",no-resolve")
    add("IP-CIDR6", "::/128 ::1/128 fc00::/7 fe80::/10 ff00::/8", flag=",no-resolve")
    # The dynamic set may only override public mainland rules, never chat apps or LAN.
    add("RULE-SET", RETRY, GROUP, ",no-resolve")
    add("DOMAIN-SUFFIX", "cn xn--fiqs8s xn--fiqz9s")
    add("RULE-SET", PROVIDER)
    # Resolve known overseas service domains at the proxy.
    add("DOMAIN-SUFFIX", """
        chatgpt.com openai.com oaistatic.com oaiusercontent.com chatgptusercontent.com
        openaiassets.com antigravity.google antigravity.dev antigravity.google.com
        google.com googleapis.com googleusercontent.com gstatic.com google.dev
    """, GROUP)
    add("GEOIP", "CN")
    # A domestic site in Chrome (or another listed app) must still go direct.
    add("PROCESS-NAME", """
        ChatGPT.exe codex.exe Antigravity.exe language_server.exe
        language_server_windows_x64.exe chrome.exe
    """, GROUP)
    rules.append("MATCH," + GROUP)
    return rules


RULES = make_rules()
SOURCE = {"type": "file", "behavior": "domain", "format": "text", "path": "./" + FILENAME}
RETRY_SOURCE = {"type": "file", "behavior": "classical", "format": "text", "path": "./" + RETRY_FILE}
SOURCES = {PROVIDER: SOURCE, RETRY: RETRY_SOURCE}
INSERT_AT = RULES.index("RULE-SET," + RETRY + "," + GROUP + ",no-resolve")


def rules_for(items):
    return RULES[:INSERT_AT] + sites.compile_rules(items, GROUP) + RULES[INSERT_AT:]


def profile_type(config):
    rules = config.get("rules") or []
    digest = hashlib.sha256(json.dumps(rules, separators=(",", ":")).encode()).hexdigest()
    if digest == ORIGINAL and not config.get("rule-providers"):
        return "stock"
    if (config.get("rule-providers") == SOURCES and rules[:INSERT_AT] == RULES[:INSERT_AT]
            and rules[-(len(RULES)-INSERT_AT):] == RULES[INSERT_AT:]):
        user = rules[INSERT_AT:len(rules) - (len(RULES)-INSERT_AT)]
        if not user or config.get("x-sakura-route") == hashlib.sha256(
                json.dumps(user).encode()).hexdigest():
            return "managed"
    return "unknown"


def patched(original, rules=None):
    if rules is None:
        rules = rules_for(sites.read())
    before = yaml.safe_load(original)
    require(GROUP in [g["name"] for g in before["proxy-groups"]], "找不到节点选择组")
    require(before.get("rule-providers") in (None, {PROVIDER: SOURCE}, SOURCES), "检测到其他规则集，已保留原文件")
    text = original.decode("utf-8-sig").replace("\r\n", "\n")
    user = rules[INSERT_AT:len(rules) - (len(RULES)-INSERT_AT)]
    marker = hashlib.sha256(json.dumps(user).encode()).hexdigest()
    text = re.sub(r"(?m)^x-sakura-route:.*\n", "", text)
    block = yaml.safe_dump({"x-sakura-route": marker, "rules": rules}, allow_unicode=True, width=500, sort_keys=False)
    provider = yaml.safe_dump({"rule-providers": SOURCES}, sort_keys=False)
    text, n = re.subn(r"(?m)^rules:[ \t]*\n(?:[ \t]*-[^\n]*\n)+", lambda _: block, text)
    require(n == 1, "规则格式已变化，未修改")
    text, n = re.subn(r"(?m)^rule-providers:[^\n]*\n(?:[ \t]+[^\n]*\n)*", lambda _: provider, text)
    require(n == 1, "规则集格式已变化，未修改")
    text = re.sub(r"(?m)^find-process-mode:.*\n", "", text)
    text = re.sub(r"(?m)^mode:.*$", "mode: rule\nfind-process-mode: always", text)
    after = yaml.safe_load(text)
    expected = dict(before, mode="rule", rules=rules)
    expected["x-sakura-route"] = marker
    expected["rule-providers"] = SOURCES
    expected["find-process-mode"] = "always"
    require(after == expected, "核对失败，已保留原文件")
    return text.encode()


def live_payload(data, mode, tun):
    # The app starts with TUN off on disk and turns it on only when connected.
    text = re.sub(r"(?m)^mode:.*$", "mode: " + mode, data.decode("utf-8-sig"))
    text, n = re.subn(r"(?m)^(tun:\r?\n  enable: ).*$", lambda m: m[1] + str(tun).lower(), text)
    require(n == 1, "无法确认 TUN 配置")
    return text


def install_list(where):
    data = DATA.read_bytes()
    require(hashlib.sha256(data).hexdigest() == SHA, "域名表与已验证版本不符")
    target = where / FILENAME
    if target.exists():
        require(target.read_bytes() == data, "现有同名域名表内容不符")
    else:
        with target.open("xb") as out:
            out.write(data)
    retry = where / RETRY_FILE
    if not retry.exists():
        with retry.open("xb") as out:
            out.write(EMPTY)
    else:
        require(retry.read_bytes().startswith(EMPTY), "检测到其他同名文件，未覆盖")


def checked(where, payload):
    with tempfile.TemporaryDirectory(dir=where, prefix="rule-test-") as td:
        testfile = Path(td) / "check.yaml"
        testfile.write_text(payload, encoding="utf-8", newline="\n")
        check = subprocess.run([str(CORE), "-t", "-d", str(where), "-f", str(testfile)],
                               capture_output=True, timeout=25, creationflags=subprocess.CREATE_NO_WINDOW)
        report = (check.stdout + check.stderr).decode("utf-8", "replace")
        if check.returncode or re.search(r"level=(error|fatal)", report):
            # Do not print core output containing subscription information.
            if where != HOME:
                print(report[-1600:])
            raise RuntimeError("内核拒绝加载候选配置，未替换原文件")
        print("SakuraCat 内核配置校验通过")


def offline_test():
    source = CONFIG.read_bytes()
    candidate = patched(source)
    require(patched(candidate) == candidate, "规则重复应用检查失败")
    sample = yaml.safe_load(live_payload(candidate, "rule", False))
    # Offline test contains no server details, private credentials or active listeners.
    sample["proxy-groups"] = [{"name": GROUP, "type": "select", "proxies": ["DIRECT"]}]
    sample["proxies"] = []
    for field in ("external-controller", "dns", "mixed-port", "tun"):
        sample.pop(field, None)
    with tempfile.TemporaryDirectory(dir=BASE) as temp:
        root = Path(temp)
        install_list(root)
        shutil.copyfile(HOME / "Country.mmdb", root / "Country.mmdb")
        checked(root, yaml.safe_dump(sample, allow_unicode=True))
    print(f"共 {len(sample['rules'])} 条规则，域名表共 {len(DATA.read_bytes().splitlines())} 条")


def call(method, path, body=None):
    service = (HOME / "service.xml").read_text(encoding="utf-8-sig")
    port = re.search(r"-ext-ctl\s+127\.0\.0\.1:(\d+)", service)
    require(port, "未找到本机服务端口")
    conn = http.client.HTTPConnection("127.0.0.1", int(port[1]), timeout=15)
    try:
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode()
        conn.request(method, "/" + path, body=data, headers={"Content-Type": "application/json"})
        res = conn.getresponse()
        raw = res.read()
        require(200 <= res.status < 300, f"内核返回 HTTP {res.status}")
        return json.loads(raw) if raw else None
    finally:
        conn.close()


def replace_config(data):
    with tempfile.TemporaryDirectory(dir=HOME, prefix="rule-swap-") as tmp:
        newfile = Path(tmp) / "config.yaml"
        newfile.write_bytes(data)
        os.replace(newfile, CONFIG)


def load(payload, node):
    call("PUT", "configs?force=true", {"payload": payload})
    time.sleep(0.7)
    group = "proxies/" + urllib.parse.quote(GROUP)
    if call("GET", group)["now"] != node:
        call("PUT", group, {"name": node})


@lru_cache(maxsize=1)
def domain_count(path, modified):
    return len(path.read_bytes().splitlines())


def active_rules_match(rules=None):
    if rules is None:
        rules = rules_for(sites.read())
    def api_kind(label):
        name = label.replace("-", "").lower()
        return {"processname": "process", "ipcidr6": "ipcidr"}.get(name, name)

    entries = call("GET", "rules")["rules"]
    if len(entries) != len(rules):
        return False
    for entry, rule in zip(entries, rules):
        parts = rule.split(",")
        if parts[0] == "MATCH":
            parts.insert(1, "")
        if (api_kind(entry["type"]) != api_kind(parts[0])
                or entry["payload"].casefold() != parts[1].casefold()
                or entry["proxy"] != parts[2]):
            return False
    providers = call("GET", "providers/rules")["providers"]
    return (providers.get(PROVIDER, {}).get("ruleCount") == domain_count(DATA, DATA.stat().st_mtime_ns)
            and providers.get(RETRY, {}).get("behavior") == "Classical")


def apply(expected_rules=None):
    with sites.lock():
        return _apply(expected_rules)


def _apply(expected_rules):
    rules = rules_for(sites.read())
    prefs = json.loads(APP.read_bytes())
    require(prefs["connected"] and prefs["proxy_mode"] == "rule", "请先在 SakuraCat 首页连接并选择规则模式")
    cfg = call("GET", "configs")
    source = CONFIG.read_bytes()
    old = yaml.safe_load(source)
    require(profile_type(old) != "unknown", "检测到其他自定义配置，已保留原文件")
    if expected_rules is not None:
        require(old.get("rules") == expected_rules and not old.get("rule-providers"), "配置已更新，跳过自动恢复")
    require(cfg["mode"] == "rule" and cfg["mixed-port"] == old["mixed-port"] == prefs["proxy_port"],
            "服务状态和客户端不一致，请稍后重试")
    tun = cfg["tun"]["enable"]
    require(tun == prefs["tun"], "TUN 状态切换中，请稍后重试")
    node = call("GET", "proxies/" + urllib.parse.quote(GROUP))["now"]
    require(node in next(g["proxies"] for g in old["proxy-groups"] if g["name"] == GROUP),
            "当前节点与配置不符，请重试")
    result = patched(source, rules)
    payload = live_payload(result, "rule", tun)
    install_list(HOME)
    changed = source != result
    if not changed and active_rules_match(rules):
        print(f"当前 {len(rules)} 条分流规则和大陆域名表均已生效，无需重载。")
        return
    checked(HOME, payload)
    if changed:
        backup = HOME / "backup-sakura-route" / (profile_type(old) + ".yaml.orig")
        backup.parent.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=backup.parent) as tmp:
            saved = Path(tmp) / "before.yaml"
            saved.write_bytes(source)
            os.replace(saved, backup)
        require(backup.read_bytes() == source, "备份失败")
        print("原配置备份", backup)
        require(CONFIG.read_bytes() == source, "客户端正在更新配置，请重试")
        latest = json.loads(APP.read_bytes())
        require(latest.get("connected") and latest.get("proxy_mode") == "rule"
                and latest.get("tun") == tun, "SakuraCat 状态已变化，请重试")
        replace_config(result)
    try:
        load(payload, node)
        live = call("GET", "configs")
        require(live["mode"] == "rule" and live["tun"]["enable"] == tun and
                live["mixed-port"] == cfg["mixed-port"], "模式、端口或 TUN 不符")
        require(active_rules_match(rules), "规则加载不完整")
        require(call("GET", "proxies/" + urllib.parse.quote(GROUP))["now"] == node, "节点不符")
        require(CONFIG.read_bytes() == result, "客户端已更新配置")
        print(f"已应用 {len(rules)} 条规则。TUN={tun}，端口 {live['mixed-port']}，节点 {node}")
    except Exception:
        if CONFIG.read_bytes() == result:
            if changed:
                replace_config(source)
            load(live_payload(source, cfg["mode"], tun), node)
            print("已回退到应用前的配置。")
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--test", action="store_true")
    args = parser.parse_args()
    try:
        offline_test() if args.test else apply()
    except RuntimeError as exc:
        raise SystemExit(str(exc))
    except Exception as exc:
        raise SystemExit("操作失败，请检查 SakuraCat 是否已连接。" + type(exc).__name__)
