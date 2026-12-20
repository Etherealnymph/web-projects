import * as T from 'three'
import {makeFox} from './fox'
import {buildObject,prepareViews} from './reconstruct'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
export {decode,plainMask} from './reconstruct'
const cache=new WeakMap()
async function glb(data){
  if(typeof data!=='string'||data.length>45000000)throw Error('GLB 数据无效或超过 32 MB')
  const b=atob(data.replace(/^data:[^,]*,/,''))
  if(b.slice(0,4)!=='glTF')throw Error('API 返回的模型不是 GLB')
  const bytes=new Uint8Array(b.length)
  for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i)
  const manager=new T.LoadingManager()
  manager.setURLModifier(src=>{
    if(!/^(blob:|data:image\/)/.test(src))throw Error('GLB 应内嵌所有贴图')
    return src
  })
  const {scene}=await new GLTFLoader(manager).parseAsync(bytes.buffer,'')
  const box=new T.Box3().setFromObject(scene)
  const size=box.getSize(new T.Vector3())
  if(!(size.length()>0))throw Error('模型中没有可见几何体')
  scene.position.sub(box.getCenter(new T.Vector3()))
  const root=new T.Group()
  root.add(scene)
  root.scale.setScalar(2.72/Math.max(size.x,size.y,size.z))
  root.position.y=1.4
  return root
}
export function cameraAt(deg,tilt,d=7) {
  let a=deg*Math.PI/180, b=tilt*Math.PI/180
  return new T.Vector3(d*Math.sin(a)*Math.cos(b),d*Math.sin(b),d*Math.cos(a)*Math.cos(b))
}
export class Stage {
  constructor(canvas) {
    this.canvas=canvas
    this.scene=new T.Scene()
    this.cam=new T.OrthographicCamera(-2,2,2,-2,.05,50)
    this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
    this.scene.add(new T.HemisphereLight(0xfff8f0,0xffeff7,1.86))
    const key=new T.DirectionalLight(0xfff8ef,2.25)
    key.position.set(3,5,4)
    this.cam.add(key)
    this.scene.add(this.cam)
    this.mat={clay:new T.MeshStandardMaterial({color:0xe5e7ef,roughness:.78,side:T.DoubleSide}),
      wire:new T.MeshBasicMaterial({color:0x6670b5,wireframe:true,transparent:true,opacity:.34})}
  }
  clear(){
    this.data=null
    if(this.model){
      this.scene.remove(this.model)
      this.model.traverse(m=>{
        if(!m.geometry)return
        m.geometry.dispose()
        for(const mat of [].concat(m.material)){
          mat.uniforms?.atlas?.value.dispose()
          mat.uniforms?.depthMap?.value.dispose()
          for(const v of Object.values(mat))if(v?.isTexture)v.dispose()
          mat.dispose()
        }
      })
      this.model=null
    }
  }
  async set(data){
    this.clear()
    this.data=data
    if(data.kind==='demo')this.model=makeFox(data.variant)
    else if(data.kind==='glb')this.model=await glb(data.glb)
    else {
      if(!cache.has(data.images))cache.set(data.images,prepareViews(data.images,data.remove))
      this.model=buildObject(await cache.get(data.images),data.strength,data.variant)
    }
    this.scene.add(this.model)
    const bottom=new T.Box3().setFromObject(this.model).min.y
    this.floor=data.kind==='demo' ? .395 : (1.4-bottom)/3.54
  }
  draw(w,h,angle=24,tilt=9,zoom=1,style='solid'){
    if(!this.model)return
    const cam=this.cam
    if(this.canvas.width!==w||this.canvas.height!==h)this.renderer.setSize(w,h,false)
    const d=1.77/zoom, r=w/h
    cam.top=Math.max(1,1/r)*d;cam.bottom=-cam.top;cam.right=cam.top*r;cam.left=-cam.right
    cam.updateProjectionMatrix()
    const target=new T.Vector3(0,1.40,0)
    cam.position.copy(cameraAt(angle,tilt)).add(target);cam.lookAt(target)
    const eye=this.model.material?.uniforms?.eye
    if(eye)eye.value.set(cam.position.x,cam.position.z).normalize()
    this.scene.overrideMaterial=this.mat[style]||null
    this.renderer.render(this.scene,cam)
  }
  release(){
    this.clear()
    Object.values(this.mat).forEach(m=>m.dispose())
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}
