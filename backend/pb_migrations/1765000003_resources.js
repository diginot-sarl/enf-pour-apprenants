/// <reference path="../pb_data/types.d.ts" />
migrate((app)=>{
  const courses=app.findCollectionByNameOrId("courses")
  const resources=new Collection({
    name:"resources",type:"base",
    listRule:'status = "published"',viewRule:'status = "published"',
    createRule:null,updateRule:null,deleteRule:null,
    fields:[
      {name:"title",type:"text",required:true,max:255},
      {name:"course",type:"relation",required:true,maxSelect:1,collectionId:courses.id,cascadeDelete:false},
      {name:"description",type:"text",max:4000},
      {name:"category",type:"select",required:true,maxSelect:1,values:["syllabus","notes","slides","exercises","corrections","references","other"]},
      {name:"document",type:"file",required:true,maxSelect:1,maxSize:26214400,protected:true,mimeTypes:["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","image/jpeg","image/png","image/webp"]},
      {name:"original_name",type:"text",required:true,max:255},
      {name:"mime_type",type:"text",required:true,max:150},
      {name:"size_bytes",type:"number",required:true,min:1,max:26214400,onlyInt:true},
      {name:"checksum",type:"text",required:true,min:64,max:64,pattern:"^[a-f0-9]{64}$"},
      {name:"source",type:"text",max:255},
      {name:"status",type:"select",required:true,maxSelect:1,values:["draft","published","withdrawn"]},
      {name:"is_verified",type:"bool"},
      {name:"published_at",type:"date"},
      {name:"created",type:"autodate",onCreate:true},
      {name:"updated",type:"autodate",onCreate:true,onUpdate:true}
    ],
    indexes:["CREATE UNIQUE INDEX idx_resource_course_checksum ON resources (course, checksum)","CREATE INDEX idx_resource_course_status ON resources (course, status)"]
  })
  app.save(resources)
},(app)=>{app.delete(app.findCollectionByNameOrId("resources"))})
