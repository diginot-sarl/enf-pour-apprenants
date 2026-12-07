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
assert.match(await home.text(), /ENF pour apprenants/)
console.log('Smoke tests OK : API, collections, droits publics et frontend')
