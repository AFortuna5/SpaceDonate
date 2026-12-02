import type { Scene, Support } from './scene';

let sharedContext: AudioContext | null = null;
function audioContext() {
  if(!sharedContext) {
    const AudioCtor = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if(!AudioCtor) return null;
    sharedContext = new AudioCtor();
  }
  if(sharedContext.state === 'suspended') sharedContext.resume().catch(() => {});
  return sharedContext;
}
function tone(ctx: AudioContext, frequency: number, offset: number, duration: number, type: OscillatorType, gainValue: number) {
  const start = ctx.currentTime + offset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.04);
}
function sweep(ctx: AudioContext, from: number, to: number, duration: number, gainValue: number) {
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(Math.max(0.0002, gainValue), start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}
export function playAlertSound(scene: Scene) {
  const volume = Math.max(0, Math.min(1, scene.soundVolume / 100));
  if(!volume || scene.sound === 'nenhum') return;
  if(scene.sound === 'personalizado') {
    if(!scene.soundUrl) return;
    const audio = new Audio(scene.soundUrl);
    audio.volume = volume;
    audio.play().catch(() => {});
    return;
  }
  const ctx = audioContext();
  if(!ctx) return;
  const gain = 0.13 * volume;
  if(scene.sound === 'orbital') [220, 330, 440].forEach((frequency, i) => tone(ctx, frequency, i * 0.075, 0.34, 'sine', gain));
  if(scene.sound === 'radar') { tone(ctx, 880, 0, 0.2, 'sine', gain); tone(ctx, 880, 0.22, 0.16, 'sine', gain * 0.35); }
  if(scene.sound === 'sino') { tone(ctx, 520, 0, 0.85, 'triangle', gain); tone(ctx, 780, 0, 0.62, 'sine', gain * 0.45); tone(ctx, 1040, 0, 0.42, 'sine', gain * 0.22); }
  if(scene.sound === 'meteorito') sweep(ctx, 720, 110, 0.58, gain * 0.8);
  if(scene.sound === 'console') { tone(ctx, 1180, 0, 0.08, 'square', gain * 0.65); tone(ctx, 880, 0.105, 0.09, 'square', gain * 0.55); tone(ctx, 1320, 0.22, 0.12, 'square', gain * 0.5); }
}
export function speakSupport(scene: Scene, event: Support) {
  if(scene.voice === 'desligada' || !('speechSynthesis' in window)) return;
  const amount = (event.amount / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const text = scene.voice === 'mensagem' && event.message
    ? `${event.name} apoiou com ${amount} e disse: ${event.message}`
    : `${event.name} apoiou com ${amount}`;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.volume = Math.max(0, Math.min(1, scene.voiceVolume / 100));
  utterance.rate = Math.max(.5, Math.min(2, scene.voiceRate / 100));
  utterance.pitch = Math.max(0, Math.min(2, scene.voicePitch / 100));
  const voice = speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('pt'));
  if(voice) utterance.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}
function continuousTone(ctx: AudioContext, frequency: number, gainValue: number, type: OscillatorType = 'sine') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = gainValue;
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  return () => { try { osc.stop(); } catch {} osc.disconnect(); gain.disconnect(); };
}
export function startMusic(scene: Scene) {
  const volume = Math.max(0, Math.min(1, scene.musicVolume / 100));
  if(!volume || scene.music === 'nenhuma') return () => {};
  if(scene.music === 'personalizada') {
    if(!scene.musicUrl) return () => {};
    const audio = new Audio(scene.musicUrl);
    audio.loop = true;
    audio.volume = volume;
    audio.play().catch(() => {});
    return () => { audio.pause(); audio.src = ''; };
  }
  const ctx = audioContext();
  if(!ctx) return () => {};
  const stops: Array<() => void> = [];
  if(scene.music === 'cosmos') {
    stops.push(continuousTone(ctx, 55, 0.028 * volume));
    stops.push(continuousTone(ctx, 82.41, 0.018 * volume));
    stops.push(continuousTone(ctx, 110, 0.012 * volume));
  }
  if(scene.music === 'pulso') {
    const beat = () => tone(ctx, 72, 0, 0.32, 'sine', 0.12 * volume);
    beat();
    const interval = window.setInterval(beat, 1600);
    stops.push(() => window.clearInterval(interval));
  }
  return () => stops.forEach(stop => stop());
}
