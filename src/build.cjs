const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['app.jsx'],bundle:true,minify:true,write:false,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'},target:'es2020'}).outputFiles[0].text
const css=fs.readFileSync('style.css','utf8')
let file='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MCA0MCI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMTAiIGZpbGw9IiMyNTRkNDAiLz48cGF0aCBzdHJva2U9IiNmZmZlZmEiIHN0cm9rZS13aWR0aD0iMi4yIiBmaWxsPSJub25lIiBkPSJNNSAxMiAyMCA0bDE1IDh2MTZsLTE1IDgtMTUtOFogTTUgMTJsMTUgOCAxNS04TTIwIDIwdjE2TTEyLjUgMTZWOEwyOCAxNnYxNk0xMi41IDE2djhMMjAgMjgiLz48L3N2Zz4="><title>暖木之居 · 栖木空间 3D 样板房</title><meta name="theme-color" content="#f3f2ee"><style>'+css+'</style><body style="margin:0"><div id="root"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
fs.writeFileSync('../index.html',file+'<!--'+fs.readFileSync('NOTICES.txt','utf8').replaceAll('--','- -')+'-->')


