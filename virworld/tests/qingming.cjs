// Local browser regression test. The app itself does not depend on Playwright.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright-core');
const {once}=require('node:events');
const path=require('node:path');

async function check(){
  const server=spawn(process.execPath,['serve.mjs','0'],{cwd:path.resolve(__dirname,'..'),windowsHide:true});
  let browser;
  try{
    const [data]=await once(server.stdout,'data');
    const url=data.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
    const page=await browser.newPage({viewport:{width:960,height:600}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
    // Only the local test page receives these hooks.
    await page.route('**/scroll-life.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:(await response.text()).replace('  update(0);',`
        update(0);
        window.inspectWalkers=()=>groundWalkers.filter(w=>w.active).map(w=>w.position);
        window.stepCrowd=avoidCrowd;
        window.checkBridge=()=>{
          const riders=groundWalkers.filter(w=>w.path==='bridge').map(w=>w.position);
          if(riders.length!==74)throw Error('Bridge population changed');
          const sample=[];
          // Eight 10 s intervals used to be enough to freeze both streams.
          // Run for longer than a full loop, including two occupied lanes.
          for(let interval=0;interval<16;interval++){
            const z=interval<4?null:interval<8?1.14:interval<12?-1.1:interval<15?1.24:null;
            let visitor;
            if(z!==null){
              const stopX=bridgeCenter+(interval>=12?30:0);
              for(let k=0;k<50;k++){
                const x=stopX+(k%2?1:-1)*Math.ceil(k/2)*.08;
                const y=space.locate(x,z,.32);
                if(y!==null){visitor={x,y,z};break;}
              }
              if(!visitor)throw Error('Could not stand on bridge');
            }
            let east=0,west=0;
            const bank=groundWalkers.filter(w=>w.active&&w.path==='bank'&&Math.abs(w.position.z)<32)
              .map(w=>({p:w.position,x:w.position.x,z:w.position.z}));
            const approaches=groundWalkers.filter(w=>w.active&&w.path==='approach')
              .map(w=>({p:w.position,x:w.position.x,z:w.position.z}));
            const starts=riders.map(p=>({...p}));
            const last=riders.map(p=>p.x);
            for(let i=0;i<125;i++){
              avoidCrowd(.08,visitor);
              for(let k=0;k<riders.length;k++){
                const p=riders[k];
                if(last[k]<bridgeCenter&&p.x>=bridgeCenter)east++;
                if(last[k]>=bridgeCenter&&p.x<bridgeCenter)west++;
                if(Math.abs(last[k]-p.x)>.25)throw Error('Bridge teleport');
                last[k]=p.x;
                if(visitor&&Math.hypot(p.x-visitor.x,p.z-visitor.z)<p.radius+.32-1e-8)throw Error('Visitor collision');
                if(i%5)continue;
                for(let j=0;j<k;j++){
                  const q=riders[j];
                  if((p.x-q.x)**2+(p.z-q.z)**2<(p.radius+q.radius)**2-1e-9)throw Error('Bridge collision');
                }
              }
            }
            const moving=riders.filter((p,i)=>Math.hypot(p.x-starts[i].x,p.z-starts[i].z)>1).length;
            const movingBank=bank.filter(({p,x,z})=>Math.hypot(p.x-x,p.z-z)>1).length;
            const movingStreet=approaches.filter(({p,x,z})=>Math.hypot(p.x-x,p.z-z)>1).length;
            if(approaches.length!==80||movingStreet<approaches.length*.72)throw Error('Bridge approaches '+movingStreet+'/'+approaches.length);
            if(east<3||west<3||moving<70||movingBank<bank.length*.80)
              throw Error('Blocked bridge '+JSON.stringify({interval,east,west,moving,movingBank,bank:bank.length}));
            sample.push({east,west,moving,movingBank,movingStreet,nearby:bank.length});
          }
          return sample;
        };
      `)});
    });
    await page.route('**/paintings.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        window.censusCheck=()=>({people:world.census.people,boats:world.census.boats,
          buildings:world.buildingCount,trees:world.treeCount,shops:world.shops,stats:world.districtCounts()});
        window.timing=async id=>{
          const p=world.guide.find(g=>g.id===id);
          if(id==='overview')document.querySelector('#panorama').click();
          else {
            visitSpot(p);
            if(id==='bridge'){placeNear(p.x-12,1);yaw=-1.57;pitch=.05;}
            if(id==='fields'){yaw=0;pitch=-.08;}
            if(id==='inn'){placeNear(p.x-10,p.z+3.8);yaw=-1.22;pitch=-.08;}
            snap=true;
          }
          const samples=[];let previous;
          for(let i=0;i<16;i++){
            await new Promise(requestAnimationFrame);
            const now=performance.now();
            if(i>=4)samples.push(now-previous);
            previous=now;
          }
          samples.sort((a,b)=>a-b);
          const {calls,triangles}=renderer.info.render;
          return {id,calls,triangles,medianMs:Math.round((samples[5]+samples[6])*5)/10,p90Ms:Math.round(samples[10])};
        };
        window.checkScene=()=>{
          const gate=world.guide.find(g=>g.id==='gatehouse');
          for(let z=-7;z<=7;z+=.25){
            if(world.solids.some(o=>Math.abs(o.x-gate.x)<o.w/2+.32&&Math.abs(o.z-gate.z-z)<o.d/2+.32))throw Error('Gate blocked');
          }
          const bridge=world.guide.find(g=>g.id==='bridge');
          const visitor={x:bridge.x,y:bridge.y,z:bridge.z};
          const people=inspectWalkers();
          for(let step=0;step<600;step++){
            stepCrowd(.04,visitor);
            if(step%10)continue;
            for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){
              const a=people[i],b=people[j];
              if(Math.abs(a.y-b.y)>1.60)continue;
              if((a.x-b.x)**2+(a.z-b.z)**2<(a.radius+b.radius)**2-1e-9)throw Error('Overlapping walkers');
            }
          }
          const ship=world.scene.getObjectByName('汴河货船 1'),start=ship.position.z;
          const boat={x:ship.position.x,z:start-7};
          for(let i=1;i<=20;i++)world.animate(clock+i*.05,false,boat);
          if(ship.position.z!==start)throw Error('Traffic failed to yield');
          for(let i=21;i<=370;i++)world.animate(clock+i*.05);
          if(ship.position.z>=Math.min(0,start-5))throw Error('Traffic failed to resume');
          return people.length;
        };
      `});
    });
    await page.goto(url+'paintings.html?scroll=qingming',{timeout:90000});
    await page.waitForFunction(()=>!!window.censusCheck);
    const info=await page.evaluate(()=>censusCheck());
    console.log(info);
    assert.deepEqual([info.people,info.boats,info.buildings,info.shops,info.trees],[1218,29,1012,282,397]);
    for(const key of ['people','buildings','trees'])assert.equal(info.stats.reduce((s,d)=>s+d[key],0),info[key]);
    for(const id of ['overview','fields','bridge','inn'])console.log(await page.evaluate(id=>timing(id),id));
    const traffic=await page.evaluate(()=>checkBridge());
    console.log('Minimum per 10 seconds',Object.fromEntries(['east','west','moving','movingStreet'].map(key=>[key,Math.min(...traffic.map(s=>s[key]))])));
    await page.keyboard.press('f');
    assert.equal(await page.locator('#search').inputValue(),'');
    assert.equal(await page.locator('.landmark').count(),7);
    await page.locator('#densityToggle').click();
    assert.equal(await page.evaluate(()=>censusCheck().people),814);
    assert.equal(await page.evaluate(()=>inspectWalkers().length),730);
    await page.locator('#densityToggle').click();
    assert.equal(await page.evaluate(()=>checkScene()),1134);
    await page.locator('.landmark').filter({hasText:'赵太丞家'}).getByRole('button',{name:'到访'}).click();
    await page.keyboard.press('o');
    await page.locator('#originalDialog[open]').waitFor();
    await page.locator('#artClose').click();
    for(const id of ['jiangshan','fuchun','luoshen','qingming']){
      await page.locator('[data-scroll="'+id+'"]').click();
      await page.evaluate(()=>new Promise(requestAnimationFrame));
    }
    assert.deepEqual(errors,[]);
    console.log('Passed counts, bridge throughput, density switching, spacing, gate, vessel, viewer and world switching checks.');
  }finally{
    server.kill();
    await browser?.close();
  }
}
check().catch(e=>{console.error(e);process.exitCode=1});
