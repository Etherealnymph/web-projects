import {ext,fromBase64,toBase64} from './files.js';

const mime={css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',png:'image/png',
  jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',avif:'image/avif',svg:'image/svg+xml',
  woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',mp4:'video/mp4',webm:'video/webm',
  wav:'audio/wav',mp3:'audio/mpeg',ico:'image/x-icon',html:'text/html',htm:'text/html'};
const local=s=>s&&!/^(?:#|\/\/|[a-z][\w+.-]*:)/i.test(s);
const standalone=(type,base64)=>'data:'+type+';base64,'+base64;
const utf8=s=>toBase64(new TextEncoder().encode(s));
const basename=s=>{try{return decodeURIComponent(s.split(/[?#]/)[0].split('/').pop())}catch{return ''}};

// Browser content providers cannot resolve sibling files. Embed only resources
// picked for this tab, including images/fonts referenced from a stylesheet.
export function linkResources(source,files){
  if(!source.trim())return {html:source,missing:[]};
  const missing=new Set(),seen=new Set(),memo=new Map(),assets=new Map();
  for(const file of files){
    if(assets.has(file.name))throw Error('关联资源有重名文件，请区分后重试。');
    if(Object.hasOwn(mime,ext(file.name)))assets.set(file.name,file);
  }
  let budget=24*1024*1024;
  function css(text){
    return text.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi,(all,q,url)=>{
      const ref=resolve(url.trim());return ref!==url.trim()?'url("'+ref+'")':all;
    }).replace(/(@import\s+)(['"])([^'"]+)\2/gi,(all,start,q,url)=>start+q+resolve(url)+q);
  }
  function modules(text){
    return text.replace(/(\b(?:from\s*|import\s*(?:\(\s*)?)["'])(\.{0,2}\/[^'"]+)(["'])/g,
      (all,head,url,end)=>head+resolve(url)+end);
  }
  function resolve(value){
    if(!local(value))return value;
    const name=basename(value),file=assets.get(name);
    if(!file||seen.has(name)){missing.add(value);return value;}
    if(!memo.has(name)){
      seen.add(name);
      const suffix=ext(name);
      let data=file.data;
      if(['css','js','mjs'].includes(suffix)){
        const code=new TextDecoder().decode(fromBase64(data));
        data=utf8(suffix==='css'?css(code):modules(code));
      }
      memo.set(name,standalone(mime[suffix],data));seen.delete(name);
    }
    const url=memo.get(name);
    budget-=url.length;
    if(budget<0)throw Error('关联后的网页过大，请减少资源或压缩图片。');
    return url+(value.includes('#')?value.slice(value.indexOf('#')):'');
  }
  const doc=new DOMParser().parseFromString(source,'text/html');
  const needsViewport=!doc.querySelector('meta[name=viewport i]');
  if(needsViewport){
    const tag=doc.createElement('meta');
    tag.name='viewport';tag.content='width=device-width,initial-scale=1,viewport-fit=cover';
    doc.head.prepend(tag);
  }
  if(!doc.querySelector('base[href]')){
    for(const el of doc.querySelectorAll('script[src],link[href],img[src],input[type=image],audio[src],video[src],video[poster],source[src],track[src],image[href],use[href]')){
      for(const attr of ['src','poster','href']){
        if(!el.hasAttribute(attr))continue;
        const ref=el.getAttribute(attr).trim();
        if(local(ref))el.setAttribute(attr,resolve(ref));
      }
    }
    for(const el of doc.querySelectorAll('[srcset]')){
      const value=el.getAttribute('srcset');
      if(!value.includes('data:'))el.setAttribute('srcset',value.split(',').map(item=>{
        const [url,...desc]=item.trim().split(/\s+/);return [resolve(url),...desc].join(' ');
      }).join(', '));
    }
    for(const el of doc.querySelectorAll('style'))el.textContent=css(el.textContent);
    for(const el of doc.querySelectorAll('[style]'))el.setAttribute('style',css(el.getAttribute('style')));
    for(const el of doc.querySelectorAll('script[type=module]:not([src])'))el.textContent=modules(el.textContent);
  }
  const html=!needsViewport&&!memo.size?source:'<!doctype html>\n'+doc.documentElement.outerHTML;
  if(html.length>24*1024*1024)throw Error('页面过大。请减少关联资源。');
  return {html,missing:[...missing]};
}
