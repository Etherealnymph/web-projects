import {openDB} from 'idb';
export const db=openDB('FolioNest.local.v1',1,{
  upgrade(store){
    for(const name of ['books','marks','records','postings','payload','pages','shelf','assets','text']){
      store.createObjectStore(name);
    }
  }
});
export const get=async(store,key)=>(await db).get(store,key);
export const put=async(store,val,key)=>(await db).put(store,val,key);
export const all=async store=>(await db).getAll(store);
export const remove=async(store,key)=>(await db).delete(store,key);
export const scope=id=>IDBKeyRange.bound([id,0],[id,Number.MAX_SAFE_INTEGER]);
export async function forget(id){
  const tables=['books','marks','records','postings','payload','pages','text','assets'];
  const tx=(await db).transaction(tables,'readwrite');
  tx.objectStore('postings').delete(['shelf',id]);
  for(const table of tables)
    tx.objectStore(table).delete(['pages','text','assets'].includes(table)?scope(id):id);
  await tx.done;
}
export async function storePages(id,start,pages){
  const tx=(await db).transaction(['text','pages'],'readwrite');
  for(let i=0;i<pages.length;i++){
    const {text,...rest}=pages[i],key=[id,start+i];
    tx.objectStore('text').put(text,key);
    if(Object.keys(rest).length)tx.objectStore('pages').put(rest,key);
  }
  await tx.done;
}
export const readPage=async(id,p)=>{const [text,details]=await Promise.all([get('text',[id,p]),get('pages',[id,p])]);return {text:text||'',...details}};

// One consistent snapshot avoids starting one separate IndexedDB transaction per book.
export async function librarySnapshot(){
  const tx=(await db).transaction(['books','marks','shelf']);
  const marks=tx.objectStore('marks'),shelf=tx.objectStore('shelf');
  const [books,ids,rows,folders,seeded]=await Promise.all([
    tx.objectStore('books').getAll(),marks.getAllKeys(),marks.getAll(),
    shelf.get('folders'),shelf.get('sample-v1')
  ]);
  const notes=Object.create(null);
  ids.forEach((id,i)=>{notes[id]=rows[i]});
  return {books,notes,folders,seeded};
}
