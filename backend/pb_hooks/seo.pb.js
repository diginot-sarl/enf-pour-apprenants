// Search indexing directives, not access control. Permit crawling so robots can read noindex.
routerUse((e)=>{
 const path=e.request.url.path
 if(path==="/api"||path.startsWith("/api/")||path==="/_"||path.startsWith("/_/")||path==="/admin"||path.startsWith("/admin/")||(!["/","/index.html","/guide.html"].includes(path)&&!path.includes(".")&&!path.startsWith("/assets/"))){
  e.response.header().set("X-Robots-Tag","noindex, nofollow")
 }
 return e.next()
})
