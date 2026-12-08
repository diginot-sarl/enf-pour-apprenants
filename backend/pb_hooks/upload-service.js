const CHUNK=1048576,MAX=26214400
function key(body){
 if(typeof body.key!=="string"||!(/^[a-f0-9]{64}$/).test(body.key))throw new BadRequestError("Clé de transfert invalide")
 return $security.sha256(body.key)
}
function lookup(app,hash){
 return app.findRecordsByFilter("upload_sessions","key_hash = {:key}","",1,0,{key:hash})[0]
}
function current(app,hash){
 const r=lookup(app,hash)
 if(!r||Date.parse(r.getString("expires").replace(" ","T"))<=Date.now())throw new NotFoundError("Session expirée ou inexistante")
 return r
}
function expiry(){return new Date(Date.now()+86400000).toISOString()}
function result(app,r){
 const id=r.getString("receipt")
 let receipt=null
 if(id){const c=app.findRecordById("contributions",id);receipt={id,status:c.getString("status"),published_id:c.getString("published_record_id")}}
 return {offset:r.getInt("received"),size:r.getInt("size_bytes"),chunk_size:CHUNK,receipt}
}
function clean(app){
 const expired=app.findRecordsByFilter("upload_sessions","expires <= {:now}","",200,0,{now:new Date().toISOString().replace("T"," ")})
 for(const r of expired)app.delete(r)
}
module.exports={CHUNK,MAX,key,lookup,current,expiry,result,clean}
