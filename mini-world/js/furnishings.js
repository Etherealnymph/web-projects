/* Original metre-scale prop library. Each entry is a whole object, including all
 * of its components. Dimensions are independent of the editable building grid. */
(function () {
  'use strict';
  const MW=window.MW;
  const wood=0x97502e, oak=0xcd9157, iron=0x223c49, ivory=0xffedcf, sea=0x178a86;
  const models = {
    meadow(b){
      for(const s of [-1,0,1]){
        b.oval(0x60864c,s*.17,.131,.039*s,.21,.146,.181,8);
        b.oval(s===0?0xf2c451:0xffedd1,s*.151,.27,.024,.05,.054,.045,6);
      }
    },
    desk(b){
      b.box(oak,0,.75,0,1.68,.09,.77);
      for(const x of [-.71,.71])b.box(wood,x,.36,0,.085,.72,.6);
      b.box(wood,0,.5,-.29,1.46,.36,.08);
    },
    chair(b){
      b.box(sea,0,.44,0,.5,.09,.5);
      b.box(wood,0,.76,.23,.5,.35,.06);
      for(const x of [-.19,.19])for(const z of [-.18,.2])
        b.pillar(iron,x,0,z,.028,z>0?.9:.44,1,6);
    },
    stool(b){
      b.pillar(wood,0,.38,0,.28,.08,1);
      for(const s of [-1,1])b.box(oak,s*.16,.19,0,.08,.39,.28);
    },
    book(b){
      b.box(0x35727d,0,.024,0,.24,.048,.31);
      b.box(ivory,.01,.025,.004,.238,.032,.298);
      b.box(0xffcd65,0,.05,-.064,.127,.005,.039);
    },
    cup(b){
      b.pillar(ivory,0,0,0,.054,.136,1.2);
      b.pillar(0x462413,0,.136,0,.053,.002,1);
      b.oval(ivory,.066,.072,0,.035,.046,.019,8);
    },
    studyLamp(b){
      b.pillar(iron,0,0,0,.106,.032);
      b.line(iron,[0,.02,0],[-.09,.4,0],.018);
      b.line(iron,[-.09,.4,0],[.09,.52,0],.018);
      b.pillar(0xed8d38,.09,.415,0,.118,.116,.45);
    },
    laptop(b){
      b.box(0xb1bfca,0,.02,0,.48,.034,.3);
      b.box(iron,0,.17,-.134,.48,.32,.028);
      b.box(0x5abbdb,0,.177,-.117,.442,.26,.006);
    },
    bookcase(b){
      b.box(wood,0,1.02,-.16,1.52,2.04,.08);
      for(const x of [-.72,.72])b.box(oak,x,1.02,0,.08,2.04,.42);
      for(let j=0;j<5;j++){
        b.box(oak,0,.08+j*.48,0,1.5,.06,.42);
        if(j<4)for(let i=0;i<6;i++)
          b.box([sea,ivory,0xa4412d,0x314456,0xe4aa50][(i+j)%5],-.57+i*.213,.27+j*.48,-.01,.194,.31+(i%2)*.04,.27);
      }
    },
    jar(b){
      b.oval(0x397890,0,.29,0,.22,.29,.22,12);
      b.pillar(ivory,0,.45,0,.145,.18,.86);
      b.pillar(0x24416b,0,.62,0,.15,.052);
    },
    planter(b){
      b.pillar(0xb65b33,0,0,0,.24,.46,1.29,10);
      for(let i=0;i<5;i++) {
        const a=i*2.51;
        b.oval(i%2?0x519338:0x267453,Math.cos(a)*.17,.57+.06*i,Math.sin(a)*.17,.151,.24,.15,8);
      }
    },
    fruit(b){
      b.oval(0xef6f18,0,.086,0,.093,.093,.093,8);
      b.oval(0x418344,.032,.182,0,.056,.023,.03,6);
    },
    melon(b){
      b.oval(0x568141,0,.14,0,.17,.155,.14,8);
    },
    box(b){
      b.box(0xb57b43,0,.25,0,.73,.5,.57);
      for(const x of [-.3,.3])b.box(wood,x,.25,0,.065,.53,.6);
    },
    lantern(b){
      b.oval(0xf1491d,0,-.36,0,.285,.33,.285,12);
      b.pillar(0xffbc4c,0,-.72,0,.13,.74,1,8);
      b.pillar(0xff812a,0,-.92,0,.04,.27);
    },
    pendant(b){
      b.pillar(iron,0,-.39,0,.018,.39,1,6);
      b.pillar(0xffc369,0,-.51,0,.29,.19,.24);
      b.oval(ivory,0,-.51,0,.18,.064,.18,8);
    },
    bench(b){
      for(let i=0;i<3;i++)b.box(oak,0,.51,(i-1)*.16,1.84,.07,.139);
      for(let i=0;i<2;i++)b.box(wood,0,.73+i*.15,-.22,1.84,.13,.056);
      for(const x of [-.68,.68]){b.box(iron,x,.24,0,.08,.5,.41);b.box(iron,x,.65,-.22,.069,.58,.07);}
    },
    pole(b){
      b.pillar(iron,0,0,0,.15,.47,.74,8);
      b.pillar(iron,0,.46,0,.075,3.54,.7,8);
      b.pillar(0xffd797,0,3.89,0,.22,.49,1.22,8);
      b.pillar(iron,0,4.38,0,.38,.25,.12,8);
    },
    bin(b){
      b.pillar(0x25545c,0,0,0,.29,.84,1.08);
      b.pillar(iron,0,.84,0,.33,.09);
    },
    canopy(b){
      b.pillar(wood,0,0,0,.23,3.55,.58,7);
      b.oval(0x346a44,0,3.62,0,1.82,1.85,1.6,9);
      b.oval(0x69943c,.45,4.72,.2,1.2,1.22,1.31,8);
    },
    pine(b){
      b.pillar(0x644335,0,0,0,.2,2.4,.72,6);
      b.pillar(0x1c503e,0,1.08,0,1.46,3.48,.08,8);
      b.pillar(0x326e4f,0,2.34,0,1.13,3.96,.01,8);
    },
    hedge(b){
      b.box(0xcebea2,0,.22,0,2.2,.44,.76);
      b.oval(0x4c8638,0,.66,0,1.13,.4,.49,9);
    },
    bicycle(b){
      for (const x of [-.56,.56]) {
        const g=new THREE.TorusGeometry(.34,.038,5,18);
        b.add(g,iron,x,.35,0);
        b.line(iron,[x,.35,0],[x*.66,1.03,0],.032);
      }
      b.line(sea,[-.56,.35,0],[.45,.83,0],.045);
      b.line(sea,[.45,.83,0],[0,.29,0],.04);
      b.line(sea,[0,.29,0],[-.37,.91,0],.04);
      b.box(wood,-.37,1.04,0,.26,.07,.16);
      b.box(iron,.38,1.05,0,.07,.06,.48);
    },
    cart(b){
      b.box(wood,0,.63,0,1.99,.23,.97);
      for(const x of [-.67,.67]) for(const z of [-.49,.49])b.oval(iron,x,.29,z,.29,.29,.08,10);
      for(const x of [-.9,.9])b.pillar(wood,x,.7,-.37,.054,1.56,1,8);
      b.box(0xb93d24,0,2.27,0,2.34,.16,1.52);
      for(let i=-2;i<=2;i++)b.box(ivory,i*.46,2.27,0,.21,.17,1.55);
    },
    walkway(b){
      b.box(0xb7885b,0,-.125,0,1,.25,1);
    },
    jetty(b){
      b.box(0x866343,0,-.25,0,21,.5,17);
      for(const x of [-9,0,9])for(const z of [-7,7])b.pillar(wood,x,-6,z,.32,6.2,1,7);
    },
    shop(b){
      b.box(0xac7146,0,-.02,.52,12.1,.16,7.76);
      b.box(0xffcf83,0,.21,-3.15,11.86,.32,.155);
      b.box(0xffd69a,0,1.75,-3.31,12,3.5,.24);
      for(const x of [-5.84,5.84]){
        b.box(0xf8e7c3,x,1.75,0,.26,3.5,6.77);
        b.box(wood,x,1.6,3.45,.42,3.2,.32);
      }
      for(let i=-1;i<=1;i++)b.box(0x3d6a71,i*3.65,2.06,-3.16,2.28,1.54,.13);
      b.box(0x524536,0,3.58,0,12.67,.36,8.25);
      b.box(0xaa462a,0,3.91,0,12.19,.32,7.61);
      b.box(0xd47536,0,4.18,0,11.76,.22,6.6);
      b.box(0x1e525c,0,3,3.71,5,.93,.25);
      for(let j=-2;j<=2;j++)b.box(0xffc15d,j*.83,3,3.88,.48,.46,.08);
    },
    arcade(b){
      b.box(0xc2966b,0,-.025,.5,12.12,.17,7.74);
      b.box(0x9e6c46,0,.19,-3.03,11.67,.3,.34);
      b.box(0xe6e1ce,0,1.76,-3.31,12,3.52,.24);
      for(const x of [-5.84,5.84])b.box(0xdcd3c0,x,1.76,0,.26,3.52,6.77);
      b.box(0xd0c5ab,0,3.5,0,12.56,.26,7.72);
      b.box(sea,0,3.06,3.58,12.42,.4,1.37);
      for(const x of [-5.85,5.85])b.pillar(iron,x,0,3.42,.11,3.48,1,8);
      for(let i=-2;i<=2;i++){
        b.box(0x41758b,i*2.23,2.12,-3.16,1.93,1.57,.14);
        b.box(0x9cc2ca,i*2.23,2.46,-3.08,1.75,.65,.04);
        b.box(ivory,i*2.23,2.12,-3.035,.056,1.54,.07);
      }
      b.box(wood,0,1.26,-3.03,11.48,.09,.42);
    },
    building(b){
      b.box(0x8798a0,0,.45,0,1,1.1,1);
      b.box(0xdccfb9,0,1,0,1.04,.04,1.04);
      b.box(0xbdc3c1,.13,1.044,0,.55,.065,.51);
    }
  };
  MW.propModels=models;
})();
