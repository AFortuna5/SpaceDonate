'use client';
import { useId } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { fontSpec, type Form, type Layer, type Scene, type Support, sizes } from '@/lib/scene';

export function Mark({form}: {form:Form}) {
  if(form==='pulso') return <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">{[9,18,32,48,29,16,8].map((h,i)=><path key={i} d={`M${12+10*i} ${42-h/2}v${h}`}/>)}</g>;
  if(form==='eclipse') return <g fill="currentColor"><path d="M57 11a32 32 0 1 0 0 62A34 34 0 0 1 57 11Z"/><circle cx="68" cy="24" r="3"/></g>;
  return <g fill="none" stroke="currentColor"><circle cx="42" cy="42" r="21" strokeWidth="2.5"/><ellipse cx="42" cy="42" rx="38" ry="11" transform="rotate(-27 42 42)" strokeWidth="2"/><circle cx="69" cy="23" r="4" fill="currentColor"/></g>;
}

function Artwork({l, event}:{l:Layer;event:Support|null}) {
  const family=fontSpec(l.typeface).family;
  const titleSize=24*l.textScale/100;
  const alertTitle=18*l.textScale/100;
  const alertSmall=13*l.textScale/100;
  if(l.kind==='image') return l.src?<image href={l.src} width="224" height="126" preserveAspectRatio="xMidYMid meet"/>:null;
  if(l.kind==='seal') return <Mark form={l.form}/>;
  if(l.kind==='camera') return <g fill="none" stroke="currentColor"><rect x="1" y="1" width="220" height="123" strokeOpacity=".5"/><path d="M1 24V1h42m177 100v22h-42" strokeWidth="3"/><path d="M180 1h40v6h-46Z" fill="currentColor"/></g>;
  if(l.kind==='title') return <svg width="290" height="42" overflow="visible"><path d="M0 37h38" stroke="currentColor" strokeWidth="2"/><text x="1" y="27" fill={l.ink} fontFamily={family} fontSize={titleSize} stroke={l.outline?`rgba(5,2,8,${l.outline/100})`:undefined} strokeWidth={l.outline?2.4:0} paintOrder="stroke" style={{filter:l.glow?`drop-shadow(0 0 ${l.glow/9}px ${l.color})`:undefined}}>{l.text}</text></svg>;
  if(!event) return null;
  return <svg width="352" height="84">
    {l.form==='anel'?<path d="M42 2H350v80H42a40 40 0 1 1 0-80Z" fill={l.panel} fillOpacity={l.panelOpacity/100}/>:l.form==='pulso'?<path d="M0 0h352v78l-16 6H0Z" fill={l.panel} fillOpacity={l.panelOpacity/100}/>:<path d="M22 0h330v84H0V22Z" fill={l.panel} fillOpacity={l.panelOpacity/100}/>}
    <path d={l.form==='pulso'?'M0 3h352':'M89 79h227l26-7'} fill="none" stroke="currentColor" strokeWidth="2"/>
    <g transform="translate(5 5) scale(.86)"><Mark form={l.form}/></g>
    <foreignObject x="86" y="6" width="255" height="71"><div style={{fontFamily:'var(--body)',lineHeight:1.15,color:l.ink,overflow:'hidden',textShadow:l.outline?`0 0 2px rgba(5,2,8,${l.outline/100}),1px 0 0 rgba(5,2,8,${l.outline/100}),-1px 0 0 rgba(5,2,8,${l.outline/100}),0 1px 0 rgba(5,2,8,${l.outline/100}),0 -1px 0 rgba(5,2,8,${l.outline/100})`:undefined,filter:l.glow?`drop-shadow(0 0 ${l.glow/12}px ${l.color})`:undefined}}>
      <div style={{fontSize:12,color:l.color,whiteSpace:'nowrap',textOverflow:'ellipsis',overflow:'hidden'}}>{l.text}</div>
      <div style={{fontFamily:family,fontSize:alertTitle,display:'flex',gap:8,alignItems:'baseline',margin:'4px 0'}}>
        <span style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{event.name}</span><span style={{whiteSpace:'nowrap',fontFamily:'var(--body)'}}>{(event.amount/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</span>
      </div><div style={{fontSize:alertSmall,overflowWrap:'anywhere',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{event.message}</div>
    </div></foreignObject>
  </svg>;
}

function EffectArt({l,w,h}:{l:Layer;w:number;h:number}) {
  if(l.effect==='orbita') return <g className="fx-orbit-ring" fill="none" stroke="currentColor"><ellipse cx={w/2} cy={h/2} rx={w*.58} ry={h*.45} strokeWidth="1.2" strokeDasharray="3 7"/><circle cx={w/2+w*.58} cy={h/2} r="3" fill="currentColor" stroke="none"/></g>;
  if(l.effect==='cometa') return <g className="fx-comet" stroke="currentColor" strokeLinecap="round"><path d={`M${w*.08} ${h*.18} l34 -10`} strokeWidth="2"/><path d={`M${w*.08+5} ${h*.18+7} l22 -7`} opacity=".45"/></g>;
  if(l.effect==='scanlines') return <g className="fx-scan" opacity=".32"><g stroke="currentColor" strokeWidth=".55">{Array.from({length:Math.max(3,Math.floor(h/10))},(_,i)=><path key={i} d={`M0 ${i*10+3}h${w}`}/>)}</g><rect className="fx-scan-bar" width={w} height="2" fill="currentColor"/></g>;
  return null;
}

export function Canvas({scene,event,selected,onPick,onMove,onEnd,backdrop=false,eventKey=0,leaving=false}:{scene:Scene;event:Support|null;selected?:string;onPick?:(id:string,e:PointerEvent<SVGGElement>)=>void;onMove?:(e:PointerEvent<SVGSVGElement>)=>void;onEnd?:()=>void;backdrop?:boolean;eventKey?:number;leaving?:boolean}) {
  const uid=useId().replace(/:/g,'');
  return <svg viewBox="0 0 960 540" aria-label={backdrop?'Prévia da cena':'Cena da transmissão'} style={{display:'block',width:'100%',height:'100%',touchAction:onPick?'none':undefined}} onPointerMove={onMove} onPointerUp={onEnd} onPointerCancel={onEnd}>
    {backdrop&&<g><defs><linearGradient id={uid} x2="0.8" y2="1"><stop stopColor="#080a0f"/><stop offset=".68" stopColor="#151a23"/><stop offset="1" stopColor="#252b36"/></linearGradient><pattern id={uid+'g'} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 3V0h3" fill="none" stroke="#aab2c4" opacity=".15"/></pattern></defs>
      <rect width="960" height="540" fill={`url(#${uid})`}/><rect width="960" height="540" fill={`url(#${uid}g)`}/>
      <g fill="none" stroke="#687488" opacity=".34">{Array.from({length:16},(_,i)=><path key={i} d={`M-30 ${366+i*8} Q125 ${295+i*7} 280 ${330+i*12} T590 ${305+i*8} T1000 ${270+i*11}`}/>)}</g>
      <circle cx="751" cy="149" r="40" fill="#c4c9d6"/><path d="M766 112a40 40 0 0 1 0 74a42 42 0 0 0 0-74Z" fill="#e4e7ee"/>
    </g>}
    {scene.layers.map(l=> {
      const [w,h]=sizes[l.kind];
      const centerX=w*l.scale/2, centerY=h*l.scale/2;
      const movement=l.kind==='alert'&&event?`${leaving?`exit-${l.exit}`:`enter-${l.entrance}`}`:'';
      return l.display && (l.kind!=='alert'||event) && <g key={l.id+(l.kind==='alert'?`-e${eventKey}`:'')} transform={`translate(${l.x} ${l.y})`} style={{color:l.color,cursor:onPick?'grab':undefined}} onPointerDown={e=>onPick?.(l.id,e)}>
        <g transform={`rotate(${l.rotation} ${centerX} ${centerY})`}>
          <g className={`${movement} fx-${l.effect}`} style={l.kind==='alert'?({'--motion-ms':`${l.motionMs}ms`} as CSSProperties):undefined}>
            <g transform={`scale(${l.scale})`}>
              {onPick&&<rect width={w} height={h} fill="transparent"/>}
              {l.effect!=='nenhum'&&l.effect!=='pulso'&&l.effect!=='glitch'&&<g pointerEvents="none"><EffectArt l={l} w={w} h={h}/></g>}
              <g opacity={l.opacity/100} pointerEvents="none"><Artwork l={l} event={event}/></g>
              {selected===l.id&&<rect x="-2" y="-2" width={w+4} height={h+4} stroke="#fff" strokeWidth="1" strokeDasharray="4 5" fill="none" pointerEvents="none"/>}
            </g>
          </g>
        </g>
      </g>;
    })}
  </svg>;
}
