import fs from 'node:fs';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
const H='www.thechurchofthelivinggod.com',UA={'User-Agent':'PoeTech-LoveCorner-Archive/1.0 (+https://poetech.us)'};
const out=process.argv[2];fs.mkdirSync(out+'/files',{recursive:true});
const get=async(u,t=25000)=>{for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(t),redirect:'follow'});if(r.ok)return r;if(r.status===404)return null}catch{}await new Promise(r=>setTimeout(r,2500*(i+1)))}return null};
const RE=/\/uploads\/[0-9]\/[0-9]\/[0-9]\/[0-9]\/[0-9]+\/[^"'\\\s)<>?]+?\.(?:jpe?g|png|gif|webp)/gi;
const found=new Map();const add=(p,where)=>{p=decodeURI(p).replace(/\\\//g,'/');const k=p.toLowerCase();if(!found.has(k))found.set(k,{path:p,where:new Set(),ts:null});found.get(k).where.add(where)};
const pages=new Set(['/']),done=new Set();
while(pages.size>done.size&&done.size<120){const p=[...pages].find(x=>!done.has(x));done.add(p);const r=await get('https://'+H+p);if(!r)continue;const h=(await r.text()).replace(/\\\//g,'/');for(const m of h.match(RE)||[])add(m,p);
 for(const m of h.matchAll(/href=["'](?:https?:\/\/(?:www\.)?thechurchofthelivinggod\.com)?(\/[A-Za-z0-9._\-\/]*)["'#?]/g))if(!/\/uploads\/|\.(css|js|ico|png|jpe?g|pdf)$/.test(m[1])&&pages.size<120)pages.add(m[1]);
 // slideshow pictures are named without the folder
 const base=(h.match(/\/uploads\/[0-9]\/[0-9]\/[0-9]\/[0-9]\/[0-9]+\//)||[])[0];if(base)for(const m of h.matchAll(/"url"\s*:\s*"([^"]+\.(?:jpe?g|png|gif|webp))"/gi))if(!m[1].startsWith('http'))add(m[1].startsWith('/')?m[1]:(m[1].includes('uploads')?'/'+m[1]:'/uploads/'+m[1]),p)}
console.log('pages',done.size,'site pictures',found.size);
for(const host of ['thechurchofthelivinggod.com/uploads/']){const r=await get(`https://web.archive.org/cdx/search/cdx?url=${host}&matchType=prefix&output=json&fl=timestamp,original,mimetype&filter=statuscode:200&collapse=urlkey&limit=5000`,90000);if(!r){console.log('no cdx');continue}const j=JSON.parse(await r.text()||'[]');console.log('archive rows',j.length);for(const [ts,o,mt] of j.slice(1)){if(!/^image/.test(mt))continue;const p=new URL(o).pathname;add(p,'archive');const e=found.get(decodeURI(p).toLowerCase());if(!e.ts)e.ts=ts}}
// one of each picture: the biggest version
const best=new Map();for(const e of found.values()){const k=e.path.toLowerCase().replace(/(_orig|_\d)?\.(jpe?g|png|gif|webp)$/,'');const rank=/_orig\./.test(e.path)?2:/_\d\./.test(e.path)?0:1;const b=best.get(k);if(!b||rank>b.rank)best.set(k,{...e,rank,where:new Set([...e.where,...(b?b.where:[])]),alts:[...(b?[b,...(b.alts||[])]:[])]});else{b.alts=[...(b.alts||[]),e];for(const w of e.where)b.where.add(w)}}
console.log('different pictures',best.size);const items=[];const seen=new Set();let n=0;
for(const [k,e] of best){if(n>=900)break;let bytes=null,used=null;for(const c of [e,...(e.alts||[])].slice(0,3)){let r=await get('https://'+H+c.path);if(!r&&c.ts)r=await get(`https://web.archive.org/web/${c.ts}id_/https://${H}${c.path}`);if(r&&/^image/.test(r.headers.get('content-type')||'')){bytes=Buffer.from(await r.arrayBuffer());used=c;break}}
 if(!bytes||bytes.length<15000)continue;const sha=createHash('sha256').update(bytes).digest('hex');if(seen.has(sha))continue;seen.add(sha);const ext=used.path.split('.').pop().toLowerCase();fs.writeFileSync(`${out}/files/${sha}.${ext}`,bytes);n++;
 const lm=used.ts;items.push({sha256:sha,sourcePath:used.path,where:[...e.where],archived:lm,bytes:bytes.length,kind:'x'})}
console.log('kept',items.length);fs.writeFileSync(out+'/manifest.json',JSON.stringify({items,skipped:[],pages:[...done]}));
