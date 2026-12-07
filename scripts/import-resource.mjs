import { readFile } from 'node:fs/promises'
import { basename, extname } from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const mimeTypes={
 '.pdf':'application/pdf','.doc':'application/msword','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 '.xls':'application/vnd.ms-excel','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
 '.ppt':'application/vnd.ms-powerpoint','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation',
 '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp'
}
const categories=['syllabus','notes','slides','exercises','corrections','references','other']
export async function authenticate(base,email,password){
 if(!email||!password)throw new Error('Définir ENF_ADMIN_EMAIL et ENF_ADMIN_PASSWORD dans l’environnement.')
 const response=await fetch(base+'/api/collections/_superusers/auth-with-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identity:email,password})})
 if(!response.ok)throw new Error('Authentification administrative refusée : '+response.status)
 return (await response.json()).token
}
export function resourceForm({course,title,category,filename,bytes,publish=false,source='',description=''}){
 const mime=mimeTypes[extname(filename).toLowerCase()]
 if(!mime)throw new Error('Format de fichier non autorisé.')
 if(!bytes.length||bytes.length>25*1024*1024)throw new Error('Taille autorisée : 1 octet à 25 Mio.')
 if(!categories.includes(category))throw new Error('Catégorie invalide.')
 if(!/^[a-zA-Z0-9]+$/.test(course)||!title.trim())throw new Error('Cours ou titre invalide.')
 const form=new FormData()
 const fields={course,title:title.trim(),category,original_name:basename(filename),mime_type:mime,size_bytes:String(bytes.length),checksum:createHash('sha256').update(bytes).digest('hex'),source,description,status:publish?'published':'draft',is_verified:'false'}
 if(publish)fields.published_at=new Date().toISOString()
 for(const [key,value] of Object.entries(fields))form.set(key,value)
 form.set('document',new Blob([bytes],{type:mime}),basename(filename))
 return form
}
export async function importResource(base,token,options){
 const form=resourceForm(options)
 const response=await fetch(base+'/api/collections/resources/records',{method:'POST',headers:{Authorization:token},body:form})
 if(!response.ok)throw new Error('Import refusé ('+response.status+') : '+await response.text())
 return response.json()
}
async function main(){
 const args=process.argv.slice(2)
 const publish=args.includes('--publish')
 const positional=args.filter(x=>x!=='--publish')
 if(positional.length!==4)throw new Error('Usage : node scripts/import-resource.mjs <course-id> "<titre>" <catégorie> <fichier> [--publish]')
 const [course,title,category,filename]=positional
 const base=(process.env.ENF_URL||'http://127.0.0.1:8090').replace(/\/$/,'')
 const bytes=await readFile(filename)
 const token=await authenticate(base,process.env.ENF_ADMIN_EMAIL,process.env.ENF_ADMIN_PASSWORD)
 const result=await importResource(base,token,{course,title,category,filename,bytes,publish,source:process.env.ENF_RESOURCE_SOURCE||''})
 console.log('Support enregistré : '+result.id+' ('+result.status+')')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1})
