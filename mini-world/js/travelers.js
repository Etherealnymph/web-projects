/* Expedition wardrobe and supply props. Front faces local -Z. */
(function(){
  'use strict';
  const MW=window.MW,T=THREE,S=MW.Sculpt,M=MW.Models;
  const leather=0x66392a,sole=0x203039,ivory=0xffefcd,brass=0xffba46,zip=0x263747;
  const rot=S.rot;
  const prototype=new Map();
  function joint(parent,x,y,z){
    const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node;
  }
  function pack(b,x,y,z,color,large){
    b.round(color,x,y,z,.405,.46,.218,.072);
    b.round(zip,x,y-.12,z+.11,.337,.166,.059,.032);
    b.round(color,x,y-.115,z+.123,.319,.14,.056,.027);
    b.round(leather,x,y+.088,z+.081,.399,.18,.106,.04);
    for(const s of [-1,1]){
      b.round(0x413939,x+s*.116,y+.057,z+.142,.034,.163,.021,.01);
      b.box(brass,x+s*.116,y+.013,z+.155,.052,.041,.014);
      b.round(zip,x+s*.201,y-.071,z,.068,.188,.12,.031);
    }
    b.round(ivory,x,y+.102,z+.147,.06,.054,.014,.006,rot(0,0,Math.PI/4));
    b.box(0x2a725f,x,y-.095,z+.155,.157,.023,.008);
    if(large){
      b.line(0x327877,[x-.239,y+.245,z],[x+.239,y+.245,z],.074,16);
      for(const s of [-1,1])b.line(zip,[x+s*.099,y+.245,z],[x+s*.13,y+.245,z],.079,12);
    }
  }
  function character(spec){
    const root=new T.Group();
    const {skin,shirt,pants,hair,accent,zombie,helmet}=spec;
    const dark=MW.shade(shirt,-.32);
    const torso=joint(root,0,.835,0),head=joint(root,0,1.47,-.01);
    const legs=[],arms=[],knees=[],elbows=[];
    const coat=new S();
    coat.loft(shirt,[[0,0,0,.183,.13],[.06,0,0,.235,.159],[.22,0,0,.208,.147],[.4,0,0,.235,.16],[.517,0,0,.245,.14],[.58,0,0,.132,.115]],'y',20,.78);
    coat.oval(pants,0,.007,0,.212,.129,.139);
    coat.oval(skin,0,.594,0,.109,.118,.098);
    coat.loft(zip,[[.056,0,0,.234,.162],[.102,0,0,.233,.163]],'y',20,.78);
    coat.round(0xa6ac9f,0,.082,-.171,.071,.053,.016,.007);
    coat.box(dark,0,.323,-.16,.017,.41,.018);
    coat.round(brass,0,.45,-.182,.021,.047,.018,.008);
    for(const side of [-1,1]){
      coat.round(dark,.132*side,.237,-.127,.118,.142,.048,.021,rot(0,-.36*side,0));
      coat.round(shirt,.132*side,.281,-.143,.125,.066,.049,.017,rot(0,-.36*side,0));
      coat.line(zip,[side*.165,.517,-.127],[side*.154,.31,-.149],.026);
      coat.box(ivory,.165*side,.432,-.158,.051,.019,.018);
      coat.line(zip,[side*.162,.507,-.123],[side*.14,.542,.15],.028);
    }
    coat.oval(zombie?dark:accent,0,.548,-.012,.187,.087,.187,18);
    coat.round(zombie?dark:accent,-.087,.455,-.17,.082,.191,.051,.024,rot(0,0,-.34));
    if(!zombie && spec.backpack!==false){
      if(spec.packLevel===1){
        coat.round(leather,0,.284,.187,.342,.35,.159,.048);
        coat.round(0xbc7443,0,.363,.246,.345,.136,.081,.034);
        coat.box(brass,0,.298,.291,.045,.051,.012);
      }else{
        const color=spec.packLevel>1 ? MW.parseColor(MW.ITEMS['backpack'+spec.packLevel]?.color,leather) : helmet?dark:0xba6b31;
        pack(coat,0,.27,.225,color,spec.packLevel?spec.packLevel===3:!helmet);
      }
    }
    if(spec.armored){
      coat.round(0x293e56,0,.274,-.168,.387,.295,.086,.041);
      coat.round(0x54728a,0,.294,-.203,.333,.207,.057,.025);
      coat.box(0x9cdbde,0,.334,-.232,.185,.023,.006);
      for(const s of [-1,1])coat.round(0x27374a,s*.141,.419,-.157,.067,.165,.064,.021);
    }
    coat.mesh(torso,S.cloth,'field-jacket');
    const face=new S();
    face.loft(skin,[[-.044,0,-.04,.061,.078],[.001,0,-.024,.152,.139],[.09,0,0,.202,.184],[.204,0,.003,.207,.189],[.295,0,.012,.165,.146],[.35,0,.018,.058,.064]],'y',24,.88);
    face.oval(hair,0,.205,.066,.221,.208,.177,20);
    for(const side of [-1,1]){
      face.oval(skin,.195*side,.103,.006,.048,.064,.043);
      face.oval(hair,.178*side,.204,-.074,.039,.104,.062);
      face.oval(zombie?0x9bec8e:0x25333a,.082*side,.105,-.178,.024,.035,.013,14);
      face.oval(ivory,.082*side-.006,.118,-.191,.007,.009,.003,8);
      face.line(hair,[.051*side,zombie?.149:.17,-.186],[.113*side,.174,-.165],.009,8);
      if(!zombie)face.oval(MW.shade(skin,-.105),side*.131,.066,-.151,.021,.009,.007,8);
    }
    face.oval(skin,0,.071,-.181,.021,.017,.018);
    for(let i=-3;i<3;i++){
      const at=j=>[j*.011,.024+(zombie?-.0009:.0009)*j*j,-.178+Math.abs(j)*.0011];
      face.line(zombie?sole:0x8f4332,at(i),at(i+1),.005,6);
    }
    for(let k=0;k<5;k++){
      const a=k/4;
      face.oval(hair,(a-.5)*.316,.255-.014*Math.cos(k*2),-.122+Math.abs(a-.5)*.08,.071,.08+.031*(k%2),.09,12,rot(0,0,.57));
    }
    if(!zombie){
      face.oval(helmet||accent,0,.297,.012,.24,.156,.224,22);
      face.oval(helmet?dark:0x22485a,0,.262,-.151,.224,.023,.162,22,rot(.035));
      face.round(helmet?zip:shirt,0,.333,-.197,.122,.083,.049,.022);
      face.round(ivory,0,.332,-.222,.046,.046,.012,.005,rot(0,0,.785));
      if(helmet)for(const s of [-1,1])face.oval(helmet,.228*s,.142,.01,.042,.077,.067);
    }
    face.mesh(head,S.cloth,'face');
    for(const side of [-1,1]){
      const leg=joint(root,.119*side,.84,0),knee=joint(leg,0,-.384,-.009);
      legs.push(leg);knees.push(knee);
      const thigh=new S(),shin=new S();
      thigh.loft(pants,[[-.433,0,-.005,.072,.075],[-.329,0,0,.085,.094],[-.18,0,0,.097,.112],[0,0,0,.103,.108]],'y',14,.78);
      thigh.round(MW.shade(pants,.12),side*.084,-.211,.003,.058,.158,.157,.022,null,1);
      thigh.box(sole,side*.113,-.17,0,.014,.021,.145);
      thigh.mesh(leg);
      shin.oval(pants,0,.001,0,.086,.085,.088,12);
      shin.loft(pants,[[-.314,0,.021,.074,.076],[-.166,0,.018,.086,.096],[.007,0,0,.081,.081]],'y',12);
      shin.round(leather,0,-.317,.012,.177,.168,.195,.05);
      shin.round(leather,0,-.37,-.036,.188,.134,.293,.052);
      shin.round(sole,0,-.43,-.038,.195,.051,.31,.022);
      for(let j=0;j<3;j++)shin.box(0xd4ab71,0,-.279-j*.023,-.09-j*.006,.111,.011,.022);
      shin.mesh(knee);
      const arm=joint(root,side*.254,1.331,.003),elbow=joint(arm,side*.043,-.274,0);
      arms.push(arm);elbows.push(elbow);
      const upper=new S(),lower=new S();
      upper.oval(shirt,.018*side,-.069,0,.103,.156,.118,14,rot(0,0,.19*side));
      upper.loft(shirt,[[-.314,.044*side,0,.074,.078],[-.14,.026*side,0,.095,.105],[-.027,0,0,.094,.099]],'y',14);
      upper.oval(accent,.106*side,-.086,0,.018,.052,.047);
      upper.mesh(arm);
      lower.oval(shirt,0,0,0,.077,.083,.08,12);
      lower.loft(shirt,[[-.23,0,0,.061,.062],[-.12,0,0,.083,.081],[.01,0,0,.072,.076]],'y',12);
      lower.pillar(dark,0,-.24,0,.073,.069,1,14);
      lower.oval(skin,0,-.287,-.011,.068,.089,.07);
      lower.oval(skin,-.04*side,-.264,-.056,.035,.058,.034,10);
      if(side<0)lower.round(sole,-.065,-.206,0,.033,.066,.067,.012);
      lower.mesh(elbow);elbow.rotation.x=zombie?.25:.105;
    }
    return {root,head,torso,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1],knees,elbows};
  }
  const shadow=new T.Mesh(new T.CircleGeometry(.355,32),new T.MeshBasicMaterial({color:0x0c1921,transparent:true,depthWrite:false,opacity:.23}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;
  M.character=function(options,scale){
    const spec={...MW.CHARACTERS.player,...options},size=scale||spec.scale||1;
    const key=['skin','shirt','pants','hair','accent','helmet','zombie','backpack','packLevel','armored'].map(k=>spec[k]).join('/');
    let template=prototype.get(key);
    if(!template){
      template=character(spec);
      // Clones share immutable meshes but have their own skeleton and pose.
      template.root.traverse(o=>{if(o.geometry)delete o.geometry.userData.mwOwned;});
      if(prototype.size<32)prototype.set(key,template);
      else template.root.traverse(o=>{if(o.geometry)o.geometry.userData.mwOwned=true;});
    }
    const root=template.root.clone(),g=new T.Group(),[torso,head,legL,armL,legR,armR]=root.children;
    root.scale.setScalar(size);g.add(root,shadow.clone());
    const knees=[legL.children[0],legR.children[0]],elbows=[armL.children[0],armR.children[0]];
    return {group:g,root,head,torso,legL,legR,armL,armR,knees,elbows,height:1.9*size,radius:.36*size,
      pose(phase,amount,look=0){
        const stride=Math.min(1,Math.abs(amount)*1.67);
        knees.forEach((n,i)=>{n.rotation.x=-stride*(.055+.69*Math.max(0,Math.cos(phase+i*Math.PI)));});
        elbows.forEach((n,i)=>{n.rotation.x=.13+stride*(.39+.18*Math.sin(phase+i*Math.PI));});
        torso.rotation.y=.095*Math.sin(phase)*stride;
        torso.rotation.z=.034*Math.cos(phase)*stride;
        torso.position.y=.835+Math.sin(phase*2)*.018*stride;
        head.position.y=torso.position.y+.635;head.rotation.x=MW.clamp(look,-.6,.6);
      }};
  };

  const pickups=new Map();
  function itemModel(id,kind,color){
    const b=new S();
    if(id==='backpack2'||id==='backpack3'){
      pack(b,0,0,-.06,color,id==='backpack3');
    }else if(id==='armor'){
      b.loft(0x314964,[[-.25,0,0,.16,.089],[-.19,0,0,.224,.12],[.06,0,0,.196,.103],[.18,0,0,.152,.082]],'y',16,.57);
      for(const s of [-1,1]){
        b.round(color,.122*s,.187,0,.084,.126,.154,.031);
        b.round(0x607993,.158*s,-.11,.097,.093,.156,.077,.023);
      }
      b.round(color,0,.057,.108,.21,.094,.026,.012);
      b.box(ivory,0,.057,.123,.112,.024,.005);
    }else{
      const aid=id==='medkit',w=kind==='weapon'?.72:.53;
      b.round(zip,0,-.005,0,w,.348,.277,.054);
      b.round(aid?0x1b9977:color,0,0,0,w-.042,.29,.292,.042);
      b.round(zip,0,.184,0,.207,.112,.059,.018);
      for(const s of [-1,1]){
        b.round(0x394d58,s*w*.357,0,0,.048,.359,.314,.012);
        b.round(0xbfd2ce,s*w*.357,.07,.157,.058,.062,.018,.007);
      }
      if(aid){
        b.box(ivory,0,0,0,.053,.185,.313);
        b.box(ivory,0,0,0,.185,.053,.315);
      }else{
        b.round(sole,0,0,0,w*.46,.18,.31,.022);
        for(let i=-1;i<=1;i++)b.box(ivory,i*.056,0,0,.031,.079,.316,rot(0,0,-.32));
      }
    }
    const mesh=b.mesh(null,S.steel,'supply');
    delete mesh.geometry.userData.mwOwned;return mesh;
  }
  const track=new T.TorusGeometry(.385,.012,6,56);
  M.pickup=function(id,ref,kind){
    const g=new T.Group(),inner=joint(g,0,0,0);
    const color=kind==='weapon'?0xf7a03b:MW.parseColor(MW.ITEMS[id]?.color,0xffc857);
    const key=kind+'/'+(Object.hasOwn(MW.ITEMS,id)?id:'case');
    if(!pickups.has(key))pickups.set(key,itemModel(id,kind,color));
    const pack=pickups.get(key).clone();
    pack.rotation.y=.45;pack.rotation.x=.09;pack.matrixAutoUpdate=true;
    inner.add(pack);
    const ring=new T.Mesh(track,M.glowMat(color));
    ring.rotation.x=Math.PI/2;ring.position.y=-.287;inner.add(ring);
    Object.assign(g.userData,{inner,ring,color});
    return g;
  };
})();
