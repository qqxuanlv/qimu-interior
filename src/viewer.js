import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {build} from './house'
export const views=['全屋鸟瞰','客厅','餐厨区','主卧','卫生间','正俯视']
const poses=[[0,1.15,0,.403,.647,1],[-1.65,.67,1.52,.29,.538,1.87],[-2.687,.988,-1.852,.284,.504,1.99],[3.18,.915,1.127,.34,.544,2.078],[3.17,1.02,-2.19,.23,1.205,2.32],[0,1,0,0,1.57,1.081]]
export function viewer(el,compass,stop,ready){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.5,60)
 const renderer=new T.WebGLRenderer({canvas:el,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;let shadowKey="";renderer.shadowMap.type=T.PCFSoftShadowMap
 const orbit=new OrbitControls(cam,el)
 orbit.minPolarAngle=.002;orbit.maxPolarAngle=1.37;orbit.maxZoom=5.3;orbit.minZoom=.52;orbit.enableDamping=true;orbit.dampingFactor=.15;orbit.zoomSpeed=1.12;orbit.rotateSpeed=.69;orbit.autoRotateSpeed=.87
 const {groups,recolor}=build(scene)
 const sun=new T.DirectionalLight(0xfff1d8,2.08);sun.position.set(-5,10,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:26})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00021;sun.shadow.normalBias=.014
 const fill=new T.DirectionalLight(0xfff8ee,.81);fill.position.set(6,4,-4)
 scene.add(sun,fill,new T.HemisphereLight(0xfffafa,0xffe1cd,1.67))
 // Soft, layered contact shadow beneath the plinth
 let c=document.createElement('canvas');c.width=c.height=768;let ctx=c.getContext('2d')
 for(let [blur,alpha,d] of [[54,.24,22],[25,.24,8],[7,.29,3]]){
 ctx.filter='blur('+blur+'px)';ctx.fillStyle='rgba(61,41,19,'+alpha+')';ctx.fillRect(136+d*.54,203+d,496,362)
 }
 const shadow=new T.CanvasTexture(c);shadow.colorSpace=T.SRGBColorSpace
 const ground=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
 ground.rotation.x=-Math.PI/2;ground.position.y=-.301;scene.add(ground)
 scene.background=new T.Color('#f3f2ee')
 const mobile=matchMedia('(pointer:coarse)').matches
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:mobile?0:4})
 rt.texture.colorSpace=T.SRGBColorSpace
 const post=new T.Scene(),planeCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uni={picture:{value:rt.texture},depth:{value:rt.depthTexture},span:{value:new T.Vector2()},px:{value:new T.Vector2()}}
 const fx=new T.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
 fragmentShader:`varying vec2 v;uniform sampler2D picture,depth; uniform vec2 span,px;
 float z(vec2 uv){return texture2D(depth,uv).r*59.5;}
 void main(){
 vec3 col=texture2D(picture,v).rgb;float d=z(v);
 if(d<57.){
 vec2 f=vec2(z(v+vec2(px.x,0.)),z(v+vec2(0.,px.y)))-d;
 vec2 b=d-vec2(z(v-vec2(px.x,0.)),z(v-vec2(0.,px.y)));
 vec2 deriv=mix(b,f,lessThan(abs(f),abs(b)))/(px*span);
 vec3 n=normalize(vec3(deriv,1.));
 float a=0.;vec2 u=vec2(.9659,.2588);
 for(int i=0;i<28;i++){
 float t=(float(i)+.75)/28.;float r=.018+t*t*.56;
 vec2 xy=u*r;float dz=d-z(v+xy/span);
 vec3 ray=vec3(xy,dz);float l=length(ray);
 a+=max(0.,dot(n,ray)/l-.065)*max(0.,1.-l*1.29);
 u=mat2(-.737369,.67549,-.67549,-.737369)*u;
 }
 col*=exp(-vec3(.112,.124,.139)*a);
 }else{col*=1.035-.106*dot(v-.5,v-.5);}
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),fx))
 let stage=3,view=0,dirty=true,frame=0,live=true,tween=null,width,height,aspect,sw,sh,first=true
 function resize(){
 width=el.clientWidth;height=el.clientHeight;aspect=width/height
 const dpr=Math.min(mobile?2.5:1.6,Math.max(1.25,devicePixelRatio),Math.sqrt(3290000/(width*height)))
 renderer.setPixelRatio(dpr);renderer.setSize(width,height,false)
 const w=el.width,h=el.height
 rt.setSize(w,h);uni.px.value.set(1/w,1/h)
 sh=Math.max(10.05,13.56/aspect)
 sw=sh*aspect;Object.assign(cam,{left:-sw/2,right:sw/2,top:sh/2,bottom:-sh/2});cam.updateProjectionMatrix();dirty=true
 }
 function draw(){
 const a=orbit.getAzimuthalAngle(),h=orbit.getPolarAngle()
 for(let g of groups){const {stage:l,side:s}=g.userData
 g.visible=stage>=l&&(!s||s=='front'&&Math.cos(a)<-.18||s=='back'&&Math.cos(a)>-.16||s=='left'&&Math.sin(a)>-.16||s=='right'&&Math.sin(a)<-.16)
 if(h<.06&&s&&s!=='left'&&s!=='back')g.visible=false
 }
 const key=groups.map(g=>+g.visible).join("");if(key!==shadowKey){renderer.shadowMap.needsUpdate=true;shadowKey=key}
 compass.style.transform='rotate('+a+'rad)'
 uni.span.value.set(sw/cam.zoom,sh/cam.zoom)
 renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(post,planeCam)
 dirty=false;if(first){first=false;ready()}
 }
 function pose(v,instant=false){
 view=v;let [x,y,z,a,e,k]=poses[v]
 if(width<650&&v>0&&v<5)k*=1.067
 const from=orbit.getAzimuthalAngle(),to=from+Math.atan2(Math.sin(a-from),Math.cos(a-from))
 const start=performance.now(),p=orbit.target.clone(),q=new T.Vector3(x,y,z),e0=Math.PI/2-orbit.getPolarAngle(),k0=cam.zoom
 tween=now=>{let t=instant?1:Math.min(1,Math.max(0,(now-start)/620));t=t*t*(3-2*t)
 orbit.target.lerpVectors(p,q,t);cam.position.setFromSphericalCoords(25,Math.PI/2-(e0+(e-e0)*t),from+(to-from)*t).add(orbit.target)
 cam.zoom=k0+(k-k0)*t;cam.updateProjectionMatrix();cam.lookAt(orbit.target);dirty=true;if(t>=1)tween=null}
 if(instant){tween(start);orbit.update()}
 }
 function cancel(){tween=null;if(orbit.autoRotate){orbit.autoRotate=false;stop()}}
 orbit.addEventListener('start',cancel);orbit.addEventListener('change',()=>dirty=true)
 const ro=new ResizeObserver(resize);ro.observe(el);resize();pose(0,true)
 function tick(now){frame=requestAnimationFrame(tick);if(!live||document.hidden)return
 if(tween)tween(now);orbit.update();if(dirty)draw()}
 frame=requestAnimationFrame(tick)
 return {
 phase(n){stage=n;live=n>0;dirty=true},
 palette(n){recolor(n);dirty=true},
 camera(n){cancel();pose(n,matchMedia('(prefers-reduced-motion: reduce)').matches)},
 spin(b){tween=null;orbit.autoRotate=b},
 zoom(f){cancel();cam.zoom=T.MathUtils.clamp(cam.zoom*f,.52,5.3);cam.updateProjectionMatrix();dirty=true},
 destroy(){cancelAnimationFrame(frame);ro.disconnect();orbit.dispose();rt.dispose();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}
 }
}

