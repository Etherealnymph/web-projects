"""Measure real indexed lookup in a set of small synthetic field reports."""
from stage import *
with browser() as (b,url):
    p=page(b)
    p.set_default_timeout(60000)
    p.goto(url+'FolioNest/build/bench.html')
    p.wait_for_function('!!window.shelfFiction')
    print('Indexed pages',p.evaluate('shelfFiction()'),flush=True)
    p.reload()
    p.wait_for_function('!!window.shelfFiction')
    for q,n in [('黄鹂的筑巢过程',9),('找一下讲到黄鹂的筑巢过程的书',7),('蝶形光谱仪',5),('清点草地',1)]:
        result=p.evaluate('([q,n])=>timeSearch(q,n)',[q,n])
        print(q,result,flush=True)
        if '黄鹂' in q:assert result['name']=='1598.txt' and result['p']==12
        if '蝶形' in q:assert result['hits']==0
    assert not p.errors,p.errors
