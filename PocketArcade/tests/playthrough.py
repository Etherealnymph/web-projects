"""Verify input on the actual mobile layout and render the updated Gomoku game."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, re
root=Path(__file__).resolve().parents[1]
os.chdir(root)
tmp=root/'build'/'tmp'
tmp.mkdir(parents=True,exist_ok=True)
os.environ['TEMP']=os.environ['TMP']=str(tmp)
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True)
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((root/'web/index.html').as_uri())
    def el(css):return page.locator(css).first
    def tap(css):el(css).tap()
    def open_game(name):
        page.reload()
        page.evaluate('(id)=>document.querySelector("[data-game="+id+"]").click()',name)
    page.wait_for_timeout(350)
    page.screenshot(path='build/phone-hd.png')
    tap('#play')
    assert el('#game-title').text_content()=='五子棋'
    tap('[data-mode="3"]')
    for index in [112,126,97,127,83,111,141,113,142,128,129,114,110,99,115,98]:
        tap('[data-cell="'+str(index)+'"]')
        tap('[data-act=place]')
    assert page.locator('.tb-stone').count()==16
    page.screenshot(path='build/gomoku-hd.png')
    open_game('gomoku')
    assert page.locator('.tb-stone').count()==16
    tap('[data-act=undo]')
    assert page.locator('.tb-stone').count()==15
    open_game('link')
    tap('.mo-link+.grow button')
    page.locator('.mo-aim').first.tap()
    # Choosing the first tile clears the hint highlight. Find the remaining mate via a new hint.
    tap('.mo-link+.grow button')
    pair=page.locator('.mo-aim').evaluate_all('(a)=>a.map(b=>b.dataset.slot)')
    for index in pair:tap('[data-slot="'+index+'"]')
    page.wait_for_timeout(260)
    assert page.locator('.mo-link .mo-cell:disabled').count()==2
    open_game('gems')
    tap('.mo-gems+.grow button')
    moves=page.locator('.mo-hint').evaluate_all('(a)=>a.map(b=>b.dataset.slot)')
    assert len(moves)==2
    for index in moves:tap('[data-slot="'+index+'"]')
    page.locator('#score').filter(has_text=re.compile('[1-9]')).wait_for(timeout=9000)
    open_game('blocks')
    tap('.mo-tray button')
    tap('.mo-blocks [data-slot="8"]')
    assert el('#score').text_content()!='0'
    tap('.mo-tray+.grow button:last-child')
    assert el('#score').text_content()=='0'
    open_game('idioms')
    tap('.mo-bank+.grow button')
    tap('.mo-aim')
    assert page.locator('.mo-found').count()==1
    open_game('garden')
    size=el('.mo-field').bounding_box()
    def plant(x,y):page.touchscreen.tap(size['x']+x*size['width']/400,size['y']+y*size['height']/400)
    plant(137,109)
    tap('.mo-field+.mo-tools button:last-child')
    plant(254,113)
    tap('.mo-tools:last-child button:first-child')
    tap('.mo-tools:last-child button:last-child')
    page.locator('#score').filter(has_text=re.compile('[1-9]')).wait_for(timeout=9000)
    page.screenshot(path='build/garden-hd.png')
    assert not errors,errors
    browser.close()
print('High-density touch controls, play and resume passed.')
