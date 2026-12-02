'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { Canvas, Mark } from './Canvas';
import { presets, labels, kinds, layer, contain, sizes, forms, encodeScene, readScene, example, publicImage, typefaces, fontSpec, effects, effectInfo, entrances, entranceInfo, exits, exitInfo, sounds, soundInfo, voiceModes, voiceInfo, musicModes, musicInfo } from '@/lib/scene';
import type { Layer, Scene, Kind, Form, Effect, Entrance, Exit, TypefaceId, SoundName, VoiceMode, MusicMode } from '@/lib/scene';
import { playAlertSound, speakSupport, startMusic } from '@/lib/scene-audio';
import './studio.css';

const storage='spacedonate:scene:v1';
const palettes=[
  {name:'Lilás orbital',color:'#D8CFFB',ink:'#F4F5F8',panel:'#151923'},
  {name:'Menta lunar',color:'#A9CFC4',ink:'#F2FFF9',panel:'#112323'},
  {name:'Eclipse rosa',color:'#D2A4BB',ink:'#FFF3FA',panel:'#281728'},
  {name:'Âmbar solar',color:'#D9B66A',ink:'#FFF9EA',panel:'#2B2110'},
  {name:'Ionosfera',color:'#9DC8DF',ink:'#F0FAFF',panel:'#102231'},
];
function Hint({children}:{children:ReactNode}) {
  const [open,setOpen]=useState(false), id=useId();
  return <span className={`hintWrap${open?' open':''}`}>
    <button type="button" className="hintButton" aria-label={open?'Ocultar explicação':'Mostrar explicação'} aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)} onBlur={()=>setOpen(false)} onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}}>?</button>
    <span id={id} role="tooltip" className="hintBubble">{children}</span>
  </span>;
}

export default function Studio() {
  const [scene,setScene]=useState<Scene>(presets[0]), [sel,select]=useState('layer-2');
  const [hydrated,ready]=useState(false), [note,notify]=useState(''),[saved,saveStatus]=useState('');
  const [replaying,replay]=useState(false), [hiddenAlert,hideAlert]=useState(false), [leavingAlert,setLeavingAlert]=useState(false);
  const [addKind,chooseKind]=useState<Kind>('alert');
  const [obs,setObs]=useState(''),[output,setOutput]=useState(''),[busy,loading]=useState(false);
  const [musicPlaying,setMusicPlaying]=useState(false);
  const stopMusic=useRef<(()=>void)|null>(null);
  const undo=useRef<Scene|null>(null), timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined), exitTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const drag=useRef<{id:string;x:number;y:number}|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const l=scene.layers.find(item=>item.id===sel);

  useEffect(()=>{
    try{const draft=localStorage.getItem(storage);if(draft){const s=readScene(draft);setScene(s);select(s.layers.at(-1)?.id??'');}}
    catch{notify('O rascunho não pôde ser aberto. Escolha um modelo para continuar.');}
    ready(true);return()=>{clearTimeout(timer.current);clearTimeout(exitTimer.current);stopMusic.current?.();};
  },[]);
  useEffect(()=>{if(hydrated)try{localStorage.setItem(storage,JSON.stringify(scene));saveStatus('Rascunho salvo neste navegador');}catch{saveStatus('Armazenamento indisponível. Exporte o arquivo da cena.');}},[scene,hydrated]);

  function update(id:string,patch:Partial<Layer>){setScene(s=>({...s,layers:s.layers.map(a=>a.id===id?contain({...a,...patch}):a)}));}
  function updateScene(patch:Partial<Scene>){setScene(s=>({...s,...patch}));}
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
  function test(){clearTimeout(timer.current);clearTimeout(exitTimer.current);hideAlert(false);setLeavingAlert(false);replay(true);playAlertSound(scene);speakSupport(scene,example);timer.current=setTimeout(()=>{setLeavingAlert(true);const animatedExit=scene.layers.some(a=>a.kind==='alert'&&a.display&&a.exit!=='nenhuma');exitTimer.current=setTimeout(()=>{hideAlert(true);setLeavingAlert(false);replay(false);},animatedExit?240:0);},scene.seconds*1000);}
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
  function applyAudioUrl(field:'soundUrl'|'musicUrl',value:string){const src=value.trim();if(src&&!publicImage(src)){notify('Use um endereço HTTPS público de áudio, sem senha.');return;}updateScene({[field]:src} as Partial<Scene>);notify('Áudio vinculado. Teste antes de exportar.');}
  function toggleMusicPreview(){if(musicPlaying){stopMusic.current?.();stopMusic.current=null;setMusicPlaying(false);return;}stopMusic.current=startMusic(scene);setMusicPlaying(true);}
  function backup(){const url=URL.createObjectURL(new Blob([JSON.stringify(scene)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='spacedonate-cena.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

  return <main className="studio"><header className="studioNav"><a className="brand" href="/"><span className="brand-mark" aria-hidden="true"/>SpaceDonate</a><a href="/dashboard">Meu painel</a></header>
    <div className="studioHeading"><div><h1>Estúdio de cenas</h1><p>Monte o que aparece por cima da sua transmissão.</p></div><button className="send" onClick={exportObs}>Usar no OBS</button></div>
    <nav className="modelStrip" aria-label="Aplicar modelo">{presets.map((p,i)=><button key={p.name} aria-label={'Aplicar '+p.name} onClick={()=>replace(p)}>
      {i<3?<svg viewBox="0 0 84 84" aria-hidden="true"><Mark form={forms[i]}/></svg>:<span aria-hidden="true">＋</span>}{p.name}</button>)}</nav>
    <div className="studioGrid"><section className="bench" aria-label="Composição">
      <div className="monitorTop"><strong>{scene.name||'Sem nome'}</strong><span>16:9</span></div>
      <div className="monitor"><Canvas scene={scene} event={hiddenAlert?null:example} selected={replaying?undefined:sel} backdrop eventKey={replaying?1:0} leaving={leavingAlert} onPick={pick} onMove={move} onEnd={()=>{drag.current=null;}}/></div>
      <div className="monitorBottom"><span>Paisagem só na prévia</span><button disabled={replaying||!scene.layers.some(a=>a.kind==='alert'&&a.display)} onClick={test}>{replaying?'Exibindo alerta…':'Testar alerta'}</button></div>
      <div className="rackHead"><h2>Camadas</h2><span>Da frente para o fundo</span></div>
      <div className="layerList">{scene.layers.slice().reverse().map(a=><button key={a.id} aria-pressed={a.id===sel} onClick={()=>{select(a.id);hideAlert(false);}}><span>{labels[a.kind]}</span><small>{a.display?(a.text||a.form):'Oculta'}</small></button>)}
      {!scene.layers.length&&<p>Adicione a primeira camada para começar.</p>}</div>
      <div className="tools"><select aria-label="Tipo de nova camada" value={addKind} onChange={e=>chooseKind(e.target.value as Kind)}>{kinds.map(k=><option key={k} value={k}>{labels[k]}</option>)}</select><button onClick={add} disabled={scene.layers.length>=12}>Adicionar camada</button><span>{scene.layers.length}/12</span></div>
    </section>
    <aside className="inspector"><h2>{l?labels[l.kind]:'Ajustes da cena'}</h2>
      {l&&<>
        <details open><summary>Conteúdo</summary>
          <Hint>Controla o que a camada mostra. Camadas sem texto usam apenas desenho, moldura ou imagem.</Hint>
          {(l.kind==='seal'||l.kind==='alert')&&<label>Desenho<select value={l.form} onChange={e=>update(sel,{form:e.target.value as Form})}>{forms.map((f,i)=><option key={f} value={f}>{['Anel','Onda','Eclipse'][i]}</option>)}</select></label>}
          {(l.kind==='seal'||l.kind==='alert')&&<Hint>Anel usa o planeta orbitado; Onda usa barras de rádio; Eclipse usa a lua encoberta.</Hint>}
          {(l.kind==='alert'||l.kind==='title')&&<label>Texto<input value={l.text} maxLength={64} onChange={e=>update(sel,{text:e.target.value})}/></label>}
          {l.kind==='alert'&&<Hint>Esse texto aparece acima do nome e do valor do apoiador.</Hint>}
          {l.kind==='image'&&<form key={l.id} onSubmit={e=>{e.preventDefault();const src=String(new FormData(e.currentTarget).get('src')||'').trim();if(!publicImage(src)){notify('Use o endereço HTTPS público da imagem.');return;}update(sel,{src});notify('Imagem vinculada. Confira a prévia antes de exportar.');}}><label>Endereço da sua arte<input type="url" name="src" placeholder="https://…" defaultValue={l.src||''} maxLength={720} required/></label><Hint>O OBS carrega a imagem desse endereço. Use um link público, sem senha, e confira se você tem direito de usar a arte.</Hint><button>Aplicar imagem</button></form>}
        </details>
        <details open><summary>Tipografia e cores</summary>
          <Hint>Define como os textos e traços aparecem na transmissão. Prefira contraste alto para leitura rápida.</Hint>
          {(l.kind==='alert'||l.kind==='title')&&<>
            <label>Fonte<select value={l.typeface} onChange={e=>update(sel,{typeface:e.target.value as TypefaceId})}>{typefaces.map(font=><option key={font.id} value={font.id}>{font.name}</option>)}</select></label>
            <Hint>{fontSpec(l.typeface).note}.</Hint>
            <label>Escala do texto <span className="output">{l.textScale}%</span><input type="range" min="50" max="160" value={l.textScale} onChange={e=>update(sel,{textScale:+e.target.value})}/></label>
            <Hint>Aumenta ou reduz só os caracteres, sem mover a moldura inteira.</Hint>
          </>}
          {l.kind!=='image'&&<div className="pair"><label>Cor do desenho<input type="color" value={l.color} onChange={e=>update(sel,{color:e.target.value})}/></label>{(l.kind==='alert'||l.kind==='title')&&<label>Cor do texto<input type="color" value={l.ink} onChange={e=>update(sel,{ink:e.target.value})}/></label>}</div>}
          <div className="paletteRow" aria-label="Paletas rápidas">{palettes.map(palette=><button key={palette.name} type="button" title={palette.name} aria-label={'Aplicar paleta '+palette.name} style={{background:palette.color}} onClick={()=>update(sel,{color:palette.color,ink:palette.ink,panel:palette.panel})}/>)}</div>
          <Hint>Paletas rápidas mudam as cores principais da camada. Os seletores abaixo continuam livres para qualquer cor.</Hint>
          {l.kind==='alert'&&<label>Cor do painel<input type="color" value={l.panel} onChange={e=>update(sel,{panel:e.target.value})}/></label>}
          {l.kind==='alert'&&<label>Opacidade do painel <span className="output">{l.panelOpacity}%</span><input type="range" min="0" max="100" value={l.panelOpacity} onChange={e=>update(sel,{panelOpacity:+e.target.value})}/></label>}
          {(l.kind==='alert'||l.kind==='title')&&<label>Contorno do texto <span className="output">{l.outline}%</span><input type="range" min="0" max="100" value={l.outline} onChange={e=>update(sel,{outline:+e.target.value})}/></label>}
          {(l.kind==='alert'||l.kind==='title')&&<Hint>O contorno escurece as bordas das letras para manter a leitura sobre gameplay claro.</Hint>}
          {l.kind!=='image'&&<label>Brilho <span className="output">{l.glow}%</span><input type="range" min="0" max="100" value={l.glow} onChange={e=>update(sel,{glow:+e.target.value})}/></label>}
          {l.kind!=='image'&&<Hint>O brilho cria uma névoa colorida ao redor do texto e dos traços. Use valores baixos para não estourar a imagem.</Hint>}
        </details>
        <details open><summary>Posição e forma</summary>
          <Hint>Você também pode arrastar a camada diretamente na prévia. Os números servem para ajuste fino.</Hint>
          <label>Tamanho <span className="output">{Math.round(l.scale*100)}%</span><input type="range" min="35" max="200" value={Math.round(l.scale*100)} onChange={e=>update(sel,{scale:+e.target.value/100})}/></label>
          <label>Rotação <span className="output">{l.rotation}°</span><input type="range" min="-180" max="180" value={l.rotation} onChange={e=>update(sel,{rotation:+e.target.value})}/></label>
          <label>Opacidade <span className="output">{l.opacity}%</span><input type="range" min="0" max="100" value={l.opacity} onChange={e=>update(sel,{opacity:+e.target.value})}/></label>
          <div className="pair">{(['x','y'] as const).map((axis,i)=><label key={axis}>Posição {axis.toUpperCase()}<input type="number" min="0" max={Math.floor((i?540:960)-sizes[l.kind][i]*l.scale)} value={l[axis]} onChange={e=>update(sel,{[axis]:+e.target.value})}/></label>)}</div>
          <Hint>X mede a distância da esquerda; Y mede a distância do topo. A cena usa proporção 16:9.</Hint>
        </details>
        <details open><summary>Movimento e efeito</summary>
          <label>Efeito contínuo<select value={l.effect} onChange={e=>update(sel,{effect:e.target.value as Effect})}>{effects.map(effect=><option key={effect} value={effect}>{effectInfo[effect].name}</option>)}</select></label>
          <Hint>{effectInfo[l.effect].note}.</Hint>
          {l.kind==='alert'&&<>
            <label>Entrada do alerta<select value={l.entrance} onChange={e=>update(sel,{entrance:e.target.value as Entrance})}>{entrances.map(entrance=><option key={entrance} value={entrance}>{entranceInfo[entrance].name}</option>)}</select></label>
            <Hint>{entranceInfo[l.entrance].note}.</Hint>
            <label>Saída do alerta<select value={l.exit} onChange={e=>update(sel,{exit:e.target.value as Exit})}>{exits.map(exit=><option key={exit} value={exit}>{exitInfo[exit].name}</option>)}</select></label>
            <Hint>{exitInfo[l.exit].note}.</Hint>
            <label>Velocidade da animação <span className="output">{l.motionMs} ms</span><input type="range" min="150" max="800" step="10" value={l.motionMs} onChange={e=>update(sel,{motionMs:+e.target.value})}/></label>
            <Hint>Valores menores fazem o alerta entrar e sair mais rápido; valores maiores deixam a movimentação mais suave e visível.</Hint>
          </>}
          {l.kind!=='alert'&&<Hint>Entrada e saída são exclusivas do alerta porque as outras camadas permanecem na tela.</Hint>}
        </details>
        <details><summary>Ordem e visibilidade</summary>
          <Hint>Camadas mais avançadas ficam por cima das outras quando há sobreposição.</Hint>
          <label className="check"><input type="checkbox" checked={l.display} onChange={e=>update(sel,{display:e.target.checked})}/>Visível na live</label>
          <div className="tools"><button onClick={()=>reorder(1)} disabled={l===scene.layers.at(-1)}>Avançar</button><button onClick={()=>reorder(-1)} disabled={l===scene.layers[0]}>Recuar</button><button onClick={()=>replace({...scene,layers:scene.layers.filter(a=>a.id!==sel)})}>Remover</button></div>
        </details>
      </>}
      <details open={!l||undefined}><summary>Configuração da cena</summary>
        <Hint>A configuração da cena vale para todos os alertas e camadas.</Hint>
        <label>Nome da cena<input maxLength={48} value={scene.name} onChange={e=>updateScene({name:e.target.value})}/></label>
        <label>Duração do alerta <span className="output">{scene.seconds} s</span><input type="range" min="2" max="20" value={scene.seconds} onChange={e=>updateScene({seconds:+e.target.value})}/></label>
        <Hint>É o tempo que cada apoio permanece visível antes da saída escolhida.</Hint>
        <button onClick={backup}>Exportar arquivo</button><label>Importar cena<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>24000)throw Error();replace(readScene(await file.text()));}catch{notify('Arquivo inválido. Escolha um JSON exportado pelo Estúdio.');}}}/></label>
        <Hint>O arquivo guarda a composição para backup ou para usar em outro navegador.</Hint>
      </details>
      <details open><summary>Som do alerta</summary>
        <Hint>É o efeito sonoro disparado quando um apoio entra. Ele não depende de arquivo externo, exceto no modo por link.</Hint>
        <label>Tipo de som<select value={scene.sound} onChange={e=>updateScene({sound:e.target.value as SoundName})}>{sounds.map(sound=><option key={sound} value={sound}>{soundInfo[sound].name}</option>)}</select></label>
        <Hint>{soundInfo[scene.sound].note}.</Hint>
        {scene.sound==='personalizado'&&<form onSubmit={e=>{e.preventDefault();applyAudioUrl('soundUrl',String(new FormData(e.currentTarget).get('src')||''));}}><label>Endereço do som<input type="url" name="src" placeholder="https://…" defaultValue={scene.soundUrl} maxLength={720}/></label><Hint>Use um arquivo curto em MP3, OGG ou WAV, publicado em HTTPS. Deixe vazio e aplique para remover.</Hint><button>Aplicar som</button></form>}
        <label>Volume do som <span className="output">{scene.soundVolume}%</span><input type="range" min="0" max="100" value={scene.soundVolume} onChange={e=>updateScene({soundVolume:+e.target.value})}/></label>
        <Hint>Controla somente o efeito do alerta. A música e a voz têm volumes separados.</Hint>
        <button onClick={()=>playAlertSound(scene)} disabled={scene.sound==='nenhum'}>Testar som</button>
      </details>
      <details open><summary>Leitura por voz</summary>
        <Hint>Usa as vozes instaladas no navegador ou no OBS para ler o apoio em português.</Hint>
        <label>Leitura<select value={scene.voice} onChange={e=>updateScene({voice:e.target.value as VoiceMode})}>{voiceModes.map(mode=><option key={mode} value={mode}>{voiceInfo[mode].name}</option>)}</select></label>
        <Hint>{voiceInfo[scene.voice].note}. A disponibilidade da voz depende do sistema onde o OBS estiver rodando.</Hint>
        <label>Volume da voz <span className="output">{scene.voiceVolume}%</span><input type="range" min="0" max="100" value={scene.voiceVolume} onChange={e=>updateScene({voiceVolume:+e.target.value})}/></label>
        <label>Velocidade da voz <span className="output">{scene.voiceRate}%</span><input type="range" min="50" max="200" value={scene.voiceRate} onChange={e=>updateScene({voiceRate:+e.target.value})}/></label>
        <Hint>Controla o ritmo da leitura. 100% é o ritmo normal.</Hint>
        <label>Tom da voz <span className="output">{scene.voicePitch}%</span><input type="range" min="0" max="200" value={scene.voicePitch} onChange={e=>updateScene({voicePitch:+e.target.value})}/></label>
        <Hint>Controla se a leitura fica mais grave ou mais aguda. Algumas vozes do sistema ignoram o tom.</Hint>
        <button onClick={()=>speakSupport(scene,example)} disabled={scene.voice==='desligada'}>Testar voz</button>
      </details>
      <details open><summary>Música de fundo</summary>
        <Hint>A música fica em loop enquanto a fonte do OBS está aberta. Use volume baixo para não competir com a live.</Hint>
        <label>Música<select value={scene.music} onChange={e=>updateScene({music:e.target.value as MusicMode})}>{musicModes.map(mode=><option key={mode} value={mode}>{musicInfo[mode].name}</option>)}</select></label>
        <Hint>{musicInfo[scene.music].note}. Para música por link, use somente áudio que você tem direito de transmitir.</Hint>
        {scene.music==='personalizada'&&<form onSubmit={e=>{e.preventDefault();applyAudioUrl('musicUrl',String(new FormData(e.currentTarget).get('src')||''));}}><label>Endereço da música<input type="url" name="src" placeholder="https://…" defaultValue={scene.musicUrl} maxLength={720}/></label><Hint>O arquivo precisa ser público em HTTPS. O carregamento depende do servidor onde ele está hospedado.</Hint><button>Aplicar música</button></form>}
        <label>Volume da música <span className="output">{scene.musicVolume}%</span><input type="range" min="0" max="100" value={scene.musicVolume} onChange={e=>updateScene({musicVolume:+e.target.value})}/></label>
        <button onClick={toggleMusicPreview} disabled={scene.music==='nenhuma'}>{musicPlaying?'Parar teste de música':'Testar música'}</button>
      </details>
    </aside></div>
    <footer><span>{saved}</span><span role="status">{note}</span>{undo.current&&<button onClick={()=>{const old=undo.current!;undo.current=null;setScene(old);select(old.layers.at(-1)?.id??'');notify('Composição anterior restaurada.');}}>Restaurar composição anterior</button>}</footer>
    <dialog ref={dialog}><h2>Levar a cena ao OBS</h2><p>{busy?'Preparando a fonte…':obs}</p>{output&&<><p>Adicione uma fonte de navegador de 1920 × 1080 e cole o link. Depois de editar a cena, gere um novo link. Para controlar o volume no OBS, ative a opção de áudio da fonte de navegador.</p><label>URL da fonte<input readOnly value={output} onFocus={e=>e.target.select()}/></label>
      <div className="tools"><button className="send" onClick={async()=>{try{await navigator.clipboard.writeText(output);setObs('Link copiado. Cole na fonte de navegador do OBS.');}catch{setObs('Selecione o endereço e copie manualmente.');}}}>Copiar link</button><a href={output} target="_blank" rel="noreferrer">Abrir fonte</a></div></>}
      <button onClick={()=>dialog.current?.close()}>Voltar ao estúdio</button></dialog>
  </main>;
}
