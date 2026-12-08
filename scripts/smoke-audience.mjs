import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {authenticate} from './import-resource.mjs'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const token=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
const path='/api/enf/admin/audience?days=1'
const read=async()=>{const r=await fetch(base+path,{headers:{Authorization:token}});assert.equal(r.status,200);return r.json()}
const anon=await fetch(base+path);assert.ok([401,403].includes(anon.status))
const before=await read(),a=randomBytes(16).toString('hex'),b=randomBytes(16).toString('hex')
const send=async(session,section,status=200,headers={})=>{const r=await fetch(base+'/api/enf/audience/view',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({session,section})});assert.equal(r.status,status,await r.text())}
await send(a,'accueil');await send(a,'supports');await send(b,'supports')
await send(b,'/admin',400);await send(b,'supports',200,{'DNT':'1'})
const after=await read()
assert.equal(after.visits-before.visits,2);assert.equal(after.views-before.views,3)
assert.equal(after.sections.find(x=>x.section==='supports').views-(before.sections.find(x=>x.section==='supports')?.views||0),2)
assert.equal(after.daily.length,1)
assert.ok(!JSON.stringify(after).includes(a))
console.log('Fréquentation : agrégation, exclusion admin, DNT et accès privé vérifiés.')
