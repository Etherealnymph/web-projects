(function (root) {
  'use strict';
  // Match the Android window before the first stylesheet or bridge response.
  if(root.ClipNestAndroid)root.document.documentElement.classList.add('android','dark');
  const sections = { all:'全部记录', number:'含数字', date:'日期', link:'链接网址', photo:'照片', md:'Markdown', text:'纯文本' };
  function markdown(s) {
    return /^ {0,3}(?:#{1,6}[ \t]+\S|>{1,3}[ \t]*\S|`{3,}|~{3,}|[-*+][ \t]+\S|\d{1,9}[.)][ \t]+\S|\|?[ \t]*:?-{3,}:?[ \t]*\|)/m.test(s)
      || /(?:\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\[[^\[\]\n]*\]\([^\(\)\n]+\)|`[^`\n]+`|^.+\r?\n(?:={3,}|-{3,})[ \t]*$)/m.test(s)
      || /(?:^|\s)(?:\*[^*\s][^*\n]*\*|_[^_\s][^_\n]*_)(?=\s|$|[，。！,.!])/m.test(s);
  }
  const pad = n => String(n).padStart(2,'0');
  function day(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  function clock(ms, seconds=false) {
    const d = new Date(ms);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}` + (seconds? ':'+pad(d.getSeconds()) : '');
  }
  function containsDate(s) {
    const patterns = [
      /(?:^|[^\d])(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})(?:日|号)?(?!\d)/g,
      /(?:^|\D)((?:19|20)\d\d)(\d\d)(\d\d)(?!\d)/g,
      /(?:^|[^\d年./-])()(\d{1,2})月(\d{1,2})(?:日|号)?(?!\d)/g
    ];
    for (const re of patterns) {
      let m;
      while ((m=re.exec(s))) {
        const y = Number(m[1] || 2000), month = Number(m[2]), d = Number(m[3]);
        const dt = new Date(y,month-1,d);
        if (dt.getFullYear()===y && dt.getMonth()===month-1 && dt.getDate()===d) return true;
      }
    }
    return false;
  }
  function tags(row) {
    if (row.image) return ['photo'];
    const s = row.text.normalize('NFKC');
    const result = [];
    if (markdown(row.text)) result.push('md');
    if (/(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"，。；、]+|(?:^|[^a-z0-9@_-])(?:[a-z\d-]+\.)+(?:com|net|org|edu|gov|cn|io|dev|app|co|me|cc|info|xyz|ai|top|tech)(?![a-z0-9_-])/i.test(s)) result.push('link');
    if (containsDate(s)) result.push('date');
    if (/\d/.test(s)) result.push('number');
    return result.length ? result : ['text'];
  }
  const normalize = s => s.normalize('NFKC').toLowerCase();
  function select(rows,f) {
    const words = normalize(f.q || '').trim().split(/\s+/).filter(Boolean);
    const result = rows.filter(r => {
      if (f.folder && !r.favs.includes(f.folder)) return false;
      if (f.zone && f.zone!=='all' && !r.tags.includes(f.zone)) return false;
      const date = day(r.at), time = clock(r.at);
      if (f.from && date<f.from || f.to && date>f.to) return false;
      if (f.start && f.end && f.start>f.end) {
        if (time<f.start && time>f.end) return false;
      } else if (f.start && time<f.start || f.end && time>f.end) return false;
      if (!words.length) return true;
      const content = normalize([r.text,r.note,r.image ? '照片' : ''].join('\n'));
      return words.every(w => content.includes(w));
    });
    return result.sort((a,b)=>f.asc?a.at-b.at:b.at-a.at);
  }
  function add(db, incoming) {
    // Retain each event, except consecutive identical text and duplicate host deliveries.
    let count=0;
    for (const data of incoming) {
      const text=String(data.text || ''), image=data.image || '';
      if (!image && !text.trim()) continue;
      if (text.length>1000000) throw Error('单条文字不能超过 100 万字');
      const last=db.items[0];
      if (!image && last && !last.image && last.text===text && !data.manual && !last.manual &&
          Math.abs(data.at-last.at)<2000) continue;
      const id = image ? image.split('.')[0] : uid();
      if (image && db.items.some(r=>r.id===id)) continue;
      db.items.unshift({id,text,image,at:data.at||Date.now(),w:data.w||0,h:data.h||0,
        note:data.note || '',manual:!!data.manual,favs:data.favs || []});
      count++;
    }
    return count;
  }
  function uid() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), n=>n.toString(16).padStart(2,'0')).join('');
  }
  function validate(db) {
    if (!db || db.schema!==1 || !Array.isArray(db.items) || !Array.isArray(db.folders)) throw Error('无法识别资料库格式');
    const ids=new Set();
    for (const f of [...db.items,...db.folders]) {
      if (!/^[a-f0-9]{32}$/.test(f.id) || ids.has(f.id)) throw Error('资料库编号无效');
      ids.add(f.id);
    }
    for (const f of db.folders) if (typeof f.name!=='string') throw Error('收藏档无效');
    for (const r of db.items) {
      if (!Array.isArray(r.favs) || !Number.isFinite(r.at) || typeof r.note!=='string' ||
          typeof r.text!=='string' || r.image && r.image!==r.id+'.png') throw Error('记录格式无效');
    }
    return db;
  }
  function exportData(rows, title) {
    const records=rows.map(r=>({
      time:day(r.at)+' '+clock(r.at,true), capturedAt:new Date(r.at).toISOString(),
      text:r.text, note:r.note, photo:r.image?'photos/'+r.image:'', sections:r.tags.map(k=>sections[k])
    }));
    return {
      title,images:rows.filter(r=>r.image).map(r=>r.image),
      plain:[title,'',...records.map(r=>[r.time+'   '+r.sections.join(' / '),r.photo || r.text,
        r.note && '备注  '+r.note].filter(Boolean).join('\r\n'))].join('\r\n\r\n'),
      manifest:JSON.stringify({title,records},null,2)
    };
  }
  function checkRelease(local, platform, data) {
    const number=v=>typeof v==='string' && /^\d{1,8}(\.\d{1,8}){1,3}$/.test(v);
    if (!data || data.app!==local.app || data.channel!==local.channel || data.platform!==platform ||
        !number(data.version) || !number(local.version) || !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
        !containsDate(data.date) || typeof data.url!=='string' || !/^https:\/\/[^\s/]+(\/[^\s]*)?$/i.test(data.url) ||
        data.notes!=null && typeof data.notes!=='string') throw Error('版本信息无效');
    new URL(data.url);
    const a=data.version.split('.').map(Number), b=local.version.split('.').map(Number);
    for (let i=0;i<4;i++) if ((a[i]||0)!==(b[i]||0)) return (a[i]||0)>(b[i]||0);
    return false;
  }
  const api={sections,day,clock,tags,select,add,uid,validate,exportData,checkRelease};
  if (typeof module!=='undefined') module.exports=api;
  else root.Clip=api;
})(globalThis);
