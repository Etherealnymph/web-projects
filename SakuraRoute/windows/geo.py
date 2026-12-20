"""Explicit, fixed-host HTTPS lookups. Never request a user-entered URL."""
from __future__ import annotations
import ipaddress
import json
import re
import socket
from urllib import request
from urllib.parse import quote, urlsplit


def public(value):
    address=ipaddress.ip_address(value)
    if getattr(address,'ipv4_mapped',None):
        address=address.ipv4_mapped
    if not address.is_global or address.is_multicast or address.is_reserved or '%' in value:
        raise ValueError('本机、内网或保留地址没有可查询的公网属地')
    return address.compressed


def hostname(value):
    value=value.strip()
    if not value or len(value)>8192 or any(ord(x)<32 for x in value):
        raise ValueError("请输入域名、网址或公网 IP")
    if value.count(':')>1 and '/' not in value and not value.startswith('['):
        try:return public(value)
        except ValueError:raise ValueError("请输入有效的公网 IPv6 地址") from None
    try:
        u=urlsplit(value if re.match(r'^(?:[\w+.-]+:)?//',value) else '//'+value)
        host=u.hostname
        port=u.port
    except ValueError:raise ValueError("请检查网址或端口") from None
    if u.scheme not in ("","http","https") or "@" in u.netloc or not host or port==0 or '\\' in u.netloc or '%' in host:
        raise ValueError("只接受不含登录信息的 HTTP / HTTPS 网址、域名和 IP")
    host=host.rstrip('.').lower().removeprefix('*.')
    try:ipaddress.ip_address(host)
    except ValueError:pass
    else:return public(host)
    try:host=host.encode('idna').decode('ascii').lower()
    except UnicodeError:raise ValueError("域名格式无效") from None
    if (len(host)>253 or '.' not in host or host.rsplit('.',1)[1].isdigit()
        or any(not re.fullmatch('[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?',n) for n in host.split('.'))
        or any(host==n or host.endswith('.'+n) for n in ('localhost','internal','local','lan','home.arpa'))):
        raise ValueError('请填写完整的公网域名或 IP')
    return host


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self,*_):return None


def data(url):
    opener=request.build_opener(NoRedirect)
    req=request.Request(url,headers={'User-Agent':'SakuraRoute/1.0 (domain diagnostics)','Accept':'application/json'})
    with opener.open(req,timeout=5) as conn:
        payload=conn.read(100001)
        if len(payload)>100000:raise OSError('response too large')
        return json.loads(payload)


def resolve(host,system=False):
    try:return [public(host)]
    except ValueError:pass
    results=[]
    def accept(addr):
        try:addr=public(addr)
        except ValueError:return
        if addr not in results:results.append(addr)
    if system:
        for row in socket.getaddrinfo(host,443,type=socket.SOCK_STREAM):accept(row[4][0])
    else:
        for group in ('A','AAAA'):
            try:
                obj=data('https://dns.alidns.com/resolve?name='+quote(host,safe='')+'&type='+group)
                for row in obj.get('Answer',[]):
                    if row.get('type') in (1,28):accept(row.get('data',''))
            except Exception:continue
            if results:break
    if not results:raise ValueError('没有解析到可查询的公网 IP，请换用另一种 DNS 或检查网址')
    return results[:16]


def locate(addr):
    addr=public(addr)
    area=''
    for base,suffix,provider in [('https://ipwho.is/','?lang=zh-CN','ipwho.is'),('https://api.ip.sb/geoip/','','IP.SB')]:
        try:
            r=data(base+addr+suffix)
            if not r.get('country') or r.get('success') is False or public(r['ip'])!=addr:continue
            area=' · '.join(dict.fromkeys(filter(bool,[r.get(k) for k in ('country','region','city')])))
            net=r.get('connection',r)
            org=net.get('isp') or net.get('org') or net.get('organization') or ''
            return (area[:160],str(org)[:100],provider)
        except Exception:continue
    return ('暂时查不到属地，已保留 DNS 结果','','')


def lookup(text,system=False,index=0,addresses=None):
    host=hostname(text)
    addresses=addresses or resolve(host,system)
    address=addresses[index%len(addresses)]
    area,org,source=locate(address)
    return dict(host=host,ip=address,area=area,org=org,source=source,ips=addresses)
