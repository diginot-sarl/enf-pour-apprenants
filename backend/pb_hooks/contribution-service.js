// Server-side service. Never accept publication status, role or checksum from a visitor.
const kinds=["resource","assignment","schedule","announcement","correction"]
const categories=["syllabus","notes","slides","exercises","corrections","references","other"]
const notices=["academic","administrative","exams","schedule","events","other"]
function str(v,max,required=false){if(v===undefined||v===null)v="";if(typeof v!=="string"||v.length>max||required&&!v.trim())throw new BadRequestError("Champ invalide");return v.trim()}
function choice(v,values){if(!values.includes(v))throw new BadRequestError("Choix invalide");return v}
function date(v){const s=str(v,40,true);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(s)||!Number.isFinite(Date.parse(s)))throw new BadRequestError("Date UTC invalide");return new Date(s).toISOString()}
function record(app,name,values){const r=new Record(app.findCollectionByNameOrId(name));for(const key of Object.keys(values))r.set(key,values[key]);app.save(r);return r}
function actor(e){if(e.hasSuperuserAuth())return e.auth.id;if(!e.auth||e.auth.collection().name!=="users"||!["admin","moderator"].includes(e.auth.getString("role")))throw new ForbiddenError("Modération réservée");return e.auth.id}
function log(app,subject,id,action,who,reason=""){return record(app,"moderation_logs",{subject_type:subject,subject_id:id,action,actor:who,reason})}
function validate(app,b){
 const kind=choice(b.kind,kinds),title=str(b.title,255),promotion=str(b.promotion,32),course=str(b.course,32)
 if(promotion)app.findRecordById("promotions",promotion)
 if(["resource","assignment"].includes(kind)&&(!promotion||!course))throw new BadRequestError("Promotion et cours obligatoires")
 let courseTitle=""
 if(course){const c=app.findRecordById("courses",course);if(c.getString("promotion")!==promotion)throw new BadRequestError("Cours hors promotion");courseTitle=c.getString("title")}
 let p={}
 if(kind==="resource")p={category:choice(b.category,categories),description:str(b.description,4000)}
 if(kind==="assignment")p={instructions:str(b.instructions,15000),due_date:date(b.due_date),assignment_type:choice(b.assignment_type,["individual","group","unspecified"]),submission_method:str(b.submission_method,1000)}
 if(kind==="announcement"){const audience=choice(b.audience,["all","promotions"]);if(audience==="promotions"&&!promotion)throw new BadRequestError("Promotion obligatoire");p={content:str(b.content,15000),category:choice(b.category,notices),audience}}
 if(kind==="schedule"){
   if(!promotion)throw new BadRequestError("Promotion obligatoire")
   const start=date(b.start_date),end=date(b.end_date)
   if(start>=end||Date.parse(end)-Date.parse(start)>14*86400000)throw new BadRequestError("Période invalide (14 jours maximum)")
   const sessions=b.sessions
   if(!Array.isArray(sessions)||sessions.length<1||sessions.length>60)throw new BadRequestError("1 à 60 séances requises")
   const used={}
   p={start_date:start,end_date:end,sessions:sessions.map(s=>{
     const a=date(s.starts_at),z=date(s.ends_at),c=str(s.course,32,true)
     if(a<start||z>end||a>=z||used[a])throw new BadRequestError("Créneau invalide ou dupliqué")
     used[a]=true
     const cr=app.findRecordById("courses",c);if(cr.getString("promotion")!==promotion)throw new BadRequestError("Cours hors promotion")
     return {course:c,starts_at:a,ends_at:z,location:str(s.location,255),notes:str(s.notes,1000)}
   })}
   const ordered=p.sessions.slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at))
   if(ordered.some((item,i)=>i>0&&item.starts_at<ordered[i-1].ends_at))throw new BadRequestError("Séances qui se chevauchent")
 }
 if(kind==="correction")p={description:str(b.description,4000,true)}
 const fallback={resource:"Support de cours — "+courseTitle,assignment:"TP — "+courseTitle,schedule:"Horaire — "+(p.start_date||"").slice(0,10),announcement:"Communiqué",correction:"Correction d’information"}[kind]
 return {kind,title:title||fallback.slice(0,255),promotion,course,payload:p,source:str(b.source,255),contributor_name:str(b.contributor_name,255)}
}
function fileMetadata(f){
 const name=str(f.originalName,255,true)
 const ext=name.toLowerCase().split(".").pop()
 const m={pdf:"application/pdf",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation"}
 if(!m[ext]||f.size<1||f.size>26214400)throw new BadRequestError("Fichier non autorisé")
 // Hash raw bytes with the OS utility, never through UTF-8 conversion.
 const r=f.reader.open();let checksum
 try{const cmd=$os.cmd("sha256sum");cmd.stdin=r;checksum=toString(cmd.output()).trim().split(/\s+/)[0]}finally{r.close()}
 if(!/^[a-f0-9]{64}$/.test(checksum))throw new BadRequestError("Empreinte du fichier indisponible")
 let scan="unscanned"
 // Optional scanner installed/configured by operator. Missing or failed scan never auto-publishes.
 if($os.getenv("ENF_REQUIRE_SCAN")==="1"&&$os.getenv("ENF_SCAN_FILES")!=="1")throw new BadRequestError("Téléversements suspendus : scanner indisponible")
 if($os.getenv("ENF_SCAN_FILES")==="1"){
  const input=f.reader.open()
  try{const cmd=$os.cmd("timeout","90","clamscan","--no-summary","--database=/pb/clamav","--alert-exceeds-max=yes","-");cmd.stdin=input;cmd.output();scan="clean"}
  catch(err){throw new BadRequestError("Analyse antivirus non concluante : fichier refusé")}
  finally{input.close()}
 }
 return {file_name:name,file_mime:m[ext],file_checksum:checksum,file_size:f.size,scan_status:scan}
}
function groupMetadata(files){
 if(!files.length)return {scan_status:"none"}
 const items=files.map(fileMetadata)
 return {...items[0],file_size:items.reduce((n,x)=>n+x.file_size,0),scan_status:items.every(x=>x.scan_status==="clean")?"clean":"unscanned",attachment_metadata:items}
}
function publish(app,c,who,manual,reviewed){
 const kind=c.getString("kind"),p=JSON.parse(c.getString("payload")),promotion=c.getString("promotion"),course=c.getString("course")
 const attached=c.getStringSlice("files")
 if(kind==="assignment"&&!attached.length&&!p.instructions)throw new BadRequestError("TP sans document ni consignes")
 if(kind==="announcement"&&!attached.length&&!p.content)throw new BadRequestError("Communiqué vide")
 if(attached.length&&c.getString("scan_status")!=="clean"&&($os.getenv("ENF_REQUIRE_SCAN")==="1"||!manual||!reviewed))throw new BadRequestError("Contrôle du fichier obligatoire")
 let fs=null,files=[]
 try{
  if(attached.length){fs=app.newFilesystem();files=attached.map(f=>fs.getReuploadableFile(c.baseFilesPath()+"/"+f,false))}
  const common={title:c.getString("title"),source:c.getString("source"),status:"published",is_verified:manual}
  const published_at=new Date().toISOString()
  let result,collection
  if(kind==="resource"){collection="resources";result=record(app,collection,{...common,...p,course,document:files[0],original_name:c.getString("file_name"),mime_type:c.getString("file_mime"),size_bytes:c.getInt("file_size"),checksum:c.getString("file_checksum"),published_at})}
  else if(kind==="assignment"){collection="assignments";result=record(app,collection,{...common,...p,course,...(files.length?{files}:{}),published_at})}
  else if(kind==="announcement"){collection="announcements";result=record(app,collection,{...common,...p,promotions:p.audience==="all"?[]:[promotion],...(files.length?{files}:{}),published_at,is_pinned:false})}
  else if(kind==="schedule"){
   collection="schedules";result=record(app,collection,{...common,promotion,start_date:p.start_date,end_date:p.end_date,...(files.length?{files}:{})})
   for(const s of p.sessions){const cr=app.findRecordById("courses",s.course);record(app,"schedule_sessions",{...s,schedule:result.id,title:cr.getString("title"),teachers:cr.getStringSlice("teachers"),session_type:"course",status:"scheduled"})}
  }else throw new BadRequestError("Une correction doit être traitée manuellement")
  c.set("status","published");c.set("published_collection",collection);c.set("published_record_id",result.id);c.set("moderated_by",who);c.set("moderated_at",published_at);app.save(c)
  log(app,"contribution",c.id,manual?"approved":"auto_published",who)
  return result.id
 }finally{if(fs)fs.close()}
}
function storeProposal(tx,data,meta,files,mode){
  const daily=new Date(Date.now()-86400000).toISOString().replace("T"," ")
  if(tx.findRecordsByFilter("contributions","created >= {:day}","",501,0,{day:daily}).length>=500)throw new BadRequestError("Quota journalier de contributions atteint")
  if(tx.findRecordsByFilter("contributions",'status = "pending"',"",501,0).length>=500)throw new BadRequestError("File de modération pleine")
  if(files.length){
   const existing=tx.findRecordsByFilter("contributions","file_size > 0","",5001,0)
   if(existing.length>=5000||existing.reduce((n,r)=>n+(r.getStringSlice("files").length?r.getInt("file_size"):0),0)+meta.file_size>512*1024*1024)throw new BadRequestError("Quota des fichiers de contribution atteint")
   if(data.kind==="resource"&&tx.findRecordsByFilter("contributions",'status = "pending" && course = {:course} && file_checksum = {:checksum}',"",1,0,{course:data.course,checksum:meta.file_checksum}).length)throw new BadRequestError("Ce support est déjà en attente")
  }
  const c=record(tx,"contributions",{...data,...meta,...(files.length?{files}:{}),status:"pending",validation_mode:mode==="auto"?"auto":"manual"})
  log(tx,"contribution",c.id,"submitted","public")
  return {id:c.id,status:"pending"}
}
function policy(app,kind){
 if($os.getenv("ENF_PUBLIC_SUBMISSIONS")==="0")throw new ForbiddenError("Les contributions publiques sont temporairement suspendues par l’administration.")
 const mode=app.findFirstRecordByData("moderation_policies","kind",kind).getString("mode")
 if(mode==="disabled")throw new ForbiddenError("Les contributions sont désactivées pour cette catégorie.")
 return mode
}
module.exports={kinds,str,choice,record,actor,log,validate,fileMetadata,groupMetadata,publish,storeProposal,policy}
