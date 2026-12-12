import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Cube,Blueprint,Wall,Armchair,ShareNetwork,CornersOut,CornersIn,Plus,Minus,ArrowCounterClockwise,CaretDown,CaretRight,Check,X,LinkSimple,Mouse,HandSwipeLeft,ArrowsClockwise,Pause,FileText,Camera,Eye,Stack,ArrowLeft} from '@phosphor-icons/react'
import QR from 'qrcode'
import {viewer,views} from './viewer'
import {palettes} from './house'
import Plan from './plan'
const names=['平面设计','空间建模','硬装设计','软装设计'],icons=[Blueprint,Cube,Wall,Armchair]
const descriptions=['入户后，左侧布置一字形厨房和四人餐桌。客厅靠长窗采光，卧室与卫生间分设独立入口。','按 10.0 × 7.2 米的室内轮廓建立白模。用鸟瞰和正俯视对照窗洞、隔墙及两个房门的位置。','客餐厅和卧室通铺木地板。玄关设通顶柜和随手置物台，卧室用木格栅收边，卫生间用玻璃隔开淋浴区。','浅色布艺沙发围合出客厅，双茶几与餐桌呼应。主卧用床尾毯和软包长凳延续客厅配色。']
const params=new URLSearchParams(location.search),get=(k,d,max)=>params.has(k)&&/^\d$/.test(params.get(k))&&+params.get(k)<=max?+params.get(k):d
const url='https://qqxuanlv.github.io/qimu-interior/'
function Swatch({n}){return <span className="swatches">{[1,5,6].map(i=><i key={i} style={{background:palettes[n][i]}}/>)}</span>}
function App(){
 const [stage,S]=useState(get('stage',3,3)),[view,V]=useState(get('view',0,5)),[theme,P]=useState(get('color',0,2)),[spin,A]=useState(false),[menu,M]=useState(''),[full,F]=useState(false),[load,L]=useState(true),[error,E]=useState(false),[factor,Z]=useState(1),[reset,R]=useState(0),[qr,Q]=useState(''),[copied,C]=useState(false)
 const canvas=useRef(),compass=useRef(),engine=useRef(),dialog=useRef()
 const href=url+(stage==3&&!theme&&!view?'':'?stage='+stage+'&color='+theme+'&view='+view)
 const isDialog=['share','info','shot'].includes(menu)
 function select(n){M('');V(n);engine.current?.camera(n)}
 function restore(){select(0);Z(1);R(n=>n+1)}
 function zoom(by){if(stage)engine.current?.zoom(by);else Z(f=>Math.min(4,Math.max(.75,f*by)))}
 function toggle(key){M(menu===key?'':key)}
 function phase(n){M('');S(n);if(!n){A(false);engine.current?.spin(false);Z(1);R(n=>n+1)}}
 function screen(){M('');if(document.fullscreenElement)document.exitFullscreen().catch(()=>F(false));else if(full)F(false);else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>F(true));else F(true)}
 useEffect(()=>{
 const key=e=>{if(e.key=='Escape'){M('');F(false)}},sync=()=>F(!!document.fullscreenElement)
 document.addEventListener('keydown',key);document.addEventListener('fullscreenchange',sync)
 let id=requestAnimationFrame(()=>{try{let e=engine.current=viewer(canvas.current,compass.current,()=>A(false),()=>L(false));e.palette(theme);e.phase(stage);if(view)e.camera(view);if(!stage)L(false)}catch(err){console.error(err);E(true);L(false);S(0)}})
 return ()=>{cancelAnimationFrame(id);engine.current?.destroy();document.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',sync)}
 },[])
 useEffect(()=>{engine.current?.phase(stage)},[stage])
 useEffect(()=>{engine.current?.palette(theme)},[theme])
 useEffect(()=>{if(menu=='share'){C(false);Q('');QR.toDataURL(href,{width:420,margin:2,color:{dark:'#203e34'}}).then(Q)}
 if(isDialog)dialog.current?.showModal()
 },[menu])
 async function copy(){try{await navigator.clipboard.writeText(href);C(true)}catch{let i=document.querySelector('.link input');i.focus();i.select();C(document.execCommand('copy'))}}
 const [shot,H]=useState('')
 const tool=(I,title,fn,active=false)=><button className={'tool '+(active?'on':'')} title={title} aria-label={title} onClick={fn}><I size={21}/></button>
 return <main className={(full?'full ':'')+(stage?'space':'drawing')} onPointerDown={e=>{if(!e.target.closest('.drop,dialog'))M('')}}>
 <header><div className="identity">
 <svg width="39" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round"><path d="M3 11 20 2l17 9v18l-17 9-17-9Z M3 11l17 9 17-9M20 20v18M11.5 15.5v-9L29 16v17.2M11.5 15.5v9L20 29"/></svg>
 <strong>栖木空间</strong></div>
 <span className="divider"></span><div className="project"><h1>暖木之居</h1><span>72 m²<span className="dot">·</span>一室一厅</span></div>
 <div className="actions"><button className="brief" onClick={()=>M('info')} aria-label="方案说明"><FileText size={20}/><span>方案说明</span></button><button className="primary" onClick={()=>M('share')} aria-label="分享方案"><ShareNetwork size={19}/><span>分享方案</span></button></div></header>
 <div className="stage">
 <canvas ref={canvas} aria-label="可旋转的三维室内模型" style={{visibility:stage?'visible':'hidden'}}/>
 {!stage&&<Plan {...{factor,setFactor:Z,reset}}/>}
 {load&&<div className="loading"><Cube size={44} weight="light"/>正在布置空间</div>}
 </div>
 {error&&<div className="warning">此浏览器未启用 WebGL 2。当前显示平面图，请用新版 Chrome 或 Safari 查看 3D。</div>}
 {!error&&!!stage&&<div className="drop view">
 <button className="float select" aria-expanded={menu=='view'} onClick={()=>toggle('view')}><Cube size={20}/>{views[view]}<CaretDown size={14}/></button>
 {menu=='view'&&<div className="popup">{views.map((v,n)=><button className={n===view?'chosen':''} key={v} onClick={()=>select(n)}>{v}{n===view&&<Check size={17}/>}</button>)}</div>}
 </div>}
 {stage>=2&&<div className="drop theme">
 <button className="float select" aria-expanded={menu=='color'} onClick={()=>toggle('color')}><Swatch n={theme}/>{palettes[theme][0]}<CaretDown size={14}/></button>
 {menu=='color'&&<div className="popup">{palettes.map(([v],n)=><button className={n===theme?'chosen':''} key={v} onClick={()=>{P(n);M('')}}><Swatch n={n}/>{v}{n===theme&&<Check size={17}/>}</button>)}</div>}
 </div>}
 <aside>
 <section className="float">{tool(Plus,'放大',()=>zoom(1.21))}{tool(Minus,'缩小',()=>zoom(1/1.21))}<hr/>{tool(ArrowCounterClockwise,'恢复全景',restore)}</section>
 <section className="float">{!!stage&&tool(spin?Pause:ArrowsClockwise,spin?'暂停旋转':'自动旋转',()=>{engine.current?.spin(!spin);A(!spin)},spin)}
 {!!stage&&tool(Camera,'保存效果图',()=>{H(canvas.current.toDataURL('image/png'));M('shot')})}
 {tool(full?CornersIn:CornersOut,full?'退出全屏':'全屏查看',screen)}</section>
 </aside>
 <div className="compass" ref={compass} style={{visibility:stage?'visible':'hidden'}}><b>N</b><svg width="50" height="50" viewBox="0 0 52 52"><circle cx="26" cy="26" r="23" stroke="currentColor" fill="none" opacity=".4"/><path d="M26 7 34 39 26 33 18 39Z" fill="currentColor"/><path d="M26 7V33L34 39Z" fill="#b6bcb5"/></svg></div>
 <footer>
 <nav className="float">{names.map((v,n)=>{const I=icons[n];return <React.Fragment key={v}>{n>0&&<CaretRight className="sep" size={14}/>}<button aria-pressed={stage===n} disabled={error&&n>0} onClick={()=>phase(n)}><I size={23} weight={stage===n?'duotone':'regular'}/>{v}</button></React.Fragment>})}</nav>
 <div className="hint"><span className="desktop"><Mouse size={16}/>{stage?'拖动旋转　·　滚轮缩放　·　右键平移':'拖动平移　·　滚轮缩放'}</span><span className="mobile"><HandSwipeLeft size={16}/>{stage?'单指旋转　·　双指缩放或平移':'单指平移　·　双指缩放'}</span></div></footer>
 {isDialog&&<dialog ref={dialog} onCancel={()=>M('')} onClick={e=>{if(e.target===dialog.current)M('')}}><article>
 <div className="dialogtop"><h2>{{share:'分享方案',info:'暖木之居',shot:'保存效果图'}[menu]}</h2>{tool(X,'关闭',()=>M(''))}</div>
 {menu=='share'?<div className="share">
 <p>扫码在手机上查看{stage?' 3D 空间':'平面图'}</p>{qr&&<img width={198} height={198} src={qr} alt="方案二维码"/>}
 <div className="summary">{names[stage]}{stage?'　/　'+views[view]:''}{stage>1?'　/　'+palettes[theme][0]:''}</div>
 <div className="link"><input readOnly aria-label="分享链接" value={href} onFocus={e=>e.target.select()}/><button className="primary" onClick={copy}>{copied?<Check size={19}/>:<LinkSimple size={19}/>}{copied?'已复制':'复制链接'}</button></div></div>:
 menu=='shot'?<div className="shot"><img src={shot} alt="当前视角效果图"/><p>手机也可以长按图片保存</p><a download={'暖木之居-'+views[view]+'.png'} className="primary" href={shot}>下载 PNG 图片</a></div>:
 <div className="info"><div className="summary">一室一厅一卫　 /　72 m²　 /　层高 2.8 m</div>
 {names.map((name,n)=><div key={n}><h3>{name}</h3><p>{descriptions[n]}</p></div>)}<small>示例户型，面积按室内轮廓估算。施工前请以现场测绘和施工图为准。</small></div>}
 </article></dialog>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
