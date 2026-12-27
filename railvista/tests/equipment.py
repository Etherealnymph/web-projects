"""Offline user-facing controls and the projected 3D equipment. Run separately
from timing measurements so tests do not compete for the graphics device."""

import argparse
from playwright.sync_api import sync_playwright
from browser import create, wait_frames, READY

hw = [
    (320, 568),
    (350, 640),
    (390, 844),
    (428, 915),
    (540, 720),
    (600, 900),
    (640, 360),
    (820, 390),
    (1060, 480),
    (875, 850),
    (980, 650),
    (1350, 780),
    (1920, 1080),
]
CHECK = """() => {
  let a=[...document.querySelectorAll('#hud button,#hud [role=slider],#dash')].filter(b=>b.getBoundingClientRect().width>0 && getComputedStyle(b).visibility!=='hidden')
  const name=b=>b?.id||b?.dataset?.do||b?.closest('button')?.dataset?.do||b?.className||b?.localName
  let r=[]
  for(let b of a){
    let bb=b.getBoundingClientRect(),x=bb.x+bb.width*.5,y=bb.y+bb.height*.5
    const q=document.elementFromPoint(x,y)
    if(!b.contains(q))r.push(name(b)+' > '+name(q))
    else if(bb.left<-.5||bb.bottom>innerHeight+1||bb.right>innerWidth+.5||bb.top<-1)r.push(name(b)+' cut')
  }
  return r
}"""


def targets(p):
    key = p.keyboard.press
    key("j")
    key("p")
    wait_frames(p)
    assert p.evaluate("railApp.view.atDesk")
    for mode in ["desk", "2", "3", "1", "0"]:
        if mode != "desk":
            key(mode)
            if mode == "3":
                key("n")
            wait_frames(p)
        for w, h in hw:
            p.set_viewport_size(dict(width=w, height=h))
            p.wait_for_timeout(145)
            wait_frames(p, 2)
            hidden = p.evaluate(CHECK)
            assert not hidden, (mode, w, h, hidden)
        print("All visible targets reachable", mode, len(hw), "viewports", flush=True)
    for w, h in hw:
        p.set_viewport_size(dict(width=w, height=h))
        wait_frames(p)
        p.locator("#dash").tap()
        p.locator("#assistance").wait_for()
        assert p.evaluate("""()=>{
        const panel=document.getElementById("assistance"),s=panel.getBoundingClientRect()
        return s.left>=0&&s.top>=-1&&s.bottom<innerHeight+1&&s.right<innerWidth+1&&
          panel.scrollWidth<=panel.clientWidth+2
        }"""), (w, h)
        p.locator("#assistance [data-do=dismiss]").tap()
    print("Speed chart fits all 13 viewports", flush=True)


def driving(p):
    key = p.keyboard.press
    tap = lambda s: p.locator(s).first.tap()
    check = p.wait_for_function
    key("j")
    check("railApp.view.atDesk")
    assert p.evaluate("""()=>{const w=railApp.world,t=w.train
       if(w.scene.getObjectByName("dispatchFlag").visible)return false
       const doors=t.cars.flatMap(car=>car.doors)
       return t.cars.length===17 && doors.length===32 &&
         doors.every(leaf=>Math.abs(leaf.position.z)>1.0) &&
         w.scene.getObjectByName('exitAspect').userData.aspect===0}""")
    for name, expr in [
        ("headlights", "railApp.trip.headMode===1"),
        ("wipers", "railApp.trip.wipeMode===1"),
        ("cabLight", "railApp.trip.cabLight"),
        ("doors", "!railApp.trip.open&&railApp.trip.doors===0"),
    ]:
        if name == "doors":
            tap("[data-panel=desk]")
        tap("[data-panel=" + name + "]")
        check(expr)
    check("railApp.world.train.cars.every(c=>c.doors.every(d=>d.position.z===0))")
    check("railApp.world.scene.getObjectByName('exitAspect').userData.aspect===2")
    check("railApp.world.scene.getObjectByName('dispatchFlag').visible")
    assert p.evaluate("!railApp.view.atDesk&&railApp.view.effective===1")
    key("o")
    check("railApp.trip.open&&railApp.trip.doors===1&&railApp.trip.signal===0")
    tap("[data-panel=aide]")
    tap('[data-preset="2"]')
    check("railApp.trip.effort===8&&railApp.trip.v>1")
    assert p.locator("#assistance").is_visible()
    assert p.locator("#auxiliary [data-do=doors]").is_disabled()
    assert "对向" in p.locator("#meetTrain").inner_text()
    tap('[data-preset="0"]')
    check("railApp.trip.effort===-8")
    tap('[data-preset="1"]')
    check("railApp.trip.effort===0")
    tap("#auxiliary [data-do=headlights]")
    assert p.evaluate("railApp.trip.headMode===2")
    key("F2")
    assert p.locator("#assistance").is_hidden()
    key("a")
    key("F2")
    check("railApp.trip.auto")
    p.locator("#presetEffort").fill("137")
    assert p.evaluate("railApp.trip.cruise===137")
    tap('[data-preset="2"]')
    assert p.evaluate("railApp.trip.cruise===railApp.trip.limit")
    key("Escape")
    key("3")
    check("railApp.view.effective===2")
    tap("#drape")
    tap("#reading")
    tap("#seatMode")
    assert p.evaluate(
        "railApp.trip.seatMode===2&&railApp.trip.drape===1&&railApp.trip.reading"
    )
    for _ in range(4):
        key("ArrowRight")
    check("railApp.trip.row===4")
    tap("#coachTools [data-do=side]")
    assert p.evaluate("railApp.view.flip")
    # A parameterised shortcut starts a fresh ride. The main entry resumes it.
    p.goto(p.url.split("?")[0])
    check(READY)
    assert p.evaluate(
        """railApp.view.flip&&railApp.trip.row===4&&railApp.trip.headMode===2&&
       railApp.trip.cabLight&&railApp.trip.wipeMode===1&&railApp.trip.reading&&railApp.trip.drape===1"""
    )
    print(
        "Station signal, 17 cars, 32 doors, cab, driving aid, lights, curtain, walk and restore passed",
        flush=True,
    )


def steam(p):
    p.set_viewport_size(dict(width=1220, height=690))
    key = p.keyboard.press
    key("F3")
    assert p.locator("#boilerPanel").is_visible()
    p.locator("#autoFire").tap()
    assert p.evaluate("!railApp.trip.fireman && railApp.trip.auto")
    initial = p.evaluate("railApp.trip.fire")
    p.locator("#fireTools [data-do=stoke]").tap()
    assert p.evaluate("railApp.trip.fire") > initial
    key("Escape")
    # Pan to the right using a real drag, then use the 3D handwheel centres.
    p.mouse.move(950, 335)
    p.mouse.down()
    p.mouse.move(1109, 376, steps=9)
    p.mouse.up()
    wait_frames(p)
    points = p.evaluate("""()=>railApp.view.cab.boiler.map(v=>{
      const a=new THREE.Vector3().setFromMatrixPosition(v.matrixWorld).project(railApp.world.cam)
      return [(1+a.x)*innerWidth*.5,(1-a.y)*innerHeight*.5,v.userData.action]
    })""")
    assert len(points) == 4
    for x, y, action in points[:3]:
        p.mouse.move(x, y)
        assert p.locator("#world").get_attribute("title"), (x, y, action)
        p.mouse.click(x, y)
        assert p.evaluate(
            "t=>!!railApp.trip[t]",
            {"fill": "feed", "vent": "exhaust", "fireman": "fireman"}[action],
        ), action
    assert p.evaluate("railApp.trip.pressure<12.8")
    p.locator("[data-panel=desk]").tap()
    p.locator("[data-panel=boiler]").tap()
    assert p.locator("#autoFire").get_attribute("aria-pressed") == "true"
    p.locator("#autoFire").tap()
    key("Escape")
    p.goto(p.url.split("?")[0])
    p.wait_for_function(READY)
    assert p.evaluate("!railApp.trip.fireman&&railApp.trip.train.code==='RM'")
    for w, h in hw:
        p.set_viewport_size(dict(width=w, height=h))
        p.wait_for_timeout(105)
        p.locator("[data-panel=aide]").last.tap()
        p.locator("#steamLink").tap()
        assert p.evaluate("""()=>{
          const s=document.querySelector('#boilerPanel').getBoundingClientRect()
          return s.width>0&&s.x>=0&&s.y>=0&&s.right<=innerWidth+1&&s.bottom<=innerHeight+1
        }"""), (w, h)
        p.locator("#boilerPanel [data-do=dismiss]").tap()
    print(
        "Steam fired, three physical wheels, touch, restore and 13 viewport checks passed",
        flush=True,
    )


def planning(p):
    key = p.keyboard.press
    tap = lambda s: p.locator(s).first.tap()
    key("r")
    p.locator("#searchRail").fill("济南西站")
    tap('[data-pick="route"]:visible')
    tap("[data-tab=train]")
    tap('[data-kind="动车"]')
    p.locator("#searchRail").fill("cr400bf-b")
    tap('[data-pick="train"]:visible')
    tap("[data-tab=mode]")
    tap('[data-pick=mode][data-id="4"]')
    p.locator("#heading").select_option("1")
    p.locator("#endToEnd").select_option("1")
    p.locator("#legRange").select_option("1")
    tap("#begin")
    assert p.evaluate("""()=>{const t=railApp.trip
        return t.location==='济南西'&&t.goal==='德州东'&&t.terminus==='北京南'&&
          t.legCount===5&&t.endToEnd&&t.train.code==='CR400BF-B'&&
          t.long&&t.remaining===16640&&railApp.world.other.type.type==='emu'&&
          railApp.world.other.cars.length===railApp.world.other.type.cars}""")
    key("r")
    tap("[data-tab=mode]")
    p.locator("#heading").select_option("0")
    assert p.locator("#legRange").input_value() == "1"
    p.locator("#legRange").select_option("0")
    tap("#begin")
    assert p.evaluate(
        "railApp.trip.legCount===17&&railApp.trip.terminus==='上海虹桥'&&!railApp.trip.long"
    )
    key("a")
    assert p.locator("#logPage .timetable tbody tr").count() == 17
    key("Escape")
    key("9")
    assert not p.locator("#takeScene").is_visible()
    print(
        "Station search, train filter, both directions, through service and no challenge skip passed",
        flush=True,
    )


if __name__ == "__main__":
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("--case", choices=["driving", "planning", "targets", "steam"])
    args = arg.parse_args()
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium")
        for fn, params in [
            (steam, "?route=mist&train=night&view=2&hour=7&mode=0&long=0"),
            (driving, "?route=city&train=cr400bfb&mode=2&start=1&weather=9&view=2"),
            (planning, "?new"),
            (targets, "?route=city&stop=16&train=cr400bfb&mode=2&view=2"),
        ]:
            if args.case and args.case != fn.__name__:
                continue
            errors = []
            p = create(b, errors, 390, 844, True, params)
            fn(p)
            assert not errors, errors[:4]
            p.close()
        b.close()
