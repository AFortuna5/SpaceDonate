export const kinds = ['alert', 'title', 'camera', 'seal', 'image'] as const;
export type Kind = typeof kinds[number];
export const forms = ['anel', 'pulso', 'eclipse'] as const;
export type Form = typeof forms[number];
export const labels: Record<Kind, string> = { alert: 'Alerta de apoio', title: 'Texto', camera: 'Moldura de câmera', seal: 'Emblema', image: 'Arte do canal' };

export const typefaces = [
  { id:'michroma', name:'Michroma', family:"'Michroma', sans-serif", note:'larga e espacial; boa para nomes e chamadas curtas' },
  { id:'chakra', name:'Chakra Petch', family:"'Chakra Petch', sans-serif", note:'técnica e legível; boa para mensagens e dados' },
  { id:'audiowide', name:'Audiowide', family:"'Audiowide', sans-serif", note:'arredondada e retrô-futurista; use em textos curtos' },
  { id:'zen-dots', name:'Zen Dots', family:"'Zen Dots', sans-serif", note:'geométrica e leve; funciona melhor em palavras grandes' },
  { id:'space-mono', name:'Space Mono', family:"'Space Mono', monospace", note:'aparência de terminal; útil para uma transmissão mais técnica' },
  { id:'monoton', name:'Monoton', family:"'Monoton', display", note:'neon retrô; apenas para títulos curtos' },
] as const;
export type TypefaceId = typeof typefaces[number]['id'];
export const fontSpec = (id: TypefaceId) => typefaces.find(font => font.id === id) ?? typefaces[0];

export const effects = ['nenhum','orbita','pulso','cometa','scanlines','glitch'] as const;
export type Effect = typeof effects[number];
export const effectInfo: Record<Effect,{name:string;note:string}> = {
  nenhum: { name:'Nenhum', note:'mantém a camada parada; ideal para texto importante' },
  orbita: { name:'Órbita', note:'um pequeno satélite circula ao redor da camada' },
  pulso: { name:'Pulso', note:'a camada respira suavemente, como um sinal ativo' },
  cometa: { name:'Cometa', note:'um rastro luminoso atravessa a camada de tempos em tempos' },
  scanlines: { name:'Linhas de varredura', note:'linhas finas e uma varredura vertical criam aparência de transmissão' },
  glitch: { name:'Falha de sinal', note:'pequenos deslocamentos simulam interferência; use com moderação' },
};
export const entrances = ['subir','lateral','expandir','eclipse','nenhuma'] as const;
export type Entrance = typeof entrances[number];
export const entranceInfo: Record<Entrance,{name:string;note:string}> = {
  subir: { name:'Subir', note:'o alerta entra de baixo e para rapidamente' },
  lateral: { name:'Entrar pela lateral', note:'o alerta desliza da esquerda para o lugar final' },
  expandir: { name:'Expandir', note:'o alerta cresce de 94% até o tamanho final' },
  eclipse: { name:'Eclipse', note:'o conteúdo é revelado da esquerda para a direita' },
  nenhuma: { name:'Sem entrada', note:'o alerta aparece imediatamente' },
};
export const exits = ['desvanecer','subir','lateral','nenhuma'] as const;
export type Exit = typeof exits[number];
export const exitInfo: Record<Exit,{name:string;note:string}> = {
  desvanecer: { name:'Desvanecer', note:'o alerta some gradualmente, sem mudar de lugar' },
  subir: { name:'Sair para cima', note:'o alerta sai pela direção oposta à entrada vertical' },
  lateral: { name:'Sair pela lateral', note:'o alerta volta para a esquerda' },
  nenhuma: { name:'Saída imediata', note:'o alerta desaparece ao fim da duração' },
};

export const sounds = ['nenhum','orbital','radar','sino','meteorito','console','personalizado'] as const;
export type SoundName = typeof sounds[number];
export const soundInfo: Record<SoundName,{name:string;note:string}> = {
  nenhum: { name:'Nenhum som', note:'o alerta fica silencioso' },
  orbital: { name:'Assinatura orbital', note:'três tons ascendentes gerados no navegador' },
  radar: { name:'Radar', note:'um ping curto, discreto e agudo' },
  sino: { name:'Sino espacial', note:'uma ressonância suave com harmônicos' },
  meteorito: { name:'Meteorito', note:'um varrido descendente, como algo cruzando a atmosfera' },
  console: { name:'Console', note:'bleeps digitais curtos, com cara de equipamento' },
  personalizado: { name:'Som por link', note:'toca um arquivo de áudio HTTPS público quando o alerta entra' },
};
export const voiceModes = ['desligada','mensagem','resumo'] as const;
export type VoiceMode = typeof voiceModes[number];
export const voiceInfo: Record<VoiceMode,{name:string;note:string}> = {
  desligada: { name:'Voz desligada', note:'nenhuma mensagem é lida em voz alta' },
  mensagem: { name:'Ler apoio completo', note:'lê nome, valor e a mensagem do apoiador' },
  resumo: { name:'Ler apenas nome e valor', note:'informa quem apoiou e quanto, sem ler a mensagem' },
};
export const musicModes = ['nenhuma','cosmos','pulso','personalizada'] as const;
export type MusicMode = typeof musicModes[number];
export const musicInfo: Record<MusicMode,{name:string;note:string}> = {
  nenhuma: { name:'Sem música', note:'a fonte do OBS fica silenciosa entre os alertas' },
  cosmos: { name:'Fundo cosmos', note:'um acorde contínuo e grave gerado no navegador' },
  pulso: { name:'Pulso lento', note:'batidas graves espaçadas para uma atmosfera mais rítmica' },
  personalizada: { name:'Música por link', note:'toca um arquivo de áudio HTTPS público em loop' },
};

export type Layer = {
  id: string; kind: Kind; form: Form; text: string; src?: string;
  x: number; y: number; scale: number; rotation: number;
  color: string; ink: string; panel: string; opacity: number;
  display: boolean; typeface: TypefaceId; textScale: number; glow: number; outline: number; panelOpacity: number; motionMs: number;
  effect: Effect; entrance: Entrance; exit: Exit; font?: 'display' | 'body';
};
export type Scene = {
  version: 1; name: string; seconds: number; layers: Layer[];
  sound: SoundName; soundUrl: string; soundVolume: number;
  voice: VoiceMode; voiceVolume: number; voiceRate: number; voicePitch: number;
  music: MusicMode; musicUrl: string; musicVolume: number;
};
export const sizes: Record<Kind, [number,number]> = { alert: [352,84], title:[290,42], camera:[222,125], seal:[86,86], image:[224,126] };
export function publicImage(value:string) {
  if(value.length>720)return false;
  try {const u=new URL(value);return u.protocol==='https:' && !u.username && !u.password;}catch{return false;}
}
export const limit = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export function contain(l: Layer): Layer {
  return {...l, x: limit(Math.round(l.x),0,Math.floor(960-sizes[l.kind][0]*l.scale)), y: limit(Math.round(l.y),0,Math.floor(540-sizes[l.kind][1]*l.scale))};
}
export function layer(kind: Kind, id: string, form: Form = 'anel'): Layer {
  const text = {alert:'Valeu pelo apoio!',title:'Meu canal',camera:'',seal:'',image:''}[kind];
  return { id, kind, form, text, x:48,y:48,scale:1,rotation:0,color:'#C4B5FD',ink:'#F2EDFF',panel:'#191223',opacity:100,display:true,typeface:'michroma',textScale:100,glow:0,outline:0,panelOpacity:88,motionMs:280,effect:'nenhum',entrance:'subir',exit:'desvanecer' };
}
const audioDefaults = {
  sound: 'nenhum' as SoundName, soundUrl: '', soundVolume: 70,
  voice: 'desligada' as VoiceMode, voiceVolume: 80, voiceRate: 100, voicePitch: 100,
  music: 'nenhuma' as MusicMode, musicUrl: '', musicVolume: 35,
};
function preset(name:string, form:Form, entries: [Kind,Partial<Layer>][]):Scene {
  return {version:1,name,seconds:7,...audioDefaults,layers:entries.map(([k,v],i)=>contain({...layer(k,`layer-${i}`,form),...v}))};
}
export const presets = [
  preset('Periélio','anel', [['camera',{x:704,y:380}],['title',{x:43,y:30,text:'No ar'}],['alert',{x:38,y:420,entrance:'lateral'}]]),
  preset('Rádio lunar','pulso', [['seal',{x:840,y:32,color:'#AAE2CF'}],['alert',{x:42,y:34,color:'#AAE2CF',panel:'#112323',font:'body',typeface:'chakra',effect:'scanlines',text:'Mensagem recebida'}],['title',{x:42,y:456,font:'body',typeface:'chakra',text:'Frequência aberta'}]]),
  preset('Ocultação','eclipse', [['camera',{x:35,y:37,scale:1.2,color:'#E8A8C8'}],['alert',{x:575,y:415,color:'#E8A8C8',panel:'#281728',entrance:'eclipse',exit:'desvanecer',text:'Apoio recebido'}]]),
  preset('Cena vazia','anel',[]),
];
export const example = {name:'Lua',amount:2500,message:'Um salve pra quem ficou até o fim!'};
export type Support = typeof example;
const bounded = (n:unknown,lo:number,hi:number) => typeof n === 'number' && Number.isFinite(n) && n>=lo && n<=hi;
const hex = (s:unknown) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
const oneOf = (value:unknown, list:readonly string[]) => typeof value === 'string' && list.includes(value);
function normalizeLayer(input:any):Layer {
  if(!input || !oneOf(input.kind,kinds) || !oneOf(input.form,forms) || typeof input.id !== 'string') throw Error('Camada inválida.');
  const base = layer(input.kind,input.id,input.form);
  const legacyTypeface = input.font === 'body' ? 'chakra' : 'michroma';
  const merged = { ...base, ...input, typeface: input.typeface ?? legacyTypeface, panel: input.panel ?? base.panel };
  const l = merged as Layer;
  if(!/^[a-z0-9-]{1,40}$/i.test(l.id) || typeof l.text!=='string' || l.text.length>64 || !hex(l.color) || !hex(l.ink) || !hex(l.panel) ||
    !bounded(l.x,0,960) || !bounded(l.y,0,540) || !bounded(l.scale,.35,2) || !bounded(l.rotation,-180,180) || !bounded(l.opacity,0,100) ||
    !bounded(l.textScale,50,160) || !bounded(l.glow,0,100) || !bounded(l.outline,0,100) || !bounded(l.panelOpacity,0,100) || !bounded(l.motionMs,150,800) || typeof l.display!=='boolean' ||
    !oneOf(l.typeface,typefaces.map(f=>f.id)) || !oneOf(l.effect,effects) || !oneOf(l.entrance,entrances) || !oneOf(l.exit,exits)) throw Error('Camada inválida.');
  if(l.src!==undefined && (typeof l.src!=='string'||(l.src!==''&&!publicImage(l.src)))) throw Error('Endereço de imagem inválido.');
  return contain(l);
}
export function readScene(text:string):Scene {
  if (text.length>24000) throw Error('Cena muito grande.');
  const s=JSON.parse(text);
  if(s?.version!==1 || typeof s.name!=='string' || s.name.length>48 || !bounded(s.seconds,2,20) || !Array.isArray(s.layers) || s.layers.length>12) throw Error('Cena inválida.');
  const ids=new Set<string>();
  const layers=s.layers.map((input:any)=>{
    const l=normalizeLayer(input);
    if(ids.has(l.id)) throw Error('Camada inválida.');
    ids.add(l.id);return l;
  });
  const merged={...audioDefaults,...s,layers};
  if(!oneOf(merged.sound,sounds) || !oneOf(merged.voice,voiceModes) || !oneOf(merged.music,musicModes) ||
    !bounded(merged.soundVolume,0,100) || !bounded(merged.voiceVolume,0,100) || !bounded(merged.voiceRate,50,200) || !bounded(merged.voicePitch,0,200) || !bounded(merged.musicVolume,0,100) ||
    typeof merged.soundUrl!=='string' || typeof merged.musicUrl!=='string' ||
    (merged.soundUrl!==''&&!publicImage(merged.soundUrl)) || (merged.musicUrl!==''&&!publicImage(merged.musicUrl))) throw Error('Cena inválida.');
  return {version:1,name:s.name,seconds:s.seconds,layers,sound:merged.sound,soundUrl:merged.soundUrl,soundVolume:merged.soundVolume,voice:merged.voice,voiceVolume:merged.voiceVolume,voiceRate:merged.voiceRate,voicePitch:merged.voicePitch,music:merged.music,musicUrl:merged.musicUrl,musicVolume:merged.musicVolume};
}
export function encodeScene(s:Scene) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function decodeScene(s:string) {
  if(s.length>32000) throw Error('Link inválido.');
  return readScene(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
}
