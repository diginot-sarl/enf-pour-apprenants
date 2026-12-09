// Search indexing directives, not access control. Permit crawling so robots can read noindex.
routerUse((e)=>{
 const path=e.request.url.path
 // Vite assets are content-addressed; the HTML, worker and identity must revalidate.
 if(/^\/assets\/[^/]+-[a-zA-Z0-9_-]{8,}\.(js|css|woff2|woff|webp|png|svg)$/.test(path))e.response.header().set("Cache-Control","public, max-age=31536000, immutable")
 else if(["/","/index.html","/guide.html","/sw.js","/manifest.webmanifest","/app-icon.svg","/favicon.svg","/icon-192.png","/icon-512.png","/seo.css"].includes(path))e.response.header().set("Cache-Control","no-cache")
 if(path==="/api"||path.startsWith("/api/")||path==="/_"||path.startsWith("/_/")||path==="/admin"||path.startsWith("/admin/")||(!["/","/index.html","/guide.html"].includes(path)&&!path.includes(".")&&!path.startsWith("/assets/"))){
  e.response.header().set("X-Robots-Tag","noindex, nofollow")
 }
 return e.next()
})
