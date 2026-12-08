import assert from 'node:assert/strict'
const base=process.env.ENF_URL||'http://127.0.0.1:8090'
for(let i=0;i<45;i++){try{if((await fetch(base+'/api/health')).ok)break}catch{}await new Promise(r=>setTimeout(r,1000))}
assert.equal((await fetch(base+'/api/health')).status,200)
const courses=await (await fetch(base+'/api/collections/courses/records?perPage=1')).json()
const c=courses.items[0];assert.ok(c)
function proposal(){const f=new FormData();f.set('consent','yes');f.set('has_file','yes');f.set('payload',JSON.stringify({kind:'resource',promotion:c.promotion,course:c.id,title:'CI only',category:'notes'}));f.set('file',new Blob(['%PDF-1.4\n% CI fixture\n%%EOF'],{type:'application/pdf'}),'fixture.pdf');return f}
const r=await fetch(base+'/api/enf/contribute',{method:'POST',body:proposal()})
const result=await r.json()
assert.equal(r.status,process.env.EXPECT_OPEN==='1'?400:403,JSON.stringify(result))
if(process.env.EXPECT_OPEN!=='1')assert.match(result.message,/temporairement suspendues/)
console.log('Profil production : '+(process.env.EXPECT_OPEN==='1'?'fichier refusé sans signatures antivirus':'soumissions fermées par défaut'))
