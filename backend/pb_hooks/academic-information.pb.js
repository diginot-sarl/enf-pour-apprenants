/// <reference path="../pb_data/types.d.ts" />
onRecordValidate((e)=>{
 const start=e.record.getString("start_date"),end=e.record.getString("end_date")
 if(start && end && start>end)throw new BadRequestError("Période invalide")
 e.next()
},"schedules")
onRecordValidate((e)=>{
 const r=e.record
 const schedule=e.app.findRecordById("schedules",r.getString("schedule"))
 const start=r.getString("starts_at"),end=r.getString("ends_at")
 if(start>=end)throw new BadRequestError("Heures de séance invalides")
 if(start<schedule.getString("start_date")||end>schedule.getString("end_date"))throw new BadRequestError("Séance hors période")
 const courseId=r.getString("course")
 if(r.getString("session_type")==="course"&&!courseId)throw new BadRequestError("Cours obligatoire")
 if(courseId){
   const course=e.app.findRecordById("courses",courseId)
   if(course.getString("promotion")!==schedule.getString("promotion"))throw new BadRequestError("Le cours doit appartenir à la promotion de l’horaire")
 }
 e.next()
},"schedule_sessions")
onRecordValidate((e)=>{
 const r=e.record
 if(r.getString("status")==="published"&&!r.getString("instructions").trim()&&!r.getStringSlice("files").length)throw new BadRequestError("Le TP doit contenir des consignes ou une pièce jointe")
 const teacher=r.getString("teacher")
 if(teacher){
   const course=e.app.findRecordById("courses",r.getString("course"))
   if(!course.getStringSlice("teachers").includes(teacher))throw new BadRequestError("Enseignant non associé au cours")
 }
 e.next()
},"assignments")
onRecordValidate((e)=>{
 const r=e.record, ids=r.getStringSlice("promotions")
 if(r.getString("status")==="published"&&!r.getString("content").trim()&&!r.getStringSlice("files").length)throw new BadRequestError("Le communiqué doit contenir du texte ou une pièce jointe")
 if(r.getString("audience")==="promotions"&&!ids.length)throw new BadRequestError("Choisir au moins une promotion")
 if(r.getString("audience")==="all"&&ids.length)throw new BadRequestError("Un communiqué général ne cible pas de promotion particulière")
 e.next()
},"announcements")
