// Run with node export.cjs anywhere. All paths are relative to this asset folder.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
global.THREE=require('./vendor/three.min.js');
global.Isles=require('./src/catalog.js');
for(const k of ['units','soldiers','terrain','bases','library'])require('./src/'+k+'.js');
const encode=require('./glb.cjs');
const items=Isles.assetList(),metadata=[];
const base=__dirname;
for(const entry of items){
  const {make,...data}=entry;
  const obj=make();if(!obj.name)obj.name=data.id;
  const bounds=new THREE.Box3().setFromObject(obj);
  const {buffer,nodes,animated}=encode(obj,data,Isles.pose);
  fs.mkdirSync(path.join(base,data.category),{recursive:true});
  fs.writeFileSync(path.join(base,data.file),buffer);
  metadata.push({...data,nodes,animated,bytes:buffer.length,sha256:crypto.createHash('sha256').update(buffer).digest('hex'),
    min:bounds.min.toArray(),max:bounds.max.toArray()});
}
fs.writeFileSync(path.join(base,'manifest.json'),JSON.stringify({
  version:1,format:'glTF 2.0 binary',up:'+Y',forward:'-Z',units:'game units',categories:Isles.categories,
  count:metadata.length,items:metadata
},null,2)+'\n');
console.log('Exported',metadata.length,'assets /',metadata.filter(m=>m.animated).length,'animated');
