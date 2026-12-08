// First-party audience measurement. Never accept URLs, document identifiers or personal details.
routerAdd("POST","/api/enf/audience/view",e=>{
 const b=e.requestInfo().body
 if($os.getenv("ENF_AUDIENCE_ENABLED")==="0"||e.request.header.get("DNT")==="1"||e.request.header.get("Sec-GPC")==="1")return e.json(200,{ok:true})
 const sections=["bienvenue","accueil","cours","supports","lecture-pdf","horaires","travaux-pratiques","communiques","recherche","contribuer","a-propos"]
 if(typeof b.session!=="string"||!(/^[a-f0-9]{32}$/).test(b.session)||!sections.includes(b.section))throw new BadRequestError("Mesure invalide")
 const day=new Date(Date.now()+3600000).toISOString().slice(0,10)
 const session=$security.sha256(day+":"+b.session)
 e.app.db().newQuery("INSERT INTO enf_audience(day,session,section,views) VALUES ({:day},{:session},{:section},1) ON CONFLICT(day,session,section) DO UPDATE SET views=views+1 WHERE views<200").bind({day,session,section:b.section}).execute()
 return e.json(200,{ok:true})
},$apis.bodyLimit(1024))
routerAdd("GET","/api/enf/admin/audience",e=>{
 const s=require(__hooks+"/contribution-service.js");s.actor(e)
 if(!e.hasSuperuserAuth()&&e.auth.getString("role")!=="admin")throw new ForbiddenError("Statistiques réservées aux administrateurs")
 const days=Number(e.request.url.query().get("days")||7)
 if(![1,7,30,90].includes(days))throw new BadRequestError("Période invalide")
 const now=Date.now()+3600000,end=new Date(now).toISOString().slice(0,10),start=new Date(now-(days-1)*86400000).toISOString().slice(0,10)
 const daily=arrayOf(new DynamicModel({day:"",visits:0,views:0}))
 const sections=arrayOf(new DynamicModel({section:"",views:0}))
 e.app.db().newQuery("SELECT day, COUNT(DISTINCT session) AS visits, SUM(views) AS views FROM enf_audience WHERE day BETWEEN {:start} AND {:end} GROUP BY day ORDER BY day").bind({start,end}).all(daily)
 e.app.db().newQuery("SELECT section,SUM(views) AS views FROM enf_audience WHERE day BETWEEN {:start} AND {:end} GROUP BY section ORDER BY views DESC,section").bind({start,end}).all(sections)
 const series=[]
 for(let i=0;i<days;i++){const day=new Date(now-(days-1-i)*86400000).toISOString().slice(0,10);series.push(daily.find(x=>x.day===day)||{day,visits:0,views:0})}
 e.response.header().set("Cache-Control","no-store")
 return e.json(200,{enabled:$os.getenv("ENF_AUDIENCE_ENABLED")!=="0",start,end,visits:series.reduce((n,x)=>n+x.visits,0),views:series.reduce((n,x)=>n+x.views,0),daily:series,sections})
})
cronAdd("enf-audience-retention","17 3 * * *",()=>{
 const cutoff=new Date(Date.now()+3600000-89*86400000).toISOString().slice(0,10)
 $app.db().newQuery("DELETE FROM enf_audience WHERE day < {:cutoff}").bind({cutoff}).execute()
})
