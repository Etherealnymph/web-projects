import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'windows'))
import geo
assert geo.hostname("HTTPS://Example.com:123/a?a=token#x")=="example.com"
assert geo.hostname('https://例子.测试')=="xn--fsqu00a.xn--0zwm56d"
assert geo.hostname("8.8.8.8")=="8.8.8.8"
assert geo.hostname("https://[2606:4700:4700::1111]/")=="2606:4700:4700::1111"
for s in ['127.0.0.1','1','host','https://user:pwd@example.com','file:///plain','http://172.20.0.1','http://[::1]/','http://10.4.5.8/','http://224.0.0.1','198.18.0.12','http://test.local','host.test:99999','http://example.com\\@x.io']:
    try:geo.hostname(s)
    except ValueError:pass
    else:raise AssertionError(s)
if '--live' in sys.argv:
    print(geo.lookup('https://example.com/garden?sample=true'))
    print(geo.lookup('1.1.1.1'))
urls=[]
def answer(url):
    urls.append(url)
    if 'dns.' in url:return dict(Answer=[{'type':1,'data':x} for x in ['127.0.0.1','1.1.1.1','8.8.8.8']])
    if 'ipwho' in url:raise OSError()
    return dict(ip='8.8.8.8',country='示例',region='东部',city='东部')
geo.data=answer
r=geo.lookup("https://example.org:123/secret?key=value",index=1)
assert r['ip']=='8.8.8.8' and r['area']=='示例 · 东部' and r['source']=='IP.SB'
assert all('secret' not in url and 'value' not in url and '123' not in url for url in urls)
print('Geo parsing, DNS, fallback, privacy OK')
