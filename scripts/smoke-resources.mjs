import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { authenticate, importResource, resourceForm } from './import-resource.mjs'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const token=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
const endpoint=base+'/api/collections/resources/records'
const headers={Authorization:token,'Content-Type':'application/json'}
const courseRes=await fetch(base+'/api/collections/courses/records?perPage=100')
assert.equal(courseRes.status,200)
const [course,other]=(await courseRes.json()).items
assert.ok(course&&other)
const bytes=Buffer.from('%PDF-1.4\n% Temporary integration fixture '+randomUUID()+'\n%%EOF\n')
const options={course:course.id,title:'Temporary CI fixture',category:'notes',filename:'fixture.pdf',bytes}
const created=[]
const fileUrl=r=>base+'/api/files/'+r.collectionId+'/'+r.id+'/'+encodeURIComponent(r.document)
const list=async filter=>{
 const params=new URLSearchParams({filter,perPage:'100'})
 const response=await fetch(endpoint+'?'+params)
 assert.equal(response.status,200)
 return (await response.json()).items
}
try{
 const draft=await importResource(base,token,options);created.push(draft.id)
 assert.equal(draft.status,'draft')
 assert.equal((await fetch(endpoint+'/'+draft.id)).status,404)
 assert.equal((await fetch(fileUrl(draft))).status,404)
 assert.equal((await list('id = "'+draft.id+'"')).length,0)
 const duplicate=await fetch(endpoint,{method:'POST',headers:{Authorization:token},body:resourceForm(options)})
 assert.equal(duplicate.status,400,'doublon même cours refusé')
 const otherCourse=await importResource(base,token,{...options,course:other.id});created.push(otherCourse.id)
 assert.equal(otherCourse.checksum,draft.checksum,'même document autorisé pour un autre cours')
 const publish=await fetch(endpoint+'/'+draft.id,{method:'PATCH',headers,body:JSON.stringify({status:'published',published_at:new Date().toISOString()})})
 assert.equal(publish.status,200)
 assert.equal((await fetch(endpoint+'/'+draft.id)).status,200)
 const response=await fetch(fileUrl(draft)+'?download=1')
 assert.equal(response.status,200)
 assert.match(response.headers.get('content-disposition')||'',/attachment/i)
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes)
 const filter='course.promotion = "'+course.promotion+'" && id = "'+draft.id+'"'
 assert.equal((await list(filter)).length,1)
 const unauthorized=await fetch(endpoint,{method:'POST',body:resourceForm({...options,bytes:Buffer.from('%PDF-1.4\n'+randomUUID())})})
 assert.equal(unauthorized.status,403)
 const withdraw=await fetch(endpoint+'/'+draft.id,{method:'PATCH',headers,body:JSON.stringify({status:'withdrawn'})})
 assert.equal(withdraw.status,200)
 assert.equal((await fetch(endpoint+'/'+draft.id)).status,404)
 assert.equal((await fetch(fileUrl(draft))).status,404)
 console.log('Bibliothèque : import, doublons, cloisonnement par cours, publication, téléchargement et retrait vérifiés.')
}finally{
 for(const id of created)await fetch(endpoint+'/'+id,{method:'DELETE',headers:{Authorization:token}})
}
