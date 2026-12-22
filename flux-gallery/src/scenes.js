import Threads from './effects/Threads'
import Aurora from './effects/Aurora'
import Orb from './effects/Orb'
import Silk from './effects/Silk'
import Lightfall from './effects/Lightfall'
import GradientBlinds from './effects/GradientBlinds'

export default [
  {
    name:'Threads', id:227, Component:Threads, hint:'移动指针，拨动交织的光丝',
    props:{color:'#4166ff',accentColor:'#ff673a', enableMouseInteraction:true,parting:0.66,angle:0,amplitude:2.1,split:0,fray:0.12,softness:0.07,thickness:0.44,taper:0.85,distance:0.27,waves:1,lineCount:142,speed:0.7,brightness:2},
    controls:[['speed','流动速度',0.1,2,0.1],['amplitude','起伏幅度',0.5,3,0.1],['lineCount','光丝数量',30,280,1],['parting','指针力度',0,1,0.01]]
  },{
    name:'Aurora', id:210, Component:Aurora, hint:'移动指针，改变极光的走向',
    props:{colorStops:['#6250ff','#26ffac','#0077ff'],height:0.57,scale:1.4,amplitude:1.1,glow:0.7,layers:2,speed:1,blend:0.46,dpr:1},
    controls:[['speed','流动速度',0.1,3,0.1],['amplitude','起伏幅度',0.1,2,0.1],['height','极光高度',0.2,0.85,0.01],['layers','光带层数',1,3,1]]
  },{
    name:'Orb', id:234, Component:Orb, hint:'靠近光球，点击激起脉冲',
    props:{colors:['#ac45ff','#54dfff','#301199'],speed:1,glow:1.4,wobble:1.5,size:0.88,dpr:1.2},
    controls:[['speed','旋转速度',0.1,3,0.1],['size','光球大小',0.45,1.2,0.01],['wobble','扭曲程度',0,3,0.1],['glow','辉光强度',0.3,2,0.1]]
  },{
    name:'Silk', id:200, Component:Silk, hint:'点击绸面，荡开一圈涟漪',
    props:{color:'#ec774b',sheenColor:'#ffd4a8',speed:4,scale:1.1,sheen:0.6,depth:0.7,noiseIntensity:1.1,dpr:1},
    controls:[['speed','流动速度',0.5,10,0.5],['scale','纹理缩放',0.4,2,0.1],['sheen','丝绸光泽',0,1,0.01],['depth','褶皱深度',0,1,0.01]]
  },{
    name:'Lightfall', id:194, Component:Lightfall, hint:'按住画面，让星雨加速坠落',
    props:{colors:['#5894ff','#ace9ff','#ced0ff'],speed:0.4,streakLength:1.4,density:0.8,glow:1.3,dpr:1},
    controls:[['speed','下落速度',0.1,1.5,0.1],['density','星雨密度',0.1,1,0.1],['streakLength','光轨长度',0.3,3,0.1],['glow','辉光强度',0.3,2,0.1]]
  },{
    name:'Gradient Blinds', id:214, Component:GradientBlinds, hint:'移动光源，点击让光栅泛起波纹',
    props:{gradientColors:['#240761','#8939fe','#ff5ea6','#ff985a'],blindCount:18,angle:24,speed:1,shine:0.55,noise:0.12,dpr:1},
    controls:[['speed','摆动速度',0.1,3,0.1],['blindCount','光栅数量',4,32,1],['angle','倾斜角度',-70,70,1],['shine','反光强度',0,1,0.01]]
  }
]
