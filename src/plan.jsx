import React,{useRef,useState,useEffect} from 'react'
export default function Plan({factor,setFactor,reset}){
 const p=useRef(new Map()),svg=useRef(),[offset,pan]=useState([0,0])
 useEffect(()=>pan([0,0]),[reset])
 const bound=(x,m)=>Math.max(-m,Math.min(m,x))
 function move(e){
 const g=p.current,prev=g.get(e.pointerId);if(!prev)return
 const x=e.clientX,y=e.clientY,scale=1/svg.current.getScreenCTM().a
 if(g.size===2){let [u,v]=Array.from(g.values()).find(a=>a!==prev)
 setFactor(f=>Math.min(4,Math.max(.75,f*Math.hypot(u-x,v-y)/Math.max(1,Math.hypot(u-prev[0],v-prev[1])))))
 }else pan(([a,b])=>[bound(a+scale*(x-prev[0]),500*factor),bound(b+scale*(y-prev[1]),360*factor)])
 g.set(e.pointerId,[x,y])}
 const r=(x,y,w,h,rr=0)=> <rect x={x} y={y} width={w} height={h} rx={rr}/>
 const c=(x,y,d)=> <circle cx={x} cy={y} r={d}/>
 return <svg className="plan" ref={svg} viewBox="-115 -102 1230 924"
 onPointerDown={e=>{svg.current.setPointerCapture(e.pointerId);p.current.set(e.pointerId,[e.clientX,e.clientY])}}
 onPointerMove={move} onLostPointerCapture={e=>p.current.delete(e.pointerId)}
 onWheel={e=>setFactor(f=>Math.min(4,Math.max(.75,f*(e.deltaY>0?.9:1.11))))}>
 <g transform={'translate('+offset.join(' ')+') translate(500 360) scale('+factor+') translate(-500 -360)'}>
 <g stroke="#54665e" strokeWidth="2" fill="#fffefa">{r(0,0,1000,720)}
 <g fill="#f4f3ed">{r(643,0,357,281)}{r(645,435,298,210)}{r(138,393,387,269)}</g>
 <g fill="#ebede8">
 {r(0,0,365,65)}{r(282,1,81,65)}{r(32,13,86,41,3)}{c(55,33,13)}{c(93,33,13)}{r(175,11,70,42,4)}{r(181,16,58,32,3)}{r(497,0,130,45)}
 {r(653,0,122,55)}{r(679,9,68,37,9)}{r(887,0,113,281)}
 {r(802,0,45,23,3)}{r(803,23,43,52,20)}{c(948,51,18)}
 {r(151,674,365,46)}{r(188,346,315,103,12)}{r(202,372,96,143,10)}{r(298,372,94,77,9)}{r(392,372,94,77,9)}
 {c(347,553,61)}{c(427,520,36)}
 <g transform="rotate(41 530 567)">{r(491,530,78,71,8)}{r(495,587,70,13,5)}</g>
 {r(721,303,202,248,9)}{r(728,321,90,55,9)}{r(824,321,90,55,9)}{r(719,394,206,32,5)}{r(717,473,210,47,5)}
 {r(657,303,58,53)}{r(927,303,58,53)}{r(734,630,174,58,7)}
 {c(196,215,75)}{[39,129,219,309].map(a=><g key={a} transform={'rotate('+a+' 196 215)'}>{r(171,291,50,47,9)}{r(175,332,42,8,4)}</g>)}
 {[[87,623],[589,680],[957,663]].map(([x,y])=><g transform={'translate('+x+' '+y+')'} key={x}>{c(0,0,23)}{Array.from({length:9},(_,i)=><ellipse key={i} transform={'rotate('+i*40+')'} cx="0" cy="-15" rx="8" ry="19"/>)}</g>)}
 </g></g>
 <path d="M-8 170V-8H385 M483 -8H1008V302 M1008 672V728H-8V686 M636 0V63M636 153V362 M636 457V720 M636 288H1000" strokeWidth="16" stroke="#394a43" fill="none"/>
 <g stroke="#51645b" strokeWidth="2" fill="none"><path d="M-14 170V686H-2V170 M1001 302V672H1014V302 M-8 170V686 M1007 302V672"/>
 <path d="M385 0V98 A98 98 0 0 0 483 0 M626 63V247H620V153H626 M626 362V550H620V458H626"/>
 <path d="M0 -18V-87M636 -18V-56M1000 -18V-87M-12 -41H1012 M-12 -76H1012 M-22 0H-83 M-22 720H-83 M-63 -12V732 M1021 0H1083 M1021 288H1083 M1021 720H1083 M1063 -12V732"/>
 <path strokeWidth="3" d="M-6 -35l12 -12M630 -35l12 -12M994 -35l12 -12M-6 -70l12 -12M994 -70l12 -12M-69 6l12 -12M-69 726l12 -12M1057 6l12 -12M1057 294l12 -12M1057 726l12 -12"/></g>
 <g textAnchor="middle" fontWeight="500" fill="#254d40" fontSize="22" stroke="#f3f2ee" strokeWidth="7" paintOrder="stroke">
 <text x="500" y="-68">10 000</text><text x="318" y="-33">6 360</text><text x="818" y="-33">3 640</text>
 <text transform="translate(-56 360) rotate(-90)">7 200</text><text transform="translate(1071 144) rotate(-90)">2 880</text><text transform="translate(1071 504) rotate(-90)">4 320</text>
 {[[144,108,'开放厨房'],[196,222,'餐厅'],[438,173,'玄关'],[239,590,'客厅'],[815,599,'主卧'],[810,192,'卫生间']].map(([x,y,v])=><text key={v} x={x} y={y} fontSize="26" fontWeight="600" stroke="#fffefa">{v}</text>)}
 <text x="500" y="788" fontSize="21">平面布置图　 /　单位 mm　 /　概念方案</text></g></g></svg>
}
