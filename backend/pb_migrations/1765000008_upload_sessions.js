migrate(app=>{
 const c=new Collection({type:"base",name:"upload_sessions",listRule:null,viewRule:null,createRule:null,updateRule:null,deleteRule:null,fields:[
 {name:"key_hash",type:"text",required:true,max:64,hidden:true},
 {name:"name",type:"text",required:true,max:255},
 {name:"size_bytes",type:"number",required:true,onlyInt:true,min:1,max:26214400},
 {name:"received",type:"number",onlyInt:true,min:0,max:26214400},
 {name:"metadata",type:"json",required:true,maxSize:16384,hidden:true},
 {name:"parts",type:"file",protected:true,maxSelect:25,maxSize:1048576,hidden:true},
 {name:"receipt",type:"text",max:32},
 {name:"expires",type:"date",required:true}
 ],indexes:["CREATE UNIQUE INDEX idx_upload_key ON upload_sessions (key_hash)","CREATE INDEX idx_upload_expires ON upload_sessions (expires)"]})
 app.save(c)
 const settings=app.settings(),rules=settings.rateLimits.rules||[]
 for(const [label,maxRequests] of [["/api/enf/uploads/start",30],["/api/enf/uploads/chunk",180],["/api/enf/uploads/finish",30],["/api/enf/uploads/cancel",30]])if(!rules.some(r=>r.label===label))rules.push({label,audience:"",duration:60,maxRequests})
 settings.rateLimits.rules=rules;app.save(settings)
},app=>{app.delete(app.findCollectionByNameOrId("upload_sessions"))})
