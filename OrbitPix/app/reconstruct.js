import * as T from 'three'
const clip=(v,l,h)=>Math.max(l,Math.min(h,v))
const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
function canvas(n){
  const c=document.createElement('canvas')
  c.width=c.height=n
  return c
}
export function decode(src){
  return new Promise((resolve,reject)=>{
    const img=new Image()
    img.onload=()=>resolve(img)
    img.onerror=()=>reject(Error('无法读取图片，请使用 JPG、PNG 或 WebP'))
    img.src=src
  })
}
// Flood-fill a plain background from the edges. Preserve textured scenes.
function cutout(rgba,n,remove) {
  const mask=new Uint8Array(n*n)
  let total=0
  for(let i=0;i<mask.length;i++) total+=mask[i]=+(rgba[4*i+3]>=96)
  if(total<n*n*.985 || !remove)return mask
  const border=[]
  for(let x=0;x<n;x+=4) for(const i of [x,n*x,n*x+n-1,n*n-n+x])border.push(i*4)
  const bg=[0,1,2].map(k=>border.map(i=>rgba[i+k]).sort((a,b)=>a-b)[border.length>>1])
  const near=i=>Math.abs(rgba[i]-bg[0])+Math.abs(rgba[i+1]-bg[1])+Math.abs(rgba[i+2]-bg[2])<76
  if(border.filter(near).length<border.length*.63)return mask
  const q=new Int32Array(n*n)
  let end=0
  function add(i){if(mask[i]&&near(i*4)){q[end++]=i;mask[i]=0}}
  for(let x=0;x<n;x++){add(x);add(n*x);add(n*x+n-1);add(n*n-n+x)}
  for(let p=0;p<end;p++){
    const i=q[p]
    if(i%n)add(i-1)
    if(i%n<n-1)add(i+1)
    add(i-n);add(i+n)
  }
  if(end>mask.length*.975||end<mask.length*.05) mask.fill(1)
  return mask
}
export function plainMask(source){
  const n=512,c=canvas(n),g=c.getContext('2d',{willReadFrequently:true})
  g.drawImage(source,0,0,n,n)
  const d=g.getImageData(0,0,n,n),mask=cutout(d.data,n,true)
  for(let i=0;i<mask.length;i++)d.data[4*i+3]=mask[i]*255
  g.putImageData(d,0,0)
  return c
}
async function prepare(source,remove,n) {
  const img=await decode(source.src)
  let c=canvas(n),ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,n,n)
  let raw=ctx.getImageData(0,0,n,n)
  const mask=cutout(raw.data,n,remove)
  let x0=n,y0=n,x1=0,y1=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x
    if(!mask[i]){raw.data[4*i+3]=0;continue}
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)
  }
  if(x1<=x0||y1<=y0)throw Error('照片中没有足够的可见像素')
  ctx.putImageData(raw,0,0)
  const w=x1+1-x0,h=y1+1-y0
  const angle=source.angle*Math.PI/180
  return {inferred:!!source.inferred,img,mask:c,x:x0/n,y:y0/n,w:w/n,h:h/n,aspect:w*img.width/(h*img.height),sin:Math.sin(angle),cos:Math.cos(angle)}
}

export async function prepareViews(photos,remove=true){
  const side=Math.ceil(Math.sqrt(photos.length)),n=side<=2?896:side===3?640:512
  const atlas=canvas(side*n),ctx=atlas.getContext('2d',{willReadFrequently:true})
  const views=[]
  const map=canvas(192),mc=map.getContext('2d',{willReadFrequently:true})
  const box=[]
  for(const p of photos){
    const f=await prepare(p,remove,256)
    views.push(f)
    await tick()
  }
  // A centered turntable keeps its axis in the same column, even when an
  // asymmetric subject changes the center of its bounding box as it turns.
  const centered=views.length>1&&views.every(v=>Math.abs(v.x+v.w/2-.5)<.16)
  const widest=Math.max(1,...views.map(v=>{
    v.pivot=centered?(.5-v.x)/v.w:.5
    return v.aspect*2*Math.max(v.pivot,1-v.pivot)
  }))
  let H=.88/widest
  for(let i=0;i<views.length;i++){
    const v=views[i], x=i%side,y=Math.floor(i/side),w=v.aspect*H
    const params=[v.x,v.y,v.w,v.h]
    const dest=[.5-w*v.pivot,.5-H/2,w,H]
    for(let [context,img,k,ox,oy] of [[ctx,v.img,n,x,y],[mc,v.mask,192,0,0]]){
      context.clearRect(ox*k,oy*k,k,k)
      context.drawImage(img,params[0]*img.width,params[1]*img.height,
        params[2]*img.width,params[3]*img.height,(ox+dest[0])*k,(oy+dest[1])*k,w*k,H*k)
    }
    v.px=mc.getImageData(0,0,192,192).data
    const tile=ctx.getImageData(x*n,y*n,n,n)
    extendBorder(tile.data,v.px,n)
    ctx.putImageData(tile,x*n,y*n)
    box.push(new T.Vector4(v.cos,v.sin,x,y))
    delete v.img;delete v.mask
  }
  return {atlas,views,box,H,side}
}

// Extend subject colour past the silhouette. Parallel rays at grazing
// angles otherwise sample the original background or a neighbouring tile.
function extendBorder(pixels,mask,n){
  const q=new Uint32Array(n*n),row=new Uint32Array(n)
  for(let i=0;i<n;i++)row[i]=Math.floor((i+.5)*192/n)
  let end=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,m=row[y]*192+row[x]
    const valid=pixels[4*i+3]>180&&mask[4*m+3]>210&&
      mask[4*(m-1)+3]>210&&mask[4*(m+1)+3]>210&&
      mask[4*(m-192)+3]>210&&mask[4*(m+192)+3]>210&&
      mask[4*(m-193)+3]>210&&mask[4*(m+193)+3]>210&&
      mask[4*(m-191)+3]>210&&mask[4*(m+191)+3]>210
    if(!valid)pixels[4*i+3]=0
    else{
      pixels[4*i+3]=255
      q[end++]=i
    }
  }
  const rgba=new Uint32Array(pixels.buffer)
  function fill(i,c){
    if(pixels[4*i+3]===0){rgba[i]=c;q[end++]=i}
  }
  let j=0
  for(let pass=0;pass<n*.05;pass++){
    const stop=end
    for(;j<stop;j++){
      const i=q[j],c=rgba[i]
      if(i%n)fill(i-1,c)
      if(i%n!==n-1)fill(i+1,c)
      fill(i+n,c);fill(i-n,c)
    }
  }
}

// Distance to the silhouette boundary plus luminance provides single-view relief.
function relief(view,estimated=false) {
  const n=192,s=n*n,d=new Float32Array(s),a=view.px
  for(let j=0;j<s;j++)d[j]=a[4*j+3]>96?255:0
  for(let i=n;i<s;i++)d[i]=Math.min(d[i],1+Math.min(d[i-n],d[i-1]))
  for(let i=s-n-1;i>=0;i--)d[i]=Math.min(d[i],1+Math.min(d[i+n],d[i+1]))
  for(let i=0;i<s;i++) if(d[i]){
    const lum=(a[4*i]*.3+a[4*i+1]*.6+a[4*i+2]*.1)/255
    d[i]=.035+.146*Math.sqrt(d[i]/86)+.057*lum
  }
  if(estimated){
    // Round each horizontal cross-section to give the back a volume of its own.
    for(let y=0;y<n;y++){
      let l=0,r=n-1
      while(l<n&&!d[y*n+l])l++
      while(r>l&&!d[y*n+r])r--
      const span=(r-l+1)/2
      for(let x=l;x<=r;x++){
        const k=y*n+x
        if(!d[k])continue
        const shape=Math.sqrt(Math.max(0,1-((x-(l+r)/2)/span)**2))
        const radius=Math.min(.155,span/n*.92)
        d[k]=.016+radius*shape*.84+.135*d[k]
      }
    }
  }
  return d
}

// Surface nets over the intersection of calibrated, parallel silhouette cones.
function mesh(views,asRelief,smooth) {
  const n=views.length>8?88:104,row=n*n, field=new Uint8Array(n*row)
  const coords=Array.from({length:n},(_,i)=>(i-(n-1)/2)/(n-4))
  const map=views.map(v=>{
    let cols=new Int16Array(row)
    for(let k=0;k<n;k++)for(let i=0;i<n;i++)
      cols[k*n+i]=Math.round(191*(.5+coords[i]*v.cos-coords[k]*v.sin))
    return cols
  })
  const one=views[0]
  const parallel=views.every(v=>Math.abs(v.sin*one.cos-v.cos*one.sin)<.28)
  const height=parallel?relief(one,views.some(v=>v.inferred)):null
  for(let y=1;y<n-1;y++){
    const sy=Math.round(191*(.5-coords[y]))
    if(sy<0||sy>=192)continue
    for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
      let valid=0
      const id=z*n+x
      for(let i=0;i<views.length;i++){
        const sx=map[i][id]
        if(sx<0||sx>=192)continue
        let k=sy*192+sx
        if(views[i].px[k*4+3]<100)continue
        if(parallel&&i===0){
          let f=coords[x]*one.sin+coords[z]*one.cos
          if(asRelief?(f>height[k]||f<-.55*height[k]):Math.abs(f)>height[k]*1.27)continue
        }
        valid++
      }
      if(valid>=views.length-Math.floor(views.length*.12))field[z*row+y*n+x]=1
    }
  }
  const points=[],triangles=[],vtx=new Int32Array(field.length)
  const strides=[1,n,row], offsets=[0,1,n,n+1,row,row+1,row+n,row+n+1]
  const edges=[]
  for(let i=0;i<8;i++)for(let j=1;j<8;j*=2)if(!(i&j))edges.push([i,i+j])
  for(let z=0;z<n-1;z++)for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){
    const id=z*row+y*n+x, b=field[id]
    if(b===field[id+1]&&b===field[id+n]&&b===field[id+n+1]&&b===field[id+row]&&
       b===field[id+row+1]&&b===field[id+row+n]&&b===field[id+row+n+1])continue
    let u=0,v=0,w=0,t=0
    for(const [p,q] of edges)if(field[id+offsets[p]]!==field[id+offsets[q]]){
      u+=(p&1)+(q&1);v+=((p&2)+(q&2))/2;w+=((p&4)+(q&4))/4;t+=2
    }
    const a=vtx[id]=points.length/3
    points.push(coords[x]+u/t/(n-4),coords[y]+v/t/(n-4),coords[z]+w/t/(n-4))
    for(let i=0;i<3;i++){
      if(b===field[id+strides[i]])continue
      const l=strides[(i+1)%3],r=strides[(i+2)%3]
      const c=vtx[id-l],d=vtx[id-l-r],e=vtx[id-r]
      if(b)triangles.push(a,c,d,a,d,e)
      else triangles.push(a,e,d,a,d,c)
    }
  }
  if(points.length<100)throw Error('轮廓重合太少，请核对照片角度或改用单图背面推测')
  const packed=new Float32Array(points), avg=new Float32Array(points.length), count=new Uint16Array(points.length/3)
  for(let pass=0;pass<smooth;pass++){
    avg.fill(0);count.fill(0)
    for(let k=0;k<triangles.length;k++){
      const a=triangles[k],b=triangles[k%3===2?k-2:k+1]
      count[a]++
      for(let j=0;j<3;j++)avg[a*3+j]+=packed[b*3+j]
    }
    for(let k=0;k<packed.length;k++)packed[k]=packed[k]*.25+.75*avg[k]/Math.max(1,count[Math.floor(k/3)])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(packed,3))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  return geo
}

// Store the front surface along each capture ray. Reject textures projected
// through the mesh onto an occluded part of the subject.
function depthAtlas(geom,views,side){
  const n=128, width=side*n, map=new Uint8Array(width*width)
  const pos=geom.attributes.position.array
  for(const [i,v] of views.entries()){
    const offset=(i%side)*n+Math.floor(i/side)*n*width
    for(let j=0;j<pos.length;j+=3){
      const x=Math.floor(n*(.5+pos[j]*v.cos-pos[j+2]*v.sin))
      const y=Math.floor(n*(.5-pos[j+1]))
      if(x<1||x>=n-1||y<1||y>=n-1)continue
      const value=Math.round(160*(.75+pos[j]*v.sin+pos[j+2]*v.cos))
      const index=offset+y*width+x
      for(let k=index-width;k<=index+width;k+=width){
        map[k-1]=Math.max(map[k-1],value)
        map[k]=Math.max(map[k],value)
        map[k+1]=Math.max(map[k+1],value)
      }
    }
  }
  const tex=new T.DataTexture(map,width,width,T.RedFormat)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

export function buildObject(prepared,strength,variant){
  const {views,atlas,box,side}=prepared
  const single=views.length===1
  const geom=mesh(views,single,[4,9,2,14,6,3][variant])
  const texture=new T.CanvasTexture(atlas)
  texture.flipY=false
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  const mat=new T.ShaderMaterial({
    uniforms:{atlas:{value:texture},depthMap:{value:depthAtlas(geom,views,side)},directions:{value:box},eye:{value:new T.Vector2()}},
    side:T.DoubleSide,
    vertexShader:`varying vec3 p; varying vec3 n; varying vec3 lightN;
      void main(){p=position;n=normal;lightN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D atlas; uniform sampler2D depthMap; uniform vec4 directions[${views.length}];
      varying vec3 p;varying vec3 n;varying vec3 lightN;uniform vec2 eye;
      void main(){
        vec3 shade=vec3(0.);float total=0.;vec3 normal=normalize(n);
        for(int i=0;i<${views.length};i++){
          vec4 d=directions[i];
          vec2 uv=vec2(p.x*d.x-p.z*d.y,-p.y)+.5;
          vec2 q=(clamp(uv,.035,.965)+d.zw)/${side}.;
          vec4 c=texture2D(atlas,q);
          float delta=texture2D(depthMap,q).r*1.59375-.75-dot(p.xz,d.yx);
          float visibility=1.-.999*smoothstep(.024,.09,delta);
          float alignment=dot(normal.xz,d.yx);
          float camera=dot(eye,d.yx);
          float weight=(.006+.994*pow(max(0.,alignment),3.))*exp(12.*(camera-1.))*c.a*visibility;
          if(${views.some(v=>v.inferred)?'true':'false'} && camera < -.28) weight=0.;
          shade+=c.rgb*weight;
          total+=weight;
        }
        vec3 c=total>0.?shade/total:vec3(.75);
        float light=dot(normalize(lightN),normalize(vec3(-.35,.5,1.)));
        gl_FragColor=vec4(c*(.84+.18*light),1.);
      }`
  })
  const obj=new T.Mesh(geom,mat)
  const depth=(.52+strength*.008)*[1,.75,1.23,.92,.63,1.34][variant]
  obj.scale.set(3.12,3.12,3.12*depth)
  obj.position.y=1.4
  return obj
}
