import assert from 'node:assert/strict'
import {randomUUID,randomBytes,createHash} from 'node:crypto'
import {authenticate} from './import-resource.mjs'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const superToken=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
const path=(c,id='')=>'/api/collections/'+c+'/records'+(id?'/'+id:'')
async function request(route,{method='GET',body,token='',expected=200}={}){
 const headers={...(token?{Authorization:token}:{}),...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{})}
 const r=await fetch(base+route,{method,headers,body:body instanceof FormData?body:body?JSON.stringify(body):undefined})
 const raw=await r.text();assert.equal(r.status,expected,route+' : '+raw.slice(0,600));return raw?JSON.parse(raw):null
}
const post=(route,body,token='',expected=200)=>request(route,{method:'POST',body,token,expected})
const tag=randomUUID()
async function staff(role){
 const email=role+'-'+tag+'@example.invalid',password=randomBytes(24).toString('hex')
 const r=await post(path('users'),{email,password,passwordConfirm:password,role},superToken)
 const auth=await post('/api/collections/users/auth-with-password',{identity:email,password})
 assert.equal(auth.record.role,role)
 return {id:r.id,token:auth.token}
}
const admin=await staff('admin'),moderator=await staff('moderator')
const save=(c,data,token,id='',expected=200)=>post('/api/enf/admin/save/'+c,{id,data},token,expected)
await save('teachers',{name:'Forbidden'},'', '',403)
await save('teachers',{name:'Forbidden'},moderator.token,'',403)
const t=await save('teachers',{name:'Temporary CI '+tag},admin.token)
assert.equal((await request(path('teachers',t.id))).name,'Temporary CI '+tag)
await save('teachers',{name:'Temporary CI edited'},admin.token,t.id)
await save('users',{role:'admin'},admin.token,moderator.id,400)
await request(path('users',moderator.id),{method:'PATCH',body:{role:'admin'},token:moderator.token,expected:403})
await post('/api/enf/policy/assignment',{mode:'manual'},moderator.token,403)
const courses=(await request(path('courses'))).items,course=courses[0]
const data=Buffer.from('%PDF-1.4\n%Admin CI '+tag+'\n%%EOF')
function upload(review=true){const f=new FormData();for(const [k,v] of Object.entries({course:course.id,title:'Temporary CI '+tag,category:'notes',...(review?{file_reviewed:'yes'}:{})}))f.set(k,v);f.set('file',new Blob([data],{type:'application/pdf'}),'fixture.pdf');return f}
await post('/api/enf/admin/import',upload(),moderator.token,403)
await post('/api/enf/admin/import',upload(false),admin.token,400)
const imported=await post('/api/enf/admin/import',upload(),admin.token,201)
await request(path('resources',imported.id),{expected:404})
const draft=await request(path('resources',imported.id),{token:admin.token})
assert.equal(draft.checksum,createHash('sha256').update(data).digest('hex'))
assert.equal((await request(path('resources',imported.id),{token:moderator.token})).status,'draft')
await save('resources',{status:'published'},admin.token,imported.id)
assert.equal((await request(path('resources',imported.id))).status,'published')
await post('/api/enf/withdraw/resources/'+imported.id,{reason:'CI withdrawal'},moderator.token)
await request(path('resources',imported.id),{expected:404})
const logs=(await request(path('moderation_logs')+'?perPage=100',{token:admin.token})).items
assert.ok(logs.some(x=>x.subject_id===imported.id&&x.action==='withdrawn'&&x.actor===moderator.id))
assert.equal((await request(path('moderation_logs'))).items.length,0)
console.log('Backoffice : droits admin/modérateur, import, publication, retrait et journal vérifiés.')
