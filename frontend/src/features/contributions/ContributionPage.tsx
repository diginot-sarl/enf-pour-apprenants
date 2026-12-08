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
 const [step,setStep]=useState(1),[summary,setSummary]=useState('')
 const [send,state]=useContributeMutation()
 const chosen=(q.currentData??[]).some(c=>c.id===course)?course:''
 const needsPromotion=kind!=='announcement'||audience==='promotions'
 const needsCourse=kind==='resource'||kind==='assignment'
 const updateSession=(i:number,key:keyof Session,value:string)=>setSessions(old=>old.map((s,j)=>j===i?{...s,[key]:value}:s))
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setMessage('');if(step!==3)return
  const form=e.currentTarget,data=new FormData(form)
  const text=(key:string)=>String(data.get(key)||'')
  try{
   if(needsPromotion&&!p.selected)throw new Error('Sélectionnez votre promotion.')
   if(needsCourse&&!chosen)throw new Error('Sélectionnez un cours.')
   const payload:Record<string,unknown>={kind,promotion:needsPromotion?p.selected?.id||'':'',course:needsCourse?chosen:'',title:text('title'),source:text('source'),contributor_name:text('contributor_name')}
   if(kind==='resource')Object.assign(payload,{category:text('category'),description:text('description')})
   if(kind==='assignment')Object.assign(payload,{instructions:text('instructions'),due_date:utc(text('due_date')),assignment_type:text('assignment_type'),submission_method:text('submission_method')})
   if(kind==='announcement')Object.assign(payload,{category:text('category'),audience,content:text('content')})
   if(kind==='correction')Object.assign(payload,{description:text('description')})
   if(kind==='schedule')Object.assign(payload,{start_date:new Date(text('start_date')+'T00:00:00+01:00').toISOString(),end_date:new Date(text('end_date')+'T23:59:59+01:00').toISOString(),sessions:sessions.map(s=>({...s,starts_at:utc(s.starts_at),ends_at:utc(s.ends_at)}))})
   const body=new FormData();body.set('payload',JSON.stringify(payload));body.set('consent',text('consent'))
   const file=data.get('file')
   if(file instanceof File&&file.size){if(file.size>25*1024*1024)throw new Error('Le fichier dépasse 25 Mio.');body.set('has_file','yes');body.set('file',file)}
   else if(kind==='resource')throw new Error('Joignez le support de cours.')
   await send(body).unwrap();form.reset();setCourse('');setSessions([emptySession()])
  }catch(err){setMessage(err instanceof Error?err.message:(err as {message?:string})?.message||'Impossible d’envoyer la contribution.')}
 }
 if(state.isSuccess&&state.data)return <Card className="space-y-4 p-6"><CheckCircle2 className="text-success" size={32}/><h1 className="text-2xl font-bold">Merci pour votre contribution</h1><p>{state.data.status==='published'?'Votre contenu a été publié automatiquement.':'Votre proposition est en attente de modération. Elle n’est pas encore publique.'}</p><p className="break-all text-sm text-muted-foreground">Référence : {state.data.id}</p>{state.data.published_id&&kind!=='schedule'&&<Button asChild><a href={'#/'+({resource:'supports',assignment:'travaux-pratiques',announcement:'communiques',correction:'cours'}[kind])+'/'+state.data.published_id}>Voir la publication</a></Button>}<Button variant="outline" onClick={()=>{state.reset();setMessage('');setStep(1)}}>Nouvelle contribution</Button></Card>
 return <div className="space-y-5"><h1 className="text-3xl font-bold">Contribuer</h1><p className="text-muted-foreground">Partagez une ressource autorisée. Aucun compte n’est nécessaire. La publication dépend des contrôles et de la politique de modération.</p><Card className="mx-auto max-w-2xl p-5"><div className="mb-5 grid grid-cols-3 gap-2" aria-label="Étapes">{["Type","Informations","Confirmation"].map((label,i)=><div key={label} className={"rounded-md border p-2 text-center text-xs "+(step===i+1?"border-link bg-accent font-semibold text-link":"border-border text-muted-foreground")} aria-current={step===i+1?"step":undefined}>{i+1}. {label}</div>)}</div><form className="space-y-4" onSubmit={submit}><fieldset disabled={state.isLoading} className="space-y-4">
 <div className={step===1?"space-y-4":"hidden"}><label className="block space-y-1 text-sm">Type de contribution<select className={cls} value={kind} onChange={e=>{setKind(e.target.value as Kind);setMessage('');setCourse('')}}>{Object.entries(kinds).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
 {kind==='announcement'&&<label className="block space-y-1 text-sm">Destinataires<select className={cls} value={audience} onChange={e=>setAudience(e.target.value)}><option value="promotions">Ma promotion</option><option value="all">Toutes les promotions</option></select></label>}
 {needsPromotion&&<div className="rounded-md bg-muted p-3 text-sm"><span className="text-muted-foreground">Promotion concernée</span><p className="font-semibold">{p.selected?.name}</p></div>}
 </div><div className={step===2?'space-y-4':'hidden'}>{needsCourse&&<label className="block space-y-1 text-sm">Cours<select className={cls} required value={chosen} onChange={e=>setCourse(e.target.value)}><option value="">Choisir un cours</option>{q.currentData?.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>}
 <label className="block space-y-1 text-sm">Intitulé<Input name="title" required maxLength={255}/></label>
 {kind==='resource'&&<><label className="block space-y-1 text-sm">Catégorie<select name="category" className={cls}>{Object.entries(categories).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className="block space-y-1 text-sm">Description<textarea name="description" className={cls} rows={3} maxLength={4000}/></label></>}
 {kind==='assignment'&&<><label className="block space-y-1 text-sm">Consignes<textarea name="instructions" className={cls} required rows={5} maxLength={15000}/></label><label className="block space-y-1 text-sm">Date et heure limites (Kinshasa)<Input name="due_date" type="datetime-local" required/></label><label className="block space-y-1 text-sm">Type de TP<select name="assignment_type" className={cls}><option value="unspecified">Non précisé</option><option value="individual">Individuel</option><option value="group">Collectif</option></select></label><label className="block space-y-1 text-sm">Modalités de remise<textarea className={cls} name="submission_method" rows={2} maxLength={1000}/></label></>}
 {kind==='announcement'&&<><label className="block space-y-1 text-sm">Catégorie<select name="category" className={cls}>{Object.entries(announcementCategories).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className="block space-y-1 text-sm">Contenu<textarea name="content" className={cls} rows={5} required maxLength={15000}/></label></>}
 {kind==='correction'&&<label className="block space-y-1 text-sm">Information à corriger et proposition (inclure le lien si possible)<textarea name="description" className={cls} required rows={5} maxLength={4000}/></label>}
 {kind==='schedule'&&<><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Début de période<Input name="start_date" type="date" required/></label><label className="text-sm">Fin de période<Input name="end_date" type="date" required/></label></div>{sessions.map((s,i)=><Card key={i} className="space-y-2 p-3"><div className="flex items-center justify-between"><h2 className="font-medium">Séance {i+1}</h2><Button type="button" variant="outline" disabled={sessions.length===1} aria-label="Supprimer la séance" onClick={()=>setSessions(old=>old.filter((_,j)=>j!==i))}><Trash2 size={16}/></Button></div><label className="block text-sm">Cours<select required className={cls} value={s.course} onChange={e=>updateSession(i,'course',e.target.value)}><option value="">Choisir</option>{q.currentData?.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><div className="grid gap-2 sm:grid-cols-2"><label className="text-sm">Début (Kinshasa)<Input type="datetime-local" required value={s.starts_at} onChange={e=>updateSession(i,'starts_at',e.target.value)}/></label><label className="text-sm">Fin (Kinshasa)<Input type="datetime-local" required value={s.ends_at} onChange={e=>updateSession(i,'ends_at',e.target.value)}/></label></div><label className="block text-sm">Local<Input value={s.location} maxLength={255} onChange={e=>updateSession(i,'location',e.target.value)}/></label><label className="block text-sm">Observation<Input value={s.notes} maxLength={1000} onChange={e=>updateSession(i,'notes',e.target.value)}/></label></Card>)}<Button type="button" variant="outline" disabled={sessions.length>=60} onClick={()=>setSessions(old=>[...old,emptySession()])}><Plus size={16}/> Ajouter une séance</Button></>}
 {kind!=='correction'&&<label className="block space-y-1 text-sm">Fichier {kind==='resource'?'(obligatoire)':'(facultatif)'}<Input key={kind} name="file" type="file" required={kind==='resource'} accept=".pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.webp"/><span className="text-xs text-muted-foreground">25 Mio maximum. Fichier privé jusqu’au contrôle.</span></label>}
 <label className="block space-y-1 text-sm">Source (facultative)<Input name="source" maxLength={255}/></label><label className="block space-y-1 text-sm">Votre nom (facultatif, non publié)<Input name="contributor_name" maxLength={255}/></label></div><div className={step===3?"space-y-4":"hidden"}><div className="rounded-md border border-border p-4 text-sm"><p className="font-semibold">{kinds[kind]} — {summary}</p><p>{needsPromotion?p.selected?.name:"Toutes les promotions"}</p>{needsCourse&&<p>{q.currentData?.find(c=>c.id===chosen)?.title}</p>}</div><label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" name="consent" value="yes" required={step===3}/>Je confirme avoir le droit de partager ce contenu et n’y avoir inclus aucune donnée confidentielle.</label></div>
 </fieldset>{message&&<p role="alert" className="text-sm text-destructive">{message}</p>}<div className="flex flex-wrap gap-2">{step>1&&<Button type="button" variant="outline" onClick={()=>setStep(s=>s-1)}>Précédent</Button>}{step<3?<Button type="button" onClick={e=>{if(step===1){setStep(2);return}const form=e.currentTarget.form;if(form?.reportValidity()){setSummary(String(new FormData(form).get("title")||""));setStep(3)}}}>Continuer</Button>:<Button type="submit" disabled={state.isLoading||needsPromotion&&!p.selected||needsCourse&&!chosen}><Upload size={17}/>{state.isLoading?'Envoi…':'Soumettre la contribution'}</Button>}</div></form></Card></div>
}
