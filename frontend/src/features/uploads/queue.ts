import {googleEvent} from '@/features/audience/googleAnalytics'
import {pb} from '@/lib/pocketbase'
import {store} from '@/app/store'
import {resourcesApi} from '@/features/resources/api'
export type Receipt={id:string;status:string;published_id?:string}
type State='queued'|'uploading'|'checking'|'paused'|'error'|'done'
export type Transfer={key:string;file:File;payload:Record<string,unknown>;courseTitle:string;offset:number;state:State;message?:string;receipt?:Receipt}
type Reply={offset:number;size:number;chunk_size:number;receipt:Receipt|null}
let rows:Transfer[]=[],listeners=new Set<()=>void>(),initialization:Promise<void>|undefined,running=false
let active:{key:string;controller:AbortController}|null=null
const emit=()=>{for(const f of listeners)f()}
export const subscribe=(f:()=>void)=>{listeners.add(f);return()=>{listeners.delete(f)}}
export const snapshot=()=>rows
function update(key:string,patch:Partial<Transfer>){rows=rows.map(t=>t.key===key?{...t,...patch}:t);emit()}
let dbPromise:Promise<IDBDatabase>|undefined
function db(){return dbPromise??=new Promise((resolve,reject)=>{const request=indexedDB.open('enf-transfers',1);request.onupgradeneeded=()=>request.result.createObjectStore('files',{keyPath:'key'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function save(items:Transfer[]){const d=await db();await new Promise<void>((resolve,reject)=>{const tx=d.transaction('files','readwrite');for(const item of items)tx.objectStore('files').put(item);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
async function erase(key:string){const d=await db();await new Promise<void>((resolve,reject)=>{const tx=d.transaction('files','readwrite');tx.objectStore('files').delete(key);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)})}
export function initialize(){return initialization??=(async()=>{try{const d=await db();const list=await new Promise<Transfer[]>((resolve,reject)=>{const r=d.transaction('files').objectStore('files').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});rows=[...rows,...list.filter(t=>!rows.some(x=>x.key===t.key)).map(t=>({...t,state:'paused' as const,message:'Reprendre le transfert'}))];emit()}catch{ /* Enqueue will report storage failure, never silently lose a new transfer. */ }})()}
const newKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
export async function enqueue(files:File[],payload:Record<string,unknown>,courseTitle:string){
 await initialize()
 if(!files.length||files.length>10)throw new Error('Choisissez entre 1 et 10 documents.')
 if(files.some(f=>!f.size||f.size>25*1024*1024||!(/\.(pdf|docx|xlsx|pptx|jpe?g|png|webp)$/i).test(f.name)))throw new Error('Vérifiez les formats et la limite de 25 Mio par fichier.')
 if(rows.filter(r=>r.state!=='done').length+files.length>20)throw new Error('Terminez les transferts en attente avant d’ajouter d’autres fichiers.')
 const items:Transfer[]=files.map(file=>({key:newKey(),file,payload:{...payload,title:files.length>1?'':payload.title},courseTitle,offset:0,state:'queued'}))
 try{await save(items)}catch{throw new Error('Stockage local insuffisant ou indisponible. Libérez de l’espace ou choisissez moins de fichiers.')}
 rows=[...rows,...items];emit();void pump()
}
async function request(action:string,body:FormData|Record<string,unknown>,signal:AbortSignal){
 const response=await fetch(pb.baseURL.replace(/\/$/,'')+'/api/enf/uploads/'+action,{method:'POST',credentials:'omit',cache:'no-store',signal,headers:body instanceof FormData?{}:{'Content-Type':'application/json'},body:body instanceof FormData?body:JSON.stringify(body)})
 const data=await response.json()
 if(!response.ok)throw new Error(data.message||'Transfert indisponible ('+response.status+')')
 return data as Reply
}
async function transfer(t:Transfer){
 const controller=new AbortController();active={key:t.key,controller};const signal=controller.signal
 update(t.key,{state:'uploading',message:undefined})
 try{
  let reply=await request('start',{key:t.key,name:t.file.name,size:t.file.size,payload:t.payload,consent:'yes'},signal)
  if(reply.size!==t.file.size||reply.chunk_size!==1048576||reply.offset<0||reply.offset>t.file.size)throw new Error('Session incompatible.')
  update(t.key,{offset:reply.offset})
  while(!reply.receipt&&reply.offset<t.file.size){
   const offset=reply.offset,body=new FormData();body.set('key',t.key);body.set('offset',String(offset));body.set('part',t.file.slice(offset,offset+reply.chunk_size),'part.bin')
   reply=await request('chunk',body,signal)
   if(reply.offset<=offset||reply.offset>t.file.size)throw new Error('Position de reprise invalide.')
   update(t.key,{offset:reply.offset})
  }
  if(!reply.receipt){update(t.key,{state:'checking'});reply=await request('finish',{key:t.key},signal)}
  if(!reply.receipt)throw new Error('Confirmation serveur manquante.')
  await erase(t.key)
  googleEvent('contribution_received')
  update(t.key,{state:'done',offset:t.file.size,receipt:reply.receipt,message:undefined})
  store.dispatch(resourcesApi.util.invalidateTags(['Resources']))
 }catch(e){if(!['paused','queued'].includes(rows.find(x=>x.key===t.key)?.state||''))update(t.key,{state:!navigator.onLine?'paused':'error',message:!navigator.onLine?'Connexion interrompue. Reprenez après reconnexion.':e instanceof Error?e.message:'Transfert interrompu.'})}
 finally{active=null}
}
async function pump(){
 if(running)return;running=true
 try{while(true){const next=rows.find(t=>t.state==='queued');if(!next)break;if(!navigator.onLine){update(next.key,{state:'paused',message:'Hors connexion. Reprenez après reconnexion.'});continue}await transfer(next)}}finally{running=false}
}
export function pause(key:string){update(key,{state:'paused',message:'En pause'});if(active?.key===key)active.controller.abort()}
export function resume(key:string){update(key,{state:'queued',message:undefined});void pump()}
export function dismiss(key:string){if(rows.find(t=>t.key===key)?.state!=='done')return;rows=rows.filter(t=>t.key!==key);emit()}
export async function cancel(key:string){if(active?.key===key)return;try{update(key,{state:'checking',message:'Annulation…'});const reply=await request('cancel',{key},new AbortController().signal);await erase(key);if(reply.receipt){update(key,{state:'done',receipt:reply.receipt,message:undefined});store.dispatch(resourcesApi.util.invalidateTags(['Resources']))}else{rows=rows.filter(t=>t.key!==key);emit()}}catch(e){update(key,{state:'error',message:e instanceof Error?e.message:'Annulation impossible.'})}}
