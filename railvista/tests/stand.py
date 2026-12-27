"""Check the fitted cab, live GL sign image, camera axes and handover.
All browser actions run offline in throwaway Chromium contexts.
"""

import argparse
from playwright.sync_api import sync_playwright
from browser import create, wait_frames, READY, URL
from equipment import CHECK


def default_cab(p):
    js, wait, key = p.evaluate, p.wait_for_function, p.keyboard.press
    assert js("""()=>{const {trip:t,view:v}=railApp
      return t.open&&t.mode===2&&t.d===0&&v.effective===1&&t.interval===16640&&
        Rail.routes.length===20&&Rail.routes.flatMap(r=>r.stops).length===264&&
        new Set(Rail.routes.flatMap(r=>r.stops)).size===258}""")
    assert p.locator("[data-tab=route]").text_content() == "线路 · 20"
    assert p.locator("[data-tab=train]").text_content() == "列车 · 40"
    # Waiting at the starting station is intentional, even with a faster clock.
    for i in range(2):
        key("g")
    wait("railApp.trip.elapsed>7")
    assert js("railApp.trip.v===0&&railApp.trip.open")
    for k in [
        "north",
        "lower",
        "disembark",
        "training",
        "paused",
        "message",
        "intro",
        "assignment",
        "takeScene",
    ]:
        assert not p.locator("#" + k).is_visible(), k
    for extra in [False, True]:
        assert not js(CHECK)
        assert js("""()=>{let s=railApp.world.stand
         const face=document.querySelector('#cabInputs').getBoundingClientRect()
         const keys=[...document.querySelectorAll('[data-panel]:not([hidden]),#master')]
         return keys.length>=17&&keys.every(b=>{
           const r=b.getBoundingClientRect()
           return r.top>=face.top-1&&r.bottom<=face.bottom+1&&r.width>=41&&r.height>=40&&b.getAttribute('aria-keyshortcuts')
         })}""")
        p.locator("[data-panel=desk]").tap()
        wait_frames(p, 4)
        assert js("railApp.view.atDesk") != extra
    # Use a genuine captured touchscreen pointer for the full signed travel.
    session = p.context.new_cdp_session(p)

    def drag(begin, end):
        b = p.locator("#master").bounding_box()
        travel = js("railApp.world.stand.l.travel")
        x = b["x"] + b["width"] * 0.416
        y = b["y"] + b["height"] * 0.5
        for i in range(7):
            v = begin + (end - begin) * i / 6
            session.send(
                "Input.dispatchTouchEvent",
                {
                    "type": "touchMove" if i else "touchStart",
                    "touchPoints": [dict(x=x, y=y - travel * v / 8, id=3)],
                },
            )
        session.send(
            "Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}
        )
        wait_frames(p)
        assert js("railApp.trip.effort") == end

    drag(0, 8)
    wait("railApp.trip.v>4.8")
    drag(8, 0)
    speed = js("railApp.trip.v")
    p.wait_for_timeout(390)
    assert js(
        "s=>railApp.trip.v<s&&railApp.trip.v>0&&!railApp.trip.power&&!railApp.trip.brake",
        speed,
    )
    p.locator("[data-panel=holdSpeed]").tap()
    wait("railApp.trip.holdSpeed>0&&railApp.trip.effort===0")
    target = js("railApp.trip.holdSpeed")
    p.wait_for_timeout(830)
    assert js("s=>Math.abs(railApp.trip.v-s)<.02&&!railApp.trip.auto", target)
    key("e")
    assert js("!railApp.trip.holdSpeed&&!railApp.trip.effort")
    key("e")
    drag(0, -4)
    assert js("railApp.trip.brake>0&&!railApp.trip.holdSpeed")
    drag(-4, 0)
    p.locator("[data-panel=drive]").tap()
    wait("railApp.trip.auto")
    p.locator("[data-panel=more]").tap()
    wait("!railApp.trip.auto&&railApp.trip.effort>0")
    key("x")
    key("p")
    assert js("railApp.paused")
    key("Shift+l")
    assert p.locator("#log .railMap").is_visible()
    key("Escape")
    key("j")
    p.locator("[data-panel=settings]").tap()
    assert p.locator("#preferences").is_visible()
    p.locator("#preferences [data-close]").tap()
    key("j")
    key("c")
    wait("!document.querySelector('#lower').hidden && railApp.view.effective===0")
    assert p.locator("#inputs").is_visible() and p.locator("#cabInputs").is_hidden()
    key("2")
    wait("railApp.view.effective===1")
    key("Shift+f")
    assert js("!railApp.trip.fireman")
    key("Shift+c")
    key("Shift+w")
    key("Shift+v")
    assert js("railApp.trip.feed>0&&railApp.trip.coal>0&&railApp.trip.exhaust>0")
    key("e")
    assert js("railApp.trip.holdSpeed>0")
    p.reload()
    wait(READY)
    assert js(
        "railApp.view.effective===1 && !railApp.trip.auto&&railApp.trip.holdSpeed>0"
    )
    # A fresh ride displaces the old saved position only on the first visit.
    p.goto(URL + "?new=1")
    wait(READY)
    assert js("railApp.trip.open && railApp.trip.d===0 && !railApp.trip.holdSpeed")
    key("w")
    wait("railApp.trip.total>2", timeout=8000)
    previous = js("railApp.trip.total")
    p.reload()
    wait(READY)
    assert js(
        "n=>!railApp.trip.open && railApp.trip.total>=n && !railApp.trip.auto",
        previous,
    )
    print(
        "Manual launch, two panels, captured grip, coast, speed hold, brake, auto handover, hotkeys and restore passed",
        flush=True,
    )


def axes(p):
    key, js = p.keyboard.press, p.evaluate
    key("p")
    for style, sign in [("direct", 1), ("reverse", -1)]:
        key(",")
        p.locator("[data-pref=look]").select_option(style)
        p.locator("#preferences [data-close]").click()
        for view in ["2", "3", "q", "1", "F4"]:
            key(view)
            wait_frames(p)
            js("""()=>{const q=railApp.world.cam.quaternion
              window.right=new THREE.Vector3(1,0,0).applyQuaternion(q)
              window.up=new THREE.Vector3(0,1,0).applyQuaternion(q)
              window.angle=railApp.view.yaw
            }""")
            p.mouse.move(430, 255)
            p.mouse.down()
            p.mouse.move(503, 205, steps=6)
            p.mouse.up()
            wait_frames(p)
            motion = js("""()=>{
              const v=railApp.view, d=new THREE.Vector3(0,0,-1).applyQuaternion(railApp.world.cam.quaternion)
              return [d.dot(window.right),d.dot(window.up),v.yaw-window.angle,v.pitch-.131]
            }""")
            hit = motion[2:] if view == "1" else motion[:2]
            assert hit[0] * sign > 0.08 and hit[1] * sign > 0.03, (style, view, motion)
            if view == "F4":
                key("F4")
                key("p")
        assert js("railApp.paused")
    key("2")
    key("ArrowRight")
    key("Shift+ArrowUp")
    assert js("railApp.view.dx<0&&railApp.view.dy>0")
    key("Home")
    assert js("railApp.view.dx===0&&railApp.view.dy===0")

    def turn(mode):
        key(",")
        p.locator("[data-pref=sensitivity]").select_option(mode)
        p.locator("#preferences [data-close]").click()
        p.mouse.move(390, 243)
        p.mouse.down()
        p.mouse.move(453, 243, steps=7)
        p.mouse.up()
        yaw = abs(js("railApp.view.dx"))
        p.touchscreen.tap(411, 171)
        p.touchscreen.tap(411, 171)
        wait_frames(p)
        assert js("Math.abs(railApp.view.dx)<.001&&Math.abs(railApp.view.dy)<.001")
        return yaw

    fine = turn("fine")
    quick = turn("fast")
    assert 2.32 < quick / fine < 2.5
    print(
        "Camera axes, reverse, keyboard turns, sensitivity and double tap centering passed",
        flush=True,
    )


SCAN = """offset=>{
   const {trip:t,world:w}=railApp
   const marker=t.origin*t.interval
   t.d=marker+offset
   w.paint(0)
   const b=w.scene.getObjectByName('stopBoard')
   if(!b||b.userData.marker!==marker)throw Error('stop sign is missing')
   const vertices=b.geometry.attributes.position
   const pts=[]
   const gl=w.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   for(let i=0;i<vertices.count;i++){
     const p=new THREE.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(b.matrixWorld).project(w.cam)
     pts.push([(1+p.x)*W*.5,(1+p.y)*H*.5])
   }
   const left=Math.floor(Math.min(...pts.map(p=>p[0]))),right=Math.ceil(Math.max(...pts.map(p=>p[0])))
   const top=Math.ceil(Math.max(...pts.map(p=>p[1]))),bottom=Math.floor(Math.min(...pts.map(p=>p[1])))
   const size=(top-bottom)*(right-left)
   if(left<0||bottom<H*w.stand.l.h/innerHeight||top>H||right>W||size<10)return [0,0,left,right,top,bottom]
   const rgba=new Uint8Array(size*4)
   gl.readPixels(left,bottom,right-left,top-bottom,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
   let white=0,blue=0
   for(let i=0;i<rgba.length;i+=4){
     if(rgba[i]>175&&rgba[i+1]>178&&rgba[i+2]>185)white++
     if(rgba[i]+30<rgba[i+2]&&rgba[i+1]+5<rgba[i+2])blue++
   }
   return [white/size,blue/size,left,right,top,bottom]
}"""


def long_reverse(p):
    key = p.keyboard.press
    key("p")
    assert p.evaluate("""()=>{const t=railApp.trip
      return t.interval===33280&&t.origin===25&&t.d===832000&&
          t.goal==='嵩明'&&t.track.originCycle===80
      }""")
    for offset in [0, 11.9, -11.9]:
        reading = p.evaluate(SCAN, offset)
        assert reading[0] > 0.085 and reading[1] > 0.169, reading
    x = p.evaluate("""()=>{
      const {world:w,trip:t}=railApp
      const marker=t.interval*t.origin
      // Drive the renderer across a sector boundary. Keep an existing
      // tile alive as the local origin changes under the tunnel.
      t.d=marker+Rail.PERIOD+1324
      t.reverseD=t.d+915
      w.tiles.ensure(true)
      w.paint(0)
      const tile=w.tiles.tiles.get(Math.floor(t.d/Rail.TILE))
      const frame=t.track.originCycle
      const v0=w.train.head.position.clone().sub(tile.root.position)
      const p0=w.cam.position.clone().sub(tile.root.position)
      t.d+=22
      t.reverseD-=22
      w.paint(0)
      const idsame=tile===w.tiles.tiles.get(Math.floor(t.d/Rail.TILE))
      const delta=w.train.head.position.clone().sub(tile.root.position).distanceTo(v0)
      const eye=w.cam.position.clone().sub(tile.root.position).distanceTo(p0)
      return [frame,t.track.originCycle,idsame,delta,eye,t.goal,t.remaining]
    }""")
    assert x[:3] == [80, 81, True] and 21.9 < x[3] < 22.1 and 21.9 < x[4] < 22.1, x
    assert x[5:] == ["嵩明", 21534], x
    print(
        "Kunming South at km 832, reverse stop board and tunnel coordinate change passed",
        flush=True,
    )


def high_speed(p):
    """Use actual keyboard inputs and allow a 300 ms response to the V cue."""
    js, key, wait = p.evaluate, p.keyboard.press, p.wait_for_function
    assert js("""()=>{const t=railApp.trip
      return t.mode===2&&t.open&&t.location==='北京南'&&t.goal==='廊坊'&&
         t.interval===16640&&t.v===0&&railApp.view.effective===1}""")
    p.keyboard.down("w")
    wait("railApp.trip.effort===8")
    p.keyboard.up("w")
    for _ in range(3):
        key("g")
    wait(
        """document.querySelector('[data-panel=aide]').ariaLabel?.includes('现在拉到底')
           && document.querySelector('[data-panel=rate]').textContent==='0.25×'""",
        timeout=85000,
    )
    p.wait_for_timeout(300)
    key("v")
    assert js("""()=>{const t=railApp.trip
      return !t.auto&&!t.emergency&&t.effort===-8&&t.v*3.6>349&&railApp.rate===8}""")
    wait("railApp.trip.calls||railApp.trip.missed", timeout=32000)
    assert js("""()=>{const t=railApp.trip
      return t.open&&t.v===0&&t.location==='廊坊'&&t.calls===1&&!t.missed&&!t.auto}""")
    wait(
        """document.querySelector('[data-panel=rate]').textContent==='8×'""",
        timeout=4000,
    )
    saved = js(
        """()=>{const t=railApp.trip
      return {offset:t.interval-t.d,score:t.points,station:t.location,seconds:t.arrival}}"""
    )
    key("F4")
    wait("!!railApp.view.walk")
    key("F4")
    wait("!railApp.view.walk&&railApp.view.effective===1")
    print(
        "16.64 km Beijing South - Langfang, manual 350 km/h, 300 ms delay and reboarding passed",
        saved,
        flush=True,
    )


def debrief(p):
    key = p.keyboard.press
    js = p.evaluate

    def roll():
        key("g")
        key("g")
        p.get_by_role("button", name="现在拉到底", exact=False).wait_for(timeout=30000)
        key("v")
        p.locator("#result").wait_for(timeout=20000)
        assert js("railApp.trip.result.success"), js("railApp.trip.result")

    roll()
    # Ensure every continuation is usable with portrait widths or a very
    # short landscape screen. The first choice should keep the driver in charge.
    for w, h in [(320, 568), (568, 320), (390, 844), (1280, 720)]:
        p.set_viewport_size(dict(width=w, height=h))
        wait_frames(p)
        for choice in ("resumeManual", "return", "retry"):
            btn = p.locator("[data-do=" + choice + "]")
            assert btn.is_visible() and btn.get_attribute("aria-keyshortcuts")
            assert btn.evaluate(
                """b=>b.clientWidth>=b.scrollWidth-1 && b.getBoundingClientRect().height>=43"""
            ), (choice, w, h)
    assert js("document.activeElement.dataset.do==='resumeManual'")
    key("Escape")
    assert js("""()=>{const {trip:t,view:v,rate}=railApp;return t.mode===2&&v.view===1&&
      t.open&&rate===1&&t.location==='阳朔'&&t.goal==='恭城'&&!t.result}""")
    p.goto(p.url.split("?")[0])
    p.wait_for_function(READY)
    assert js("railApp.trip.mode===2 && railApp.trip.goal==='恭城'&&railApp.trip.open")
    # Set up a late approach and take the retry shortcut. Drive the
    # second arrival using only the controls and the visible brake cue.
    key("r")
    p.locator("[data-tab=mode]").click()
    p.locator('[data-pick=mode][data-id="3"]').click()
    p.locator("#begin").click()
    js("""()=>{const t=railApp.trip;t.d+=t.remaining-43;t.v=13;t.setNotch(-8)}""")
    p.wait_for_function(
        """Array.from(document.querySelectorAll('#panelKeys button'))
           .some(b=>b.ariaLabel?.includes('B 急停')||b.ariaLabel?.includes('B 紧急制动'))""",
        timeout=4500,
    )
    p.locator("#result").wait_for(timeout=7500)
    assert "按 V" in p.locator("#evaluation").inner_text()
    key("r")
    assert js(
        "railApp.trip.mode===3&&!railApp.trip.result&&!document.querySelector('dialog[open]')"
    )
    roll()
    p.locator("[data-do=resumeManual]").click()
    assert js(
        "railApp.trip.open&&!railApp.trip.auto&&railApp.view.effective===1&&railApp.rate===1"
    )
    key("w")
    p.wait_for_function("railApp.trip.v>0")
    print(
        "Brake cue, manual continuation by Escape and click, four dialog sizes, retry shortcut and next departure passed",
        flush=True,
    )


def offline_materials(browser, errors):
    """Both the fast path and the legacy file path should survive a GPU reset."""
    for fallback in [False, True]:
        p = browser.new_page(offline=True, viewport={"width": 1180, "height": 680})
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on(
            "console",
            lambda m: errors.append(m.text[:400]) if m.type == "error" else None,
        )
        if fallback:
            p.add_init_script("Uint8Array.fromBase64=undefined")
        p.goto(URL)
        p.wait_for_function(READY)
        wait = p.wait_for_function
        js = p.evaluate
        wait(
            """[RailSurface.moss,RailSurface.stone,RailSurface.cliff,RailSurface.grit]
           .every(m=>m.image?.complete&&m.image.naturalWidth===1024)""",
            timeout=10000,
        )
        if fallback:
            assert js("RailSurface.moss.image.src.startsWith('data:image/jpeg')")
        elif js("typeof Uint8Array.fromBase64==='function'"):
            assert js("RailSurface.moss.image.src.startsWith('blob:')")
        p.keyboard.press("w")
        wait("railApp.trip.v>1")
        p.keyboard.press("e")
        p.keyboard.press("p")
        v = js("railApp.trip.holdSpeed")
        assert v > 0
        app = js(
            """()=>{window.simReset=railApp.world.renderer.getContext().getExtension('WEBGL_lose_context')
               return !!window.simReset}"""
        )
        if app:
            js("simReset.loseContext()")
            p.locator("#again").wait_for(timeout=9000)
            js("simReset.restoreContext()")
            wait(READY, timeout=12000)
            wait_frames(p)
            assert js(
                """v=>{const {trip,world,view,paused}=railApp
                return paused&&trip.holdSpeed===v&&!trip.auto&&view.effective===1&&
                    !world.renderer.getContext().isContextLost()&&world.renderer.info.render.triangles>1000
            }""",
                v,
            )
            previous = js("railApp.trip.total")
            p.keyboard.press("p")
            wait("d=>railApp.trip.total>d+.6", arg=previous, timeout=6500)
        print(
            "Offline textures, legacy path:",
            fallback,
            "context restored:",
            app,
            flush=True,
        )
        p.close()


def signs(browser, errors):
    failures = []
    for train in ["night", "diesel", "cr400bfb", "electric"]:
        p = create(
            browser,
            errors,
            1280,
            720,
            True,
            "?start=1&route=mist&mode=2&view=2&hour=8&train=" + train,
        )
        p.keyboard.press("p")
        assert p.evaluate("railApp.trip.train.id") == train
        for w, h in [
            (320, 568),
            (390, 844),
            (320, 720),
            (640, 360),
            (840, 390),
            (1280, 720),
            (1920, 1080),
        ]:
            p.set_viewport_size(dict(width=w, height=h))
            wait_frames(p)
            for offset in [0, -11.9, 11.9]:
                reading = p.evaluate(SCAN, offset)
                if reading[0] < 0.085 or reading[1] < 0.169:
                    failures.append((train, w, h, offset, reading))
        p.close()
        print("Checked stop board projection and foreground colours", train, flush=True)
    assert not failures, failures[:12]
    print(
        "84 sign checks passed in early, centered and late stop positions", flush=True
    )


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--case",
        choices=[
            "default",
            "axes",
            "signs",
            "reverse",
            "debrief",
            "materials",
            "express",
        ],
    )
    chosen = ap.parse_args().case
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        errors = []
        if chosen in [None, "default"]:
            p = create(browser, errors, 390, 844, True)
            default_cab(p)
            p.close()
        if chosen in [None, "axes"]:
            p = create(browser, errors, 1120, 690, True)
            axes(p)
            p.close()
        if chosen in [None, "reverse"]:
            p = create(
                browser,
                errors,
                1120,
                690,
                True,
                "?route=hukun&train=cr400bfb&stop=25&reverse=1&start=1&view=2&mode=2&long=3&hour=8",
            )
            long_reverse(p)
            p.close()
        if chosen in [None, "debrief"]:
            p = create(
                browser,
                errors,
                1280,
                720,
                False,
                "?mode=3&route=mist&train=steam&view=2&weather=0",
            )
            debrief(p)
            p.close()
        if chosen in [None, "express"]:
            p = create(
                browser,
                errors,
                1280,
                720,
                False,
                "?route=city&train=cr400bfb&view=2&mode=2&start=1&long=1&hour=9&weather=0",
            )
            high_speed(p)
            p.close()
        if chosen in [None, "materials"]:
            offline_materials(browser, errors)
        if chosen in [None, "signs"]:
            signs(browser, errors)
        assert not errors, errors[:4]
        browser.close()
