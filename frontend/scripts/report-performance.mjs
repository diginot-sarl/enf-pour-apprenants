import {readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'))
const visited=new Set(),assets=new Set()
function walk(key){if(visited.has(key))return;visited.add(key);const item=manifest[key];if(!item)return
 for(const path of [item.file,...(item.css||[])])if(/\.(js|css)$/.test(path))assets.add(path)
 for(const dependency of item.imports||[])walk(dependency)
}
for(const key of Object.keys(manifest))if(manifest[key].isEntry)walk(key)
const files=[]
for(const path of [...assets].sort()){const bytes=await readFile('dist/'+path);files.push({path,bytes:bytes.length,gzip:gzipSync(bytes).length})}
const result={initialJsCssBytes:files.reduce((n,f)=>n+f.bytes,0),initialJsCssGzipBytes:files.reduce((n,f)=>n+f.gzip,0),files,lazyEntries:Object.keys(manifest).filter(k=>manifest[k].isDynamicEntry)}
assert.ok(result.initialJsCssGzipBytes<=180*1024,'Initial JS/CSS budget exceeded')
assert.ok(!Object.values(manifest).some(x=>/bootstrap-icons.*\.woff2?$/.test(x.file||'')),'Full icon font must not be bundled')
for(const route of ['HomePage.tsx','ModulePage.tsx','PrivacyPage.tsx'])assert.ok(result.lazyEntries.some(k=>k.endsWith('/'+route)),route+' must be lazy')
await writeFile('dist/performance-report.json',JSON.stringify(result,null,2)+'\n')
console.log('Performance budget:',JSON.stringify({initialJsCssBytes:result.initialJsCssBytes,initialJsCssGzipBytes:result.initialJsCssGzipBytes,lazyEntries:result.lazyEntries.length}))
