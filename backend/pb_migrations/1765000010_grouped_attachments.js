migrate(app=>{
 const c=app.findCollectionByNameOrId("contributions")
 c.fields.getByName("files").maxSelect=5
 c.fields.add(new JSONField({name:"attachment_metadata",maxSize:16384}))
 app.save(c)
 const schedules=app.findCollectionByNameOrId("schedules")
 schedules.fields.add(new FileField({name:"files",protected:true,maxSelect:5,maxSize:26214400,mimeTypes:["application/pdf","image/jpeg","image/png","image/webp","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.openxmlformats-officedocument.presentationml.presentation"]}))
 app.save(schedules)
})
