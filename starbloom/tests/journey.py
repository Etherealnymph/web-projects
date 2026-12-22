"""Regression tests for the standalone and embedded WebGL flight. No live hosts used."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes
import os

game = Path(__file__).resolve().parents[1]
origin = "https://example.invalid/web-projects/starbloom/"
errors = []


def asset(route):
    url = route.request.url
    if not url.startswith(origin):
        errors.append(url)
        return route.abort()
    path = (game / url[len(origin):]).resolve()
    if game not in path.parents or not path.is_file():
        errors.append(url)
        return route.fulfill(status=404)
    mime = {".js": "text/javascript", ".webp": "image/webp"}.get(path.suffix) or mimetypes.guess_type(path.name)[0]
    source = path.read_bytes()
    if path.name == "flight.js":
        # Add a test handle in memory, leaving production free of debug globals.
        source = source.replace(b"size();travel(0);", b"""
          window.check={port,fire,toggleFight,meet,cam,pos,move,base,atlas,travel,visit,systems,animals,scene,renderer,flora,jump,bridge,weather,label,land,launch,snapshot,loadSnapshot,selectPlan,placeBuilding,vel,palaces,
            get ground(){return groundWorld;},get anchor(){return anchor;},
            clocks:()=>[t,animalTime,peopleTime],sizes:()=>[stamp,flora.size(),scene.children.length]};
          size();travel(0);""")
    route.fulfill(body=source, content_type=mime)


def open_scene(browser, width, height):
    p = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 900)
    p.set_default_timeout(20000)
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    p.route("**/*", asset)
    p.goto(origin + "index.html")
    p.locator("#loading").wait_for(state="hidden")
    p.wait_for_function("check.sizes()[0]>3")
    return p


def test_math(p):
    result = p.evaluate("""()=>{
      const {atlas,cam,move,pos,systems,animals,travel,meet,visit,scene,renderer,base}=check;
      const assert=(v,s)=>{if(!v)throw Error(s)};
      const finite=(v)=>v.toArray().every(Number.isFinite);
      const step=(n=1)=>{for(let i=0;i<n;i++)move(.081)};
      const count=animals.targets.length;
      assert(count>=115,'school size');
      let all=0;
      for(const id of Object.keys(SB.wild)){
        visit(id);step(1);
        const a=meet.focus;
        assert(a.id===id,'atlas '+id);
        const old=a.point.clone();
        step(2);assert(a.point.distanceTo(old)>.002,'no motion '+id);
        meet.interact();
        for(let i=0;i<40&&!meet.mount;i++)step();
        assert(meet.mount===a&&a.back>0,'mount '+id);
        const spot=pos.clone();
        step(6);
        assert(spot.distanceTo(pos)>.002,'no follow '+id);
        assert(pos.distanceTo(a.seat)<a.back*1.8,'camera lost mount '+id);
        meet.another();step(2);
        assert(meet.seat&&pos.distanceTo(a.seat)<a.rider*2.25,'first person '+id);
        assert(finite(cam.position)&&finite(cam.quaternion),'bad transform');
        meet.stop();step();assert(!meet.occupied(),'stuck '+id);
        all++;
      }
      for(const id of Object.keys(SB.stories).filter(k=>k!=='qixi')){
        visit(id,true);step(5);
        assert(meet.reading?.id===id,'story '+id);
        meet.stepPage(1);meet.stepPage(-1);
        assert(document.getElementById('pageNo').textContent==='1 / 3','story page');
        assert(finite(pos),'narration');
        meet.stop();
      }
      travel(0);step(2);
      for(const a of [animals.targets[0],animals.targets[1],animals.targets[3],animals.targets[count-2]]){
        pos.copy(a.point);move(0);
        assert(meet.focus===a,'nearby '+a.id+' picked '+meet.focus?.id+' gap '+pos.distanceTo(a.point)+' alt '+(meet.focus?pos.distanceTo(meet.focus.point):0)+' ready '+JSON.stringify([meet.occupied(),a.reach]));
        const start=a.point.clone();meet.interact();step(4);
        assert(start.distanceTo(a.point)<3,"school jumped "+a.id);
        assert(meet.mount===a&&finite(pos),'ride shoal '+a.id);
        meet.another();step(3);assert(meet.seat,'flock first person');
        meet.stop();meet.manual();
      }
      travel(5);
      const [sun,planet,ocean,moon,ice]=systems.items;
      const orbit=ice.world.clone().sub(planet.world);
      const initialPlanet=planet.world.clone();
      step(11);
      assert(planet.world.distanceTo(initialPlanet)>.01,'static planet');
      assert(orbit.distanceTo(ice.world.clone().sub(planet.world))>.01,'static satellite');
      assert(sun.g.visible&&ocean.g.visible,'missing body');
      const direction=planet.world.clone().sub(pos).normalize();
      assert(meet.pick(direction),'missed star');step(12);assert(meet.occupied(),'no inspection');
      meet.another();step(10);meet.stop();
      visit('orbit');step();meet.interact();step();
      assert(pos.distanceTo(moon.world)<moon.radius+10,'landing');
      assert(atlas.targets.filter(a=>a.story).map(a=>a.id).join('/')==='change/wugang/rabbit','lunar cast');
      pos.copy(moon.world);move(0);
      assert(pos.distanceTo(moon.world)>moon.radius,'inside Moon');
      travel(0);config.animal='0';config.people='0';
      const clocks=check.clocks(),cached=animals.targets[0].point.clone();
      step(4);assert(check.clocks()[1]===clocks[1]&&check.clocks()[2]===clocks[2],'pause');
      assert(cached.distanceTo(animals.targets[0].point)<.001,'paused whale');
      config.animal='2.5';config.people='.5';step(6);
      const end=check.clocks();
      assert(Math.abs((end[1]-clocks[1])/(end[2]-clocks[2])-5)<.00001,'separate speed factors');
      config.animal=config.people='1';
      for(let i=0;i<12;i++){
        pos.set(8700+i*238.58,-7705+i*31,4903-i*42.54);step();
        assert(pos.distanceTo(base)<44,'floating origin');
        assert(check.sizes()[1]<120&&check.sizes()[2]<180,'growing scene');
        assert(atlas.targets.some(a=>a.point.distanceTo(pos)<52),'no travellers in deep space');
      }
      renderer.render(scene,cam);
      assert(renderer.getContext().getError()===0,'WebGL error');
      travel(0);
      return [all,count,check.sizes()];
    }""")
    print("PASS mounts, wildlife, stories, orbits, Moon, independent clocks, long flights", result, flush=True)

def test_universe(p):
    p.keyboard.press("m")
    p.locator('#ephemeris').evaluate("e=>{e.value=500;e.dispatchEvent(new Event('input',{bubbles:true}))}")
    assert p.locator('.forecast circle').count() == 8
    p.locator('#destinationSearch').fill('海卫一')
    assert p.locator('.destinations button:visible').count() == 1
    p.locator('#destinationSearch').fill('')
    assert p.locator('.forecast').get_attribute('opacity') == '1'
    p.locator('.starmap [data-act="jump-ocean"] text').click()
    assert p.locator('#sheet').is_hidden()
    result = p.evaluate("""()=>{
      const {jump,systems,pos,move,cam,label,bridge,travel,visit,weather,scene,renderer,meet}=check;
      const assert=(v,s)=>{if(!v)throw Error(s)};
      const step=n=>{for(let i=0;i<n;i++)move(.1)};
      const bodies=systems.items,earth=bodies.find(o=>o.id==='ocean');
      assert(!document.getElementById('number'),'numbered zones');
      assert(bodies.filter(o=>o.planet).length===8,'planet count');
      assert(Math.abs(earth.world.distanceTo(systems.sun.world)-149600)<1e-5,'Earth orbit');
      assert(Math.abs(earth.world.distanceTo(systems.moon.world)-384.4)<1e-5,'Moon orbit');
      const gap=()=>systems.closest(pos).gap;
      assert(systems.closest(pos).body===earth,'map jump');
      const initial=gap(),spin=earth.sphere.rotation.y;
      step(12);assert(gap()<initial&&spin!==earth.sphere.rotation.y,'gravity and spin');
      step(210);
      assert(gap()>.54&&gap()<.6&&check.ground?.body===earth,'surface');
      renderer.render(check.ground.scene,cam);
      const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
      const feet=check.ground.feet.clone();
      key('KeyW',true);key('ShiftLeft',true);step(16);key('ShiftLeft',false);key('KeyW',false);
      assert(feet.distanceTo(check.ground.feet)>2&&feet.distanceTo(check.ground.feet)<=2.321,'walking limit');
      check.launch();const d0=gap();step(14);
      assert(check.anchor===earth&&Math.abs(gap()-d0)<.0001,'lost anchor');
      key('ShiftLeft',true);step(16);key('ShiftLeft',false);
      assert(gap()>d0+18,'escape');
      key('ShiftLeft',true);step(110);key('ShiftLeft',false);
      assert(gap()>earth.radius*3.5,'did not leave gravity field');
      const before=earth.world.clone();
      travel(0);travel(2);assert(earth.world.distanceTo(before)<1e-6,'orbit reset');
      jump('white');const d=gap();step(17);assert(gap()>d,'white hole');
      jump('black');const e=gap();step(17);assert(gap()<e,'black hole');
      for(const o of bodies){
        jump(o.id);step(1);
        assert(systems.closest(pos).body===o,'wrong arrival '+o.id);
        assert(label.visible&&label.position.distanceTo(cam.position)<1e-6,'signature centre drift');
        assert(label.geometry.parameters.radius>200&&label.geometry.parameters.radius<cam.far,'signature clipping');
      }
      const kinds=new Set();
      for(let i=1;i<=200;i++){
        const p=new THREE.Vector3(weather.span*i,0,0),cell=weather.sample(p);
        if(!cell.amount)continue;
        kinds.add(cell.kind);
        assert(weather.sample(p).kind===cell.kind,'unstable weather');
        p.x+=80;const edge=weather.sample(p).amount;
        assert(edge>0&&edge<1,'weather boundary');
      }
      assert(kinds.size===5,'missing weather');
      travel(0);
      const random=Math.random;
      try{
        Math.random=()=>.01;
        for(let i=0;i<12&&!bridge.found;i++){pos.z-=10;step(1)}
      }finally{Math.random=random}
      assert(bridge.found,'no bridge');
      const spot=bridge.location.clone();
      visit('qixi');step(44);
      assert(bridge.g.visible&&bridge.g.userData.fade.value===1,'invisible bridge');
      meet.interact();step(30);assert(meet.reading?.id==='qixi','qixi story');
      renderer.render(scene,cam);
      travel(4);step(5);visit('qixi');step(4);
      assert(bridge.location.equals(spot)&&scene.children.filter(o=>o===bridge.g).length===1,'bridge moved');
      travel(0);
      return [bodies.length,kinds.size];
    }""")
    print("PASS global map, distances, spin, gravity, landing, escape, signature, weather, bridge", result, flush=True)


def test_progress(p):
    click = lambda name: p.locator('[data-act="'+name+'"]').first.click()
    p.evaluate("""()=>{
      const {move,travel,jump,pos,vel,systems,label,cam}=check;
      const assert=(v,s)=>{if(!v)throw Error(s)};
      const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
      travel(0);
      const geo=label.geometry,ink=label.material.uniforms.ink.value;
      assert(geo.type==='SphereGeometry'&&geo.parameters.phiLength===2*Math.PI,'incomplete signature ring');
      assert(ink.wrapS===THREE.RepeatWrapping&&Number.isInteger(ink.repeat.x),'signature seam');
      const star=new THREE.Vector3().fromBufferAttribute(geo.attributes.position,Math.floor(geo.attributes.position.count/2));
      const relative=()=>star.clone().applyQuaternion(label.quaternion).add(label.position).sub(cam.position);
      const initial=relative(),facing=cam.quaternion.clone();
      config.sign=false;move(0);assert(!label.visible,'hidden signature');
      config.sign=true;move(0);assert(label.visible,'missing signature');
      config.speed='8';key('KeyW',true);key('ShiftLeft',true);
      for(let i=0;i<40;i++)move(.1);
      assert(vel.length()>29.9&&vel.length()<=29.97901,'free flight light speed');
      config.speed='1';key('KeyW',false);key('ShiftLeft',false);
      jump('sun');move(.1);
      assert(facing.angleTo(cam.quaternion)>.3,'turn not exercised');
      assert(initial.distanceTo(relative())<.0001,'signature should stay aligned with the stars');
      assert(!check.animals.update(pos,1,false,false,false,0).length,'wildlife at surface');
      jump('black');
      for(let i=0;i<300&&systems.closest(pos).body===systems.black;i++)move(.1);
      assert(systems.closest(pos).body===systems.white&&vel.length()>0,'horizon transfer');
      jump('mars');check.land();
      check.selectPlan('tree');move(.1);check.placeBuilding();
      assert(check.snapshot().buildings.mars.length===1,'Mars construction');
      jump('ocean');
    }""")
    click("land")
    click("build")
    click("plan-house")
    p.evaluate("()=>{for(let i=0;i<16;i++)check.move(.1)}")
    click("place")
    p.wait_for_function("check.snapshot().buildings.ocean.length===1")
    click("settings")
    p.locator('[data-key="avatar"]').select_option("peach")
    with p.expect_download() as download:
        click("export")
    data = download.value.path().read_bytes()
    p.keyboard.press("Escape")
    p.evaluate("check.travel(0)")
    click("settings")
    p.locator('[data-key="avatar"]').select_option("night")
    def load(content):
        p.locator("#loadJourney").set_input_files(dict(name="journey.json",mimeType="application/json",buffer=content))
    load(b'{"version":1}')
    p.wait_for_function("document.querySelector('#saveHint').textContent.includes('JSON')")
    assert p.evaluate("!check.ground&&config.avatar==='night'")
    load(data)
    p.wait_for_function("check.ground?.body.id==='ocean'&&!document.querySelector('#sheet').open")
    assert p.evaluate("""()=>{
      const state=check.snapshot();
      return state.buildings.mars.length===1&&state.buildings.ocean[0].type==='house'&&
         state.avatar==='peach'&&state.anchor==='ocean'&&state.bridge!==null;
    }""")
    click("build")
    click("undoBuild")
    assert p.evaluate("!check.snapshot().buildings.ocean.length")
    click("launch")
    p.evaluate("check.travel(0)")
    print("PASS light speed, spherical signature, black/white transit, construction, avatar, export/import", flush=True)


def test_course(p):
    result = p.evaluate("""()=>{
      const {meet,atlas,pos,cam,base,animals,scene,move,visit,travel,systems,renderer}=check;
      const assert=(v,s)=>{if(!v)throw Error(s)};
      const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
      const steps=(n=1,dt=.05)=>{for(let i=0;i<n;i++)move(dt)};
      const close=(a,b,eps=1e-6)=>a.distanceTo(b)<eps;
      const here=new SB.V(),m=new SB.T.Matrix4(),q=new SB.T.Quaternion(),scale=new SB.V();
      function rendered(a){
        if(a.node){
          a.node.getWorldPosition(here);
          a.node.getWorldQuaternion(q);
        }else{
          const schools=[];
          scene.traverse(o=>{if(o.isInstancedMesh&&o.geometry.hasAttribute('phase'))schools.push(o)});
          if(a.tiny){
            const [k,i]=a.id.slice(5).split('-').map(Number);
            const school=[schools[0],schools[3],schools[1],schools[2]][k];
            school.updateWorldMatrix(true,false);
            school.getMatrixAt(i,m);m.premultiply(school.matrixWorld).decompose(here,q,scale);
          }else{
            const body=schools[0].parent.children[+(a.id==='calf')];
            body.getWorldPosition(here);
            body.getWorldQuaternion(q);
          }
        }
        assert(close(here.add(base),a.world,.0002),'render mismatch '+a.id);
        assert(Math.abs(q.dot(a.q))>.99999,'orientation mismatch '+a.id);
      }
      function exercise(a){
        assert(meet.mount===a,'cannot board '+a.id);
        assert(!meet.helm.manual,'wrong mode');
        const other=animals.targets.find(b=>b!==a).world.clone();
        const start=a.world.clone(),fwd=a.forward.clone();
        config.animal='0';
        meet.helm.mode(true,false);move(0);
        assert(close(a.world,start),'teleport on takeoff '+a.id);
        steps(10);
        const dist=a.world.clone().sub(start);
        assert(dist.length()>2&&dist.normalize().dot(fwd)>.95,'no forward flight '+a.id);
        key('KeyD',true);key('KeyE',true);steps(12);key('KeyD',false);key('KeyE',false);
        assert(a.world.y>start.y+1.2&&a.forward.y>.8,'no ascent '+a.id);
        assert(a.forward.dot(fwd)<.67,'did not turn '+a.id);
        rendered(a);
        steps(11);
        assert(Math.abs(a.forward.y)<.04,'no return to level');
        assert(close(animals.targets.find(b=>b!==a).world,other),'moved rest of school');
        const altitude=a.world.y;
        key('KeyQ',true);steps(9);key('KeyQ',false);
        assert(a.world.y<altitude-.7,'no descent '+a.id);
        meet.another();steps(2);
        assert(meet.seat&&meet.helm.manual,'camera changed mode');
        meet.helm.brake();steps(10);
        const stopped=a.world.clone();steps(6);
        assert(close(stopped,a.world)&&!a.course.speed,'drift while hovering '+a.id);
        meet.helm.brake();steps(9);
        assert(a.world.distanceTo(stopped)>1,'cannot resume');
        const leave=a.world.clone(),dir=a.forward.clone();
        meet.helm.mode(false,true);move(0);
        assert(close(leave,a.world)&&close(dir,a.forward,.0001),'handoff jumped '+a.id);
        config.animal='1';steps(4);
        assert(a.world.distanceTo(leave)>.001&&a.world.distanceTo(leave)<1.5,'lost follow '+a.id);
        rendered(a);
        meet.helm.mode(true,true);steps(3);
        const final=a.world.clone();
        meet.stop();move(0);
        assert(!meet.occupied()&&close(final,a.world),'dismount jump '+a.id);
        meet.manual();pos.copy(a.point);move(0);
        meet.interact();steps();
        assert(meet.mount===a&&meet.helm.manual,'remount '+a.id);
        meet.helm.mode(false,false);
        meet.stop();meet.manual();
      }
      const ids=Object.keys(SB.wild);
      for(const id of ids){
        visit(id);
        const a=meet.focus;meet.interact();
        for(let i=0;i<56&&!meet.mount;i++)steps();
        exercise(a);
      }
      const group=[0,1,2,35,57,131];
      for(const index of group){
        travel(0);steps(1);
        const a=animals.targets[index];pos.copy(a.point);move(0);
        meet.interact();exercise(a);
      }
      travel(0);assert(!animals.targets.some(a=>a.course),'course leaked across warp');
      visit('peng');meet.interact();steps(50);meet.helm.mode(true,false);
      const a=meet.mount;
      key('KeyW',true);steps(50);key('KeyW',false);
      assert(meet.helm.throttle===30&&a.course.speed>29,'speed limit');
      const before=a.world.clone();key('ShiftLeft',true);steps(60);
      assert(a.world.distanceTo(before)>85&&a.course.speed<=SB.lightSpeed,'boost limit');
      assert(pos.distanceTo(base)<44,'floating origin');
      rendered(a);key('ShiftLeft',false);
      key('KeyS',true);steps(54);key('KeyS',false);
      assert(meet.helm.throttle===0&&!a.course.speed,'zero throttle');
      const body=systems.items.find(b=>b.g.visible),probe=body.world.clone();
      systems.guard(probe,null,2);
      assert(probe.distanceTo(body.world)>=body.radius+2,'no mount clearance');
      const dial=document.getElementById('throttle');dial.value='8';dial.dispatchEvent(new Event('input'));
      meet.helm.mode(false,false);meet.stop();
      travel(0);renderer.render(scene,cam);
      assert(renderer.getContext().getError()===0,'WebGL error');
      return [ids.length,group.length];
    }""")
    print("PASS steering, actual model poses, hover, follow handoff, dismount, remount, long flight", result, flush=True)


def test_flight_controls(p, touch):
    click = lambda act: p.locator('[data-act="'+act+'"]').first.click()
    p.evaluate("""()=>{
        check.visit('azure');check.meet.interact();
        for(let i=0;i<50&&!check.meet.mount;i++)check.move(.06);
    }""")
    assert p.locator("#riding").is_visible()
    assert p.locator("[data-act=follow]").get_attribute("aria-pressed") == "true"
    assert p.locator("#power").is_hidden()
    click("pilot")
    p.wait_for_function("check.meet.helm.manual && +document.querySelector('#velocity').textContent>1")
    assert p.evaluate("""()=>{
      const boxes=['.logo','nav','#riding','#meet','#joy','#power','#location','.places'].map(s=>
        document.querySelector(s).getBoundingClientRect()).filter(r=>r.width&&r.height);
      return boxes.every((r,i)=>r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
        boxes.slice(i+1).every(b=>Math.max(r.left,b.left)>=Math.min(r.right,b.right)||
          Math.max(r.top,b.top)>=Math.min(r.bottom,b.bottom)));
    }"""), "control overlap"
    if touch:
        session = p.context.new_cdp_session(p)
        def send(kind, *points):
            session.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": list(points)})
        def thumb(target, x, y, ident):
            rect = p.locator(target).bounding_box()
            return {"x": rect["x"]+x*rect["width"], "y": rect["y"]+y*rect["height"], "id": ident}
        stick = thumb("#joy", .5, .5, 1)
        meter = thumb("#throttle", .5, .7, 2)
        send("touchStart", stick)
        send("touchStart", stick, meter)
        stick = thumb("#joy", .82, .2, 1)
        meter = thumb("#throttle", .5, .22, 2)
        send("touchMove", stick, meter)
        p.wait_for_function("check.meet.mount.forward.y>.39 && check.meet.helm.throttle>=23")
        assert p.evaluate("check.meet.mount.course.speed>2")
        send("touchEnd")
        p.wait_for_function("Math.abs(check.meet.mount.forward.y)<.03")
        assert p.locator("#joy i").evaluate("e=>!e.style.transform")
        send("touchStart", stick)
        send("touchCancel")
        assert p.locator("#joy i").evaluate("e=>!e.style.transform")
        session.detach()
    else:
        p.keyboard.down("e")
        p.wait_for_function("check.meet.mount.forward.y>.55")
        p.keyboard.up("e")
        p.keyboard.down("s")
        p.wait_for_function("check.meet.helm.throttle<6")
        p.keyboard.up("s")
        p.keyboard.down("w")
        p.wait_for_function("check.meet.helm.throttle>8")
        p.keyboard.up("w")
        p.keyboard.press("c")
    click("brake")
    p.wait_for_function("check.meet.mount.course.speed===0")
    assert p.locator("#brake span").inner_text() == "继续"
    p.keyboard.press("Space")
    p.wait_for_function("check.meet.mount.course.speed>0")
    click("view")
    assert p.evaluate("check.meet.seat&&check.meet.helm.manual")
    p.keyboard.press("r")
    assert p.evaluate("check.meet.seat&&!check.meet.helm.manual")
    assert p.locator("#joy").is_hidden()
    assert p.locator("#power").is_hidden()
    p.keyboard.press("r")
    assert p.evaluate("check.meet.seat&&check.meet.helm.manual")
    p.keyboard.press("m")
    before = p.evaluate("check.meet.mount.world.toArray()")
    p.wait_for_function("document.querySelector('#sheet').open")
    assert p.evaluate("check.meet.mount.world.toArray()") == before
    p.keyboard.press("Escape")
    p.wait_for_function("!document.querySelector('#sheet').open")
    click("meet")
    assert p.locator("#riding").is_hidden()
    assert p.evaluate("!check.meet.occupied()")
    saved = p.evaluate("config.rideSpeed")
    p.reload()
    p.locator("#loading").wait_for(state="hidden")
    p.evaluate("""()=>{
      check.visit('bird');check.meet.interact();
      for(let i=0;i<50&&!check.meet.mount;i++)check.move(.06);
    }""")
    assert p.evaluate("check.meet.helm.manual && config.rideMode==='free'")
    assert p.locator("#throttle").input_value() == saved
    click("follow")
    click("meet")
    print("PASS two-thumb steering and speed" if touch else "PASS keyboard steering and speed",
          "mode persistence, viewport", p.viewport_size, flush=True)


def test_view(p):
    def click(action):
        p.locator('[data-act="'+action+'"]').first.click()
    p.keyboard.press("m")
    assert p.locator(".postcard").count() == 9
    assert p.locator('.starmap').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    click("tab-wild")
    assert p.locator(".postcard").count() == 15
    click("visit-azure")
    p.keyboard.press("f")
    p.wait_for_function("check.meet.mount?.id==='azure'")
    p.keyboard.press("v")
    p.wait_for_function("check.meet.seat")
    p.keyboard.press("Escape")
    assert p.evaluate("!check.meet.mount")
    click("places")
    click("tab-myth")
    assert p.locator(".postcard").count() == 6
    click("visit-wugang")
    click("meet")
    p.wait_for_function("check.meet.reading?.id==='wugang'")
    click("continue")
    click("continue")
    click("continue")
    p.wait_for_function("check.meet.reading?.id==='rabbit'")
    assert p.locator("#legend").evaluate("""e=>{
      const r=e.getBoundingClientRect();
      return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight&&r.top>=0;
    }""")
    click("stop")
    click("settings")
    for key, value in (("animal", "0"), ("people", "2.5"), ("speed", "3.25")):
        p.locator("#"+key).evaluate("""(e,v)=>{e.value=v;
            for(const name of ['input','change'])e.dispatchEvent(new Event(name,{bubbles:true}));
        }""", value)
    p.locator(".sheet-actions [data-act=close]").click()
    p.reload()
    p.locator("#loading").wait_for(state="hidden")
    assert p.evaluate("[config.animal,config.people,config.speed]") == ["0", "2.5", "3.25"]
    click("settings")
    click("resetSpeed")
    assert p.evaluate("[config.animal,config.people,config.speed]") == ["1", "1", "1"]
    print("PASS controls, speed persistence and layout", p.viewport_size, flush=True)


if __name__ == "__main__":
    with sync_playwright() as api:
        browser = api.chromium.launch(channel=os.environ.get("STARBLOOM_BROWSER", "chrome"), headless=True,
                                      args=["--enable-unsafe-swiftshader", "--disable-background-networking"])
        for w, h in [(1170, 721), (390, 844), (754, 370)]:
            page = open_scene(browser, w, h)
            if w >= 1000:
                test_universe(page)
                test_progress(page)
                test_math(page)
                test_course(page)
            test_flight_controls(page, w < 900)
            test_view(page)
            page.close()
        browser.close()
    assert not errors, errors
