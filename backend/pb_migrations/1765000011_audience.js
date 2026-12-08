migrate(app=>{
 app.db().newQuery("CREATE TABLE IF NOT EXISTS enf_audience (day TEXT NOT NULL, session TEXT NOT NULL, section TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 1 CHECK(views BETWEEN 1 AND 200), PRIMARY KEY(day,session,section)) WITHOUT ROWID").execute()
 const settings=app.settings(),rules=settings.rateLimits.rules||[]
 if(!rules.some(r=>r.label==="/api/enf/audience/view"))rules.push({label:"/api/enf/audience/view",audience:"",duration:60,maxRequests:120})
 settings.rateLimits.rules=rules;app.save(settings)
})
