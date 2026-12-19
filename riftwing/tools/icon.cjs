// Original geometric fighter silhouette and six true-alpha icon tiles.
const fs=require('node:fs'),z=require('node:zlib'),path=require('node:path');
const assets=path.resolve(__dirname,'../assets');
const paths=[
 [[50,0],[59,19],[60,34],[100,74],[98,86],[63,73],[61,87],[70,96],[69,100],[50,94],[31,100],[30,96],[39,87],[37,73],[2,86],[0,74],[40,34],[41,19]],
 [[50,20],[44,43],[50,56],[56,43]],
 [[15,72],[39,49],[40,62]],
 [[85,72],[61,49],[60,62]],
 [[45,67],[50,74],[55,67],[54,84],[50,87],[46,84]]
];
const colors=[[0,154,228],[108,120,210],[159,80,163]], sizes=[256,128,64,48,32,16];
const d=paths.map(p=>'M'+p.map(x=>x.join(' ')).join('L')+'Z').join('');
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112"><linearGradient id="sky" x1="0%" y1="0%" x2="108.911%" y2="89.109%"><stop stop-color="#009AE4"/><stop offset=".5" stop-color="#6C78D2"/><stop offset="1" stop-color="#9F50A3"/></linearGradient><path d="'+d+'" fill-rule="evenodd" fill="url(#sky)"/></svg>';
fs.writeFileSync(path.join(assets,'riftwing.svg'),svg);
// The center window is narrower than two samples at 16 px. Hint the openings
// to the pixel grid so even the smallest taskbar tile has fully clear cutouts.
const tiny=[paths[0],[[50,18],[40.5,43],[50,58],[59.5,43]],paths[2],paths[3],
 [[42,68],[50,72],[58,68],[58,82],[50,88],[42,82]]];
function inside(x,y,outlines){
  let odd=false;
  for(const poly of outlines)for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)odd=!odd;
  }
  return odd;
}
function chunk(tag,data){
  const out=Buffer.alloc(data.length+12);
  out.writeUInt32BE(data.length);out.write(tag,4);data.copy(out,8);
  let crc=-1;
  for(let i=4;i<out.length-4;i++){
    crc^=out[i];for(let j=0;j<8;j++)crc=(crc>>>1)^(crc&1?0xedb88320:0);
  }
  out.writeUInt32BE((crc^-1)>>>0,out.length-4);
  return out;
}
function tile(n){
  const hdr=Buffer.alloc(13);hdr.writeUInt32BE(n);hdr.writeUInt32BE(n,4);hdr[8]=8;hdr[9]=6;
  const raw=Buffer.alloc((n*4+1)*n),N=6;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let coverage=0;
    for(let i=0;i<N;i++)for(let j=0;j<N;j++)coverage+=inside((x+(i+.5)/N)/n*112-6,(y+(j+.5)/N)/n*112-6,n===16?tiny:paths);
    const t=Math.max(0,Math.min(1,((.55*x+.45*y+.5)/n*112-6)/100))*2,k=t<1?0:1;
    const idx=y*(n*4+1)+x*4+1;
    for(let c=0;c<3;c++)raw[idx+c]=Math.round(colors[k][c]+(t-k)*(colors[k+1][c]-colors[k][c]));
    raw[idx+3]=Math.round(255*coverage/(N*N));
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),chunk('IDAT',z.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
const tiles=sizes.map(tile), header=Buffer.alloc(6+16*sizes.length);
header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);
let offset=header.length;
sizes.forEach((n,i)=>{
  const o=i*16+6;header[o]=header[o+1]=n&255;
  header.writeUInt16LE(1,o+4);header.writeUInt16LE(32,o+6);
  header.writeUInt32LE(tiles[i].length,o+8);header.writeUInt32LE(offset,o+12);offset+=tiles[i].length;
});
fs.writeFileSync(path.join(assets,'riftwing.ico'),Buffer.concat([header,...tiles]));
fs.writeFileSync(path.join(assets,'riftwing.png'),tiles[0]);
