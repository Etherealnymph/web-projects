/* FolioNest speech inference. Independent, optional WebAssembly SIMD kernels.
 * Rebuild from the project root with Zig 0.14.1:
 * zig cc -target wasm32-freestanding -O3 -msimd128 -nostdlib -ffreestanding \
 *   -Wl,--no-entry -Wl,--export=matrix -Wl,--export=attend \
 *   -Wl,--export=__heap_base -Wl,--export=filter4 -Wl,--strip-all src/voice/kernels.c -o src/voice/voice.wasm
 */
#include <wasm_simd128.h>

typedef v128_t vec;
#define load(p) wasm_v128_load(p)
#define store(p,x) wasm_v128_store(p,x)
#define splat(x) wasm_f32x4_splat(x)
#define add(a,b) wasm_f32x4_add(a,b)
#define mul(a,b) wasm_f32x4_mul(a,b)

/* A [rows x k], W [cols x k]. Pack eight output channels side by side,
 * then accumulate four frames at once. Input and output are row-major.
 * cols must be divisible by eight. The caller supplies 8*k scratch floats.
 */
void matrix(const float *restrict a, const float *restrict w, const float *bias,
            float *restrict out, int rows, int cols, int k, float *pack) {
    for (int j = 0; j < cols; j += 8) {
        for (int p = 0; p < k; p++)
            for (int c = 0; c < 8; c++) pack[p*8+c] = w[(j+c)*k+p];
        vec b0 = bias ? load(bias+j) : splat(0);
        vec b1 = bias ? load(bias+j+4) : splat(0);
        int t = 0;
        for (; t + 4 <= rows; t += 4) {
            vec x0=b0, y0=b1, x1=b0, y1=b1, x2=b0, y2=b1, x3=b0, y3=b1;
            const float *r = a + t*k;
            for (int p = 0; p < k; p++) {
                vec l=load(pack+p*8), h=load(pack+p*8+4);
                vec u = splat(r[p]);
                x0=add(x0,mul(u,l)); y0=add(y0,mul(u,h));
                u = splat(r[p+k]);
                x1=add(x1,mul(u,l)); y1=add(y1,mul(u,h));
                u = splat(r[p+2*k]);
                x2=add(x2,mul(u,l)); y2=add(y2,mul(u,h));
                u = splat(r[p+3*k]);
                x3=add(x3,mul(u,l)); y3=add(y3,mul(u,h));
            }
            float *d = out+t*cols+j;
            store(d,x0); store(d+4,y0);
            store(d+cols,x1); store(d+cols+4,y1);
            store(d+2*cols,x2); store(d+2*cols+4,y2);
            store(d+3*cols,x3); store(d+3*cols+4,y3);
        }
        for (; t < rows; t++) {
            vec x=b0, y=b1;
            for (int p = 0; p < k; p++) {
                vec u=splat(a[t*k+p]);
                x=add(x,mul(u,load(pack+p*8)));
                y=add(y,mul(u,load(pack+p*8+4)));
            }
            store(out+t*cols+j,x); store(out+t*cols+j+4,y);
        }
    }
}

/* For softmax and gain (x <= 6), reduce the argument to
 * [-ln(2)/2, ln(2)/2] and evaluate the degree-six Taylor polynomial. */
static inline vec exponential(vec x) {
    x=wasm_f32x4_max(x,splat(-80));
    vec n=wasm_f32x4_nearest(mul(x,splat(1.4426950408889634f)));
    x=wasm_f32x4_sub(x,mul(n,splat(0.6931471805599453f)));
    vec power=wasm_i32x4_shl(wasm_i32x4_trunc_sat_f32x4(add(n,splat(127))),23);
    vec p=splat(1.f/720);
    p=add(splat(1.f/120),mul(x,p));
    p=add(splat(1.f/24),mul(x,p));
    p=add(splat(1.f/6),mul(x,p));
    p=add(splat(0.5f),mul(x,p));
    p=add(splat(1),mul(x,p));
    return mul(power,add(splat(1),mul(x,p)));
}

/* Row blocks avoid a quadratic attention allocation. Keys are padded to a
 * multiple of eight; mask that padding before normalising. V is transposed. */
void attend(const float *q, const float *k, const float *v, float *out,
            int count, int width, float scale, float *scratch) {
    int stride = (count+7)&~7;
    float *pack = scratch + 64*stride;
    for (int base = 0; base < count; base += 64) {
        int rows = count-base < 64 ? count-base : 64;
        matrix(q+base*width,k,0,scratch,rows,stride,width,pack);
        for (int t=0; t<rows; t++) {
            float *r=scratch+t*stride;
            for (int i=count; i<stride; i++) r[i]=-1.e30f;
            vec top=load(r);
            for (int i=4; i<stride; i+=4) top=wasm_f32x4_max(top,load(r+i));
            top=wasm_f32x4_max(top,wasm_i32x4_shuffle(top,top,2,3,0,1));
            top=wasm_f32x4_max(top,wasm_i32x4_shuffle(top,top,1,0,3,2));
            vec sum=splat(0);
            for (int i=0; i<stride; i+=4) {
                vec e=exponential(mul(wasm_f32x4_sub(load(r+i),top),splat(scale)));
                sum=add(sum,e); store(r+i,e);
            }
            sum=add(sum,wasm_i32x4_shuffle(sum,sum,2,3,0,1));
            sum=add(sum,wasm_i32x4_shuffle(sum,sum,1,0,3,2));
            vec z=wasm_f32x4_div(splat(1),sum);
            for (int i=0; i<stride; i+=4) store(r+i,mul(load(r+i),z));
        }
        matrix(scratch,v,0,out+base*width,rows,width,stride,pack);
    }
}

// Four independent frames occupy the four lanes. The real and imaginary
// inputs contain the windowed excitation and the real cepstrum respectively.
#define sub(a,b) wasm_f32x4_sub(a,b)
static void transform(vec *r, vec *i, int size, const float *cosine, const float *sine) {
    for (int a=1,b=0; a<size; a++) {
        int bit=size>>1;
        for (; b&bit; bit>>=1) b^=bit;
        b^=bit;
        if (a<b) {
            vec t=r[a]; r[a]=r[b]; r[b]=t;
            t=i[a]; i[a]=i[b]; i[b]=t;
        }
    }
    for (int span=2; span<=size; span*=2) {
        const int step=size/span;
        for (int j=0; j<span/2; j++) {
            vec c=splat(cosine[j*step]), s=splat(sine[j*step]);
            for (int a=j; a<size; a+=span) {
                int b=a+span/2;
                vec x=sub(mul(r[b],c),mul(i[b],s)), y=add(mul(r[b],s),mul(i[b],c));
                r[b]=sub(r[a],x); i[b]=sub(i[a],y);
                r[a]=add(r[a],x); i[a]=add(i[a],y);
            }
        }
    }
}

// Fold phases onto [-pi/2,pi/2] and evaluate sine and cosine together.
static inline void phase(vec x, vec *c, vec *s) {
    const vec pi=splat(3.141592653589793f);
    vec turns=wasm_f32x4_nearest(mul(x,splat(.15915494309189535f)));
    x=sub(x,mul(turns,splat(6.283185307179586f)));
    vec large=wasm_f32x4_gt(wasm_f32x4_abs(x),splat(1.57079632679f));
    vec signed_pi=wasm_v128_or(pi,wasm_v128_and(x,splat(-0.f)));
    x=wasm_v128_bitselect(sub(signed_pi,x),x,large);
    vec y=mul(x,x), a=splat(1.f/479001600), b=splat(1.f/6227020800.f);
    a=sub(mul(a,y),splat(1.f/3628800)); b=sub(mul(b,y),splat(1.f/39916800));
    a=add(mul(a,y),splat(1.f/40320));   b=add(mul(b,y),splat(1.f/362880));
    a=sub(mul(a,y),splat(1.f/720));     b=sub(mul(b,y),splat(1.f/5040));
    a=add(mul(a,y),splat(1.f/24));      b=add(mul(b,y),splat(1.f/120));
    a=sub(mul(a,y),splat(1.f/2));       b=sub(mul(b,y),splat(1.f/6));
    *c=wasm_v128_xor(add(mul(a,y),splat(1)),wasm_v128_and(large,splat(-0.f)));
    *s=mul(x,add(mul(b,y),splat(1)));
}

static inline vec gather(const float *p,int step) {
    return wasm_f32x4_make(p[0],p[step],p[2*step],p[3*step]);
}

// Input and cepstral rows are zero-padded through the final group of four.
// Output has frames * hop + size cells and starts at offset size / 2.
void filter4(const float *input, const float *cep, const float *tables,
             float *out, float *norm, int frames, int size, int hop) {
    vec r[512],i[512];
    int half=size/2;
    const float *cosine=tables+size, *sine=cosine+half;
    for (int f=0; f<frames; f+=4) {
        for (int p=0; p<size; p++) {
            r[p]=mul(gather(input+f*hop+p,hop),splat(tables[p]));
            i[p]=gather(cep+f*size+p,size);
        }
        transform(r,i,size,cosine,sine);
        for (int k=0; k<=half; k++) {
            int mirror=k ? size-k : 0;
            vec a=mul(add(r[k],r[mirror]),splat(.5f));
            vec b=mul(sub(i[k],i[mirror]),splat(.5f));
            vec loggain=mul(add(i[k],i[mirror]),splat(.5f));
            vec angle=mul(sub(r[mirror],r[k]),splat(.5f));
            vec amp=exponential(wasm_f32x4_pmin(splat(6),wasm_f32x4_pmax(splat(-14),loggain)));
            vec c,s;
            phase(angle,&c,&s);
            r[k]=mul(amp,sub(mul(a,c),mul(b,s)));
            i[k]=wasm_f32x4_neg(mul(amp,add(mul(a,s),mul(b,c))));
            if (k && k<half) { r[mirror]=r[k]; i[mirror]=wasm_f32x4_neg(i[k]); }
        }
        transform(r,i,size,cosine,sine);
        int valid=frames-f<4 ? frames-f : 4;
        for (int j=0; j<size; j++) {
            float w=tables[j];
            float values[4];
            store(values,mul(r[j],splat(w/size)));
            for (int t=0; t<valid; t++) {
                int at=(f+t)*hop+j;
                out[at]+=values[t];
                norm[at]+=w*w;
            }
        }
    }
}
