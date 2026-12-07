import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
const read=p=>readFile(new URL('../'+p,import.meta.url))
const source=(await read('scripts/sw-template.js')).toString().replace('__BUILD_ID__','"test"').replace('__PRECACHE__','["/"]')
const listeners={},store=new Map(),messages=[]
const key=r=>typeof r==='string'?new URL(r,'https://enf.test').href:r.url
const cache={match:async r=>store.get(key(r))?.clone(),put:async(r,v)=>store.set(key(r),v.clone()),delete:async r=>store.delete(key(r)),keys:async()=>[...store.keys()].map(x=>new Request(x))}
let network=async()=>new Response('{"items":[{"id":"public"}]}',{headers:{'content-type':'application/json'}})
const self={location:{origin:'https://enf.test'},addEventListener:(n,f)=>{listeners[n]=f},clients:{get:async()=>({postMessage:x=>messages.push(x)})}}
vm.runInNewContext(source,{self,URL,Request,Response,Headers,Date,Set,Number,JSON,caches:{open:async()=>cache,delete:async()=>{store.clear()}},fetch:(...a)=>network(...a)})
function intercepted(path,init){let result;listeners.fetch({request:new Request('https://enf.test'+path,init),clientId:'test',respondWith:p=>{result=p}});return result}
test('manifest et icônes dimensionnées',async()=>{const m=JSON.parse(await read('public/manifest.webmanifest'));assert.equal(m.display,'standalone');assert.equal(m.start_url,'/#/');for(const n of [192,512]){const b=await read('public/icon-'+n+'.png');assert.equal(b.readUInt32BE(16),n);assert.equal(b.readUInt32BE(20),n)}})
test('public network-first et cache expirant, données privées et fichiers exclus',async()=>{
 const path='/api/collections/courses/records?perPage=20'
 assert.equal((await intercepted(path)).status,200)
 network=async()=>{throw new Error('offline')}
 assert.equal((await intercepted(path)).status,200);assert.equal(messages.at(-1).type,'ENF_STALE')
 for(const p of ['/api/collections/contributions/records','/api/collections/users/records','/api/files/resources/id/file.pdf','/api/enf/report','/api/collections/moderation_logs/records'])assert.equal(intercepted(p),undefined)
 assert.equal(intercepted(path,{headers:{Authorization:'staff-token'}}),undefined)
 assert.equal(intercepted(path,{method:'POST'}),undefined)
 assert.equal(intercepted('/api/collections/courses/records?token=private'),undefined)
 const original=store.get(key(path)),headers=new Headers(original.headers);headers.set('x-enf-cached-at',String(Date.now()-25*3600000));store.set(key(path),new Response(await original.text(),{headers}))
 assert.equal((await intercepted(path)).status,503)
 network=async()=>new Response('{"id":"public"}',{headers:{'content-type':'application/json'}})
 const detail='/api/collections/resources/records/public'
 assert.equal((await intercepted(detail)).status,200)
 network=async()=>new Response('{}',{status:404})
 assert.equal((await intercepted(detail)).status,404)
 network=async()=>{throw new Error('offline')}
 assert.equal((await intercepted(detail)).status,503)
})
