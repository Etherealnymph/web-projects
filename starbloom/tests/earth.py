"""Run with python starbloom/tests/earth.py. All model files come from local storage."""
from journey import open_scene, errors, sync_playwright, os


def districts(p):
    result = p.evaluate("""()=>{
      check.jump('ocean');check.land();
      const list=SB.earthPlaces;
      if(SB.earthIndex.size!==512||list.length!==512)throw Error('catalogue');
      let count=0;
      for(const area of list){
        if(area.profile==null)continue;
        const map=SB.excursion(check.ground.body,area),{x,z}=map.feet;
        if(!map.clear(x,z,.28))throw Error('blocked spawn '+area.id);
        map.scene.traverse(o=>{
          if(!o.geometry)return;
          o.geometry.computeBoundingSphere();
          if(!Number.isFinite(o.geometry.boundingSphere.radius))throw Error('geometry '+area.id);
        });
        map.dispose();count++;
      }
      return count;
    }""")
    assert result == 503
    print('PASS all 493 regional districts and 10 mini worlds, geometry and spawns', flush=True)


def travel(p):
    p.keyboard.press("t")
    p.locator('#earthSearch').fill('苏州市')
    assert p.locator('#ports button').count() == 1
    p.locator('#ports button').click()
    p.evaluate("""()=>{
      const {port,cam,move,toggleFight,fire,snapshot,loadSnapshot}=check;
      const assert=(v,s)=>{if(!v)throw Error(s)};
      function walk(n){
        const g=check.ground;
        for(let i=0;i<n;i++){
          g.walk(cam,0,1,g.yaw,0,.1);
          assert(g.speed<=1.45001,'speed');
        }
      }
      let g=check.ground;
      assert(g.area.id==='city1'&&!g.clear(6,-8),'Suzhou canal');
      walk(220);
      assert(g.feet.z< -17,'arch bridge impassable');
      port('bay');g=check.ground;
      assert(!g.clear(0,0)&&!g.clear(-77,80),'river/post office');
      walk(1030);assert(g.feet.x>58,'bay bridge blocked '+g.feet.x);
      port('forbidden');g=check.ground;
      walk(170);assert(g.feet.z> -4.5,'palace wall');
      port('home');g=check.ground;
      toggleFight();
      for(let i=0;i<140&&!snapshot().cleared.length;i++){
        move(.1);cam.updateMatrixWorld();
        const crystal=g.scene.children.at(-1)?.children[0];
        if(!crystal)continue;
        const xy=crystal.position.clone().project(cam);
        fire(xy.x,xy.y);
      }
      assert(snapshot().cleared.includes('home'),'challenge');
      for(const area of SB.earthPlaces.filter(p=>p.track!=null||p.scroll)){
        port(area.id);g=check.ground;
        for(const stop of g.stops)assert(g.relocate(stop),'inaccessible '+stop.name);
        const before=g.feet.clone();
        for(let j=0;j<22;j++){
          g.walk(cam,0,1,g.yaw,0,.1);
          assert(g.speed<=(area.scroll?1.45001:6.00001),'cruise speed');
        }
        if(area.track!=null)assert(g.feet.distanceTo(before)>6,'stalled');
        g.reflect?.(check.renderer,cam);check.renderer.render(g.scene,cam);
      }
      const state=JSON.stringify(snapshot()),last=check.ground.feet.clone();
      port('home');loadSnapshot(state);
      assert(check.ground.area.id==='tide2'&&check.ground.feet.distanceTo(last)<.01,'port restore');
      assert(snapshot().cleared.includes('home'),'challenge memory');
      check.launch();assert(cam.far===400,'camera clipping after launch');
    }""")
    print('PASS bridges, palace wall, 4 scrolls, 3 waterways, combat and saved return', flush=True)


def construction(p):
    p.evaluate("""()=>{
      const assert=(v,s)=>{if(!v)throw Error(s)};
      const {jump,land,snapshot,loadSnapshot,cam}=check;
      jump('mars');land();
      const g=check.ground;
      function build(type){
        g.select(type);const error=g.place(0);assert(!error,error);
        g.select('');
      }
      build('river');
      assert(!g.clear(0,6,.26),'walk on water');
      build('bridge');
      assert(g.clear(0,6,.26)&&!g.clear(2,6,.26),'bridge rails');
      for(let i=0;i<42;i++)g.walk(cam,0,1,0,0,.1);
      assert(g.feet.z<6.1&&!g.undo(),'delete underfoot');
      for(let i=0;i<40;i++)g.walk(cam,0,1,0,0,.1);
      assert(g.feet.z<1,'bridge blocked');
      build('road');
      const state=snapshot();
      loadSnapshot(JSON.stringify(state));
      assert(check.ground.clear(0,6,.26)&&!check.ground.clear(2,6,.26),'rebuilt bridge');
      const bad=snapshot();
      bad.buildings.mars=structuredClone(bad.buildings.mars);bad.buildings.mars[0].x+=1;
      let failed=false;
      try{loadSnapshot(JSON.stringify(bad))}catch{failed=true}
      assert(failed,'accepted broken tile');
      check.launch();
      for(const [kind,z] of [['river',18],['house',21]]){
        jump('mars');land();
        const plot=check.ground;
        while(plot.undo()){}
        assert(plot.restore([0,0,z]),'setup failed');
        plot.select(kind);
        assert(!plot.place(0)&&!plot.clear(0,12),'landing point should be blocked by '+kind);
        plot.select('');
        check.launch();land();
        const testExit=()=>{
          const map=check.ground,start=map.feet.clone();
          assert(map.clear(start.x,start.z),'landed inside '+kind);
          for(let i=0;i<3;i++)map.walk(cam,0,1,0,0,.1);
          assert(map.feet.distanceTo(start)>.4,'stuck after landing near '+kind);
        };
        testExit();
        const blocked=snapshot();
        blocked.ground.feet=[0,0,12];
        loadSnapshot(JSON.stringify(blocked));
        testExit();
        check.launch();
      }
    }""")
    print('PASS canal collision, bridge, road, construction save, validation and obstructed landings', flush=True)


if __name__ == '__main__':
    with sync_playwright() as api:
        browser = api.chromium.launch(channel=os.environ.get('STARBLOOM_BROWSER', 'chrome'), headless=True,
                                      args=['--enable-unsafe-swiftshader', '--disable-background-networking'])
        page = open_scene(browser, 1060, 690)
        districts(page)
        travel(page)
        construction(page)
        browser.close()
    assert not errors, errors
