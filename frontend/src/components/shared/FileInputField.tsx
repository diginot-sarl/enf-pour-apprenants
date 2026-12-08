import {useId,useRef,useState} from 'react'
import {Upload,FileText,X,RefreshCw} from '@/components/shared/icons'
import {formatSize} from '@/features/resources/types'
import {Button} from '@/components/ui/button'
const accept='.pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.webp'
const limit=25*1024*1024
export function FileInputField({required=false}:{required?:boolean}){
 const id=useId(),ref=useRef<HTMLInputElement>(null)
 const [file,setFile]=useState<File|null>(null),[error,setError]=useState('')
 function remove(){if(ref.current){ref.current.value='';ref.current.setCustomValidity('');ref.current.focus()}setFile(null);setError('')}
 function change(input:HTMLInputElement){
  const next=input.files?.[0]??null
  const message=next?(next.size===0?'Le fichier est vide.':next.size>limit?'Le fichier dépasse 25 Mio.':!(/\.(pdf|docx|xlsx|pptx|jpe?g|png|webp)$/i.test(next.name))?'Format de fichier non autorisé.':''):''
  input.setCustomValidity(message);setFile(next);setError(message)
 }
 return <div className="space-y-2"><p className="text-sm font-medium" id={id+'-label'}>Fichier {required?'(obligatoire)':'(facultatif)'}</p>
 <div className={'rounded-xl border '+(error?'border-destructive bg-red-50':file?'border-border bg-white':'border-dashed border-slate-300 bg-slate-50')}>
 <div className="relative rounded-xl focus-within:ring-2 focus-within:ring-ring">
 <input ref={ref} id={id} name="file" type="file" accept={accept} required={required} aria-label={file?'Remplacer le fichier':'Choisir un fichier'} aria-describedby={id+'-hint'+(error?' '+id+'-error':'')} aria-invalid={!!error} className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" onChange={e=>change(e.currentTarget)}/>
 <div className="flex min-h-20 items-center gap-3 p-4"><span className={'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg '+(file?'bg-blue-50 text-link':'bg-white text-link shadow-sm')}>{file?<FileText size={23}/>:<Upload size={23}/>}</span>
 <div className="min-w-0 flex-1">{file?<><p className="break-all text-sm font-semibold">{file.name}</p><p className="mt-1 text-xs text-muted-foreground">{formatSize(file.size)}</p></>:<><p className="text-sm font-semibold text-link">Choisir un fichier</p><p className="mt-1 text-xs text-muted-foreground">PDF, Word, Excel, PowerPoint ou image</p></>}</div>
 {file&&<span className="flex shrink-0 items-center gap-1 text-xs font-medium text-link"><RefreshCw size={16}/><span className="hidden sm:inline">Remplacer</span></span>}</div></div>
 {file&&<div className="flex justify-end border-t border-border px-3 py-2"><Button type="button" variant="outline" className="min-h-9 text-xs text-destructive" onClick={remove}><X size={15}/> Retirer le fichier</Button></div>}</div>
 {error&&<p role="alert" id={id+'-error'} className="text-sm text-destructive">{error}</p>}<p id={id+'-hint'} className="text-xs text-muted-foreground">25 Mio maximum. Fichier privé jusqu’au contrôle.</p></div>
}
