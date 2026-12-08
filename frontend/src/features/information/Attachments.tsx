import {Download} from '@/components/shared/icons'
import type {RecordModel} from 'pocketbase'
import {pb} from '@/lib/pocketbase'
export function Attachments({record,files}:{record:RecordModel;files:string[]}){if(!files.length)return null;return <div className="space-y-2"><h3 className="font-semibold text-sm">Pièces jointes</h3>{files.map((file,index)=><a key={file} href={pb.files.getURL(record,file,{download:true})} className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm text-link"><Download size={17}/> Télécharger la pièce jointe {index+1} ({file.split('.').pop()?.toUpperCase()})</a>)}</div>}
