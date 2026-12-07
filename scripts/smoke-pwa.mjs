import assert from 'node:assert/strict'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
async function get(path){const r=await fetch(base+path);assert.equal(r.status,200,path);return r}
const index=await (await get('/')).text()
assert.match(index,/rel="manifest"/)
const manifest=await (await get('/manifest.webmanifest')).json()
assert.equal(manifest.display,'standalone')
for(const size of [192,512]){
 const r=await get('/icon-'+size+'.png')
 const b=Buffer.from(await r.arrayBuffer())
 assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size)
}
const response=await get('/sw.js')
assert.match(response.headers.get('content-type')||'',/javascript/)
const sw=await response.text()
assert.ok(!sw.includes('__BUILD_ID__')&&!sw.includes('__PRECACHE__'))
const assets=JSON.parse(sw.match(/PRECACHE=(\[[^\n]+\])/)[1])
assert.ok(assets.includes('/'));assert.ok(assets.some(x=>x.startsWith('/assets/')&&x.endsWith('.js')))
for(const asset of assets){const r=await get(asset);if(asset.endsWith('.js'))assert.match(r.headers.get('content-type')||'',/javascript/)}
console.log('PWA : manifest, icônes PNG, worker versionné et ressources du shell vérifiés.')
