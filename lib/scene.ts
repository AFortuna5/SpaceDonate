export const kinds = ['alert', 'title', 'camera', 'seal', 'image'] as const;
export type Kind = typeof kinds[number];
export const forms = ['anel', 'pulso', 'eclipse'] as const;
export type Form = typeof forms[number];
export const labels: Record<Kind, string> = { alert: 'Alerta de apoio', title: 'Texto', camera: 'Moldura de câmera', seal: 'Emblema', image: 'Arte do canal' };
export type Layer = { id: string; kind: Kind; form: Form; text: string; src?: string; x: number; y: number; scale: number; color: string; ink: string; opacity: number; display: boolean; font: 'display' | 'body'; };
export type Scene = { version: 1; name: string; seconds: number; layers: Layer[] };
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
  return { id, kind, form, text, x:48,y:48,scale:1,color:'#C4B5FD',ink:'#F2EDFF',opacity:100,display:true,font:'display' };
}
function preset(name:string, form:Form, entries: [Kind,Partial<Layer>][]):Scene {
  return {version:1,name,seconds:7,layers:entries.map(([k,v],i)=>contain({...layer(k,`layer-${i}`,form),...v}))};
}
export const presets = [
  preset('Periélio','anel', [['camera',{x:704,y:380}],['title',{x:43,y:30,text:'No ar'}],['alert',{x:38,y:420}]]),
  preset('Rádio lunar','pulso', [['seal',{x:840,y:32,color:'#AAE2CF'}],['alert',{x:42,y:34,color:'#AAE2CF',font:'body',text:'Mensagem recebida'}],['title',{x:42,y:456,font:'body',text:'Frequência aberta'}]]),
  preset('Ocultação','eclipse', [['camera',{x:35,y:37,scale:1.2,color:'#E8A8C8'}],['alert',{x:575,y:415,color:'#E8A8C8',text:'Apoio recebido'}]]),
  preset('Cena vazia','anel',[]),
];
export const example = {name:'Lua',amount:2500,message:'Um salve pra quem ficou até o fim!'};
export type Support = typeof example;
const bounded = (n:unknown,lo:number,hi:number) => typeof n === 'number' && Number.isFinite(n) && n>=lo && n<=hi;
const hex = (s:unknown) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
export function readScene(text:string):Scene {
  if (text.length>16000) throw Error('Cena muito grande.');
  const s=JSON.parse(text);
  if(s?.version!==1 || typeof s.name!=='string' || s.name.length>48 || !bounded(s.seconds,2,20) || !Array.isArray(s.layers) || s.layers.length>12) throw Error('Cena inválida.');
  const ids=new Set();
  const layers=s.layers.map((l:Layer)=>{
    if(!l || !kinds.includes(l.kind) || !forms.includes(l.form) || !/^[a-z0-9-]{1,40}$/i.test(l.id) || ids.has(l.id) || !hex(l.color) || !hex(l.ink) || typeof l.text!=='string' || l.text.length>64 || !bounded(l.x,0,960) || !bounded(l.y,0,540) || !bounded(l.scale,.35,2) || !bounded(l.opacity,0,100) || typeof l.display!=='boolean' || !['body','display'].includes(l.font)) throw Error('Camada inválida.');
    if(l.src!==undefined && (typeof l.src!=='string'||(l.src!==''&&!publicImage(l.src)))) throw Error('Endereço de imagem inválido.');
    ids.add(l.id);return contain(l);
  });
  return {version:1,name:s.name,seconds:s.seconds,layers};
}
export function encodeScene(s:Scene) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function decodeScene(s:string) {
  if(s.length>22000) throw Error('Link inválido.');
  return readScene(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
}
