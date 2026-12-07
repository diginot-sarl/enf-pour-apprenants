/// <reference path="../pb_data/types.d.ts" />
migrate(app=>{
 const staff='(@request.auth.id != "" && (@request.auth.role = "admin" || @request.auth.role = "moderator"))'
 const admin='(@request.auth.id != "" && @request.auth.role = "admin")'
 for(const name of ["resources","assignments","announcements","schedules","schedule_sessions"]){
  const c=app.findCollectionByNameOrId(name)
  const publicRule=name==="schedule_sessions"?'schedule.status = "published"':'status = "published"'
  c.listRule='('+publicRule+') || '+staff;c.viewRule=c.listRule
  // Writes go through explicitly allowlisted admin routes, not the generic REST API.
  app.save(c)
 }
},app=>{
 for(const name of ["resources","assignments","announcements","schedules","schedule_sessions"]){
  const c=app.findCollectionByNameOrId(name);c.listRule=name==="schedule_sessions"?'schedule.status = "published"':'status = "published"';c.viewRule=c.listRule;app.save(c)
 }
})
