"""Run after node build.js. Requires Python Playwright and local Chrome."""
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = (ROOT.parent / "number-sense-trainer.html").as_uri()

# Measure the final Web Audio mix in this page, independent of speaker volume.
METER = """
const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function(...args) {
  if (args[0] instanceof AudioDestinationNode) {
    const tap = this.context.createAnalyser();
    connect.call(this, tap);
    const samples = new Float32Array(tap.fftSize);
    window.peak = () => {
      tap.getFloatTimeDomainData(samples);
      return Math.max(...samples.map(Math.abs));
    };
  }
  return connect.apply(this, args);
};
"""

DRILLS = """
() => {
  const $ = s => document.querySelector('#panel-arcade '+s);
  window.solveCards = () => {
    const cards = () => document.querySelectorAll('#panel-arcade .number-card');
    const values = [...cards()].map(b => +b.dataset.value);
    for (const {i,j,op} of Puzzles.solve(Puzzles.numbers(values)).moves) {
      cards()[i].click();
      [...document.querySelectorAll('.operator')].find(b => b.textContent===op).click();
      cards()[j].click();
    }
  };
  window.finishRoute = level => {
    const seed = level===null ? 'daily:'+NSApp.dayKey() : 'route:'+level;
    for (const q of Puzzles.expedition(level??6, seed)) {
      if (q.kind==='choice') {
        [...document.querySelectorAll('.choice b')].find(b => b.textContent===q.answer).click();
      } else if (q.kind==='line') {
        const input = $('.axis input');
        input.value = Math.round(1000*(q.truth-q.min)/(q.max-q.min));
        input.dispatchEvent(new Event('input'));
        $('.game-row .primary').click();
        if (!$('.pin')) throw Error('missing position marker');
      } else solveCards();
      if (!$('.fb.good')) throw Error('incorrect result: '+JSON.stringify(q));
      $('.fb button').click();
    }
  };
}
"""


def test_audio(p):
    p.click('#settingsBtn')
    p.click('#testSound')
    p.wait_for_function('window.peak && peak() > .003')
    p.eval_on_selector('#musicVolume', "e=>{e.value=45;e.dispatchEvent(new Event('input'))}")
    p.wait_for_timeout(1550)
    p.wait_for_function('peak() > .003')
    p.click('#muteAll')
    p.wait_for_timeout(350)
    assert p.evaluate('peak()') < .0001
    p.click('#advance')
    p.click('#settings [data-close]')
    p.wait_for_function('NSApp.running')
    print('OK audio, music, mute, settings')


def test_drills(p):
    p.evaluate(DRILLS)
    mode = lambda name: p.click(f'.mode-btn[data-mode="{name}"]')
    p.click('#quickHint')
    assert p.evaluate('NSApp.S.cur.hints.length') == 1
    p.fill('#answerInput', 'pi/2')
    p.click('#submitBtn')
    assert p.evaluate('NSApp.S.cur.done && NSApp.S.totalScore>0')
    p.click('#submitBtn')
    target = p.evaluate('NSApp.S.cur.target.display')
    p.click('#revealBtn')
    assert p.evaluate('NSApp.profile.mistakes.length') == 1
    p.click('#mistakeBtn')
    p.fill('#panel-arcade .answer-row input', target)
    p.click('#panel-arcade .answer-row button')
    assert p.evaluate('NSApp.profile.mistakes.length') == 0
    p.click('#panel-arcade .fb button')
    mode('compare')
    p.wait_for_timeout(350)
    before = p.evaluate('NSApp.now()')
    mode('estimate')
    p.fill('#estInput','42')
    p.press('#estInput','Enter')
    assert p.locator('#estFeedback .fb').count() == 1
    p.wait_for_timeout(670)
    mode('compare')
    assert p.evaluate('NSApp.now()')-before < 500
    p.click('#pauseBtn')
    paused = p.evaluate('NSApp.now()')
    p.wait_for_timeout(300)
    assert p.evaluate('NSApp.now()') == paused
    p.click('#resumeBtn')
    p.click('#cmpLeft')
    assert p.locator('#cmpFeedback .fb').count() == 1
    mode('cards')
    p.evaluate('solveCards()')
    assert p.locator('#panel-arcade .fb.good').count() == 1
    mode('line')
    p.click('#panel-arcade .game-row .primary')
    assert p.locator('.axis .pin').count() == 1
    mode('cards')
    assert p.locator('#panel-arcade .fb.good').count() == 1
    mode('rush')
    p.get_by_text('30 秒',exact=True).click()
    p.keyboard.press('1')
    p.wait_for_selector('#panel-arcade .fb')
    p.evaluate('() => {const t=performance.now.bind(performance);performance.now=()=>t()+31000}')
    p.wait_for_function("document.querySelector('#qTimer').textContent==='已结束'")
    print('OK drills, review, timer, pause, sprint')


def test_trail(p):
    for n in range(12):
        p.click('#journeyBtn')
        assert p.locator('.stop:enabled').count() == n+1
        p.locator('.stop').nth(n).click()
        p.evaluate('finishRoute('+str(n)+')')
        assert p.evaluate('NSApp.profile.stars') == [3]*(n+1)
    bonuses = []
    for _ in range(2):
        p.click('#dailyBtn')
        before = p.evaluate('NSApp.S.totalScore')
        p.evaluate('finishRoute(null)')
        bonuses.append(p.evaluate('NSApp.S.totalScore')-before)
    assert bonuses[0] == bonuses[1]+150
    p.click('#themeBtn')
    score = p.evaluate('NSApp.S.totalScore')
    p.reload()
    assert p.evaluate('NSApp.S.totalScore') == score
    assert p.evaluate('NSApp.profile.stars') == [3]*12
    assert p.evaluate("NSApp.profile.theme==='dark' && NSApp.profile.daily===NSApp.dayKey()")
    assert p.evaluate('!NSApp.profile.sound && NSApp.profile.musicVolume===45 && !NSApp.profile.advance')
    print('OK 12 stages, 36 stars, daily bonus, saved progress')


def test_import(p):
    previous = p.evaluate("""() => ({
        v:1, profile:NSApp.profile,
        logs:JSON.parse(localStorage.getItem('ns.log.v1')), rank:[]
    })""")
    def load(save):
        p.set_input_files('#importFile', {
            'name':'save.json', 'mimeType':'application/json',
            'buffer':json.dumps(save).encode()
        })

    old = {
        'v':1, 'rank':[],
        'profile':dict(player='小林', theme='dark', sound=False, peek=False, tier=2,
                       autoTier=True, totalScore=128, rounds=2, solved=1, totalTime=6.5,
                       bestRound=128, bestStreak=1),
        'logs':[dict(mode='classic',shown='1.5708',target='π/2',ts=123,ok=False,score=0)]
    }
    p.on('dialog',lambda d:d.accept())
    load(old)
    p.wait_for_function("NSApp.S.player==='小林'")
    assert p.evaluate('NSApp.profile.mistakes.length===1 && NSApp.S.totalScore===128')
    p.click('#mistakeBtn')
    p.fill('#panel-arcade .answer-row input','pi/2')
    p.click('#panel-arcade .answer-row button')
    assert p.evaluate('NSApp.profile.recovered===1 && !NSApp.profile.mistakes.length')
    load(previous)
    p.wait_for_function('NSApp.profile.stars.length===12')
    assert p.evaluate('NSApp.profile') == previous['profile']
    load({'profile':{},'rank':[],'logs':[]})
    p.wait_for_function("document.querySelector('#toast').textContent.includes('导入失败')")
    assert p.evaluate('NSApp.profile') == previous['profile']
    print('OK v1 migration, import, invalid save handling')


def test_layout(p):
    for width in (320, 390, 768, 1024, 1440):
        p.set_viewport_size({'width':width,'height':860})
        for name in ('classic','cards','line','compare','estimate','rush','trail'):
            p.locator(f'.mode-btn[data-mode="{name}"]').evaluate('b=>b.click()')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name,width)
    print('OK responsive layout')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome',headless=True)
        errors = []
        page = browser.new_page(reduced_motion='reduce')
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e: errors.append(e.stack))
        page.add_init_script(METER)
        page.goto(URL)
        test_audio(page)
        test_drills(page)
        test_trail(page)
        test_import(page)
        test_layout(page)
        page.evaluate("localStorage.clear()")
        page.reload()
        page.evaluate((ROOT / 'e2e-driver.js').read_text('utf-8'))
        page.wait_for_selector('#e2e-result',state='attached',timeout=8000)
        assert page.title() == 'E2E-OK', page.locator('#e2e-result').text_content()
        assert not errors, errors
        print('OK original browser checks, no page errors')
        browser.close()
