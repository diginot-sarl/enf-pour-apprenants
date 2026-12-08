import assert from 'node:assert/strict'
const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
const course=(await (await fetch(base+'/api/collections/courses/records')).json()).items[0]
async function send(payload,status,pattern){
 const f=new FormData();f.set('consent','yes');f.set('payload',JSON.stringify({promotion:course.promotion,title:'',...payload}))
 const r=await fetch(base+'/api/enf/contribute',{method:'POST',body:f});const b=await r.json();assert.equal(r.status,status,JSON.stringify(b));if(pattern)assert.match(b.message,pattern)
}
await send({kind:'assignment',course:course.id,assignment_type:'unspecified',due_date:'2027-01-01T11:00:00Z'},400,/Joignez/)
await send({kind:'announcement',category:'academic',audience:'promotions',content:'   '},400,/contenu ou une pièce jointe/)
await send({kind:'announcement',category:'academic',audience:'promotions',content:'Information de recette'},201)
console.log('TP sans fichier et communiqué vide refusés ; communiqué texte seul accepté.')
