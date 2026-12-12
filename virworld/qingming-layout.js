export const qingmingSource='https://www.dpm.org.cn/journal_detail/238899.html';
export const qingmingPeople=814;
export const qingmingBoats=29;
export const qingmingScale=3.25;
export const qingmingBounds={x:178,z:545};
export const flowZ=value=>value*qingmingScale;

// Shore structures and berthed grain boats share one set of positions.
export const grainWharves=[88,75,61,48,36].map(flowZ);

// The handscroll is read right to left. World positions are an interpretation of its shifting viewpoints.
const handscrollSections=[
  {id:'fields',name:'东郊柳岸',u:.846,z:132,side:-1,offset:9},
  {id:'wharf',name:'沿河粮船埠',u:.647,z:66,side:1,offset:7},
  {id:'bridge',name:'虹桥与过桥漕船',u:.512,z:0,side:0,offset:0},
  {id:'gatehouse',name:'城门楼',u:.186,z:-88,side:1,offset:24},
  {id:'inn',name:'孙羊正店',u:.122,z:-117,side:1,offset:39},
  {id:'pharmacy',name:'赵太丞家',u:.055,z:-145,side:1,offset:44},
];
export const qingmingSections=handscrollSections.map(section=>({...section,z:flowZ(section.z)}));

export function qingmingChannel(distance) {
  const z=distance/qingmingScale;
  const inlet=13*Math.exp(-(((z-63)/29)**2));
  const bend=7.5*Math.sin((z+29)/47)+2.1*Math.sin(z/18);
  return {center:bend+inlet/2,width:21.8+2.6*Math.cos(z/34)+inlet/2};
}
