import {readFile,writeFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
// Precache only the shell and its static imports. Lazy modules are cached on first access.
const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'))
const entries=Object.keys(manifest).filter(k=>manifest[k].isEntry)
const precache=new Set(['/','/seo.css','/manifest.webmanifest','/app-icon.svg','/favicon.svg','/icon-192.png','/icon-512.png'])
const seen=new Set()
function include(key){if(seen.has(key))return;seen.add(key);const entry=manifest[key];if(!entry)return
 for(const path of [entry.file,...(entry.css||[]),...(entry.assets||[])])precache.add('/'+path)
 for(const dependency of entry.imports||[])include(dependency)
}
entries.forEach(include)
// Reuse Vite's actual hashed local font URLs in the standalone guide and initial
// HTML loader, without a second font download or a Google Fonts request.
const fontFaces=[]
for(const path of precache){
 if(!path.endsWith('.css')||path==='/seo.css')continue
 const css=await readFile('dist'+path,'utf8')
 for(const face of css.matchAll(/@font-face\s*\{[^}]+\}/g)){
  if(!/Instrument Sans Variable/i.test(face[0]))continue
  fontFaces.push(face[0])
  for(const url of face[0].matchAll(/url\(["']?(\/assets\/[^)"']+)["']?\)/g))precache.add(url[1])
 }
}
if(!fontFaces.length)throw new Error('Instrument Sans font faces missing from build')
await writeFile('dist/seo.css',(await readFile('dist/seo.css','utf8'))+'\n'+fontFaces.join('\n')+'\n')

// Keep the home module available offline even when the first visit preceded SW activation.
for(const key of Object.keys(manifest))if(key.endsWith('/pages/HomePage.tsx'))include(key)
// Version includes all output assets, even lazy chunks; no stale worker after a partial rebuild.
const hash=createHash('sha256')
for(const path of (await readdir('dist/assets')).sort()){hash.update(path);hash.update(await readFile(join('dist/assets',path)))}
for(const path of ['dist/index.html','dist/seo.css','dist/manifest.webmanifest','dist/app-icon.svg','dist/favicon.svg','dist/icon-192.png','dist/icon-512.png','scripts/sw-template.js'])hash.update(await readFile(path))
const template=await readFile('scripts/sw-template.js','utf8')
await writeFile('dist/sw.js',template.replace('__BUILD_ID__',JSON.stringify(hash.digest('hex').slice(0,16))).replace('__PRECACHE__',JSON.stringify([...precache])))
console.log('PWA: service worker generated, '+precache.size+' shell assets')
