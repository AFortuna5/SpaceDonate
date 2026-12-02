'use client';
import { useEffect, useState } from 'react';
import { Canvas } from '../estudio/Canvas';
import { decodeScene, example, type Scene, type Support } from '@/lib/scene';
import { playAlertSound, speakSupport, startMusic } from '@/lib/scene-audio';

type ActiveSupport = Support & { id:number; leaving:boolean };

export default function Output() {
  const [scene,setScene]=useState<Scene|null>(null);
  const [active,setActive]=useState<ActiveSupport|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    const fragment=new URLSearchParams(location.hash.slice(1));
    let draft:Scene;
    try { draft=decodeScene(fragment.get('s') || ''); } catch { setError('Link de cena inválido. Gere outro no Estúdio.'); return; }
    setScene(draft);
    const queue:Support[]=[];
    const timers:number[]=[];
    let showing=false;
    let eventId=0;
    function next() {
      if(showing) return;
      const item=queue.shift();
      if(!item) return;
      showing=true;
      const id=++eventId;
      setActive({...item,id,leaving:false});
      playAlertSound(draft);
      speakSupport(draft,item);
      timers.push(window.setTimeout(()=>{
        setActive(current=>current?.id===id?{...current,leaving:true}:current);
        const animatedExit=draft.layers.some(layer=>layer.kind==='alert'&&layer.display&&layer.exit!=='nenhuma');
        timers.push(window.setTimeout(()=>{
          setActive(current=>current?.id===id?null:current);
          showing=false;
          next();
        },animatedExit?240:0));
      },draft.seconds*1000));
    }
    const receive=(event:Support)=>{ queue.push(event);next(); };
    let events:EventSource|undefined;
    if(fragment.get('demo')==='1') receive(example);
    else if(fragment.get('key')){
      events=new EventSource('/api/alerts/stream?key='+encodeURIComponent(fragment.get('key')!));
      events.onmessage=e=>{
        let d;try{d=JSON.parse(e.data);}catch{return;}
        if((d?.type==='donation'||d?.type==='test')&&typeof d.name==='string'&&Number.isFinite(d.amount)) receive({name:d.name,amount:d.amount,message:typeof d.message==='string'?d.message:''});
      };
    }
    const stopMusic=startMusic(draft);
    return ()=>{events?.close();stopMusic();timers.forEach(clearTimeout);if('speechSynthesis' in window)speechSynthesis.cancel();};
  },[]);
  return <main className="obs-overlay" style={{position:'fixed',inset:0}}>{scene&&<Canvas scene={scene} event={active} eventKey={active?.id??0} leaving={active?.leaving??false}/>} {error&&<p role="alert">{error}</p>}</main>;
}
