"""Touch smoke tests for PocketArcade's tabletop games. Run at the project root."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
os.chdir(root)
tmp = root / 'build' / 'tmp'
tmp.mkdir(parents=True, exist_ok=True)
os.environ.update(TMP=str(tmp), TEMP=str(tmp))
ids = 'gomoku checkers mills fox mancala nim hex ataxx fleet backgammon trisuits freecell klondike blackjack dice sevens war bridgit ludo'.split()
errors = []
fixture = """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="games/table.css">
<link rel="stylesheet" href="games/strategy.css">
<div id="room"><div id="stage"><div id="hint"></div><div id="board"></div></div></div>
<script src="session.js"></script><script src="games/table.js"></script><script src="games/strategy.js"></script>
<script>
let session, result=null;
const noop=()=>{};
function enter(id,fresh=true) {
  session?.destroy();
  if(fresh)localStorage.removeItem('PocketArcade.resume.v1.'+id);
  session=new Session(id,document.getElementById('board'),{
    hint:t=>document.getElementById('hint').textContent=t,
    sound:noop,score:noop,tick:noop,restart:noop,end:(won,msg)=>result={won,msg}
  });
  session.run();
}
</script>"""
def serve(route):
    rel = route.request.url.split('.invalid/')[-1]
    if not rel:
        route.fulfill(body=fixture,content_type='text/html;charset=utf-8')
    elif rel in ['session.js','style.css','games/table.js','games/table.css','games/strategy.js','games/strategy.css']:
        route.fulfill(path=root/'web'/rel,content_type='text/css' if rel.endswith('css') else 'application/javascript')
    else:
        route.abort()
def run():
    with sync_playwright() as p:
        browser=p.chromium.launch(channel=os.environ.get('ARCADE_BROWSER','chrome'),headless=True)
        page=browser.new_page(viewport=dict(width=346,height=750),is_mobile=True,has_touch=True)
        page.set_default_timeout(3000)
        page.route('**/*',serve)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('https://arcade.invalid/')
        def loc(css): return page.locator(css)
        def tap(css): loc(css).first.tap()
        def enter(id): page.evaluate('enter("'+id+'")')
        for width,height in [(346,750),(940,812)]:
            page.set_viewport_size(dict(width=width,height=height))
            for game in ids:
                enter(game)
                size=page.evaluate("""()=>{
                const root=document.querySelector('#board');
                const r=root.firstChild.getBoundingClientRect();
                return [r.width,r.height,root.scrollWidth,root.clientWidth];}""")
                print(game,*map(round,size))
                if os.environ.get('ARCADE_SHOTS'):
                    page.screenshot(path=tmp/f'strategy-{width}-{game}.png')
                assert size[2] <= size[3]+1, (game,width,size)
        page.set_viewport_size(dict(width=346,height=750))
        enter('gomoku')
        tap('[data-mode="3"]')
        tap('[data-cell="112"]')
        assert loc('.tb-stone').count()==0
        tap('[data-act="place"]')
        assert loc('.tb-stone').count()==1
        page.evaluate('enter("gomoku",false)')
        assert loc('.tb-stone').count()==1
        tap('[data-act="undo"]')
        assert loc('.tb-stone').count()==0
        for i in [109,94,110,95,111,96,112,97,113]:
            tap(f'[data-cell="{i}"]')
            tap('[data-act=place]')
        assert loc('.tb-win').count()==5 and loc('.tb-ggrid svg').count()==1
        if os.environ.get('ARCADE_SHOTS'):
            page.screenshot(path=tmp/'gm-victory.png')
        assert not page.evaluate("!!session.load()")
        enter('gomoku')
        tap('[data-mode="2"]')
        tap('[data-act=hint]')
        tap('[data-act=place]')
        page.wait_for_selector('.tb-own2')
        tap('[data-act=undo]')
        assert loc('.tb-stone').count()==0
        for game in ['checkers','mills','fox','mancala','nim','hex','ataxx','fleet','backgammon','sevens','bridgit','ludo']:
            enter(game)
            if loc('.sg-source').count(): tap('.sg-source')
            if game=='sevens':
                page.wait_for_function("!session.saved || session.load().state.s.player===1")
                tap('.sg-handcard:not(.sg-muted),[data-do=pass]')
            else: tap('.sg-aim')
            page.wait_for_function("session.saved === true && session.load().state.history.length>0")
            page.wait_for_selector('[data-do=undo]:enabled',timeout=15000)
            tap('[data-do=undo]')
            assert loc('[data-do=undo]:disabled').count()==1,game
            print(game,'turn/undo OK')
        for game in ['klondike','freecell']:
            enter(game)
            if game=='klondike': tap('[data-src="17"]')
            else:
                tap('[data-do=hint]')
                tap('.sg-layout>div:first-child .sg-slot.sg-guide,.sg-col .sg-slot.sg-guide:last-child')
            tap('[data-do=undo]')
            assert loc('[data-do=undo]:disabled').count()==1
        enter('freecell')
        src=loc('.sg-col:first-child .sg-slot:last-child').bounding_box()
        dst=loc('[data-src="8"]').bounding_box()
        page.mouse.move(src['x']+8,src['y']+10)
        page.mouse.down()
        page.mouse.move(dst['x']+8,dst['y']+10,steps=10)
        page.mouse.up()
        assert loc('[data-src="8"] .sg-hole').count()==0
        page.evaluate('enter("freecell",false)')
        assert loc('[data-src="8"] .sg-hole').count()==0
        tap('[data-do=undo]')
        enter('trisuits')
        tap('[data-do=next]');tap('[data-do=undo]')
        enter('dice')
        tap('.sg-toss');tap('[data-do=reroll]')
        assert loc('.sg-held').count()==1
        tap('[data-score="12"]')
        assert loc('[data-score="12"]:disabled').count()==1
        enter('blackjack');tap('[data-do=stay]')
        page.wait_for_selector('[data-do=next]',timeout=8000)
        tap('[data-do=next]')
        page.evaluate('enter("blackjack",false)')
        assert page.evaluate('session.restored')
        enter('war');tap('[data-do=hint]');tap('[data-do=send]')
        page.evaluate('enter("war",false)')
        assert page.evaluate('session.restored')
        page.wait_for_selector('[data-do=hint]:enabled')
        assert not errors,errors
        print('19 touch tests passed')
        browser.close()
if __name__=='__main__': run()

