// FNV2: length-prefixed JSON directory followed by aligned tensors/assets.
// The packed weights and index are produced by scripts/voicebank.py.
function half(bits){
  const sign=bits&32768?-1:1, exp=(bits>>10)&31, frac=bits&1023;
  return exp?sign*(1+frac/1024)*2**(exp-15):sign*frac*2**-24;
}
const fp16=Float32Array.from({length:65536},(_,i)=>half(i));
export function bank(data){
  const view=new DataView(data),decoder=new TextDecoder();
  if(view.getUint32(0)!==0x464e5632)throw Error('语音资源版本不匹配');
  const head=view.getUint32(4,true),start=head+8;
  const dir=JSON.parse(decoder.decode(new Uint8Array(data,8,head)));
  const tensors={},files={};
  for(const [key,[offset,type,shape]] of Object.entries(dir.tensors)){
    const size=shape.reduce((a,b)=>a*b,1),from=start+offset;
    const arr=new Float32Array(size);
    if(type===8){
      const b=new Int8Array(data,from,size/32*34);
      for(let k=0,n=0;k<size;n+=34){
        const scale=fp16[view.getUint16(from+n,true)];
        for(let j=2;j<34;j++)arr[k++]=scale*b[n+j];
      }
    }else if(type===1){
      const b=new Uint16Array(data,from,size);
      for(let j=0;j<size;j++)arr[j]=fp16[b[j]];
    }else if(type===0)arr.set(new Float32Array(data,from,size));
    else throw Error('未知的语音数据类型');
    tensors[key]={shape,data:arr};
  }
  for(const [name,[offset,n]] of Object.entries(dir.files))files[name]=new Uint8Array(data,start+offset,n);
  return {tensors,files};
}

// WebAssembly is optional. Without SIMD the same model runs in JavaScript.
let simd;
export async function accelerate(bytes){
  const {instance}=await WebAssembly.instantiate(bytes);
  simd=instance.exports;
}
export function accelerated(kernel='matrix'){return !!simd?.[kernel]}
function scratch(count){
  const at=simd.__heap_base.value,mem=simd.memory;
  const needed=at+4*count-mem.buffer.byteLength;
  if(needed>0)mem.grow(Math.ceil(needed/65536));
  return new Float32Array(mem.buffer,at,count);
}
export function matrix(x,rows,w,bias,cols,k,y){
  const wi=rows*k,bi=wi+cols*k,yi=bi+cols,tmp=yi+rows*cols;
  const buf=scratch(tmp+8*k),p=buf.byteOffset;
  buf.set(x,0);buf.set(w,wi);buf.set(bias,bi);
  simd.matrix(p,p+4*wi,p+4*bi,p+4*yi,rows,cols,k,p+4*tmp);
  y.set(buf.subarray(yi,tmp));
  return y;
}
export function attend(q,k,v,count,width,scale,y){
  const stride=(count+7)&~7,n=stride*width,work=n*4;
  const buf=scratch(work+64*stride+8*Math.max(stride,width)),p=buf.byteOffset;
  buf.set(q);buf.set(k,n);
  for(let i=0;i<width;i++){
    const base=n*2+i*stride;
    buf.set(v.subarray(i*count,(i+1)*count),base);
    buf.fill(0,base+count,base+stride);
  }
  simd.attend(p,p+4*n,p+8*n,p+12*n,count,width,scale,p+4*work);
  y.set(buf.subarray(n*3,n*3+count*width));
  return y;
}

export function filter(source,size,hop,frames,cepstrum,table){
  const count=(frames+3)&~3,block=count*hop+size,n=source.length;
  const cp=block,tab=cp+count*size,out=tab+2*size,norm=out+block;
  const buf=scratch(norm+block),p=buf.byteOffset;
  buf.fill(0);
  buf.set(source,size/2);
  buf.set(table.window,tab);
  buf.set(table.cos,tab+size);
  buf.set(table.sin,tab+size+size/2);
  for(let f=0;f<frames;f++)cepstrum(f,buf.subarray(cp+f*size,cp+(f+1)*size));
  simd.filter4(p,p+4*cp,p+4*tab,p+4*out,p+4*norm,frames,size,hop);
  const audio=new Float32Array(n);
  for(let j=0,j0=size/2;j<n;j++,j0++)audio[j]=buf[out+j0]/buf[norm+j0];
  return audio;
}
