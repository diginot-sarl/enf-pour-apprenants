/* Build-generated service worker; no private API or document caching. */
const VERSION=__BUILD_ID__, PRECACHE=__PRECACHE__
const STATIC='enf-shell-'+VERSION, DATA='enf-public-'+VERSION
const TTL=24*60*60*1000, MAX_ENTRIES=80, MAX_BYTES=512*1024
const publicRecord=/^\/api\/collections\/(academic_years|cycles|promotions|teachers|courses|resources|schedules|schedule_sessions|assignments|announcements)\/records(?:\/[a-zA-Z0-9]+)?$/
const queryKeys=new Set(['page','perPage','filter','sort','expand','fields','skipTotal'])
function cacheable(req,url){
 return req.method==='GET'&&url.origin===self.location.origin&&publicRecord.test(url.pathname)&&!req.headers.get('authorization')&&!req.headers.has('range')&&[...url.searchParams.keys()].every(k=>queryKeys.has(k))
}
self.addEventListener('install',event=>event.waitUntil(caches.open(STATIC).then(cache=>cache.addAll(PRECACHE))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('enf-')&&name!==STATIC&&name!==DATA)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{if(event.data?.type==='ENF_ACTIVATE')self.skipWaiting();if(event.data?.type==='ENF_CLEAR_PUBLIC')event.waitUntil(caches.delete(DATA))})
async function notify(event,at){try{const client=await self.clients.get(event.clientId);client?.postMessage({type:'ENF_STALE',at})}catch{}}
async function publicData(event){
 const req=event.request
 // Only anonymous data, always prefer the server; avoid browser HTTP-cache reuse.
 let response
 try{response=await fetch(req,{cache:'no-store',credentials:'omit'})}catch{}
 if(response){
   try{
    const cache=await caches.open(DATA)
    if(response.status===200&&response.headers.get('content-type')?.includes('application/json')){
     const clone=response.clone(),bytes=await clone.arrayBuffer()
     if(bytes.byteLength>MAX_BYTES)await cache.delete(req.url)
     if(bytes.byteLength<=MAX_BYTES){
      const headers=new Headers(clone.headers);headers.delete('content-encoding');headers.delete('content-length');headers.set('x-enf-cached-at',String(Date.now()))
      await cache.delete(req.url);await cache.put(req.url,new Response(bytes,{status:200,headers}))
      const keys=await cache.keys();for(const key of keys.slice(0,Math.max(0,keys.length-MAX_ENTRIES)))await cache.delete(key)
     }
    }else if(![502,503,504].includes(response.status)){
     // An authoritative rejection/deletion must not resurrect this cached response.
     await cache.delete(req.url)
     if([401,403,404].includes(response.status))await caches.delete(DATA)
    }
   }catch{}
   if(![502,503,504].includes(response.status))return response
 }
 try{
  const cache=await caches.open(DATA),saved=await cache.match(req.url)
  if(saved){
   const at=Number(saved.headers.get('x-enf-cached-at'))
   if(at&&Date.now()-at<=TTL){await notify(event,at);return saved}
   await cache.delete(req.url)
  }
 }catch{}
 return response||new Response(JSON.stringify({message:'Hors connexion, contenu non mémorisé.'}),{status:503,headers:{'content-type':'application/json'}})
}
async function shell(){
 const cache=await caches.open(STATIC)
 // Keep the installed shell consistent with its hashed asset version.
 return (await cache.match('/'))||fetch('/')
}
async function asset(req){
 const cache=await caches.open(STATIC),hit=await cache.match(req)
 if(hit)return hit
 const r=await fetch(req)
 if(r.ok&&r.type==='basic')try{await cache.put(req,r.clone())}catch{}
 return r
}
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.get('authorization')||req.headers.has('range'))return
 if(cacheable(req,url)){event.respondWith(publicData(event));return}
 if(req.mode==='navigate'&&url.pathname==='/'){event.respondWith(shell());return}
 if(url.pathname.startsWith('/assets/')||['/seo.css','/manifest.webmanifest','/app-icon.svg','/favicon.svg','/icon-192.png','/icon-512.png'].includes(url.pathname))event.respondWith(asset(req))
})
