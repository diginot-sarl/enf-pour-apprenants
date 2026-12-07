/// <reference path="../pb_data/types.d.ts" />
migrate(app=>{
 const text=(name,required=false,max=255)=>({name,type:"text",required,max})
 const select=(name,values)=>({name,type:"select",required:true,maxSelect:1,values})
 const rel=(name,target,required=false)=>({name,type:"relation",required,maxSelect:1,collectionId:app.findCollectionByNameOrId(target).id,cascadeDelete:false})
 const types=["resource","assignment","schedule","announcement","correction"]
 const stamps=[{name:"created",type:"autodate",onCreate:true},{name:"updated",type:"autodate",onCreate:true,onUpdate:true}]
 const staff='@request.auth.id != "" && (@request.auth.role = "admin" || @request.auth.role = "moderator")'
 const create=(name,fields,indexes=[],read=staff)=>{const c=new Collection({type:"base",name,fields:[...fields,...stamps],indexes,listRule:read,viewRule:read,createRule:null,updateRule:null,deleteRule:null});app.save(c);return c}
 create("moderation_policies",[select("kind",types),select("mode",["auto","manual","disabled"])],["CREATE UNIQUE INDEX idx_policy_kind ON moderation_policies (kind)"])
 for(const kind of types){const r=new Record(app.findCollectionByNameOrId("moderation_policies"));r.set("kind",kind);r.set("mode",kind==="resource"||kind==="assignment"?"auto":"manual");app.save(r)}
 create("contributions",[
 select("kind",types),rel("promotion","promotions"),rel("course","courses"),text("title",true),text("source"),text("contributor_name"),{name:"payload",type:"json",maxSize:65536,required:true},
 {name:"files",type:"file",protected:true,maxSelect:1,maxSize:26214400,mimeTypes:["application/pdf","image/jpeg","image/png","image/webp","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.openxmlformats-officedocument.presentationml.presentation"]},
 select("status",["pending","published","rejected","resolved"]),select("validation_mode",["auto","manual"]),text("file_name"),text("file_mime"),text("file_checksum",false,64),{name:"file_size",type:"number",onlyInt:true,min:0,max:26214400},select("scan_status",["none","unscanned","clean"]),text("published_collection"),text("published_record_id"),text("moderated_by"),text("reason",false,2000),{name:"moderated_at",type:"date"}
 ],["CREATE INDEX idx_contributions_status ON contributions (status,created)"])
 create("moderation_logs",[text("subject_type",true),text("subject_id",true),text("action",true),text("actor",true),text("reason",false,2000)])
 create("reports",[select("target_type",["resources","assignments","schedules","announcements","courses"]),text("target_id",true),text("reason",true,2000),select("status",["pending","resolved","rejected"]),text("moderated_by"),text("resolution",false,2000)])
 const settings=app.settings()
 settings.rateLimits.enabled=true
 const rules=settings.rateLimits.rules||[]
 for(const label of ["/api/enf/contribute","/api/enf/report"]){if(!rules.some(r=>r.label===label))rules.push({label,audience:"",duration:60,maxRequests:5})}
 settings.rateLimits.rules=rules
 app.save(settings)
},app=>{for(const name of ["reports","moderation_logs","contributions","moderation_policies"])app.delete(app.findCollectionByNameOrId(name))})
