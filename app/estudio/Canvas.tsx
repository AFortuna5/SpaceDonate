'use client';
import { useId } from 'react';
import type { PointerEvent } from 'react';
import { type Form, type Layer, type Scene, type Support, sizes } from '@/lib/scene';

export function Mark({form}: {form:Form}) {
  if(form==='pulso') return <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">{[9,18,32,48,29,16,8].map((h,i)=><path key={i} d={`M${12+10*i} ${42-h/2}v${h}`}/>)}</g>;
  if(form==='eclipse') return <g fill="currentColor"><path d="M57 11a32 32 0 1 0 0 62A34 34 0 0 1 57 11Z"/><circle cx="68" cy="24" r="3"/></g>;
  return <g fill="none" stroke="currentColor"><circle cx="42" cy="42" r="21" strokeWidth="2.5"/><ellipse cx="42" cy="42" rx="38" ry="11" transform="rotate(-27 42 42)" strokeWidth="2"/><circle cx="69" cy="23" r="4" fill="currentColor"/></g>;
}
function Artwork({l, event}:{l:Layer;event:Support|null}) {
  const family=l.font==='display'?'var(--display)':'var(--body)';
  if(l.kind==='image') return l.src?<image href={l.src} width="224" height="126" preserveAspectRatio="xMidYMid meet"/>:null;
  if(l.kind==='seal') return <Mark form={l.form}/>;
  if(l.kind==='camera') return <g fill="none" stroke="currentColor"><rect x="1" y="1" width="220" height="123" strokeOpacity=".5"/><path d="M1 24V1h42m177 100v22h-42" strokeWidth="3"/><path d="M180 1h40v6h-46Z" fill="currentColor"/></g>;
  if(l.kind==='title') return <svg width="290" height="42"><path d="M0 37h38" stroke="currentColor" strokeWidth="2"/><text x="1" y="27" fill={l.ink} fontFamily={family} fontSize="24">{l.text}</text></svg>;
  if(!event) return null;
  return <svg width="352" height="84">
    {l.form==='anel'?<path d="M42 2H350v80H42a40 40 0 1 1 0-80Z" fill="#191223"/>:l.form==='pulso'?<path d="M0 0h352v78l-16 6H0Z" fill="#112323"/>:<path d="M22 0h330v84H0V22Z" fill="#281728"/>}
    <path d={l.form==='pulso'?'M0 3h352':'M89 79h227l26-7'} fill="none" stroke="currentColor" strokeWidth="2"/>
    <g transform="translate(5 5) scale(.86)"><Mark form={l.form}/></g>
    <foreignObject x="86" y="6" width="255" height="71"><div style={{fontFamily:'var(--body)',lineHeight:1.15,color:l.ink,overflow:'hidden'}}>
      <div style={{fontSize:12,color:l.color,whiteSpace:'nowrap',textOverflow:'ellipsis',overflow:'hidden'}}>{l.text}</div>
      <div style={{fontFamily:family,fontSize:18,display:'flex',gap:8,alignItems:'baseline',margin:'4px 0'}}>
        <span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{event.name}</span><span style={{whiteSpace:'nowrap',fontFamily:'var(--body)'}}>{(event.amount/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</span>
      </div><div style={{fontSize:13,overflowWrap:'anywhere',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{event.message}</div>
    </div></foreignObject>
  </svg>;
}
export function Canvas({scene,event,selected,onPick,onMove,onEnd,backdrop=false}:{scene:Scene;event:Support|null;selected?:string;onPick?:(id:string,e:PointerEvent<SVGGElement>)=>void;onMove?:(e:PointerEvent<SVGSVGElement>)=>void;onEnd?:()=>void;backdrop?:boolean}) {
  const uid=useId().replace(/:/g,'');
  return <svg viewBox="0 0 960 540" aria-label={backdrop?'Prévia da cena':'Cena da transmissão'} style={{display:'block',width:'100%',height:'100%',touchAction:onPick?'none':undefined}} onPointerMove={onMove} onPointerUp={onEnd} onPointerCancel={onEnd}>
    {backdrop&&<g><defs><linearGradient id={uid} x2="0.8" y2="1"><stop stopColor="#110d20"/><stop offset=".7" stopColor="#362744"/><stop offset="1" stopColor="#67465c"/></linearGradient><pattern id={uid+'g'} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 3V0h3" fill="none" stroke="#dbc6df" opacity=".2"/></pattern></defs>
      <rect width="960" height="540" fill={`url(#${uid})`}/><rect width="960" height="540" fill={`url(#${uid}g)`}/>
      <g fill="none" stroke="#9d789e" opacity=".32">{Array.from({length:16},(_,i)=><path key={i} d={`M-30 ${366+i*8} Q125 ${295+i*7} 280 ${330+i*12} T590 ${305+i*8} T1000 ${270+i*11}`}/>)}</g>
      <circle cx="751" cy="149" r="40" fill="#c7a9bf"/><path d="M766 112a40 40 0 0 1 0 74a42 42 0 0 0 0-74Z" fill="#e7c9d9"/>
    </g>}
    {scene.layers.map(l=> l.display && (l.kind!=='alert'||event) && <g key={l.id} transform={`translate(${l.x} ${l.y}) scale(${l.scale})`} style={{color:l.color,cursor:onPick?'grab':undefined}} onPointerDown={e=>onPick?.(l.id,e)}>
      {onPick&&<rect width={sizes[l.kind][0]} height={sizes[l.kind][1]} fill="transparent"/>}
      <g opacity={l.opacity/100} pointerEvents="none"><Artwork l={l} event={event}/></g>
      {selected===l.id&&<rect x="-2" y="-2" width={sizes[l.kind][0]+4} height={sizes[l.kind][1]+4} stroke="#fff" strokeWidth="1" strokeDasharray="4 5" fill="none" pointerEvents="none"/>}
    </g>)}
  </svg>;
}
