import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8')
test('SEO public: contenu initial, canonical, partage et sitemap cohérents',async()=>{
 const root=await read('index.html'),guide=await read('public/guide.html')
 const urls=['https://enf-apprenants.com/','https://enf-apprenants.com/guide.html']
 for(const [i,html] of [root,guide].entries()){
  assert.match(html,/<html lang="fr"/)
  assert.ok(html.includes('<link rel="canonical" href="'+urls[i]+'"'))
  assert.ok(html.includes('property="og:url" content="'+urls[i]+'"'))
  assert.match(html,/<h1>[^<]+<\/h1>/)
  assert.match(html,/École Nationale des Finances/)
  assert.match(html,/name="description"/)
  assert.match(html,/og:image/)
  assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).url,urls[i])
 }
 const sitemap=await read('public/sitemap.xml')
 assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),urls)
 assert.match(await read('public/robots.txt'),/Sitemap: https:\/\/enf-apprenants\.com\/sitemap\.xml/)
 assert.match(await read('src/features/academics/WelcomePage.tsx'),/href="\/guide.html"/)
})
