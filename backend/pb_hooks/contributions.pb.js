/// <reference path="../pb_data/types.d.ts" />
routerAdd("POST","/api/enf/contribute",e=>{
 const s=require(__hooks+"/contribution-service.js")
 const b=e.requestInfo().body
 if(b.consent!=="yes"&&b.consent!==true)throw new BadRequestError("Autorisation de partage requise")
 let raw=b.payload
 if(typeof raw==="string"){try{raw=JSON.parse(raw)}catch{throw new BadRequestError("Données invalides")}}
 if(!raw||typeof raw!=="object")throw new BadRequestError("Données requises")
 const data=s.validate(e.app,raw),policy=e.app.findFirstRecordByData("moderation_policies","kind",data.kind),mode=policy.getString("mode")
 if($os.getenv("ENF_PUBLIC_SUBMISSIONS")==="0")throw new ForbiddenError("Les contributions publiques sont temporairement suspendues par l’administration.")
 if(mode==="disabled")throw new ForbiddenError("Les contributions sont désactivées pour cette catégorie.")
 const files=b.has_file==="yes" ? (e.findUploadedFiles("file")||[]) : []
 if(b.has_file==="yes"&&!files.length||files.length>1||data.kind==="resource"&&files.length!==1||data.kind==="correction"&&files.length)throw new BadRequestError("Nombre de fichiers invalide")
 const meta=files.length?s.fileMetadata(files[0]):{scan_status:"none"}
 if(!s.str(raw.title,255)&&data.kind==="resource"&&meta.file_name){const filename=meta.file_name.replace(/\.[^.]+$/,"").replace(/[_]+/g," ").trim();if(filename)data.title=filename.slice(0,255)}
 if(data.kind==="resource"&&e.app.findRecordsByFilter("resources","course = {:c} && checksum = {:h}","",1,0,{c:data.course,h:meta.file_checksum}).length)throw new BadRequestError("Support déjà enregistré")
 let result
 e.app.runInTransaction(tx=>{
  const daily=new Date(Date.now()-86400000).toISOString().replace("T"," ")
  if(tx.findRecordsByFilter("contributions","created >= {:day}","",501,0,{day:daily}).length>=500)throw new BadRequestError("Quota journalier de contributions atteint")
  if(tx.findRecordsByFilter("contributions",'status = "pending"',"",501,0).length>=500)throw new BadRequestError("File de modération pleine")
  if(files.length){
   const existing=tx.findRecordsByFilter("contributions","file_size > 0","",5001,0)
   if(existing.length>=5000||existing.reduce((n,r)=>n+(r.getStringSlice("files").length?r.getInt("file_size"):0),0)+meta.file_size>512*1024*1024)throw new BadRequestError("Quota des fichiers de contribution atteint")
   if(data.kind==="resource"&&tx.findRecordsByFilter("contributions",'status = "pending" && course = {:course} && file_checksum = {:checksum}',"",1,0,{course:data.course,checksum:meta.file_checksum}).length)throw new BadRequestError("Ce support est déjà en attente")
  }
  const c=s.record(tx,"contributions",{...data,...meta,...(files.length?{files}:{}),status:"pending",validation_mode:mode==="auto"?"auto":"manual"})
  s.log(tx,"contribution",c.id,"submitted","public")
  result={id:c.id,status:"pending"}
 })
 // Separate transaction: a failed publication does not discard the submitted proposal.
 if(mode==="auto"&&data.kind!=="correction"&&meta.scan_status!=="unscanned"){
  try{e.app.runInTransaction(tx=>{const c=tx.findRecordById("contributions",result.id);result.published_id=s.publish(tx,c,"system",false,false);result.status="published"})}
  catch(err){e.app.logger().warn("Automatic contribution publication failed","id",result.id,"error",String(err));result={id:result.id,status:"pending"}}
 }
 return e.json(201,result)
},$apis.bodyLimit(28*1024*1024))
routerAdd("POST","/api/enf/report",e=>{
 const s=require(__hooks+"/contribution-service.js"),b=e.requestInfo().body
 const type=s.choice(b.target_type,["resources","assignments","schedules","announcements","courses"])
 const id=s.str(b.target_id,32,true),target=e.app.findRecordById(type,id)
 if(type!=="courses"&&target.getString("status")!=="published")throw new NotFoundError("Contenu indisponible")
 if($os.getenv("ENF_PUBLIC_SUBMISSIONS")==="0")throw new ForbiddenError("Signalements suspendus")
 let result
 e.app.runInTransaction(tx=>{
  if(tx.findRecordsByFilter("reports",'status = "pending"',"",1001,0).length>=1000)throw new BadRequestError("File de signalements pleine")
  const reason=s.str(b.reason,2000,true)
  if(tx.findRecordsByFilter("reports",'status = "pending" && target_type = {:type} && target_id = {:id} && reason = {:reason}',"",1,0,{type,id,reason}).length)throw new BadRequestError("Signalement déjà transmis")
  const r=s.record(tx,"reports",{target_type:type,target_id:id,reason,status:"pending"})
  result={id:r.id,status:"pending"}
 })
 return e.json(201,result)
})
routerAdd("POST","/api/enf/moderate/{id}",e=>{
 const s=require(__hooks+"/contribution-service.js"),who=s.actor(e),b=e.requestInfo().body
 const action=s.choice(b.action,["approve","reject","resolve"]),reason=s.str(b.reason,2000,action!=="approve")
 let result
 e.app.runInTransaction(tx=>{
  const c=tx.findRecordById("contributions",e.request.pathValue("id"))
  if(c.getString("status")!=="pending")throw new BadRequestError("Contribution déjà traitée")
  if(action==="approve"){const id=s.publish(tx,c,who,true,b.file_reviewed===true);result={status:"published",published_id:id}}
  else{
   if(action==="resolve"&&c.getString("kind")!=="correction")throw new BadRequestError("Seules les corrections peuvent être clôturées sans publication")
   const status=action==="reject"?"rejected":"resolved";c.set("status",status);c.set("moderated_by",who);c.set("moderated_at",new Date().toISOString());c.set("reason",reason);tx.save(c);s.log(tx,"contribution",c.id,status,who,reason);result={status}
  }
 })
 return e.json(200,result)
})
routerAdd("POST","/api/enf/policy/{kind}",e=>{
 const s=require(__hooks+"/contribution-service.js"),who=s.actor(e)
 if(!e.hasSuperuserAuth()&&e.auth.getString("role")!=="admin")throw new ForbiddenError("Administration réservée")
 const kind=s.choice(e.request.pathValue("kind"),s.kinds),mode=s.choice(e.requestInfo().body.mode,["auto","manual","disabled"])
 if(kind==="correction"&&mode==="auto")throw new BadRequestError("Correction toujours manuelle")
 e.app.runInTransaction(tx=>{const r=tx.findFirstRecordByData("moderation_policies","kind",kind);r.set("mode",mode);tx.save(r);s.log(tx,"policy",r.id,"mode_changed",who,mode)})
 return e.json(200,{kind,mode})
})
routerAdd("POST","/api/enf/report/{id}",e=>{
 const s=require(__hooks+"/contribution-service.js"),who=s.actor(e),b=e.requestInfo().body
 const status=s.choice(b.status,["resolved","rejected"]),reason=s.str(b.reason,2000,true)
 e.app.runInTransaction(tx=>{const r=tx.findRecordById("reports",e.request.pathValue("id"));if(r.getString("status")!=="pending")throw new BadRequestError("Signalement déjà traité");r.set("status",status);r.set("resolution",reason);r.set("moderated_by",who);tx.save(r);s.log(tx,"report",r.id,status,who,reason)})
 return e.json(200,{status})
})

routerAdd("POST","/api/enf/withdraw/{collection}/{id}",e=>{
 const s=require(__hooks+"/contribution-service.js"),who=s.actor(e)
 const collection=s.choice(e.request.pathValue("collection"),["resources","assignments","schedules","announcements"])
 const reason=s.str(e.requestInfo().body.reason,2000,true),id=e.request.pathValue("id")
 e.app.runInTransaction(tx=>{
   const r=tx.findRecordById(collection,id)
   if(r.getString("status")!=="published")throw new BadRequestError("Contenu non publié")
   r.set("status","withdrawn");tx.save(r);s.log(tx,collection,id,"withdrawn",who,reason)
 })
 return e.json(200,{status:"withdrawn"})
})

routerAdd("POST","/api/enf/admin/purge-quarantine/{id}",e=>{
 const s=require(__hooks+"/contribution-service.js"),who=s.actor(e)
 if(!e.hasSuperuserAuth()&&e.auth.getString("role")!=="admin")throw new ForbiddenError("Administration réservée")
 const reason=s.str(e.requestInfo().body.reason,2000,true)
 e.app.runInTransaction(tx=>{
  const r=tx.findRecordById("contributions",e.request.pathValue("id"))
  if(!["published","rejected","resolved"].includes(r.getString("status")))throw new BadRequestError("Traiter la proposition avant purge")
  if(!r.getStringSlice("files").length)throw new BadRequestError("Aucun fichier à purger")
  r.set("files",[]);r.set("file_size",0);tx.save(r)
  s.log(tx,"contribution",r.id,"quarantine_purged",who,reason)
 })
 return e.json(200,{status:"purged"})
})
