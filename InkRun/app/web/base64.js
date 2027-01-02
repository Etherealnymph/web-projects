export function fromBase64(data) {
  const str=atob(data), out=new Uint8Array(str.length);
  for(let i=0;i<str.length;i++) out[i]=str.charCodeAt(i);
  return out;
}
export function toBase64(a) {
  const chunks=[];
  for(let i=0;i<a.length;i+=16384) chunks.push(String.fromCharCode(...a.subarray(i,i+16384)));
  return btoa(chunks.join(''));
}
