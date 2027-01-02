"""Inspect the WebView before and after a deliberately delayed native init."""
from ui import WEB, MOCK, META, sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome")
    for pref,final in [({},True),({"theme":"light"},False),({"theme":"auto"},False)]:
        import json
        p=b.new_page(color_scheme="light",viewport={"width":390,"height":780})
        p.route("https://clipnest.local/**",lambda r:r.fulfill(path=WEB/("logo.png" if "/thumb/" in r.request.url else r.request.url.split(".local/")[-1])))
        p.add_init_script("localStorage.prefs="+json.dumps(json.dumps(pref))+";"+MOCK.replace("IS_PHONE","true").replace("META",META)+"""
        const send=ClipNestAndroid.post;
        ClipNestAndroid.post=msg=>window.readyNow=()=>send(msg);
        """)
        p.goto("https://clipnest.local/index.html")
        color="getComputedStyle(document.body).backgroundColor"
        before=p.evaluate(color)
        p.evaluate("readyNow()")
        p.wait_for_selector("article")
        after=p.evaluate(color)
        print(pref,before,after)
        dark="rgb(25, 30, 42)"
        assert before==dark and (after==dark)==final
        p.close()
