import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
let seed=124826
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pi=Math.PI
function texture(w,h,paint){
 const c=document.createElement('canvas'); c.width=w;c.height=h;const g=c.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,w,h);paint(g,w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map
}
function noise(g,w,h,s){let a=g.getImageData(0,0,w,h),d=a.data;for(let i=0;i<d.length;i+=4){let f=(rand()-.65)*s;for(let j=0;j<3;j++)d[i+j]+=f}g.putImageData(a,0,0)}
function grain(g,w,h){
 g.fillStyle='#f6f1e9';g.fillRect(0,0,w,h)
 for(let i=0;i<h*3;i++){
 const y=rand()*h,r=rand()*5,p=rand()*2;
 g.strokeStyle='rgba(79,43,10,'+(.015+rand()*.125)+')';g.lineWidth=rand()*1.5
 g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,y+r*Math.sin(x*.012+p)+2*Math.sin(x*.024+y/34)+1.6*Math.sin(x*.018+y/46));g.stroke()
 }noise(g,w,h,13)
}
function textures(){
 const wood=texture(1024,512,grain)
 const floor=texture(1536,1024,(g,w,h)=>{grain(g,w,h)
 for(let j=0;j<16;j++)for(let i=-1;i<3;i++){
 const x=i*768+Math.round([0,255,515,116,422,650][j%6]),y=j*64;
 g.fillStyle=rand()<.52?'rgba(255,255,255,'+rand()*.27+')':'rgba(90,50,10,'+rand()*.13+')';g.fillRect(x,y,768,64)
 g.lineWidth=1.8;g.strokeStyle='#a595825c';g.strokeRect(x,y,768,64);g.strokeStyle='#ffffff55';g.strokeRect(x+2,y+2,764,60)
 }})
 const fabric=texture(256,256,(g,w,h)=>{noise(g,w,h,65);g.fillStyle='#8c80792b';for(let x=0;x<w;x+=3){g.fillRect(x,0,1,h);g.fillRect(0,x,w,1)}})
 const stone=texture(512,512,(g,w,h)=>{noise(g,w,h,26);for(let j=0;j<75;j++){g.strokeStyle='#766d6123';g.lineWidth=rand()*2;g.beginPath();let y=rand()*900-400;for(let x=0;x<w;x+=5){g.lineTo(x,y);y+=rand()*22-6}g.stroke()}})
 const tiles=texture(512,512,(g,w,h)=>{g.drawImage(stone.image,0,0);g.strokeStyle='#958675';g.lineWidth=5;g.strokeRect(0,0,w,h)})
 const art=texture(512,512,(g,w,h)=>{g.fillStyle='#ffefd3';g.fillRect(0,0,w,h)
 g.fillStyle='#b05432';g.beginPath();g.arc(330,150,90,0,2*pi);g.fill()
 for(let [x,y,r,c] of [[-60,440,280,'#c69771'],[450,570,270,'#8a8b67'],[140,645,272,'#364639']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
 for(let i=0;i<9;i++){g.strokeStyle='#e9ce9b';g.lineWidth=3;g.beginPath();g.arc(490,490,65+i*15,0,2*pi);g.stroke()}noise(g,w,h,30)})
 const shadow=texture(128,128,(g)=>{g.clearRect(0,0,128,128);let gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(55,28,10,.5)');gr.addColorStop(.55,'rgba(55,28,10,.25)');gr.addColorStop(1,'rgba(55,28,10,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)})
 return {wood,floor,fabric,stone,tiles,art,shadow}
}
export const palettes=[
 ['原木奶油','#d5a374','#906039','#ebc89f','#fffbef','#fff7e8','#839073','#bd613b','#dfd2b8'],
 ['胡桃中古','#9e623d','#603824','#c59168','#f9f2e2','#d4a06c','#4d6856','#853d2a','#eee2ce'],
 ['雾灰青绿','#a69986','#594d40','#c4b9a8','#f1f1ec','#a7b5ae','#345850','#d3ae78','#e2e4df']
]
export function build(scene){
 const tx=textures(),mats={},groups=[],cache={}
 function mat(id,c,map,scale=0,vert=false){
  const m=new T.MeshStandardMaterial({color:c,map:tx[map]||null,roughness:.81});m.scaleUV=scale;m.vert=vert;mats[id]=m;return m
 }
 for(let [i,c] of Object.entries({white:'#fffaf0',cream:'#f8f1e1',grey:'#998b7a',edge:'#efe6d6',base:'#c3b6a5',black:'#292b29',bronze:'#a88149',steel:'#a3aaa5',earth:'#503525',green:'#3b6235',lime:'#75953f',leaf:'#526f3e',glass:'#cfe2e4',clay:'#a95132',tea:'#bca483',gold:'#ebb964',pale:'#fafafa',paper:'#eee5d3',coffee:'#634a39'}))mat(i,c)
 mat('oak','#fff','wood',[.65,1.38]);mat('panel','#fff','wood',[.6,1.38],true);mat('walnut','#fff','wood',[.75,1.4]);mat('floor','#fff','floor',[1/5.4,1/3.6]);mat('plaster','#fff')
 mat('tile','#d5cfc3','tiles',[1/.75,1/.75]);mat('marble','#fdf6e9','stone',[.62,.62])
 for(let i of ['linen','sage','rust','rug','ivory','tweed'])mat(i,i=='tweed'?'#c7aa91':'#fff','fabric',[2.7,2.7])
 mat('picture','#fff','art');mats.shadow=new T.MeshBasicMaterial({map:tx.shadow,transparent:true,depthWrite:false})
 mats.light=new T.MeshBasicMaterial({color:'#fff6ce'})
 mats.glass.emissive.set('#788680');mats.glass.roughness=.18
 mats.steel.metalness=.32;mats.bronze.metalness=.24
 function recolor(n){const p=palettes[n];['panel','oak','walnut','floor','plaster','linen','sage','rust','rug'].forEach((id,i)=>mats[id].color.set(p[Math.max(1,i)]))}
 recolor(0)
 let group,parent
 function layer(stage,side=''){
  parent=group=new T.Group;scene.add(group);groups.push(group);group.userData={stage,side}
 }
 function local(x,y,z,angle,fn){const old=parent,t=new T.Group;t.position.set(x,y,z);t.rotation.y=angle;parent.add(t);parent=t;fn();parent=old}
 function mesh(geo,m,x,y,z,rx=0,ry=0,rz=0){
  let a=new T.Mesh(geo,mats[m]);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);parent.add(a);return a
 }
 function box(m,x,y,z,w,h,d,r=0,ry=0,rx=0,rz=0){
  const k=[w,h,d,r].join();let geo=cache[k]??=r?new RoundedBoxGeometry(w,h,d,r>.045?3:1,r):new T.BoxGeometry(w,h,d)
  return mesh(geo,m,x,y,z,rx,ry,rz)
 }
 function cyl(m,x,y,z,r,h,b=r,n=32){return mesh(new T.CylinderGeometry(r,b,h,n),m,x,y,z)}
 function ball(m,x,y,z,w,h=w,d=w,rz=0,ry=0){
 let o=mesh(new T.SphereGeometry(1,w<.19?9:16,w<.19?6:12),m,x,y,z,0,ry,rz);o.scale.set(w,h,d);return o}
 function stick(m,a,b,r,q=r){
 const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),s=p.addScaledVector(v,.5),o=cyl(m,s.x,s.y,s.z,q,v.length(),r,10);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function shade(x,z,w,d,y=.009){mesh(new T.PlaneGeometry(w,d),'shadow',x,y,z,-pi/2)}
 function line(m,a,b,c,d,e,f,r){stick(m,[a,b,c],[d,e,f],r)}
 function slats(x,y,z,w,h){for(let j=0;j<w-.02;j+=.059)box('panel',x+j,y,z,.038,h,.048,.004)}
 function plant(x,y,z,s=1,v='white'){
 local(x,y,z,0,()=>{
 cyl(v,0,.185*s,0,.224*s,.37*s,.172*s);cyl('earth',0,.373*s,0,.201*s,.012*s)
 for(let i=0;i<11;i++){
 let a=2.4*i,l=(.22+rand()*.34)*s,h=(.83+rand()*.99)*s,dx=Math.sin(a),dz=Math.cos(a)
 const at=t=>[dx*l*t*t,.33*s+(h-.33*s)*t,dz*l*t*t]
 stick('coffee',at(0),at(.56),s*.014,s*.008);stick('coffee',at(.56),at(1),.008*s,.004*s)
 for(let j=0;j<7;j++){let b=a+(j%2?1:-1)*rand()*1.65,[u,v,w]=at(.51+j*.082),k=(.1+rand()*.084)*s
 ball(['green','leaf','lime'][(j+i)%3],u+Math.sin(b)*k*.72,v+k*.44,w+Math.cos(b)*k*.72,k,.023*s,k*.39,.35+rand()*.4,b-pi/2)}
 }
 });shade(x,z,.96*s,.94*s,y+.008)
 }
 function vase(x,y,z,s,m='white',flowers=true){
 local(x,y,z,0,()=>{ball(m,0,.147*s,0,.143*s,.152*s,.143*s);cyl(m,0,.265*s,0,.064*s,.119*s,.079*s)
 if(flowers)for(let i=0;i<8;i++){let a=2.41*i,k=(.1+rand()*.16)*s,h=(.53+rand()*.24)*s,b=Math.sin(a)*k,c=Math.cos(a)*k;stick('leaf',[0,.28*s,0],[b,h,c],.004*s)
 for(let j=0;j<5;j++)ball(i%3?'leaf':'lime',b*(1-j*.104),h-j*.04*s,c*(1-j*.104),.026*s,.063*s,.015*s,j%2?.94:-.94,a)
 }})
 }
 function books(x,y,z,s=1){
 for(let j=0;j<3;j++)box(['coffee','cream','sage'][j],x,y+s*(.021+j*.044),z,.31*s,.043*s,.214*s,.003,j*.12)
 }
 function drapes(x,z,w){
 local(x,0,z,pi/2,()=>{
 for(let side of [-1,1]){
 for(let j=0;j<13;j++)ball(j<9?'tweed':'ivory',side*(w/2-j*.056),1.394,.11+Math.sin(j*2)*.05,.085,1.418,.073)
 for(let j=0;j<13;j++)cyl(j<9?'tweed':'ivory',side*(w/2-j*.056),1.405,.11+Math.sin(j*2)*.05,.054,2.74,.068,12)
 }})
 }
 function pillow(m,x,y,z,w,h,d,ax,ay,az){
 const g=new T.SphereGeometry(1,32,20),p=g.attributes.position
 function soft(t){return Math.sign(t)*Math.pow(Math.abs(t),.55)}
 for(let i=0;i<p.count;i++){
 let u=soft(p.getX(i)),v=soft(p.getY(i)),t=soft(p.getZ(i));p.setXYZ(i,u*w*(1+.09*v*v)*.5,v*h*.5*(1+.085*u*u),t*d*.5*(1-.14*Math.cos(u*4)*v*v))}
 g.computeVertexNormals();mesh(g,m,x,y,z,ax,ay,az)
 }
 function pendant(x,z,b,s=1){
 cyl('black',x,(2.81+b)/2,z,.009,2.81-b);cyl('black',x,2.78,z,.083,.04)
 cyl('bronze',x,b+.1*s,z,.042*s,.15*s);cyl('walnut',x,b+.006,z,.105*s,.174*s,.371*s,48)
 cyl('light',x,b-.088*s,z,.354*s,.008*s);ball('light',x,b-.095*s,z,.089*s,.067*s,.089*s)
 }
 // Foundation and cut edges
 layer(1);box('base',0,-.157,0,10.32,.266,7.52,.036);box('white',0,-.034,0,10.32,.056,7.52,.012)
 layer(1,'back');box('plaster',-3.155,1.4,-3.68,4.01,2.8,.16);box('plaster',2.495,1.4,-3.68,5.33,2.8,.16);box('plaster',-.66,2.53,-3.68,.98,.54,.16)
 layer(1,'left');box('plaster',-5.08,1.4,-2.75,.16,2.8,1.7)
 box('plaster',-5.08,1.4,3.43,.16,2.8,.34)
 box('plaster',-5.08,.142,.68,.16,.284,5.16)
 box('plaster',-5.08,2.667,.68,.16,.266,5.16)
 layer(1);box('plaster',0,.08,3.68,10.32,.16,.16)
 box('plaster',5.08,.08,0,.16,.16,7.2)
 // bedroom and bath partitions
 for(let [a,b] of [[-3.6,-2.97],[-2.07,.02],[.97,3.6]])box('plaster',1.36,1.4,(a+b)/2,.14,2.8,b-a)
 for(let z of [-2.52,.495])box('plaster',1.36,2.49,z,.14,.62,.96)
 box('plaster',3.215,1.4,-.72,3.57,2.8,.14)
 layer(1,'front');box('plaster',0,1.48,3.68,10.32,2.64,.16)
 layer(1,'right');box('plaster',5.08,1.48,-2.09,.16,2.64,3.02)
 box('plaster',5.08,1.48,3.36,.16,2.64,.48)
 box('plaster',5.08,.32,1.27,.16,.32,3.7);box('plaster',5.08,2.64,1.27,.16,.32,3.7)
 function windowAt(x,z,w,n,dir,low,high){
 local(x,0,z,dir,()=>{
 for(let y of [low,high])box('black',0,y,0,w,.055,.096)
 for(let j=0;j<=n;j++)box('black',j*w/n-w/2,(low+high)/2,0,.044,high-low,.086)
 box('glass',0,(low+high)/2,-.021,w,.001+high-low,.01)
 box('black',0,high-.39,0,w,.029,.071);box('marble',0,low-.034,0,w,.055,.24)
 })
 }
 layer(2,'right');windowAt(5.073,1.27,3.7,3,-pi/2,.49,2.46)
 layer(2,'left');windowAt(-5.075,.68,5.16,5,pi/2,.29,2.5)
 layer(2);box('floor',0,0,0,10,.014,7.2)
 box('tile',3.21,.012,-2.195,3.57,.016,2.81);box('tile',3.21,1.4,-3.589,3.57,2.8,.02)
 box('walnut',0,.016,3.585,10,.027,.031);box('walnut',4.985,.016,0,.031,.027,7.15)
 for(let z of [-2.52,.495]){
 for(let s of [-1,1])box('walnut',1.36,1.067,z+s*.463,.192,2.134,.055)
 box('walnut',1.36,2.117,z,.193,.068,.98)
 box('marble',1.36,.014,z,.157,.02,.933)
 const door=z+.963;box('panel',1.244,1.071,door,.047,2.114,.93,.006);box('bronze',1.208,1.047,door-.36,.027,.284,.039,.004);box('walnut',1.238,2.165,z+.48,.106,.068,1.927)
 }
 box('walnut',-.66,1.15,-3.56,1.1,2.30,.081);box('panel',-.66,1.108,-3.5,.976,2.204,.05)
 box('black',-.302,1.116,-3.45,.056,.334,.059,.012)
 box('black',-.382,1.164,-3.395,.174,.029,.032,.01)
 box('walnut',.61,1.38,-3.371,1.31,2.76,.45)
 for(let j=0;j<3;j++){
 const x=.18+.43*j;box('cream',x,1.974,-3.131,.423,1.55,.046)
 box('panel',x,.392,-3.131,.423,.585,.046)}
 box('light',.61,1.188,-3.208,1.24,.018,.04);box('marble',.61,.706,-3.35,1.32,.038,.51)
 // fitted kitchen
 box('walnut',-3.573,.443,-3.287,2.84,.844,.605)
 box('marble',-3.573,1.27,-3.565,2.84,.79,.05)
 box('marble',-3.573,.891,-3.269,2.862,.058,.65,.009)
 for(let j=0;j<5;j++){
 let x=-4.706+j*.566
 box('panel',x,.467,-2.977,.56,.748,.055,.004)
 box('black',x,.775,-2.943,.31,.017,.02)
 box('cream',x,2.167,-3.377,.56,1.046,.414,.009)
 }
 box('light',-3.573,1.64,-3.25,2.83,.028,.054)
 box('panel',-1.735,1.355,-3.25,.807,2.706,.68)
 for(let [y,h] of [[.39,.654],[1.489,1.505]])box('steel',-1.739,y,-2.885,.748,h,.071,.019)
 box('panel',-1.739,2.48,-2.887,.786,.421,.064)
 box('black',-1.963,1.674,-2.844,.071,.261,.013)
 box('black',-4.359,.93,-3.27,.825,.027,.456,.01)
 for(let x of [-4.54,-4.18]){cyl('steel',x,.948,-3.27,.133,.016);cyl('black',x,.958,-3.27,.097,.012)}
 box('black',-4.379,1.63,-3.329,.91,.083,.49,.009)
 box('steel',-2.91,.921,-3.268,.712,.02,.414,.009);box('black',-2.91,.934,-3.268,.634,.013,.359,.006)
 line('steel',-2.908,.92,-3.494,-2.908,1.238,-3.494,.018);line('steel',-2.908,1.238,-3.494,-2.908,1.238,-3.271,.018);line('steel',-2.908,1.238,-3.271,-2.908,1.151,-3.271,.018)
 // bath
 box('panel',2.15,.51,-3.28,1.18,.65,.54,.018);box('marble',2.15,.852,-3.273,1.22,.059,.58,.019)
 box('white',2.15,.927,-3.21,.682,.12,.365,.055);box('steel',2.15,.988,-3.216,.52,.007,.244,.003)
 line('bronze',2.15,.86,-3.48,2.15,1.14,-3.48,.02);line('bronze',2.15,1.14,-3.48,2.15,1.14,-3.3,.019)
 cyl('bronze',2.15,1.73,-3.53,.479,.055).rotation.x=pi/2;cyl('glass',2.15,1.73,-3.496,.45,.028).rotation.x=pi/2
 box('white',3.256,.445,-3.38,.43,.803,.225,.072);ball('white',3.256,.313,-3.103,.231,.245,.324)
 box('white',3.256,.497,-3.087,.457,.071,.639,.034)
 box('marble',4.443,.049,-2.179,1.097,.062,2.74)
 line('black',4.49,1.034,-3.49,4.49,2.264,-3.49,.023);line('black',4.49,2.264,-3.49,4.49,2.264,-3.087,.017)
 cyl('black',4.49,2.239,-3.087,.188,.04);box('black',4.49,1.084,-3.492,.328,.063,.112,.012)
 for(let z of [-3.55,-1.981])box('black',3.875,1.095,z,.031,2.19,.036)
 for(let y of [.062,2.186])box('black',3.875,y,-2.765,.03,.035,1.58)
 mat('clear','#b6d4d6');Object.assign(mats.clear,{transparent:true,opacity:.26,depthWrite:false})
 box('clear',3.875,1.1,-2.764,.015,2.15,1.532)
 // bedroom feature wall
 box('oak',3.218,.685,-.61,3.562,1.365,.079);box('light',3.218,1.365,-.588,3.534,.022,.085)
 for(let x of [1.47,4.293])slats(x,1.395,-.552,.693,2.79)
 for(let x of [1.885,4.556]){box('walnut',x,.403,-.29,.614,.256,.518,.018);box('oak',x,.41,-.024,.574,.198,.022)}
 // low media console
 box('walnut',-1.629,.239,3.348,3.655,.395,.45,.017)
 for(let i=0;i<5;i++)box('oak',-3.077+i*.724,.243,3.11,.712,.303,.039,.009)

 layer(3)
 layer(3,'left');drapes(-4.942,.68,5.08)
 layer(3);plant(-4.173,0,2.588,1.226,'cream')
 plant(.918,0,3.22,.401,'clay')
 vase(.303,.73,-3.368,.971,'grey')
 books(.887,.734,-3.358,.862)
 for(let x of [-3.785,-3.587,-3.417])cyl(x< -3.6?'clay':'cream',x,1.044,-3.486,.071,.246)
 vase(-2.36,.921,-3.353,.654,'coffee',false)
 // dining
 local(-3.044,0,-1.45,0,()=>{
 shade(0,0,2.09,2.11)
 cyl('walnut',0,.384,0,.221,.714,.317)
 for(let j=0;j<32;j++){let a=j*pi/16;stick('oak',[.311*Math.sin(a),.042,.311*Math.cos(a)],[.225*Math.sin(a),.71,.225*Math.cos(a)],.018)}
 cyl('walnut',0,.733,0,.756,.061,.731,64);cyl('oak',0,.768,0,.754,.018,.756,64)
 vase(.016,.782,0,.81,'cream')
 for(let i=0;i<4;i++){
 let a=i*pi/2+.682
 local(Math.sin(a)*.933,0,Math.cos(a)*.933,a,()=>{
 shade(0,0,.942,.912)
 for(let k of [-1,1])for(let f of [-1,1])stick('walnut',[k*.201,.013,f*.21],[k*.147,.448,f*.158],.022,.031)
 box('walnut',0,.433,0,.495,.088,.488,.042)
 box('ivory',0,.486,0,.481,.08,.459,.04)
 for(let k of [-1,1])stick('walnut',[k*.194,.428,.14],[k*.209,.809,.204],.024,.025)
 let g=new T.TorusGeometry(.328,.036,8,25,2.33)
 let t=mesh(g,'walnut',0,.794,-.036);t.rotation.set(pi/2,0,.406)
 box('oak',0,.766,.241,.457,.135,.079,.038)
 cyl('cream',0,.79,-.411,.134,.019);cyl('white',0,.806,-.411,.101,.02,.079)
 for(let j=0;j<2;j++)box('walnut',.167+j*.019,.791,-.418,.008,.007,.215)
 cyl('tea',-.178,.838,-.526,.042,.115,.036)
 })}
 pendant(0,0,1.845,1.56)
 })
 // lounge
 box('rug',-1.686,.032,1.669,3.874,.041,2.687,.02)
 for(let i of [-1,1]){
 for(let j=0;j<3;j++)box('tweed',-1.686+i*(1.71+j*.039),.054,1.669,.013,.004,2.642)
 for(let j=0;j<82;j++)box('ivory',-1.686+i*1.965,.026,.36+.032*j,.079,.012,.016)
 }
 local(-1.786,0,.363,0,()=>{
 shade(0,0,4.657,1.987,.061);shade(-1.008,.618,1.91,2.643,.063)
 box('walnut',0,.16,0,3.008,.19,.886,.055)
 box('linen',0,.297,0,3.187,.269,1.009,.104)
 box('linen',0,.579,-.401,3.173,.621,.286,.134)
 for(let k of [-1,0,1]){
 let ext=k==-1?.66:0
 if(ext)box('linen',-.965,.262,.69,1.066,.357,.97,.113)
 box('linen',k*.954,.473,.089+ext*.5,.959,.226,.826+ext,.111)
 box('linen',k*.946,.778,-.186,.96,.598,.278,.129,0,-.157)
 }
 for(let k of [-1,1])box('linen',k*1.51,.514,.037,.248,.463,.95,.11)
 pillow('sage',-1.147,.812,.101,.508,.501,.232,-.232,.287,.177)
 pillow('ivory',-.785,.752,.168,.45,.39,.197,-.336,-.105,-.172)
 pillow('rust',.967,.825,.114,.533,.522,.233,-.28,-.257,-.223)
 pillow('tweed',.54,.741,.216,.494,.335,.23,-.184,.07,.071)
 })
 for(let [x,z,r,y,m] of [[-1.512,1.975,.61,.398,'walnut'],[-.713,1.687,.356,.499,'marble']]){
 shade(x,z,r*3.4,r*3.36,.063);cyl('walnut',x,y/2,z,r*.56,y-.045,r*.64,48);cyl(m,x,y,z,r,.061,r*.996,64)
 }
 books(-1.566,.432,2.067,1.27);vase(-.704,.533,1.673,.726,'sage')
 cyl('cream',-1.318,.486,1.791,.065,.1)
 local(.285,0,2.206,-2.08,()=>{
 shade(0,0,1.52,1.48)
 for(let k of [-1,1]){
 stick('walnut',[k*.338,.036,.356],[k*.338,.716,-.28],.029,.037)
 stick('walnut',[k*.338,.036,-.347],[k*.338,.619,.241],.029,.039)
 box('walnut',k*.338,.642,0,.075,.065,.768,.026,0,.108)}
 box('rust',0,.399,0,.691,.21,.719,.098,0,-.089)
 box('rust',0,.684,-.322,.726,.68,.21,.101,0,-.285)
 pillow('ivory',0,.607,-.125,.451,.272,.18,-.231,0,0)
 })
 // lamp, console and decor
 cyl('black',-3.802,.039,.238,.203,.056);cyl('bronze',-3.802,.846,.238,.021,1.68)
 cyl('cream',-3.802,1.63,.238,.174,.349,.308);cyl('light',-3.802,1.451,.238,.29,.007)
 books(-2.95,.443,3.325,1.41);vase(-.24,.444,3.331,.831,'coffee');box('black',-1.594,.506,3.354,1.227,.122,.169,.027)
 // bed
 local(3.212,0,-.432,0,()=>{
 box('rug',0,.025,1.709,2.979,.029,2.094,.013)
 shade(0,1.233,3.4,3.49,.045)
 box('walnut',0,.236,1.176,2.055,.356,2.319,.104)
 box('tweed',0,.732,.064,2.161,1.217,.191,.088)
 box('ivory',0,.502,1.213,1.965,.316,2.22,.129)
 box('ivory',0,.649,1.545,2.073,.293,1.754,.137)
 for(let k of [-1,1]){
 pillow('ivory',k*.495,.833,.402,.924,.558,.324,-.656,.029*k,-.032*k)
 pillow('linen',k*.457,.873,.644,.84,.526,.289,-.668,.052*k,.021*k)
 pendant(k*1.327,.176,1.741,.541)
 }
 pillow('sage',0,.871,.895,.831,.322,.221,-.486,0,.043)
 box('linen',0,.806,1.129,2.077,.135,.372,.066)
 // draped throw
 let g=new T.PlaneGeometry(2.81,.696,100,26);let p=g.attributes.position
 for(let i=0;i<p.count;i++){
 let u=p.getX(i),v=p.getY(i),t=Math.max(0,Math.abs(u)-.935),b=Math.min(t/.145,pi/2)
 p.setXYZ(i,Math.sign(u)*(Math.min(.935,Math.abs(u))+.145*Math.sin(b)),.837+.145*(Math.cos(b)-1)-Math.max(0,t-.228)+.011*Math.sin(u*39+v*3)+.008*Math.cos(u*17)+.006*Math.cos(v*54),1.943-v+.021*Math.sin(u*9)+u*.027)}
 g.computeVertexNormals();mats.sage.side=T.DoubleSide;mesh(g,'sage',0,0,0)
 box('walnut',0,2.029,-.192,1.299,1.042,.071)
 box('ivory',0,2.029,-.145,1.264,1.006,.028)
 mesh(new T.PlaneGeometry(1.058,.825),'picture',0,2.029,-.129)
 box('walnut',0,.261,3.016,1.631,.319,.511,.035);box('sage',0,.475,3.016,1.741,.179,.582,.088)
 books(.45,.567,3.022,1.033)
 })
 vase(4.546,.539,-.273,.817,'white');books(1.902,.539,-.298,.772)
 plant(4.617,.009,2.981,.737,'tea')
 vase(1.758,.885,-3.31,.543,'clay')
 for(let j=0;j<3;j++)cyl(j==2?'sage':'tea',2.536+j*.057,1.01,-3.424,.023,.247)
 layer(3,'right');drapes(4.956,1.274,3.211)
 layer(3,'front');box('black',-1.645,1.376,3.538,2.057,1.187,.084,.039)
 // Batch static meshes with common finishes. Keep phase and wall culling independent.
 for(let group of groups){
 const batches=new Map();group.updateMatrixWorld()
 group.traverse(o=>{
 if(!o.isMesh)return
 const m=o.material,g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 if(m.scaleUV){
 let {position:p,normal:n,uv}=g.attributes
 for(let i=0;i<p.count;i++){
 const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i))
 let u=a>c&&a>b?p.getZ(i):p.getX(i),v=b>c&&b>a?p.getZ(i):p.getY(i)
 if(m.vert)[u,v]=[v,u]
 uv.setXY(i,u*m.scaleUV[0],v*m.scaleUV[1])
 }}
 g.applyMatrix4(o.matrixWorld)
 if(!batches.has(m))batches.set(m,[])
 batches.get(m).push(g)
 })
 group.clear()
 for(let [m,gs] of batches){
 m.name=Object.keys(mats).find(k=>mats[k]===m);let o=new T.Mesh(mergeGeometries(gs),m);o.name=m.name;o.castShadow=!m.transparent&&m!==mats.glass&&m!==mats.light;o.receiveShadow=!m.transparent;group.add(o)
 }}
 return {recolor,groups}
}


