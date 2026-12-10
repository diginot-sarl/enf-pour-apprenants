import {FormSelect,SelectOption} from '@/components/ui/select'
import {useState,type FormEvent} from 'react'
import type {RecordModel} from 'pocketbase'
import {useOptionsQuery,useActionMutation} from './api'
import {schemas,labels,type Field} from './schema'
import {AdminDrawer} from './AdminDrawer'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
const cls='min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-sm'
const local=(s:string)=>s?new Date(Date.parse(s.replace(' ','T'))+3600000).toISOString().slice(0,16):''
const name=(r:RecordModel)=>String(r.title||r.name||r.id)
function Relation({field,value,set,disabled}:{field:Field;value:unknown;set:(v:unknown)=>void;disabled:boolean}){
 const q=useOptionsQuery(field.target!)
 return <><FormSelect aria-label={field.label} className={cls} multiple={field.type==='multi'} size={field.type==='multi'?4:undefined} required={field.required} disabled={disabled||q.isFetching||q.isError} value={field.type==='multi'?(Array.isArray(value)?value:[]):String(value||'')} onChange={e=>set(field.type==='multi'?Array.from(e.target.selectedOptions).map(o=>o.value):e.target.value)}>{field.type!=='multi'&&<SelectOption value="">Choisir</SelectOption>}{q.data?.map(r=><SelectOption key={r.id} value={r.id}>{name(r)}{field.target==='promotions'?' · '+r.slug:''}</SelectOption>)}</FormSelect>{q.isError&&<span className="text-destructive">Référentiel indisponible.</span>}</>
}
export function Editor({collection,record,onClose}:{collection:string;record?:RecordModel;onClose:()=>void}){
 const schema=schemas[collection]
 const [values,setValues]=useState<Record<string,unknown>>(()=>Object.fromEntries(schema.fields.map(f=>[f.name,record?(f.type==='date'?local(String(record[f.name]||'')):record[f.name]):f.type==='bool'?false:f.type==='multi'?[]:f.type==='select'?f.options![0]:''])))
 const [message,setMessage]=useState('');const [save,state]=useActionMutation()
 const set=(k:string,v:unknown)=>setValues(old=>({...old,[k]:v}))
 async function submit(e:FormEvent){e.preventDefault();if(state.isLoading)return;setMessage('');try{
  const data:Record<string,unknown>={}
  for(const f of schema.fields){
   const v=values[f.name]
   if(f.type==='multi'&&f.required&&(!Array.isArray(v)||!v.length))throw new Error('Sélectionnez : '+f.label)
   if(record&&((collection==='courses'&&f.name==='promotion')||(collection==='assignments'&&f.name==='course')||(collection==='schedules'&&['promotion','start_date','end_date'].includes(f.name))))continue
   data[f.name]=f.type==='date'&&v?new Date(String(v)+':00+01:00').toISOString():v
  }
  await save({path:'/api/enf/admin/save/'+collection,body:{id:record?.id||'',data}}).unwrap();onClose()
 }catch(e){setMessage((e as {message?:string}).message||'Enregistrement impossible')}}
 return <AdminDrawer title={(record?'Modifier':'Créer')+' — '+schema.label} description="Renseignez les informations du formulaire." busy={state.isLoading} onClose={onClose}><form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" aria-busy={state.isLoading}><div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"><fieldset disabled={state.isLoading} className="grid gap-4 sm:grid-cols-2">{schema.fields.map(f=>{const v=values[f.name];const locked=!!record&&((collection==='courses'&&f.name==='promotion')||(collection==='assignments'&&f.name==='course')||(collection==='schedules'&&['promotion','start_date','end_date'].includes(f.name)));return <label key={f.name} className={'block space-y-1 text-sm '+(f.type==='long'?'sm:col-span-2':'')}><span>{f.label}{locked?' (verrouillé)':''}</span>{f.type==='relation'||f.type==='multi'?<Relation field={f} value={v} set={x=>set(f.name,x)} disabled={locked}/>:f.type==='bool'?<input type="checkbox" className="ml-2" checked={Boolean(v)} onChange={e=>set(f.name,e.target.checked)}/>:f.type==='select'?<FormSelect aria-label={f.label} className={cls} value={String(v||'')} onChange={e=>set(f.name,e.target.value)}>{f.options?.map(x=><SelectOption key={x} value={x}>{labels[x]||x||'Non précisé'}</SelectOption>)}</FormSelect>:f.type==='long'?<textarea rows={4} className={cls} required={f.required} value={String(v||'')} onChange={e=>set(f.name,e.target.value)}/>:<Input type={f.type==='date'?'datetime-local':'text'} required={f.required} disabled={locked} value={String(v||'')} onChange={e=>set(f.name,e.target.value)}/>}</label>})}</fieldset>{message&&<p role="alert" className="text-destructive text-sm">{message}</p>}</div><footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6"><Button type="button" variant="outline" disabled={state.isLoading} onClick={onClose}>Annuler</Button><Button type="submit" disabled={state.isLoading}>{state.isLoading?'Enregistrement…':'Enregistrer'}</Button></footer></form></AdminDrawer>
}
