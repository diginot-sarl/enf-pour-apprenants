/// <reference path="../pb_data/types.d.ts" />
// Transcription des créneaux de cours du PDF Cycle A / Tronc commun, pages 1–7.
// Fuseau Africa/Kinshasa (UTC+01). Le jeudi de la page 3 est daté 18/11 par erreur;
// le 19/11 est utilisé car la semaine va du lundi 16 au vendredi 20.
migrate((app)=>{
 const year=app.findFirstRecordByData("academic_years","name","2026-2027")
 const cycle=app.findFirstRecordByData("cycles","name","Cycle A")
 const promotion=app.findRecordsByFilter("promotions","academic_year = {:year} && cycle = {:cycle} && slug = 'tronc-commun'","",1,0,{year:year.id,cycle:cycle.id})[0]
 if(!promotion)throw new Error("Promotion initiale manquante")
 const keys={S:"statut-code-conduite",O:"organisation-finances-budget",L:"logique",R:"redaction-administrative",E:"micro-macroeconomie",I:"informatique-excel",T:"statistique",M:"mathematiques-financieres-documents-commerciaux",B:"banque-monnaie-marche-financier",D:"droit-administratif"}
 const weeks=[
  ["2026-11-05","2026-11-06",["SO","SO"]],
  ["2026-11-09","2026-11-13",["SL","SL","SL","SL","RL"]],
  ["2026-11-16","2026-11-20",["ER","ER","ER","ER","ER"]],
  ["2026-11-23","2026-11-27",["ER","IR","IT","IT","IT"]],
  ["2026-11-30","2026-12-04",["IT","IT","IT","IT","MT"]],
  ["2026-12-07","2026-12-11",["MT","MT","MT","BD","BD"]],
  ["2026-12-14","2026-12-18",["BD","BD","BD","BD","BD"]]
 ]
 const times=[["08:00","09:40"],["10:00","12:30"],["13:30","15:10"],["15:30","16:20"]]
 const utc=(day,time)=>new Date(day+"T"+time+":00+01:00").toISOString()
 const dayAt=(day,i)=>new Date(Date.parse(day+"T12:00:00Z")+i*86400000).toISOString().slice(0,10)
 const ensure=(name,filter,params,data)=>{
   const existing=app.findRecordsByFilter(name,filter,"",1,0,params)
   if(existing.length)return existing[0]
   const record=new Record(app.findCollectionByNameOrId(name))
   for(const key of Object.keys(data))record.set(key,data[key])
   app.save(record);return record
 }
 const catalog={}
 for(const key of Object.keys(keys)){
   const records=app.findRecordsByFilter("courses","promotion = {:p} && slug = {:slug}","",1,0,{p:promotion.id,slug:keys[key]})
   if(!records.length)throw new Error("Cours manquant : "+keys[key])
   catalog[key]=records[0]
 }
 for(const [first,last,days] of weeks){
  const start=utc(first,"00:00"),end=last+"T22:59:59.999Z"
  const schedule=ensure("schedules","promotion = {:p} && start_date = {:start} && end_date = {:end}",{p:promotion.id,start:start.replace("T"," "),end:end.replace("T"," ")},{title:"Horaire du "+first+" au "+last,promotion:promotion.id,start_date:start,end_date:end,status:"published",source:"Horaire ENF – Cycle A, tronc commun de base (document fourni)",is_verified:false})
  days.forEach((pair,i)=>{
    const day=dayAt(first,i)
    times.forEach(([a,b],slot)=>{
      const c=catalog[pair[slot<2?0:1]],starts=utc(day,a),ends=utc(day,b)
      ensure("schedule_sessions","schedule = {:s} && starts_at = {:start}",{s:schedule.id,start:starts.replace("T"," ")},{schedule:schedule.id,course:c.id,title:c.getString("title"),teachers:c.getStringSlice("teachers"),starts_at:starts,ends_at:ends,location:"Nouveau bâtiment / RC",session_type:"course",status:"scheduled"})
    })
  })
 }
},()=>{/* Non destructif : conserver les horaires déjà amendés. */})
