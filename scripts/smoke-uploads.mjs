import assert from 'node:assert/strict'
import {randomBytes,createHash} from 'node:crypto'
import {authenticate} from './import-resource.mjs'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const token=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
async function post(path,body,status=200,auth=false){
 const r=await fetch(base+path,{method:'POST',headers:{...(body instanceof FormData?{}:{'Content-Type':'application/json'}),...(auth?{Authorization:token}:{})},body:body instanceof FormData?body:JSON.stringify(body)})
 const raw=await r.text();assert.equal(r.status,status,path+' '+raw.slice(0,500));return JSON.parse(raw)
}
const api=(action,body,status=200)=>post('/api/enf/uploads/'+action,body,status)
const course=(await (await fetch(base+'/api/collections/courses/records')).json()).items[0]
const payload={kind:'resource',promotion:course.promotion,course:course.id,title:'',category:'notes',description:'Test CI'}
const CHUNK=1048576,keys=[randomBytes(32).toString('hex'),randomBytes(32).toString('hex')]
const files=[Buffer.concat([Buffer.from('%PDF-1.4\n'),randomBytes(CHUNK+67),Buffer.from('\n%%EOF')]),Buffer.from('%PDF-1.4\n%'+randomBytes(24).toString('hex')+'\n%%EOF')]
const names=['parties.pdf','annexe.pdf']
const begin=i=>({key:keys[i],name:names[i],size:files[i].length,payload,consent:'yes'})
function part(i,offset){const f=new FormData();f.set('key',keys[i]);f.set('offset',String(offset));f.set('part',new Blob([files[i].subarray(offset,offset+CHUNK)]),'part.bin');return f}
await post('/api/enf/policy/resource',{mode:'manual'},200,true)
try{
 assert.equal((await api('start',begin(0))).offset,0)
 assert.equal((await api('start',begin(1))).offset,0)
 await api('finish',{key:keys[0]},400)
 await api('finish',{key:randomBytes(32).toString('hex')},404)
 await api('chunk',part(0,CHUNK),400)
 assert.equal((await api('chunk',part(0,0))).offset,CHUNK)
 assert.equal((await api('chunk',part(0,0))).offset,CHUNK)
 // Server remembers the first chunk across a new start request.
 assert.equal((await api('start',begin(0))).offset,CHUNK)
 assert.equal((await api('chunk',part(0,CHUNK))).offset,files[0].length)
 assert.equal((await api('chunk',part(1,0))).offset,files[1].length)
 const ids=[]
 for(let i=0;i<2;i++){
  const result=await api('finish',{key:keys[i]});assert.equal(result.receipt.status,'pending')
  assert.equal((await api('finish',{key:keys[i]})).receipt.id,result.receipt.id)
  const privateRecord=await fetch(base+'/api/collections/contributions/records/'+result.receipt.id);assert.equal(privateRecord.status,404)
  const approved=await post('/api/enf/moderate/'+result.receipt.id,{action:'approve',file_reviewed:true},200,true);ids.push(approved.published_id)
  const r=await (await fetch(base+'/api/collections/resources/records/'+approved.published_id)).json()
  assert.equal(r.title,names[i].replace('.pdf',''));assert.equal(r.course,course.id);assert.equal(r.checksum,createHash('sha256').update(files[i]).digest('hex'))
  const bytes=await fetch(base+'/api/files/'+r.collectionId+'/'+r.id+'/'+r.document)
  assert.equal(bytes.status,200);assert.deepEqual(Buffer.from(await bytes.arrayBuffer()),files[i])
 }
 assert.notEqual(ids[0],ids[1])
 const list=await (await fetch(base+'/api/collections/resources/records?perPage=100')).json()
 assert.ok(ids.every(id=>list.items.some(x=>x.id===id)))
 const privateSessions=await fetch(base+'/api/collections/upload_sessions/records')
 assert.ok([403,404].includes(privateSessions.status))
 console.log('Upload par morceaux : reprise, ordre, idempotence, isolation, deux supports distincts et intégrité vérifiés.')
}finally{await post('/api/enf/policy/resource',{mode:'auto'},200,true)}
