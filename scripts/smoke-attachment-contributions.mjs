import assert from 'node:assert/strict'
import {authenticate} from './import-resource.mjs'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const course=(await (await fetch(base+'/api/collections/courses/records')).json()).items[0]
const token=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
async function send(payload,status,pattern,files=[]){
 const f=new FormData();f.set('consent','yes');f.set('payload',JSON.stringify({promotion:course.promotion,title:'',...payload}))
 if(files.length){f.set('has_file','yes');for(const [i,bytes] of files.entries())f.append('file',new Blob([bytes],{type:'application/pdf'}),'document-'+i+'.pdf')}
 const r=await fetch(base+'/api/enf/contribute',{method:'POST',body:f});const b=await r.json();assert.equal(r.status,status,JSON.stringify(b));if(pattern)assert.match(b.message,pattern);return b
}
await send({kind:'assignment',course:course.id,assignment_type:'unspecified',due_date:'2027-01-01T11:00:00Z'},400,/Joignez/)
await send({kind:'announcement',category:'academic',audience:'promotions',content:'   '},400,/contenu ou une pièce jointe/)
await send({kind:'announcement',category:'academic',audience:'promotions',content:'Information de recette'},201)
console.log('TP sans fichier et communiqué vide refusés ; communiqué texte seul accepté.')

const files=[Buffer.from('%PDF-1.4\n% Horaire 1\n%%EOF'),Buffer.from('%PDF-1.4\n% Horaire 2\n%%EOF')]
const schedule=await send({kind:'schedule',start_date:'2027-01-10T23:00:00Z',end_date:'2027-01-11T22:59:59Z',sessions:[{course:course.id,starts_at:'2027-01-11T07:00:00Z',ends_at:'2027-01-11T08:00:00Z'}]},201,null,files)
const correction=await send({kind:'correction',description:'Justificatifs de recette'},201,null,files)
const get=async(collection,id,auth=false)=>{const r=await fetch(base+'/api/collections/'+collection+'/records/'+id,{headers:auth?{Authorization:token}:{}});assert.equal(r.status,200);return r.json()}
const c=await get('contributions',correction.id,true);assert.equal(c.files.length,2);assert.equal(c.attachment_metadata.length,2);assert.equal(c.file_size,files.reduce((n,x)=>n+x.length,0))
for(const file of c.files){const r=await fetch(base+'/api/files/'+c.collectionId+'/'+c.id+'/'+file);assert.ok([403,404].includes(r.status))}
const approve=await fetch(base+'/api/enf/moderate/'+schedule.id,{method:'POST',headers:{Authorization:token,'Content-Type':'application/json'},body:JSON.stringify({action:'approve',file_reviewed:true})})
assert.equal(approve.status,200,await approve.clone().text())
const published=await get('schedules',(await approve.json()).published_id);assert.equal(published.files.length,2)
for(const [i,file] of published.files.entries()){const r=await fetch(base+'/api/files/'+published.collectionId+'/'+published.id+'/'+file);assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),files[i])}
console.log('Horaires et corrections : deux pièces jointes, confidentialité et téléchargement vérifiés.')
