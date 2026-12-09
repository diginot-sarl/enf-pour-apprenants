import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import ts from 'typescript'
test('Firebase-linked tag: consent, normalized pages, deduplication and private route exclusion',async()=>{
 const values=new Map(),scripts=[],events=new EventTarget()
 globalThis.window={location:{protocol:'https:',hostname:'enf-apprenants.com',hash:'#/'},addEventListener:events.addEventListener.bind(events),dispatchEvent:events.dispatchEvent.bind(events)}
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{doNotTrack:'0'}})
 globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
 globalThis.document={cookie:'',createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}}
 const source=await readFile(new URL('../src/features/audience/googleAnalytics.ts',import.meta.url),'utf8')
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText
 const a=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
 const pageViews=()=>window.dataLayer.filter(x=>x[0]==='event'&&x[1]==='page_view')
 a.syncGooglePage('/',false,false);assert.equal(scripts.length,0)
 a.setGoogleChoice('yes');a.syncGooglePage('/',false,false);a.syncGooglePage('/',false,false)
 assert.equal(scripts.length,1);assert.match(scripts[0].src,/G-JEYMXPZLQH$/);assert.equal(pageViews().length,1)
 window.location.hash='#/supports/abc123/lire?private=secret'
 a.syncGooglePage('/supports/abc123/lire',false,false)
 assert.equal(pageViews().length,2);assert.equal(pageViews()[1][2].page_location,'https://enf-apprenants.com/supports/lire')
 a.googleEvent('resource_download_clicked')
 assert.ok(!JSON.stringify(window.dataLayer).includes('abc123'))
 window.location.hash='#/admin/settings';events.dispatchEvent(new Event('hashchange'));a.syncGooglePage('/admin/settings',false,false)
 assert.equal(window['ga-disable-G-JEYMXPZLQH'],true);assert.equal(pageViews().length,2)
 a.setGoogleChoice('no');window.location.hash='#/';a.syncGooglePage('/',false,false);assert.equal(pageViews().length,2)
 a.setGoogleChoice('yes');navigator.doNotTrack='1';a.syncGooglePage('/',false,false);assert.equal(pageViews().length,2)
 navigator.doNotTrack='0';values.set('enf.audience.optout','1');a.syncGooglePage('/',false,false);assert.equal(pageViews().length,2)
})
