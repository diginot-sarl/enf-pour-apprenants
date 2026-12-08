import type { RecordModel } from 'pocketbase'
import type { Course } from '@/features/academics/types'
export const categories = {syllabus:'Syllabus',notes:'Notes de cours',slides:'Présentations',exercises:'Exercices',corrections:'Corrigés',references:'Documents de référence',other:'Autres'} as const
export type Category = keyof typeof categories
export interface Resource extends RecordModel {
  title:string;course:string;description:string;category:Category;document:string
  original_name:string;mime_type:string;size_bytes:number;checksum:string;source:string
  status:'published'|'draft'|'withdrawn';is_verified:boolean;published_at:string
  expand?:{course?:Course}
}
export function formatSize(bytes:number) {
  if(bytes>=1024*1024)return (bytes/1024/1024).toLocaleString('fr-FR',{maximumFractionDigits:1})+' Mo'
  if(bytes>=1024)return Math.round(bytes/1024)+' Ko'
  return bytes+' o'
}
export function formatPublication(value:string){
  if(!value)return ''
  const date=new Date(value.replace(' ','T'))
  return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeZone:'Africa/Kinshasa'}).format(date)
}

export function isPdfResource(r:Resource){return r.mime_type==='application/pdf'&&/\.pdf$/i.test(r.original_name)&&!!r.document}
