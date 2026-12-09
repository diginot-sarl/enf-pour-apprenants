import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
const root=new URL('../src/',import.meta.url)
async function scan(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=join(dir,entry.name);if(entry.isDirectory())await scan(file);else if(/\.tsx?$/.test(entry.name)){const s=await readFile(file,'utf8');assert.ok(!/<select\b|<option\b/.test(s),'Native JSX select: '+file)}}}
test('all application select controls use shared shadcn/Radix select',async()=>{
 await scan(root.pathname)
 const s=await readFile(new URL('components/ui/select.tsx',root),'utf8')
 assert.match(s,/@radix-ui\/react-select/);assert.match(s,/SelectPrimitive\.Portal/);assert.match(s,/name=\{name\}/)
})
test('PWA install is event-driven and only on user action',async()=>{
 const s=await readFile(new URL('features/pwa/install.ts',root),'utf8')
 assert.match(s,/beforeinstallprompt/);assert.match(s,/appinstalled/);assert.match(s,/event\.prompt\(\)/)
 const html=await readFile(new URL('../index.html',root),'utf8')
 assert.match(html,/@media \(scripting: enabled\)/);assert.match(html,/id="enf-startup"/)
})
