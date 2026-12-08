// Preserve existing text and files. Only relax the two required field flags.
migrate(app=>{
 for(const [name,field] of [["assignments","instructions"],["announcements","content"]]){
  const c=app.findCollectionByNameOrId(name)
  c.fields.getByName(field).required=false
  app.save(c)
 }
})
