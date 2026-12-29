/* Fallback for WebAssembly runtimes predating SIMD. Rebuild with Zig 0.14.1:
 * zig cc -target wasm32-freestanding -O3 -nostdlib -ffreestanding \
 *   -Wl,--no-entry -Wl,--export=matrix -Wl,--export=__heap_base -Wl,--strip-all \
 *   src/voice/scalar.c -o src/voice/voice-basic.wasm
 * Like kernels.c the caller guarantees that cols is divisible by eight.
 */
void matrix(const float *restrict a,const float *restrict w,const float *bias,float *restrict out,int rows,int cols,int k,float *tmp){
  for(int t=0;t<rows;t+=4){
    int u=t+1<rows?t+1:t, v=t+2<rows?t+2:t, z=t+3<rows?t+3:t;
    for(int j=0;j<cols;j+=2){
      float x=bias[j],y=x,f=x,g=x;
      float h=bias[j+1],l=h,m=h,n=h;
      for(int i=0;i<k;i++){
        float q=w[j*k+i],r=w[(j+1)*k+i];
        float p=a[t*k+i],b=a[u*k+i],c=a[v*k+i],d=a[z*k+i];
        x+=q*p; y+=q*b; f+=q*c; g+=q*d;
        h+=r*p; l+=r*b; m+=r*c; n+=r*d;
      }
      out[t*cols+j]=x; out[t*cols+j+1]=h;
      out[u*cols+j]=y; out[u*cols+j+1]=l;
      out[v*cols+j]=f; out[v*cols+j+1]=m;
      out[z*cols+j]=g; out[z*cols+j+1]=n;
    }
  }
}
