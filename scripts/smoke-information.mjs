import assert from 'node:assert/strict'
import {authenticate} from './import-resource.mjs'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const token=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
const headers={Authorization:token,'Content-Type':'application/json'}
const path=(collection,id='')=>base+'/api/collections/'+collection+'/records'+(id?'/'+id:'')
const list=async(collection,filter='',expand='')=>{
 const q=new URLSearchParams({perPage:'200',filter,expand})
 const r=await fetch(path(collection)+'?'+q);assert.equal(r.status,200,collection)
 return (await r.json()).items
}
const promotion=(await list('promotions','slug = "tronc-commun"'))[0]
assert.ok(promotion)
const schedules=await list('schedules','promotion = "'+promotion.id+'"')
assert.equal(schedules.length,7)
const sessions=await list('schedule_sessions','schedule.promotion = "'+promotion.id+'"','course,teachers')
assert.equal(sessions.length,128)
assert.ok(sessions.every(s=>s.expand?.course?.promotion===promotion.id))
assert.ok(sessions.every(s=>s.starts_at<s.ends_at))
const day=await list('schedule_sessions','schedule.promotion = "'+promotion.id+'" && starts_at >= "2026-12-06 23:00:00.000Z" && starts_at < "2026-12-07 23:00:00.000Z"','course')
assert.equal(day.length,4)
assert.equal(day.filter(x=>x.expand?.course?.slug==='statistique').length,2)
const course=sessions[0].expand.course
const created=[]
async function create(collection,data,expected=200){
 const r=await fetch(path(collection),{method:'POST',headers,body:JSON.stringify(data)})
 if(r.status!==expected)throw new Error(collection+' expected '+expected+' got '+r.status+': '+await r.text())
 if(expected!==200)return
 const record=await r.json();created.push([collection,record.id]);return record
}
try{
 const tp=await create('assignments',{title:'Temporary CI assignment',course:course.id,instructions:'CI only',due_date:'2026-12-10T11:00:00Z',assignment_type:'individual',status:'draft'})
 assert.equal((await fetch(path('assignments',tp.id))).status,404)
 assert.equal((await fetch(path('assignments',tp.id),{method:'PATCH',headers,body:JSON.stringify({status:'published'})})).status,200)
 assert.equal((await fetch(path('assignments',tp.id))).status,200)
 const notice=await create('announcements',{title:'Temporary CI notice',content:'CI only',category:'academic',audience:'promotions',promotions:[promotion.id],status:'draft'})
 assert.equal((await fetch(path('announcements',notice.id))).status,404)
 await create('announcements',{title:'Invalid target',content:'CI only',category:'academic',audience:'promotions',status:'published'},400)
 assert.equal((await fetch(path('announcements',notice.id),{method:'PATCH',headers,body:JSON.stringify({status:'published'})})).status,200)
 assert.ok((await list('announcements')).some(x=>x.id===notice.id && x.promotions.includes(promotion.id)))
 for(const collection of ['schedules','schedule_sessions','assignments','announcements']){
  const response=await fetch(path(collection),{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
  assert.equal(response.status,403,'écriture anonyme interdite')
 }
 console.log('Informations académiques : 7 horaires, 128 séances, TP et communiqués vérifiés.')
}finally{
 for(const [collection,id] of created.reverse())await fetch(path(collection,id),{method:'DELETE',headers:{Authorization:token}})
}
