"""Local, per-destination retry list for the SakuraCat Windows service."""
from datetime import datetime
import ipaddress
import json
import msvcrt
import os
from pathlib import Path
import re
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import apply_rules as cfg

TTL = 300
LIMIT = 256
CHAT = {rule.split(",")[1].casefold() for rule in cfg.RULES
        if rule.startswith("PROCESS-NAME,") and rule.endswith(",DIRECT")}
PROTECTED = tuple(rule.split(",")[1] for rule in cfg.RULES[:cfg.RULES.index(
    "RULE-SET," + cfg.RETRY + "," + cfg.GROUP + ",no-resolve")] if rule.startswith("DOMAIN-SUFFIX,"))
FAILURE = re.compile(
    r"\[(TCP|UDP)\] dial DIRECT \(match (DomainSuffix/(?:cn|xn--fiqs8s|xn--fiqz9s)"
    r"|RuleSet/MainlandDomains|GeoIP/CN)\) ([^>\r\n]{1,512}) --> "
    r"(\[[a-f0-9:]+\]|[a-z0-9._-]{1,254}):([0-9]{1,5}) error: (.+)", re.I)
LABEL = re.compile(r"[a-z0-9](?:[a-z0-9_-]{0,61}[a-z0-9])?")


def failed_target(line):
    """Accept only a failed mainland direct dial. Never parse a URL or response body."""
    if "dial DIRECT " not in line or len(line) > 8192:
        return None
    m = FAILURE.search(line)
    if not m:
        return None
    net, matched, src, host, port, error = m.groups()
    if net == "UDP" and port != "443":
        return None
    # A cancelled navigation does not indicate a broken route.
    if any(s in error.lower() for s in ("context canceled", "operation was canceled", "use of closed network connection")):
        return None
    proc = re.search(r"\(([^()]*)\)$", src)
    if proc and Path(proc[1]).name.casefold() in CHAT:
        return None
    host = host.lower().strip("[]").rstrip(".")
    try:
        addr = ipaddress.ip_address(host)
    except ValueError:
        labels = host.split(".")
        if (len(labels) < 2 or len(host) > 253 or labels[-1].isdigit()
                or any(not LABEL.fullmatch(x) for x in labels)
                or any(host == d or host.endswith("." + d) for d in PROTECTED)):
            return None
        if matched.lower().startswith("domainsuffix/") and not host.endswith("." + matched.split("/")[1].lower()):
            return None
        return "DOMAIN," + host
    if matched.lower() != "geoip/cn" or not addr.is_global or addr.is_multicast:
        return None
    return "IP-CIDR" + ("6" if addr.version == 6 else "") + f",{addr}/{addr.max_prefixlen},no-resolve"


class Recent:
    def __init__(self):
        self.expiry = {}

    def update(self, lines, now):
        previous = set(self.expiry)
        for key in list(self.expiry):
            if self.expiry[key] <= now:
                del self.expiry[key]
        for line in lines:
            key = failed_target(line)
            if key and key not in self.expiry:
                if len(self.expiry) >= LIMIT:
                    del self.expiry[next(iter(self.expiry))]
                self.expiry[key] = now + TTL
        return previous != self.expiry.keys()

    def payload(self):
        return cfg.EMPTY + "".join(rule + "\n" for rule in sorted(self.expiry)).encode("ascii")


class Tail:
    def __init__(self, root):
        self.root = root
        self.current = None
        self.offset = 0
        self.partial = b""
        self.fresh = True

    def read(self):
        path = self.root / datetime.now().strftime("service_%Y%m%d.out.log")
        if not path.is_file():
            self.fresh = False
            return []
        size = path.stat().st_size
        if self.current != path or size < self.offset:
            # Do not act on earlier failures when the watcher starts.
            self.offset = size if self.fresh else 0
            self.fresh = False
            self.current = path
            self.partial = b""
        if size == self.offset:
            return []
        with path.open("rb") as log:
            log.seek(self.offset)
            chunk = log.read(512 * 1024)
            self.offset = log.tell()
        parts = (self.partial + chunk).split(b"\n")
        self.partial = parts.pop()[-8192:]
        return [line.decode("utf-8", errors="replace") for line in parts if b"dial DIRECT " in line]


def publish(root, data, api):
    dest = root / cfg.RETRY_FILE
    if dest.exists():
        old = dest.read_bytes()
        if not old.startswith(cfg.EMPTY):
            raise RuntimeError("Unmanaged retry file")
    else:
        old = None
    if old != data:
        with tempfile.TemporaryDirectory(dir=root, prefix="retry-swap-") as tmp:
            new = Path(tmp) / "list.txt"
            new.write_bytes(data)
            os.replace(new, dest)
    api("PUT", "providers/rules/" + cfg.RETRY)
    actual = api("GET", "providers/rules")["providers"][cfg.RETRY]["ruleCount"]
    if actual != data.count(b"\n") - 1:
        raise RuntimeError("Unexpected retry count")


def check_config():
    # Only recover an exact stock profile or an unedited managed profile.
    prefs = json.loads(cfg.APP.read_bytes())
    if not prefs.get("connected") or prefs.get("proxy_mode") != "rule":
        return False
    live = cfg.call("GET", "configs")
    if live.get("mode") != "rule" or live.get("mixed-port") != prefs.get("proxy_port"):
        return False
    if cfg.active_rules_match():
        return True
    if time.time() - cfg.CONFIG.stat().st_mtime < 8:
        return False
    disk = cfg.yaml.safe_load(cfg.CONFIG.read_bytes())
    if cfg.profile_type(disk) in ("stock", "managed"):
        cfg.apply()
        return True
    return False


def status(state, count):
    # Only write counters and health, never application names, domains, or log lines.
    data = {"pid": os.getpid(), "state": state, "count": count, "updated": int(time.time())}
    (ROOT / "watch-status.json").write_text(json.dumps(data), encoding="ascii")


def monitor(stop=None):
    guard = (ROOT / "watch.lock").open("a+b")
    guard.seek(0)
    try:
        msvcrt.locking(guard.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError:
        return
    tail = Tail(cfg.HOME)
    recent = Recent()
    ready = False
    dirty = True
    check_at = heartbeat = retry_at = 0
    state = "starting"
    while stop is None or not stop.is_set():
        now = time.monotonic()
        try:
            if now >= check_at:
                check_at = now + 10
                active = check_config()
                if not active:
                    recent.expiry.clear()
                    state = "waiting"
                if ready != active:
                    heartbeat = 0
                    dirty = True
                ready = active
            lines = tail.read()
            if ready:
                if recent.update(lines, now):
                    dirty = True
                    retry_at = 0
                if dirty and now >= retry_at:
                    retry_at = now + 2
                    publish(cfg.HOME, recent.payload(), cfg.call)
                    dirty = False
                    state = "active"
                    heartbeat = 0
            if now >= heartbeat:
                status(state, len(recent.expiry))
                heartbeat = now + 45
        except Exception as error:
            ready = False
            dirty = True
            check_at = now + 4
            try:
                status(type(error).__name__, len(recent.expiry))
            except OSError:
                pass
            time.sleep(1)
        delay = 0.2 if ready else 1
        if stop is None:
            time.sleep(delay)
        elif stop.wait(delay):
            return


if __name__ == "__main__":
    monitor()
