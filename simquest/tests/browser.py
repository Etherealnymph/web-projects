"""Drive the lab's UI offline, including generated downloads and all lessons."""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
COMPLETE_LIBRARY = """()=>{
 let log=[],errors=[],count=0
 const $=s=>document.querySelector(s)
 for(let l of Quest.all) {
   if(!document.querySelector('[data-lesson="'+l.id+'"]'))document.querySelector('[data-group="'+l.cat+'"]').click()
   document.querySelector('[data-lesson="'+l.id+'"]').click()
   if($('#title').textContent!==Quest.text(l.title,'en'))errors.push([l.id,'title'])
   if(/[一-龥]/.test(document.body.innerText))errors.push([l.id,'cn',document.body.innerText.match(/.{0,20}[一-龥].{0,20}/)?.[0]])
   const v=Quest.solution(l)
   for(const [id,value] of Object.entries(v)){
    const control=$('#s-'+id);control.value=value
    control.dispatchEvent(new Event('input',{bubbles:true}))
   }
   $('#check').click()
   if(!$('#test').classList.contains('complete'))errors.push([l.id,'goal'])
   if($('#cmd').textContent!==Quest.line(l,v))errors.push([l.id,'cmd'])
   $('#source').click()
   if($('#net').textContent!==Quest.file(l,v))errors.push([l.id,'file'])
   $('#file').close()
   if($('main').scrollWidth>$('main').clientWidth+1)log.push([l.id,$('main').scrollWidth-$('main').clientWidth])
   count++
 }
 return {count,log,errors,xp:$('#xp').textContent}
}"""


def download(page, button, suffix):
    with page.expect_download() as pending:
        page.locator(button).click()
    result = pending.value
    assert result.suggested_filename.endswith(suffix), result.suggested_filename
    return result.path().read_text(encoding="utf-8-sig")


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(13000)
    page.goto((ROOT / "index.html").as_uri())
    root = page.locator("html")
    assert root.get_attribute("lang") == "zh-CN"
    assert root.get_attribute("data-theme") == "dark"
    assert "瞬态分析" in page.locator("#title").inner_text()
    page.locator("#edit").click()
    page.locator("#manual").fill(".tran 0 900m 0 5u")
    page.locator("#apply").click()
    assert page.locator("#err").inner_text()
    page.locator("#manual").fill(".tran 0 0.012 0 5u")
    page.keyboard.press("Control+Enter")
    page.locator("#check").click()
    assert "通过" in page.locator("#outcome").inner_text()
    page.locator("#source").click()
    assert ".tran 0 12m 0 5u" in download(page, "#fileDown", ".cir")
    page.keyboard.press("Escape")
    data = download(page, "#export", ".csv").splitlines()
    assert len(data) > 100 and "V(out)" in data[0]
    page.locator("#pin").click()
    page.locator("#legend button").first.click()
    assert page.locator("#legend .off").count() == 1
    page.locator('[data-lesson="pulse"]').click()
    assert page.locator("#legend .off").count() == 0
    assert page.locator("#pin").get_attribute("aria-pressed") == "false"
    page.locator('[data-group="2"]').click()
    page.locator('[data-lesson="doforce"]').click()
    page.locator("#source").click()
    assert "force -freeze" in download(page, "#fileDown", ".do")
    page.locator("#filenames button").nth(1).click()
    assert "module tb" in download(page, "#fileDown", "tb.sv")
    page.keyboard.press("Escape")
    page.locator("[data-settings]").click()
    page.locator("[data-pref=lang]").select_option("en")
    page.locator("[data-pref=theme]").select_option("system")
    page.keyboard.press("Escape")
    page.reload()
    assert root.get_attribute("lang") == "en"
    for theme in ["light", "dark"]:
        page.emulate_media(color_scheme=theme)
        page.wait_for_function("t=>document.documentElement.dataset.theme === t", arg=theme)
    result = page.evaluate(COMPLETE_LIBRARY)
    print(result)
    assert result["count"] == 128 and not result["log"] and not result["errors"]
    assert "6800 XP" in result["xp"]
    page.reload()
    assert "6800 XP" in page.locator("#xp").inner_text()
    page.locator("#quizBtn").click()
    for index in range(5):
        page.locator("#challenge .answers button").first.click()
        page.locator("#challenge .primary").click()
    assert "/ 5" in page.locator("#challenge .bigScore").inner_text()
    assert not errors, errors


def touch_check(page):
    page.goto((ROOT / "index.html").as_uri())
    page.locator("#fields").evaluate('e=>e.scrollIntoView({block:"start"})')
    thumb = page.locator("#miniPlot")
    initial = thumb.evaluate("e=>e.toDataURL()")
    page.locator("#v-t").fill("12")
    page.locator("#v-dt").fill("5")
    assert initial != thumb.evaluate("e=>e.toDataURL()")
    assert "12m" in page.locator("#miniLine").inner_text()
    page.locator("#check").tap()
    assert "XP" in page.locator("#outcome").inner_text()
    page.locator("#pocket").tap()
    page.wait_for_function("document.getElementById('plot').getBoundingClientRect().top > 100")
    page.locator("#showLib").tap()
    page.locator("#search").fill(".step param")
    page.locator('[data-lesson="step"]').tap()
    page.locator("#v-low").fill(".2")
    page.locator("#v-high").fill("6")
    page.locator("#check").tap()
    assert "XP" in page.locator("#outcome").inner_text()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        try:
            check(browser.new_page(offline=True, viewport={"width": 1320, "height": 790}))
            touch_check(browser.new_page(offline=True, is_mobile=True, has_touch=True,
                                         viewport={"width": 390, "height": 844}))
        finally:
            browser.close()
