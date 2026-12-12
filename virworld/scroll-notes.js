import { flowZ } from './qingming-layout.js';

export const notes = {
  jiangshan: [
    { id:'cai',author:'北宋 · 蔡京',label:'《千里江山图》卷后题跋',context:'从后隔水的题跋可知，徽宗曾亲自指点王希孟，并将画赐给蔡京。',quote:'上嘉之，因以赐臣京。',source:'https://www.dpm.org.cn/journal/246784.html', xSide:-1, z:29, setback:11, original:'cai' },
    { id:'puguang',author:'元 · 溥光',label:'《千里江山图》卷尾题跋',context:'溥光从设色和画面的整体布置谈这幅画。',quote:'其设色鲜明，布置宏远。',source:'https://commons.wikimedia.org/wiki/File:Wang_Ximeng._A_Thousand_Li_of_Rivers_and_Mountains._(Complete,_51,3x1191,5_cm)._1113._Palace_museum,_Beijing.jpg',xSide:1,z:-90,setback:15,original:'puguang' },
  ],
  fuchun: [
    { id:'huang',author:'元 · 黄公望',label:'《富春山居图》无用师卷自题',context:'黄公望在卷中记下动笔的地点和前后数年的创作过程。',quote:'暇日于南楼援笔写成此卷。',source:'https://www.npm.edu.tw/NewChineseArtDownload.ashx?bid=2511', xSide:-1,z:63,setback:16,original:'huang' },
    { id:'shen',author:'明 · 沈周',label:'《富春山居图》无用师卷后题',context:'沈周曾收藏和临仿黄公望的原卷。这里收录他留在无用师卷后的题字。',quote:'大痴翁在胜国时，以山水驰声东南。',source:'https://www.dpm.org.cn/collection/paint/234367.html',xSide:1,z:-69,setback:18,original:'shen-original' },
  ],
  luoshen: [
    { id:'qianlong',author:'清 · 弘历',label:'《洛神赋图》乾隆御书引首',context:'乾隆帝欣赏此卷，亲题引首，并命丁观鹏临摹。',quote:'妙入毫颠',source:'https://www.hkpm.org.hk/sc/exhibition/the-making-of-masterpieces-chinese-painting-and-calligraphy-from-the-palace-museum',xSide:-1,z:72,setback:14,original:'qianlong' },
  ],
  qingming: [
    { id:'zhang',author:'金 · 张著',label:'《清明上河图》卷后题跋',context:'张著在跋中记录张择端擅画的题材，为后世辨识画家提供了线索。',quote:'尤嗜于舟车、市桥、郭径，别成家数也。',source:'https://www.dpm.org.cn/explode/others/208702.html',xSide:1,z:16,setback:9, facsimile:'zhang',imageSource:'https://img.dpm.org.cn/Uploads/File/pdf/18/40/e2/1840e2ca9ad2e742a752ce1672bdc857.pdf' },
    { id:'li',author:'明 · 李东阳',label:'《清明上河图》卷后题跋',context:'李东阳用由郊及城的次序，概括了长卷展开时的观看路线。',quote:'自郊野以及城市',source:'https://www.dpm.org.cn/journal/246988.html',xSide:1,z:-119,setback:15,facsimile:'li',imageSource:'https://img.dpm.org.cn/Uploads/File/2018/06/04/u5b150c65d4a66.pdf#page=8' },
  ],
};

export function notesByRiver(config,riverCenter,riverWidth) {
  return notes[config.id].map(note=>{
    const z=config.id==='qingming'?flowZ(note.z):note.z;
    return {...note,z,x:riverCenter(config,z)+note.xSide*(riverWidth(config,z)+note.setback)};
  });
}
