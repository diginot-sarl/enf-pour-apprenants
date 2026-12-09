import {FormSelect,SelectOption} from '@/components/ui/select'
import {googleEvent} from '@/features/audience/googleAnalytics'
import {useState,type FormEvent} from 'react'
import {skipToken} from '@reduxjs/toolkit/query'
import {Upload,Plus,Trash2,CheckCircle2} from '@/components/shared/icons'
import {usePromotion} from '@/features/academics/promotion-context'
import {useCoursesQuery} from '@/features/academics/api'
import {categories} from '@/features/resources/types'
import {announcementCategories} from '@/features/information/types'
import {Button} from '@/components/ui/button'
import {Card} from '@/components/ui/card'
import {Input} from '@/components/ui/input'
import {MultiFileInput} from '@/features/uploads/MultiFileInput'
import {enqueue} from '@/features/uploads/queue'
import {useContributeMutation} from './api'
type Kind='resource'|'assignment'|'schedule'|'announcement'|'correction'
type Session={course:string;starts_at:string;ends_at:string;location:string;notes:string}
const emptySession=():Session=>({course:'',starts_at:'',ends_at:'',location:'',notes:''})
const kinds:Record<Kind,string>={resource:'Support de cours',assignment:'Travail pratique',schedule:'Horaire',announcement:'Communiqué',correction:'Correction d’information'}
const cls='min-h-11 w-full rounded-md border border-input bg-card p-2 text-sm'
const utc=(v:string)=>new Date(v+':00+01:00').toISOString()
export function ContributionPage(){
 const p=usePromotion(),q=useCoursesQuery(p.selected?.id??skipToken)
 const [kind,setKind]=useState<Kind>('resource'),[course,setCourse]=useState(''),[audience,setAudience]=useState('promotions')
 const [sessions,setSessions]=useState<Session[]>([emptySession()]),[message,setMessage]=useState('')
 const [selectedFiles,setSelectedFiles]=useState<File[]>([]),[queued,setQueued]=useState(false),[adding,setAdding]=useState(false)
 const [send,state]=useContributeMutation()
 const chosen=(q.currentData??[]).some(c=>c.id===course)?course:''
 const needsPromotion=kind!=='announcement'||audience==='promotions'
 const needsCourse=kind==='resource'||kind==='assignment'
 const updateSession=(i:number,key:keyof Session,value:string)=>setSessions(old=>old.map((s,j)=>j===i?{...s,[key]:value}:s))
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setMessage('')
  const form=e.currentTarget,data=new FormData(form)
  const text=(key:string)=>String(data.get(key)||'')
  try{
   if(needsPromotion&&!p.selected)throw new Error('Sélectionnez votre promotion.')
   if(needsCourse&&!chosen)throw new Error('Sélectionnez un cours.')
   const payload:Record<string,unknown>={kind,promotion:needsPromotion?p.selected?.id||'':'',course:needsCourse?chosen:'',title:text('title'),source:text('source'),contributor_name:text('contributor_name')}
   if(kind==='resource')Object.assign(payload,{category:text('category'),description:text('description')})
   if(kind==='assignment')Object.assign(payload,{due_date:utc(text('due_date')),assignment_type:text('assignment_type')})
   if(kind==='announcement')Object.assign(payload,{category:text('category'),audience,content:text('content')})
   if(kind==='correction')Object.assign(payload,{description:text('description')})
   if(kind==='schedule')Object.assign(payload,{start_date:new Date(text('start_date')+'T00:00:00+01:00').toISOString(),end_date:new Date(text('end_date')+'T23:59:59+01:00').toISOString(),sessions:sessions.map(s=>({...s,starts_at:utc(s.starts_at),ends_at:utc(s.ends_at)}))})
   if(kind==='resource'){if(text('consent')!=='yes')throw new Error('Autorisation de partage requise.');setAdding(true);try{await enqueue(selectedFiles,payload,q.currentData?.find(c=>c.id===chosen)?.title||'Cours');form.reset();setSelectedFiles([]);setQueued(true)}finally{setAdding(false)}return}
   const body=new FormData();body.set('payload',JSON.stringify(payload));body.set('consent',text('consent'))
   const hasFile=selectedFiles.length>0
   if(kind==='assignment'&&!hasFile)throw new Error('Joignez le document du travail pratique.')
   if(kind==='announcement'&&!text('content').trim()&&!hasFile)throw new Error('Ajoutez un contenu ou une pièce jointe au communiqué.')
   if(selectedFiles.length>5||selectedFiles.reduce((n,f)=>n+f.size,0)>25*1024*1024)throw new Error('Maximum 5 pièces jointes et 25 Mio au total.')
   if(hasFile){body.set('has_file','yes');for(const file of selectedFiles)body.append('file',file)}

   await send(body).unwrap();googleEvent('contribution_received');form.reset();setSelectedFiles([]);setCourse('');setSessions([emptySession()])
  }catch(err){setMessage(err instanceof Error?err.message:(err as {message?:string})?.message||'Impossible d’envoyer la contribution.')}
 }
 if(state.isSuccess&&state.data)return <Card className="space-y-4 p-6"><CheckCircle2 className="text-success" size={32}/><h1 className="text-2xl font-bold">Merci pour votre contribution</h1><p>{state.data.status==='published'?'Votre contenu a été publié automatiquement.':'Votre proposition est en attente de modération. Elle n’est pas encore publique.'}</p><p className="break-all text-sm text-muted-foreground">Référence : {state.data.id}</p>{state.data.published_id&&kind!=='schedule'&&<Button asChild><a href={'#/'+({resource:'supports',assignment:'travaux-pratiques',announcement:'communiques',correction:'cours'}[kind])+'/'+state.data.published_id}>Voir la publication</a></Button>}<Button variant="outline" onClick={()=>{state.reset();setMessage('')}}>Nouvelle contribution</Button></Card>
 return <div className="space-y-5">{queued&&<p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Documents ajoutés à la file de transferts. Vous pouvez continuer à consulter le site.</p>}<h1 className="text-3xl font-bold">Contribuer</h1><p className="text-muted-foreground">Partagez une ressource autorisée. Aucun compte n’est nécessaire. La publication dépend des contrôles et de la politique de modération.</p><Card className="mx-auto max-w-2xl p-5"><form className="space-y-4" onSubmit={submit}><fieldset disabled={state.isLoading||adding} className="space-y-4">
 <label className="block space-y-1 text-sm">Type de contribution<FormSelect aria-label="Type de contribution" className={cls} value={kind} onChange={e=>{setKind(e.target.value as Kind);setMessage('');setCourse('');setSelectedFiles([]);setQueued(false)}}>{Object.entries(kinds).map(([key,label])=><SelectOption key={key} value={key}>{label}</SelectOption>)}</FormSelect></label>
 {kind==='announcement'&&<label className="block space-y-1 text-sm">Destinataires<FormSelect aria-label="Destinataires" className={cls} value={audience} onChange={e=>setAudience(e.target.value)}><SelectOption value="promotions">Ma promotion</SelectOption><SelectOption value="all">Toutes les promotions</SelectOption></FormSelect></label>}
 {needsPromotion&&<div className="rounded-md bg-muted p-3 text-sm"><span className="text-muted-foreground">Promotion concernée</span><p className="font-semibold">{p.selected?.name}</p></div>}
 {needsCourse&&<label className="block space-y-1 text-sm">Cours<FormSelect name="course" aria-label="Cours" className={cls} required value={chosen} onChange={e=>setCourse(e.target.value)}><SelectOption value="">Choisir un cours</SelectOption>{q.currentData?.map(c=><SelectOption key={c.id} value={c.id}>{c.title}</SelectOption>)}</FormSelect></label>}
 <label className="block space-y-1 text-sm">Intitulé (facultatif)<Input name="title" placeholder="Généré automatiquement si vide" maxLength={255}/></label>
 {kind==='resource'&&<>{selectedFiles.length>1&&<p className="text-xs text-muted-foreground">Pour plusieurs documents, chaque intitulé est généré à partir de son nom de fichier.</p>}<label className="block space-y-1 text-sm">Catégorie<FormSelect aria-label="Catégorie" name="category" className={cls} defaultValue="notes">{Object.entries(categories).map(([k,v])=><SelectOption key={k} value={k}>{v}</SelectOption>)}</FormSelect></label><label className="block space-y-1 text-sm">Description<textarea name="description" className={cls} rows={3} maxLength={4000}/></label></>}
 {kind==='assignment'&&<><MultiFileInput key={kind} files={selectedFiles} onChange={setSelectedFiles} grouped required/><label className="block space-y-1 text-sm">Date et heure limites (Kinshasa)<Input name="due_date" type="datetime-local" required/></label><label className="block space-y-1 text-sm">Type de TP<FormSelect aria-label="Type de TP" name="assignment_type" className={cls}><SelectOption value="unspecified">Non précisé</SelectOption><SelectOption value="individual">Individuel</SelectOption><SelectOption value="group">Collectif</SelectOption></FormSelect></label></>}
 {kind==='announcement'&&<><label className="block space-y-1 text-sm">Catégorie<FormSelect name="category" className={cls}>{Object.entries(announcementCategories).map(([k,v])=><SelectOption key={k} value={k}>{v}</SelectOption>)}</FormSelect></label><label className="block space-y-1 text-sm">Contenu (facultatif si une pièce jointe est fournie)<textarea name="content" className={cls} rows={5} maxLength={15000}/></label></>}
 {kind==='correction'&&<label className="block space-y-1 text-sm">Information à corriger et proposition (inclure le lien si possible)<textarea name="description" className={cls} required rows={5} maxLength={4000}/></label>}
 {kind==='schedule'&&<><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Début de période<Input name="start_date" type="date" required/></label><label className="text-sm">Fin de période<Input name="end_date" type="date" required/></label></div>{sessions.map((s,i)=><Card key={i} className="space-y-2 p-3"><div className="flex items-center justify-between"><h2 className="font-medium">Séance {i+1}</h2><Button type="button" variant="outline" disabled={sessions.length===1} aria-label="Supprimer la séance" onClick={()=>setSessions(old=>old.filter((_,j)=>j!==i))}><Trash2 size={16}/></Button></div><label className="block text-sm">Cours<FormSelect required className={cls} value={s.course} onChange={e=>updateSession(i,'course',e.target.value)}><SelectOption value="">Choisir</SelectOption>{q.currentData?.map(c=><SelectOption key={c.id} value={c.id}>{c.title}</SelectOption>)}</FormSelect></label><div className="grid gap-2 sm:grid-cols-2"><label className="text-sm">Début (Kinshasa)<Input type="datetime-local" required value={s.starts_at} onChange={e=>updateSession(i,'starts_at',e.target.value)}/></label><label className="text-sm">Fin (Kinshasa)<Input type="datetime-local" required value={s.ends_at} onChange={e=>updateSession(i,'ends_at',e.target.value)}/></label></div><label className="block text-sm">Local<Input value={s.location} maxLength={255} onChange={e=>updateSession(i,'location',e.target.value)}/></label><label className="block text-sm">Observation<Input value={s.notes} maxLength={1000} onChange={e=>updateSession(i,'notes',e.target.value)}/></label></Card>)}<Button type="button" variant="outline" disabled={sessions.length>=60} onClick={()=>setSessions(old=>[...old,emptySession()])}><Plus size={16}/> Ajouter une séance</Button></>}
 {kind==='resource'?<MultiFileInput key={kind} files={selectedFiles} onChange={setSelectedFiles}/>:kind!=='assignment'&&<MultiFileInput key={kind} files={selectedFiles} onChange={setSelectedFiles} grouped required={false} privateOnly={kind==='correction'}/>}
 <details className="rounded-md border border-border p-3"><summary className="cursor-pointer text-sm font-medium">Informations complémentaires (facultatives)</summary><div className="mt-3 space-y-3"><label className="block space-y-1 text-sm">Source<Input name="source" maxLength={255}/></label><label className="block space-y-1 text-sm">Votre nom (non publié)<Input name="contributor_name" maxLength={255}/></label></div></details><label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" name="consent" value="yes" required/>Je confirme avoir le droit de partager ce contenu et n’y avoir inclus aucune donnée confidentielle.</label>
 </fieldset>{message&&<p role="alert" className="text-sm text-destructive">{message}</p>}<div className="flex flex-wrap gap-2"><Button type="submit" disabled={adding||state.isLoading||needsPromotion&&!p.selected||needsCourse&&!chosen}><Upload size={17}/>{adding?'Préparation…':state.isLoading?'Envoi…':'Soumettre la contribution'}</Button></div></form></Card></div>
}
