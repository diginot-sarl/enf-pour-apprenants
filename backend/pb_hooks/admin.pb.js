/// <reference path="../pb_data/types.d.ts" />
routerAdd("POST","/api/enf/admin/save/{collection}",e=>{
 const s=require(__hooks+"/contribution-service.js"),who=s.actor(e)
 if(!e.hasSuperuserAuth()&&e.auth.getString("role")!=="admin")throw new ForbiddenError("Administration réservée")
 const name=e.request.pathValue("collection"),body=e.requestInfo().body
 const fields={
  academic_years:["name","start_date","end_date","is_active"],cycles:["name","description","is_active"],promotions:["name","slug","academic_year","cycle","description","is_active"],teachers:["name","academic_title"],courses:["title","slug","promotion","teachers","description","status"],
  resources:["title","description","category","source","status","is_verified"],
  schedules:["title","promotion","start_date","end_date","source","status","is_verified"],
  schedule_sessions:["schedule","course","title","teachers","starts_at","ends_at","location","notes","session_type","status"],
  assignments:["title","course","teacher","instructions","due_date","assignment_type","submission_method","source","status","is_verified"],
  announcements:["title","content","category","audience","promotions","source","is_pinned","is_verified","status"]
 }
 if(!Object.prototype.hasOwnProperty.call(fields,name))throw new BadRequestError("Collection interdite")
 const id=s.str(body.id,32),data=body.data
 if(!data||typeof data!=="object"||Array.isArray(data)||Object.keys(data).some(k=>!fields[name].includes(k)))throw new BadRequestError("Champs interdits")
 if(name==="resources"&&!id)throw new BadRequestError("Créer les supports via le formulaire de contribution")
 let result
 e.app.runInTransaction(tx=>{
  const r=id?tx.findRecordById(name,id):new Record(tx.findCollectionByNameOrId(name))
  // Preserve established ownership and existing schedules to avoid cross-promotion leakage.
  if(id&&name==="courses"&&data.promotion!==undefined&&data.promotion!==r.getString("promotion"))throw new BadRequestError("La promotion d’un cours existant est immuable")
  if(id&&name==="schedules"&&["promotion","start_date","end_date"].some(k=>data[k]!==undefined&&String(data[k]).replace("T"," ")!==r.getString(k))){
   const children=tx.findRecordsByFilter("schedule_sessions","schedule = {:id}","",1,0,{id})
   if(children.length)throw new BadRequestError("Période et promotion verrouillées lorsque des séances existent")
  }
  if(id&&name==="assignments"&&data.course!==undefined&&data.course!==r.getString("course"))throw new BadRequestError("Cours du TP immuable")
  for(const key of Object.keys(data))r.set(key,data[key])
  if(["resources","assignments","announcements"].includes(name)&&r.getString("status")==="published"&&!r.getString("published_at"))r.set("published_at",new Date().toISOString())
  if(name==="courses"&&id){
   const assignments=tx.findRecordsByFilter("assignments","course = {:id}","",0,0,{id})
   if(assignments.some(a=>a.getString("teacher")&&!r.getStringSlice("teachers").includes(a.getString("teacher"))))throw new BadRequestError("Un enseignant est encore associé à un TP")
  }
  tx.save(r);s.log(tx,name,r.id,id?"updated":"created",who);result={id:r.id}
 })
 return e.json(200,result)
},$apis.bodyLimit(128*1024))
