import assert from 'node:assert/strict'
const base = (process.env.ENF_URL || 'http://127.0.0.1:8090').replace(/\/$/, '')
const url = (path) => base + path
const collections = ['academic_years', 'cycles', 'promotions', 'teachers', 'courses']
for (let attempt = 0; attempt < 30; attempt++) {
  try { if ((await fetch(url('/api/health'))).ok) break } catch {}
  if (attempt === 29) throw new Error('PocketBase indisponible')
  await new Promise(resolve => setTimeout(resolve, 1000))
}
const health = await fetch(url('/api/health'))
assert.equal(health.status, 200)
assert.equal((await health.json()).code, 200)
for (const collection of collections) {
  const res = await fetch(url('/api/collections/' + collection + '/records?perPage=1'))
  assert.equal(res.status, 200, collection + ' lecture publique')
  assert.ok(Array.isArray((await res.json()).items))
  const write = await fetch(url('/api/collections/' + collection + '/records'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'interdit' }),
  })
  assert.ok([400, 401, 403, 404].includes(write.status), collection + ' écriture publique interdite')
}
const registration = await fetch(url('/api/collections/users/records'), {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'smoke@example.invalid', password: 'NotARealPassword123!', passwordConfirm: 'NotARealPassword123!', role: 'admin' }),
})
assert.ok([400, 401, 403, 404].includes(registration.status), 'inscription publique interdite')
const home = await fetch(url('/'))
assert.equal(home.status, 200)
assert.match(await home.text(), /Espace pour apprenants/)
console.log('Smoke tests OK : API, collections, droits publics et frontend')

const promotionsRes = await fetch(url('/api/collections/promotions/records?perPage=100&expand=academic_year,cycle'))
assert.equal(promotionsRes.status,200)
const promotions = (await promotionsRes.json()).items
const initial = promotions.find(p=>p.slug==='tronc-commun' && p.expand?.academic_year?.name==='2026-2027' && p.expand?.cycle?.name==='Cycle A')
assert.ok(initial, 'promotion initiale')
const params = new URLSearchParams({filter:'promotion = "'+initial.id+'"',perPage:'100',expand:'teachers'})
const courseRes = await fetch(url('/api/collections/courses/records?'+params))
assert.equal(courseRes.status,200)
const courses = (await courseRes.json()).items
assert.ok(courses.length>=10,'catalogue initial')
assert.ok(courses.every(c=>typeof c.promotion==='string' && c.promotion===initial.id),'promotion unique')
assert.ok(courses.find(c=>c.slug==='statistique')?.expand?.teachers?.length>0,'enseignant associé')
assert.ok(courses.find(c=>c.slug==='droit-administratif'),'droit administratif présent')
console.log('Référentiel académique initial vérifié')

const seoRoot=await fetch(url('/'))
assert.equal(seoRoot.headers.get('x-robots-tag'),null)
assert.match(await seoRoot.text(),/<link rel="canonical" href="https:\/\/enf-apprenants\.com\/"\s*\/>/)
const guide=await fetch(url('/guide.html'))
assert.equal(guide.status,200)
assert.match(await guide.text(),/Consulter et partager les ressources pédagogiques/)
const sitemap=await fetch(url('/sitemap.xml'))
assert.equal(sitemap.status,200)
assert.match(await sitemap.text(),/<loc>https:\/\/enf-apprenants\.com\/guide\.html<\/loc>/)
assert.match(await (await fetch(url('/robots.txt'))).text(),/Sitemap:/)
assert.equal((await fetch(url('/icon-512.png'))).status,200)
assert.match((await fetch(url('/api/health'))).headers.get('x-robots-tag')||'',/noindex/)
assert.match((await fetch(url('/_/'))).headers.get('x-robots-tag')||'',/noindex/)
console.log('SEO : HTML, guide, robots, sitemap, image de partage et noindex vérifiés')
