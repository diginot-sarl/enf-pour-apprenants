// Anonymous resumable uploads. Private capability keys, bounded disk reservations, one contribution per file.
routerAdd("POST","/api/enf/uploads/start",e=>{
 const u=require(__hooks+"/upload-service.js"),s=require(__hooks+"/contribution-service.js"),b=e.requestInfo().body,hash=u.key(b)
 if(b.consent!=="yes")throw new BadRequestError("Autorisation de partage requise")
 const raw=b.payload
 if(!raw||raw.kind!=="resource")throw new BadRequestError("Support de cours requis")
 const data=s.validate(e.app,raw);s.policy(e.app,"resource")
 const name=s.str(b.name,255,true),size=Number(b.size)
 if(!/\.(pdf|docx|xlsx|pptx|jpe?g|png|webp)$/i.test(name)||!Number.isInteger(size)||size<1||size>u.MAX)throw new BadRequestError("Fichier non autorisé (25 Mio maximum)")
 let result
 e.app.runInTransaction(tx=>{
  let r=u.lookup(tx,hash)
  if(r&&Date.parse(r.getString('expires').replace(' ','T'))<=Date.now()){tx.delete(r);r=null}
  if(r){if(r.getString("name")!==name||r.getInt("size_bytes")!==size||JSON.stringify(s.validate(tx,JSON.parse(r.getString("metadata"))))!==JSON.stringify(data))throw new BadRequestError("Session incompatible");result=u.result(tx,r);return}
  u.clean(tx)
  const active=tx.findRecordsByFilter("upload_sessions",'receipt = ""',"",129,0)
  if(active.length>=128||active.reduce((n,x)=>n+x.getInt("size_bytes"),0)+size>256*1024*1024)throw new BadRequestError("Capacité des transferts temporaires atteinte")
  const all=tx.findRecordsByFilter("upload_sessions","1=1","",1001,0)
  if(all.length>=1000)throw new BadRequestError("Quota de sessions atteint")
  r=s.record(tx,"upload_sessions",{key_hash:hash,name,size_bytes:size,received:0,metadata:raw,expires:u.expiry()})
  result=u.result(tx,r)
 })
 return e.json(200,result)
},$apis.bodyLimit(65536))
routerAdd("POST","/api/enf/uploads/chunk",e=>{
 const u=require(__hooks+"/upload-service.js"),s=require(__hooks+"/contribution-service.js"),b=e.requestInfo().body,hash=u.key(b)
 s.policy(e.app,"resource")
 const offset=Number(b.offset),files=e.findUploadedFiles("part")
 if(!Number.isInteger(offset)||offset<0||offset%u.CHUNK!==0||files.length!==1)throw new BadRequestError("Morceau invalide")
 let result
 e.app.runInTransaction(tx=>{
  const r=u.current(tx,hash),received=r.getInt("received"),size=r.getInt("size_bytes")
  if(r.getString("receipt")||offset<received){result=u.result(tx,r);return}
  if(offset!==received||files[0].size!==Math.min(u.CHUNK,size-received)||received>=size)throw new BadRequestError("Position ou taille incorrecte")
  r.set("parts+",files);r.set("received",received+files[0].size);r.set("expires",u.expiry());tx.save(r);result=u.result(tx,r)
 })
 return e.json(200,result)
},$apis.bodyLimit(1200000))
routerAdd("POST","/api/enf/uploads/finish",e=>{
 const u=require(__hooks+"/upload-service.js"),s=require(__hooks+"/contribution-service.js"),hash=u.key(e.requestInfo().body)
 const r=u.current(e.app,hash)
 if(r.getString("receipt"))return e.json(200,u.result(e.app,r))
 const mode=s.policy(e.app,"resource"),size=r.getInt("size_bytes")
 if(r.getInt("received")!==size)throw new BadRequestError("Transfert incomplet")
 const raw=JSON.parse(r.getString("metadata")),data=s.validate(e.app,raw)
 const directory=toString($os.cmd("mktemp","-d").output()).trim()
 const name=r.getString("name"),safeName="document."+name.toLowerCase().split(".").pop(),path=directory+"/"+safeName
 let fs=null,receipt
 try{
  fs=e.app.newFilesystem()
  const parts=r.getStringSlice("parts")
  if(parts.length!==Math.ceil(size/u.CHUNK))throw new BadRequestError("Morceaux incomplets")
  for(const part of parts){
   const reader=fs.getReader(r.baseFilesPath()+"/"+part)
   try{const cmd=$os.cmd("sh","-c",'cat >> "$1"',"enf",path);cmd.stdin=reader;cmd.output()}finally{reader.close()}
  }
  const file=$filesystem.fileFromPath(path)
  if(file.size!==size)throw new BadRequestError("Taille finale incorrecte")
  const meta=s.fileMetadata(file);meta.file_name=name
  if(!s.str(raw.title,255))data.title=name.replace(/\.[^.]+$/,"").replace(/_/g," ").trim().slice(0,255)||data.title
  e.app.runInTransaction(tx=>{
   const session=u.current(tx,hash)
   if(session.getString("receipt")){receipt=u.result(tx,session).receipt;return}
   const liveMode=s.policy(tx,"resource")
   if(tx.findRecordsByFilter("resources","course = {:c} && checksum = {:h}","",1,0,{c:data.course,h:meta.file_checksum}).length)throw new BadRequestError("Support déjà enregistré")
   receipt=s.storeProposal(tx,data,meta,[file],liveMode)
   session.set("receipt",receipt.id);session.set("parts",[]);session.set("expires",u.expiry());tx.save(session)
  })
  if(mode==="auto"&&meta.scan_status==="clean"){
   try{e.app.runInTransaction(tx=>{const c=tx.findRecordById("contributions",receipt.id);if(c.getString("status")==="pending"&&c.getString("validation_mode")==="auto"&&s.policy(tx,"resource")==="auto")s.publish(tx,c,"system",false,false)})}catch(err){e.app.logger().warn("Automatic upload publication failed","error",String(err))}
  }
  return e.json(200,u.result(e.app,u.current(e.app,hash)))
 }finally{if(fs)fs.close();$os.removeAll(directory)}
},$apis.bodyLimit(4096))
routerAdd("POST","/api/enf/uploads/cancel",e=>{
 const u=require(__hooks+"/upload-service.js"),hash=u.key(e.requestInfo().body)
 let receipt=null
 e.app.runInTransaction(tx=>{const r=u.lookup(tx,hash);if(r){if(r.getString("receipt"))receipt=u.result(tx,r).receipt;else tx.delete(r)}})
 return e.json(200,{ok:true,receipt})
},$apis.bodyLimit(4096))
cronAdd("enf-expired-uploads","*/15 * * * *",()=>{const u=require(__hooks+"/upload-service.js");$app.runInTransaction(tx=>u.clean(tx))})
