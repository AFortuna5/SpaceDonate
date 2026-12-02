'use client';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Canvas, Mark } from './Canvas';
import { presets, labels, kinds, layer, contain, sizes, forms, encodeScene, readScene, example, publicImage } from '@/lib/scene';
import type { Layer, Scene, Kind, Form } from '@/lib/scene';
import './studio.css';

const storage='spacedonate:scene:v1';
export default function Studio() {
  const [scene,setScene]=useState<Scene>(presets[0]), [sel,select]=useState('layer-2');
  const [hydrated,ready]=useState(false), [note,notify]=useState(''),[saved,saveStatus]=useState('');
  const [replaying,replay]=useState(false), [hiddenAlert,hideAlert]=useState(false);
  const [addKind,chooseKind]=useState<Kind>('alert');
  const [obs,setObs]=useState(''),[output,setOutput]=useState(''),[busy,loading]=useState(false);
  const undo=useRef<Scene|null>(null), timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const drag=useRef<{id:string;x:number;y:number}|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const l=scene.layers.find(item=>item.id===sel);
  useEffect(()=>{
    try{const draft=localStorage.getItem(storage);if(draft){const s=readScene(draft);setScene(s);select(s.layers.at(-1)?.id??'');}}
    catch{notify('O rascunho não pôde ser aberto. Escolha um modelo para continuar.');}
    ready(true);return()=>clearTimeout(timer.current);
  },[]);
  useEffect(()=>{if(hydrated)try{localStorage.setItem(storage,JSON.stringify(scene));saveStatus('Rascunho salvo neste navegador');}catch{saveStatus('Armazenamento indisponível. Exporte o arquivo da cena.');}},[scene,hydrated]);
  function update(id:string,patch:Partial<Layer>){setScene(s=>({...s,layers:s.layers.map(a=>a.id===id?contain({...a,...patch}):a)}));}
  function replace(s:Scene){undo.current=scene;setScene(s);select(s.layers.at(-1)?.id??'');hideAlert(false);notify('Composição alterada.');}
  function add(){
    if(scene.layers.length>=12)return;
    const item={...layer(addKind,crypto.randomUUID()),x:64+scene.layers.length*8,y:64+scene.layers.length*8};
    setScene({...scene,layers:[...scene.layers,item]});select(item.id);hideAlert(false);
  }
  function reorder(step:number){const i=scene.layers.findIndex(a=>a.id===sel),j=i+step;if(i<0||j<0||j>=scene.layers.length)return;
    const layers=scene.layers.slice();[layers[i],layers[j]]=[layers[j],layers[i]];setScene({...scene,layers});}
  function coords(svg:SVGSVGElement,e:{clientX:number;clientY:number}){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM()!.inverse());}
  function pick(id:string,e:PointerEvent<SVGGElement>){const svg=e.currentTarget.ownerSVGElement!,p=coords(svg,e),item=scene.layers.find(a=>a.id===id)!;
    select(id);drag.current={id,x:p.x-item.x,y:p.y-item.y};svg.setPointerCapture(e.pointerId);}
  function move(e:PointerEvent<SVGSVGElement>){if(!drag.current)return;const p=coords(e.currentTarget,e);update(drag.current.id,{x:p.x-drag.current.x,y:p.y-drag.current.y});}
  function test(){clearTimeout(timer.current);hideAlert(false);replay(true);timer.current=setTimeout(()=>{hideAlert(true);replay(false);},scene.seconds*1000);}
  async function exportObs(){
    loading(true);setOutput('');setObs('');dialog.current?.showModal();
    const fragment=new URLSearchParams({s:encodeScene(scene)});
    try{
      const res=await fetch('/api/channel',{cache:'no-store',signal:AbortSignal.timeout(6000)});
      const link=res.ok?(await res.json()).overlay:null;
      const key=link&&new URLSearchParams(new URL(link,location.origin).hash.slice(1)).get('key');
      if(key){fragment.set('key',key);setObs('Link privado do canal. Não compartilhe no chat.');}
      else {fragment.set('demo','1');setObs(res.status===401?'Link de demonstração. Entre no painel para conectar alertas reais.':'Link de demonstração. A entrega de alertas ao vivo não está ativa neste canal.');}
    }catch{fragment.set('demo','1');setObs('Não foi possível conectar o canal. Este link mostra um alerta de demonstração.');}
    setOutput(location.origin+'/cena#'+fragment.toString());loading(false);
  }
  function backup(){const url=URL.createObjectURL(new Blob([JSON.stringify(scene)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='spacedonate-cena.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <main className="studio"><header className="studioNav"><a className="brand" href="/"><span className="brand-mark" aria-hidden="true"/>SpaceDonate</a><a href="/dashboard">Meu painel</a></header>
    <div className="studioHeading"><div><h1>Estúdio de cenas</h1><p>Monte o que aparece por cima da sua transmissão.</p></div><button className="send" onClick={exportObs}>Usar no OBS</button></div>
    <nav className="modelStrip" aria-label="Aplicar modelo">{presets.map((p,i)=><button key={p.name} aria-label={'Aplicar '+p.name} onClick={()=>replace(p)}>
      {i<3?<svg viewBox="0 0 84 84" aria-hidden="true"><Mark form={forms[i]}/></svg>:<span aria-hidden="true">＋</span>}{p.name}</button>)}</nav>
    <div className="studioGrid"><section className="bench" aria-label="Composição">
      <div className="monitorTop"><strong>{scene.name||'Sem nome'}</strong><span>16:9</span></div>
      <div className="monitor"><Canvas scene={scene} event={hiddenAlert?null:example} selected={replaying?undefined:sel} backdrop onPick={pick} onMove={move} onEnd={()=>{drag.current=null;}}/></div>
      <div className="monitorBottom"><span>Paisagem só na prévia</span><button disabled={replaying||!scene.layers.some(a=>a.kind==='alert'&&a.display)} onClick={test}>{replaying?'Exibindo alerta…':'Testar alerta'}</button></div>
      <div className="rackHead"><h2>Camadas</h2><span>Da frente para o fundo</span></div>
      <div className="layerList">{scene.layers.slice().reverse().map(a=><button key={a.id} aria-pressed={a.id===sel} onClick={()=>{select(a.id);hideAlert(false);}}><span>{labels[a.kind]}</span><small>{a.display?(a.text||a.form):'Oculta'}</small></button>)}
      {!scene.layers.length&&<p>Adicione a primeira camada para começar.</p>}</div>
      <div className="tools"><select aria-label="Tipo de nova camada" value={addKind} onChange={e=>chooseKind(e.target.value as Kind)}>{kinds.map(k=><option key={k} value={k}>{labels[k]}</option>)}</select><button onClick={add} disabled={scene.layers.length>=12}>Adicionar camada</button><span>{scene.layers.length}/12</span></div>
    </section>
    <aside className="inspector"><h2>{l?labels[l.kind]:'Ajustes da cena'}</h2>
      {l&&<>{(l.kind==='seal'||l.kind==='alert')&&<label>Desenho<select value={l.form} onChange={e=>update(sel,{form:e.target.value as Form})}>{forms.map((f,i)=><option key={f} value={f}>{['Anel','Onda','Eclipse'][i]}</option>)}</select></label>}
        {l.kind==='image'&&<form key={l.id} onSubmit={e=>{e.preventDefault();const src=String(new FormData(e.currentTarget).get('src')||'').trim();if(!publicImage(src)){notify('Use o endereço HTTPS público da imagem.');return;}update(sel,{src});notify('Imagem vinculada. Confira a prévia antes de exportar.');}}><label>Endereço da sua arte<input type="url" name="src" placeholder="https://…" defaultValue={l.src||''} maxLength={720} required/></label><p>O OBS carrega a imagem desse endereço. Use um link público, sem senha.</p><button>Aplicar imagem</button></form>}
        {(l.kind==='alert'||l.kind==='title')&&<><label>Texto<input value={l.text} maxLength={64} onChange={e=>update(sel,{text:e.target.value})}/></label><label>Letra<select value={l.font} onChange={e=>update(sel,{font:e.target.value as Layer['font']})}><option value="display">Michroma</option><option value="body">Chakra Petch</option></select></label></>}
        {l.kind!=='image'&&<div className="pair"><label>Cor do desenho<input type="color" value={l.color} onChange={e=>update(sel,{color:e.target.value})}/></label>{(l.kind==='alert'||l.kind==='title')&&<label>Cor do texto<input type="color" value={l.ink} onChange={e=>update(sel,{ink:e.target.value})}/></label>}</div>}
        <label>Tamanho <output>{Math.round(l.scale*100)}%</output><input type="range" min="35" max="200" value={Math.round(l.scale*100)} onChange={e=>update(sel,{scale:+e.target.value/100})}/></label>
        <label>Opacidade <output>{l.opacity}%</output><input type="range" min="0" max="100" value={l.opacity} onChange={e=>update(sel,{opacity:+e.target.value})}/></label>
        <div className="pair">{(['x','y'] as const).map((axis,i)=><label key={axis}>Posição {axis.toUpperCase()}<input type="number" min="0" max={Math.floor((i?540:960)-sizes[l.kind][i]*l.scale)} value={l[axis]} onChange={e=>update(sel,{[axis]:+e.target.value})}/></label>)}</div>
        <label className="check"><input type="checkbox" checked={l.display} onChange={e=>update(sel,{display:e.target.checked})}/>Visível na live</label>
        <div className="tools"><button onClick={()=>reorder(1)} disabled={l===scene.layers.at(-1)}>Avançar</button><button onClick={()=>reorder(-1)} disabled={l===scene.layers[0]}>Recuar</button><button onClick={()=>replace({...scene,layers:scene.layers.filter(a=>a.id!==sel)})}>Remover</button></div>
      </>}
      <details open={!l||undefined}><summary>Configuração da cena</summary><label>Nome da cena<input maxLength={48} value={scene.name} onChange={e=>setScene({...scene,name:e.target.value})}/></label>
        <label>Duração do alerta <output>{scene.seconds} s</output><input type="range" min="2" max="20" value={scene.seconds} onChange={e=>setScene({...scene,seconds:+e.target.value})}/></label>
        <button onClick={backup}>Exportar arquivo</button><label>Importar cena<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>16000)throw Error();replace(readScene(await file.text()));}catch{notify('Arquivo inválido. Escolha um JSON exportado pelo Estúdio.');}}}/></label></details>
    </aside></div>
    <footer><span>{saved}</span><span role="status">{note}</span>{undo.current&&<button onClick={()=>{const old=undo.current!;undo.current=null;setScene(old);select(old.layers.at(-1)?.id??'');notify('Composição anterior restaurada.');}}>Restaurar composição anterior</button>}</footer>
    <dialog ref={dialog}><h2>Levar a cena ao OBS</h2><p>{busy?'Preparando a fonte…':obs}</p>{output&&<><p>Adicione uma fonte de navegador de 1920 × 1080 e cole o link. Depois de editar a cena, gere um novo link.</p><label>URL da fonte<input readOnly value={output} onFocus={e=>e.target.select()}/></label>
      <div className="tools"><button className="send" onClick={async()=>{try{await navigator.clipboard.writeText(output);setObs('Link copiado. Cole na fonte de navegador do OBS.');}catch{setObs('Selecione o endereço e copie manualmente.');}}}>Copiar link</button><a href={output} target="_blank" rel="noreferrer">Abrir fonte</a></div></>}
      <button onClick={()=>dialog.current?.close()}>Voltar ao estúdio</button></dialog>
  </main>;
}
