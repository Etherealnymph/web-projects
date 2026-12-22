"""Local Chrome regression checks for the city and handscrolls. No server required."""
from pathlib import Path
from mimetypes import guess_type
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
origin = 'https://virworld.invalid/'
errors = []
checks = {
    'main.js': """
    window.runGeometryChecks=()=>{
      const check=(value,reason)=>{if(!value)throw Error(reason)};
      const clear=(x,z)=>!world.blocked(x,z,.36,world.floorAt(x,z));
      check(!clear(0,0)&&!clear(-77,80)&&!clear(-96,103),'river, post and stall');
      check(!clear(31,58+8.2)&&!clear(-31,58-8.2),'bridge pylons');
      check(!clear(58,-329),'lamp post');
      for(let x=-82;x<=82;x+=.25)check(clear(x,bridge),'bridge access '+x);
      changeMode('walk');
      check(!walkable(-91,61.9,.15),'parked car');
      enterCar(cars[0]);check(mode==='drive','enter car');
      changeMode('walk');check(mode==='walk'&&walkable(player.x,player.z,player.y),'leave car');
      changeMode('fly');player.set(-77,12,80);
      keys.add('KeyQ');for(let i=0;i<30;i++)move(.045);keys.clear();
      check(!blocked(player.x,player.z,.7,player.y),'descent through roof');
      changeMode('walk');
      check(walkable(player.x,player.z,player.y),'landing on a building');
      player.set(-80,.09,bridge);yaw=-Math.PI/2;
      keys.add('KeyW');keys.add('ShiftLeft');
      updateCamera(.04);const start=camera.position.clone();
      for(let i=0;i<440;i++){move(.04);updateCamera(.04)}
      keys.clear();
      check(player.x>65&&camera.position.distanceTo(start)>130,'crossing with camera');
      const lane=traffic[0];player.set(-295,.09,lane.lane);
      for(let i=0;i<300;i++)advanceTraffic(.04);
      check(lane.model.position.x<player.x-2.8&&!nearCar(player.x,player.z,.4),'yield to pedestrians');
      player.set(-295,.09,60);
      for(let i=0;i<80;i++)advanceTraffic(.04);
      check(lane.model.position.x>-290,'resume traffic');
      return 'city';
    };
    """,
    'paintings.js': """
    window.runGeometryChecks=()=>{
      const check=(value,reason)=>{if(!value)throw Error(reason)};
      for(const id of ['jiangshan','fuchun','luoshen','qingming']){
        selectScroll(id,false);
        const {crossing:z}=config,x=riverCenter(config,z);
        check(!canWalk(x,z+3.45,groundAt(config,x,z+3.45)),id+' railing');
        if(id!=='qingming'){
          check(canWalk(x,z,groundAt(config,x,z)),id+' blocked deck');
          for(const o of world.solids)check(!canWalk(o.x,o.z,.16),id+' solid');
        }
        for(const dock of world.docks){
          check(world.boatBlocked(dock.bankX,dock.z),id+' pier');
          check(placeNear(dock.x,dock.z),id+' access');
        }
        if(id==='jiangshan'){
          check(world.boatBlocked(x,z+2.8),'bridge footing');
          mode='boat';player.set(x,-.18,z+6);boatYaw=0;boatVelocity=6;
          keys.add('KeyW');for(let i=0;i<20;i++)move(.04);keys.clear();
          check(player.z>z+3,'boat crossed pier');
        }
      }
      return 'four scrolls';
    };
    """
}

def serve(route):
    url=route.request.url
    if not url.startswith(origin):
        return route.abort()
    name=url[len(origin):].split('?')[0]
    path=(root/name).resolve()
    if root not in path.parents or not path.is_file():
        return route.fulfill(status=404)
    mime='text/javascript' if path.suffix=='.js' else guess_type(name)[0]
    route.fulfill(content_type=mime,body=path.read_bytes()+checks.get(name,'').encode())

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':980,'height':620})
        page.route('**/*',serve)
        page.on('pageerror',lambda e:errors.append(str(e)))
        for path in ['index.html','paintings.html']:
            page.goto(origin+path)
            page.wait_for_function("!!window.runGeometryChecks || !document.querySelector('#fatal').hidden")
            print('PASS',page.evaluate('runGeometryChecks()'),flush=True)
        browser.close()
    assert not errors,errors
