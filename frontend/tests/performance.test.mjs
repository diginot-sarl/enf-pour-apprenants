import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8')
test('ENF official identity in PWA and loading screen',async()=>{
 const manifest=JSON.parse(await read('public/manifest.webmanifest'))
 assert.equal(manifest.background_color,'#ffffff')
 const favicon=await read('public/favicon.svg'),icon=await read('public/app-icon.svg')
 assert.ok(icon.includes(favicon.match(/href="(data:image\/webp;base64,[^"]+)"/)[1]))
 for(const [size,hash] of [[192,'5875a307d3dd7d760635f0516e0e00de8b9f22841f06a7e5d23bb4b2e5945e46'],[512,'031a49a0931d10a96d468c9af0b40ea8bba45a54d76a20eddc599d33592bc06d']]){
  const png=await readFile(new URL('../public/icon-'+size+'.png',import.meta.url))
  assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size)
  assert.equal(createHash('sha256').update(png).digest('hex'),hash)
 }
 assert.match(await read('src/components/shared/SplashScreen.tsx'),/logo-enf-ok\.webp/)
 assert.match(await read('index.html'),/src="\/icon-192.png" alt="Logo ENF"/)
})
test('startup and query optimization',async()=>{
 const app=await read('src/App.tsx')
 assert.match(app,/const HomePage=lazy/);assert.match(app,/const ModulePage=lazy/);assert.match(app,/const PrivacyPage=lazy/)
 assert.ok(!(await read('src/index.css')).includes('bootstrap-icons/font'))
 assert.match(await read('src/components/shared/icons.tsx'),/data-mage-icon/)
 assert.match(await read('src/components/shared/mage-data.ts'),/"home-fill"/)
 assert.match(await read('src/pages/HomePage.tsx'),/<DeferredSection>/)
 assert.match(await read('src/features/information/api.ts'),/promotions \?=/)
 assert.match(await read('src/features/search/SearchPage.tsx'),/enabled\('resources'\)/)
})
