'use client';
import { useEffect, useState } from 'react';
import { Canvas } from '../estudio/Canvas';
import { decodeScene, example, type Scene, type Support } from '@/lib/scene';

export default function Output() {
  const [scene,setScene]=useState<Scene|null>(null);
  const [active,setActive]=useState<Support|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    const fragment=new URLSearchParams(location.hash.slice(1));
    let draft:Scene;
    try { draft=decodeScene(fragment.get('s') || ''); } catch { setError('Link de cena inválido. Gere outro no Estúdio.'); return; }
    setScene(draft);
    const queue:Support[]=[];
    let timer:ReturnType<typeof setTimeout>|undefined;
    function next() {
      const item=queue.shift();setActive(item??null);
      timer=item?setTimeout(next,draft.seconds*1000):undefined;
    }
    const receive=(event:Support)=>{ queue.push(event);if(!timer)next(); };
    let events:EventSource|undefined;
    if(fragment.get('demo')==='1') receive(example);
    else if(fragment.get('key')){
      events=new EventSource('/api/alerts/stream?key='+encodeURIComponent(fragment.get('key')!));
      events.onmessage=e=>{
        let d;try{d=JSON.parse(e.data);}catch{return;}
        if((d?.type==='donation'||d?.type==='test')&&typeof d.name==='string'&&Number.isFinite(d.amount)) receive({name:d.name,amount:d.amount,message:typeof d.message==='string'?d.message:''});
      };
    }
    return ()=>{events?.close();clearTimeout(timer);};
  },[]);
  return <main className="obs-overlay" style={{position:'fixed',inset:0}}>{scene&&<Canvas scene={scene} event={active}/>} {error&&<p role="alert">{error}</p>}</main>;
}
