// A second, fixed-FOV scene keeps the sight and physical gun barrels aligned when boosting.
(function(root){
  'use strict';
  const T=THREE,{V}=RW,{Kit}=Fleet;
  const steel=0x425269,light=0x8d9eaf,black=0x0d1623,graphite=0x192538;
  const cobalt=0x164d71,white=0xd3dde3,amber=0xff9749,cyan=0x48dfff;
  function barrel(side){
    const k=new Kit(),s=side,coord=(x,y,z)=>[s*x,y,z];
    // Aligned with the boresight; parallel guides converge at the end of the cradle.
    const base=V(1.03*s,-.615,-1.23),tip=V(2.04*s,-.838,-3.62);
    const point=(t,x=0,y=0)=>base.clone().lerp(tip,t).add(V(s*x,y,0)).toArray();
    const pipe=(col,t0,t1,r,r1=r,x=0,y=0,lit=false)=>k.tube(col,point(t0,x,y),point(t1,x,y),r,r1,12,lit);
    pipe(black,0,.98,.314,.135);
    pipe(steel,.38,.755,.232,.202);
    pipe(black,.465,.87,.195,.149);
    for(let i=0;i<9;i++)pipe(i%3===0?light:graphite,.512+i*.03,.526+i*.03,.207-i*.004);
    pipe(steel,.766,.837,.206,.193);
    pipe(cyan,.835,.852,.19,.191,0,0,true);
    pipe(black,.852,.965,.19,.158);
    pipe(steel,.942,.984,.189,.162);
    pipe(black,.986,1,.16,.16);
    for(const x of [-.128,.128]){
      pipe(light,.324,.78,.044,.029,x,.114);
      pipe(cobalt,.285,.573,.054,.054,x,.12);
      pipe(cyan,.391,.54,.021,.021,x,.174,true);
    }
    k.box(black,1.214*s,-.587,-1.71,.623,.526,1.46,-.091,.407*s);
    k.box(steel,1.305*s,-.57,-1.84,.68,.462,1.24,-.09,.407*s);
    k.box(black,1.28*s,-.363,-1.714,.47,.125,1.18,-.089,.407*s);
    k.box(white,1.327*s,-.339,-1.883,.425,.113,.91,-.09,.407*s);
    k.box(cobalt,1.208*s,-.298,-1.57,.443,.115,.31,-.09,.407*s);
    k.box(graphite,1.29*s,-.266,-1.757,.207,.105,1.19,-.089,.407*s);
    k.lamp(cyan,1.32*s,-.209,-1.839,.037,.018,.814,-.09,.407*s);
    for(const x of [-.206,.206]){
      k.box(black,(1.31+x)*s,-.307,-1.8,.038,.073,.863,-.09,.407*s);
    }
    for(let i=0;i<5;i++){
      k.box(black,s*(.946+i*.047),-.457,-1.68-i*.108,.041,.22,.074,-.09,.407*s,-.12*s);
      k.lamp(amber,s*(.937+i*.047),-.419,-1.68-i*.108,.043,.065,.014,-.09,.407*s,-.12*s);
    }
    k.box(black,s*.958,-.515,-1.565,.149,.237,.78,-.053,.407*s);
    k.lamp(cyan,s*.883,-.444,-1.57,.019,.018,.54,-.053,.407*s);
    for(let i=0;i<3;i++)k.tube(i===0?amber:steel,coord(.947+i*.066,-.582,-1.25),coord(1.207+i*.066,-.629,-2.04),.047);
    for(const edge of [-1,1]){
      for(let i=0;i<6;i++){
        const x=s*(1.28+edge*.142+.043*i);
        k.box(steel,x,-.288-.009*i,-1.665-i*.101,.081,.031,.064,-.09,s*.407);
        k.tube(black,[x,-.265-.009*i,-1.665-i*.101],[x,-.259-.009*i,-1.665-i*.101],.018,.018,6);
      }
    }
    k.box(black,1.015*s,-.296,-1.346,.396,.129,.131,-.06,.407*s);
    for(let j=0;j<6;j++)k.lamp(j<4?cyan:amber,s*(.874+j*.047),-.275,-1.31-j*.019,.03,.023,.023,0,.407*s);
    const assembly=k.build();
    for(const m of assembly.children){
      const a=m.geometry.attributes.position;
      for(let i=0;i<a.count;i++){
        const z=a.getZ(i);
        a.setY(i,a.getY(i)-.238*(z+3.62)+.112);
        a.setX(i,a.getX(i)+s*.127*(z+1));
      }
      m.geometry.computeVertexNormals();
    }
    return assembly;
  }
  function canopy(){
    const k=new Kit();
    for(const s of [-1,1]){
      const p=(x,y,z)=>[x*s,y,z];
      // Canopy bows and two angular consoles.
      for(const [a,b,ra,rb] of [
        [[.63,-.71,-.88],[1.263,-.271,-1.2],.173,.103],
        [[1.263,-.271,-1.2],[1.487,.625,-1.2],.103,.083],
        [[1.487,.625,-1.2],[.693,.841,-1.2],.089,.072]
      ]){
        k.tube(black,p(...a),p(...b),ra,rb,7);
        k.tube(steel,p(a[0]-.048,a[1]+.019,a[2]-.042),p(b[0]-.048,b[1]+.019,b[2]-.042),ra*.79,rb*.71,7);
      }
      k.tube(light,p(1.161,-.255,-1.2),p(1.389,.634,-1.2),.011,.011,8);
      k.tube(cyan,p(1.174,-.177,-1.191),p(1.217,-.012,-1.191),.008,.008,6,true);
      k.tube(graphite,p(.727,.817,-1.21),p(.304,.88,-1.21),.067,.047,8);
      k.box(black,.84*s,-.672,-1,.842,.473,.292,.12,.14*s,-s*.232);
      k.box(steel,.827*s,-.541,-1.11,.946,.212,.14,.09,.15*s,.218*s);
      k.box(graphite,.79*s,-.547,-1.063,.94,.194,.15,.059,.15*s,.216*s);
      k.box(black,.768*s,-.529,-.994,.698,.114,.047,.11,.15*s,.205*s);
      k.box(steel,.542*s,-.602,-.942,.3,.123,.064,.0,.19*s,.25*s);
      k.box(black,.524*s,-.601,-.897,.213,.077,.07,.0,.19*s,.25*s);
      for(let i=0;i<14;i++){
        const x=.51+i*.027;
        k.lamp(i<10?cyan:0x31617b,s*x,-.563+i*.0056,-.936-i*.0043,.018,.017,.01,.0,.15*s,.205*s);
      }
      for(let i=0;i<6;i++){
        const x=.92+i*.032;
        k.lamp(i===0||i===4?amber:0x6f7f87,x*s,-.48+i*.007,-.99-i*.005,.014,.027,.009,0,.15*s,.205*s);
      }
      k.tube(black,p(.249,-.711,-1.1),p(.442,-.563,-1.1),.054,.039,8);
      k.tube(steel,p(.427,-.556,-1.12),p(1.014,-.427,-1.26),.026,.037,8);
      k.tube(cyan,p(.436,-.534,-1.115),p(.7,-.474,-1.19),.004,.005,8,true);
      k.box(cobalt,.926*s,-.54,-.848,.19,.11,.081,0,.046*s,.205*s);
    }
    k.box(black,0,-.704,-1.07,1.69,.264,.244,.113);
    k.box(graphite,0,-.639,-1.05,.808,.279,.216,.154);
    k.box(steel,0,-.535,-1.139,.615,.102,.086,.217);
    k.box(black,0,-.54,-1.094,.594,.101,.113,.21);
    k.box(black,0,-.646,-.946,.638,.246,.13,.31);
    for(const s of [-1,1]){
      k.box(steel,.341*s,-.592,-1.064,.127,.25,.16,0,0,s*.65);
      k.box(black,.329*s,-.601,-1.024,.112,.25,.111,0,0,s*.65);
      k.lamp(0x7acefd,.315*s,-.604,-.965,.012,.101,.015,0,0,s*.65);
      for(const j of [0,1,2]){
        k.lamp(j===0?amber:cyan,s*(.232-j*.029),-.515,-1.029,.018,.009,.014);
      }
    }
    k.tube(black,[0,-.683,-1.06],[0,-.68,-.964],.247,.249,24);
    k.tube(steel,[0,-.677,-.964],[0,-.678,-.938],.228,.235,24);
    k.tube(black,[0,-.674,-.938],[0,-.673,-.916],.221,.22,24);
    for(const s of [-1,1]){
      for(let i=0;i<8;i++){
        const y=-.196+i*.109,x=s*(1.203+.027*i);
        k.box(black,x,y,-1.133,.041,.031,.018,0,0,-.25*s);
        k.tube(light,[x,y,-1.127],[x,y,-1.117],.009,.009,6);
      }
      k.tube(graphite,[.31*s,-.56,-1.032],[1.16*s,-.442,-1.07],.027,.025,8);
      k.tube(light,[.55*s,-.518,-1.01],[.94*s,-.464,-1.028],.007,.007,8);
      k.box(steel,.895*s,-.573,-.875,.21,.19,.055,.28,0,.26*s);
      for(let i=0;i<5;i++){
        k.box(black,s*(.801+i*.031),-.533+i*.009,-.839,.017,.104,.013,.28,0,.26*s);
      }
    }
    return k.build();
  }
  class Cockpit{
    constructor(halo){
      this.scene=new T.Scene();
      this.camera=new T.PerspectiveCamera(68,1,.035,16);
      const rim=new T.DirectionalLight(0x87c9ff,5.35);rim.position.set(2,2,-2);
      const sun=new T.DirectionalLight(0xffd5af,2.6);sun.position.set(-4,4,2);
      this.scene.add(new T.HemisphereLight(0xb7d5ff,0x5e8ac5,1.2),sun,rim);
      this.rig=new T.Group();this.cowl=canopy();this.rig.add(this.cowl);
      this.weapons=[-1,1].map(s=>{
        const obj=barrel(s);this.rig.add(obj);
        const mat=new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0x94f9ff,toneMapped:false});
        const flash=new T.Sprite(mat);
        flash.position.set(s*1.71,-.71,-3.67);
        obj.add(flash);
        const light=new T.PointLight(0x49e9ff,0,3);light.position.set(1.267*s,-.234,-2.41);obj.add(light);
        return {s,obj,flash,light,heat:0};
      });
      this.scene.add(this.rig);
    }
    resize(aspect){
      this.camera.aspect=aspect;this.camera.updateProjectionMatrix();
      this.cowl.scale.x=aspect/1.77778;
      this.base=aspect/1.77778;
      for(const w of this.weapons)w.obj.scale.x=this.base;
    }
    fire(side){this.weapons[side===1?1:0].heat=1;}
    draw(renderer,dt,p,time){
      this.rig.rotation.z=p.roll*.15+Math.sin(time*.98)*.003;
      this.rig.position.y=.004*Math.sin(time*2.1)-p.boost*.018;
      for(const w of this.weapons){
        w.heat=Math.max(0,w.heat-dt*10.4);
        w.obj.position.set(w.s*this.base*(w.heat*.015),w.heat*.015,w.heat*.169);
        w.flash.visible=w.heat>0;
        w.flash.scale.set(1.48,.88,1).multiplyScalar(w.heat+.45);
        w.flash.material.opacity=w.heat;
        w.light.intensity=4.8*w.heat;
      }
      renderer.clearDepth();
      renderer.render(this.scene,this.camera);
    }
  }
  root.Cockpit=Cockpit;
})(globalThis);
