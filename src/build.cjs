const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['app.jsx'],bundle:true,minify:true,write:false,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'},target:'es2020'}).outputFiles[0].text
const css=fs.readFileSync('style.css','utf8')
let file='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>暖木之居 · 栖木空间 3D 样板房</title><meta name="theme-color" content="#f3f2ee"><style>'+css+'</style><body style="margin:0"><div id="root"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
fs.writeFileSync('../index.html',file+'<!--'+fs.readFileSync('NOTICES.txt','utf8').replaceAll('--','- -')+'-->')


