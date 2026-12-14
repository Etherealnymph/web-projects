import { validFolder } from './core.mjs'

const session = document.querySelector('meta[name=local-session]').content
export const local = !!session
export const canPick = !!window.showDirectoryPicker

async function api(method, params, binary=false) {
  const response = await fetch('./api/' + method, {
    method:'POST',
    headers:{'X-Session':session},
    body:params instanceof Blob ? params : JSON.stringify(params)
  })
  if (!response.ok) throw Error((await response.json()).error || '本地服务出错')
  return binary ? response.blob() : response.json()
}

export const browse = async () => (await api('pick', {})).path
export const savePreference = code => api('preference',{code})
export async function scanLocal(path) {
  const data = await api('list',{path})
  return {
    name:data.name, path:data.path,
    files:data.files.map(({id,name})=>({name,load:async()=>new File([await api('pdf',{id},true)],name,{type:'application/pdf'})}))
  }
}

export async function folderFiles(handle) {
  const files = []
  for await (const entry of handle.values()) {
    if (entry.kind==='file' && /\.pdf$/i.test(entry.name)) files.push({name:entry.name,load:()=>entry.getFile()})
  }
  return {name:handle.name,files}
}

export async function dropped(transfer) {
  const entries = [...transfer.items].map(item=>item.webkitGetAsEntry?.()).filter(Boolean)
  const folder = entries.find(e=>e.isDirectory)
  if (!folder) return {name:'所选文件',files:[...transfer.files]}
  if (entries.length!==1) throw Error('一次请拖入一个文件夹。')
  const reader = folder.createReader()
  const files = []
  while (true) {
    const batch = await new Promise((ok,fail)=>reader.readEntries(ok,fail))
    if (!batch.length) break
    for (const entry of batch) if (entry.isFile && /\.pdf$/i.test(entry.name)) {
      files.push({name:entry.name,load:()=>new Promise((ok,fail)=>entry.file(ok,fail))})
    }
  }
  return {name:folder.name,files}
}

export async function descend(root,path,create=false) {
  if (!path) return root
  if (/^([/\\]|\w:)/.test(path)) throw Error('这里填写所选目录下的相对路径。输入完整路径请用本地版。')
  for (const name of path.split(/[/\\]/)) {
    if (!validFolder(name) || name==='..') throw Error('子目录名无效，请检查路径。')
    root = await root.getDirectoryHandle(name,{create})
  }
  return root
}

function download(blob,name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

export async function writeCSV(text,name,path,root) {
  const blob = new Blob([text],{type:'text/csv;charset=utf-8'})
  if (local && path) {
    const saved = await api('csv',new Blob([JSON.stringify({path,name:name+'.csv'})+'\n',blob]))
    return '已保存到所选目录，文件为 ' + saved.filename
  }
  if (root) {
    const parent = await descend(root,path,true)
    let key = name + '.csv', serial = 1
    while (await exists(parent,key)) key = name + ' (' + ++serial + ').csv'
    await writeFile(parent,key,blob)
    return '已保存到所选目录，文件为 ' + key
  }
  download(blob,name+'.csv')
  return '已生成 ' + name + '.csv，请在浏览器下载列表中查看。'
}

async function writeFile(dir,key,blob) {
  if (await exists(dir,key)) throw Error('目标目录中已有重名文件，已停止写入。')
  const file = await dir.getFileHandle(key,{create:true})
  const stream = await file.createWritable()
  await stream.write(blob)
  await stream.close()
}

async function exists(dir,name) {
  try { await dir.getFileHandle(name); return true }
  catch (e) {
    if (e.name==='TypeMismatchError') return true
    if (e.name==='NotFoundError') return false
    throw e
  }
}

export async function writeGroups(groups,path,root,progress) {
  if (!local && root) {
    const parent = await descend(root,path,true)
    const written = []
    for (const {name,files} of groups) {
      let folder = name, serial = 1
      while (await exists(parent,folder)) folder = name + ' (' + ++serial + ')'
      const dir = await parent.getDirectoryHandle(folder,{create:true})
      for (const [key,blob] of files) {
        progress()
        await writeFile(dir,key,blob)
      }
      written.push(folder)
    }
    return '已在所选目录生成 ' + written.join('、')
  }
  if (!local && path) throw Error('请先选择允许写入的目录，或清空路径下载 ZIP。')
  const {zipSync} = await import('./static/fflate.mjs')
  const archive = Object.create(null)
  for (const {name,files} of groups) {
    for (const [key,blob] of files) {
      progress()
      archive[name+'/'+key] = new Uint8Array(await blob.arrayBuffer())
    }
  }
  const zip = new Blob([zipSync(archive,{level:0})],{type:'application/zip'})
  if (local && path) {
    const result = await api('save', new Blob([JSON.stringify({path})+'\n',zip]))
    return '已在所选目录生成 ' + result.folders.join('、')
  }
  const filename = (groups.length===1 ? groups[0].name : '凑票结果-'+groups[0].name) + '.zip'
  download(zip,filename)
  return '已生成 ' + filename + '，请在浏览器下载列表中查看。'
}
