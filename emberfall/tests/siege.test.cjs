const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../campaign.js');
require('../wilds.js');

test('All four attacks climb before the breach, trade visible fire and drive only through open gates',()=>{
  const world=new E.Wilds();
  for(let i=0;i<4;i++){
    const g=world.battle(0),a=g.army,f=a.fronts[i];
    Object.assign(g.p,E.gatePoint(i,0,-32));
    g.updateHeight();
    const guards=a.companies.filter(c=>c.gate===i&&c.onWall);
    assert.equal(guards.length,2);
    for(const c of guards)for(let j=0;j<c.slots.length;j++){
      const p=a.position(c,j),d=E.edge(p.x,p.z);
      assert.ok(d>=-7.27&&d<=2.75);
      assert.equal(p.y,d<-2.17?10.3:9.75);
    }
    const observed=new Set();
    g.order();
    for(let k=0;k<108;k++){
      g.time+=.267;
      a.tick(g,.267);
      const open=g.map.state.open[i];
      for(const e of g.events)if(e.volley){
        assert.equal(g.map.ray(e.a,e.b),1);
        if(e.side<0&&e.a.y>10&&e.b.y<6)observed.add(open?'defend':'down');
        if(e.side>0&&e.b.y>10&&e.a.y<6)observed.add('up');
      }
      g.events.length=0;
      a.members(f,82,(c,j,x,z,pos)=>{
        if(c.side<0)return;
        const d=E.edge(x,z);
        if(pos.action==='climb'){
          assert.ok(d>=3&&pos.y>=0&&pos.y<9.75);
          if(!open)observed.add('climb');
        }
        if(pos.action==='hold'){
          assert.equal(pos.y,10.3);observed.add('top');
        }
        if(pos.y!==undefined)return;
        assert.ok(open||d>2.9);
        if(Math.abs(d)<2.55){
          assert.ok(Math.abs(i%2?z+E.half:x)<5);
          observed.add('enter');
        }
      });
      for(const c of a.companies){
        if(c.side<0||!c.kind||c.gate!==i||!c.n||E.distance(f,c)>76)continue;
        const v=a.vehicle(c,g.map);
        assert.ok(v,'vehicle has an unobstructed lane');
        const edge=E.edge(v.x,v.z);
        assert.ok(open||edge>5.8);
        if(Math.abs(edge)<2.55){
          assert.ok(Math.abs(i%2?v.z+E.half:v.x)<3.2);
          observed.add('drive');
        }
      }
    }
    assert.deepEqual(observed,new Set(['climb','top','enter','drive','up','down','defend']));
  }
});

test('The interior stone steps connect the street and wall walk in both directions without E',()=>{
  const world=new E.Wilds();
  for(let i=0;i<4;i++){
    const g=world.battle(25),p=g.p;
    Object.assign(p,E.gatePoint(i,-7,9),{yaw:-(i+1)*Math.PI/2});
    g.updateHeight();
    function walk(n,forward,right){
      for(let k=0;k<n;k++){
        const y=p.y;
        g.move(1/30,{forward,right});
        assert.ok(Math.abs(p.y-y)<.3,'no height jumps');
      }
    }
    walk(117,1,0);
    assert.ok(E.stair(p.x,p.z).top);
    walk(24,0,-1);
    assert.ok(p.wall);
    assert.equal(p.y,E.fort.walk+p.eye);
    walk(19,0,1);
    assert.ok(!p.wall);
    walk(120,-1,0);
    assert.ok(!E.stair(p.x,p.z));
    assert.equal(p.y,g.map.height(p.x,p.z)+p.eye);
  }
});

test('All city templates leave clearance for the hull and both infantry files',()=>{
  for(let id=0;id<E.campaigns.length;id++){
    const m=E.terrain(id);
    m.state.open[0]=true;
    for(const o of [...m.houses,...m.towers])
      assert.ok(Math.abs(o.x)-(o.w||9)/2>4,'building obstructs the gate in '+id);
    for(let z=-79;z<=79;z++){
      assert.ok(m.clear(0,z,0,4.3,3.25),'blocked approach in '+id+' at '+z);
    }
  }
});

test('A foot soldier can board either raised ladder at every gate before the doors open',()=>{
  const world=new E.Wilds();
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const g=world.battle(0),p=g.p,f=g.army.fronts[i];
    g.order();
    Object.assign(p,E.gatePoint(i,side*E.fort.ladder,-5.7));
    g.updateHeight();
    assert.equal(E.use(g),false);
    f.assault=E.fort.readyAt;
    assert.ok(g.changeMode(5));
    assert.equal(E.use(g),false);
    assert.ok(g.changeMode(0));
    assert.equal(E.interaction(g),'攀登云梯');
    assert.ok(E.use(g));
    assert.ok(!g.changeMode(5));
    for(let frame=0;frame<226;frame++){
      const y=p.y;
      g.move(1/30,{});
      assert.ok(p.y>=y-.001&&p.y-y<.16);
      if(E.edge(p.x,p.z)<2.55)assert.ok(p.y-p.eye>=E.fort.cap-.001);
    }
    assert.ok(p.wall&&!p.wall.climb);
    assert.ok(!g.map.state.open[i]);
    assert.ok(Math.abs(E.edge(p.x,p.z)+5.9)<.01);
    assert.equal(p.y,p.eye+E.fort.walk);
  }
});
