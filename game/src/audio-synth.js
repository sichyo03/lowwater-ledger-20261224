// Tiny WebAudio synth: bell, splash, success. No audio files, no network.
let ctx = null;
function audio() {
  if (!ctx && typeof window !== 'undefined' && window.AudioContext) ctx = new window.AudioContext();
  return ctx;
}
export function ringBell() {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.frequency.value = 660; o.type = 'sine';
  g.gain.setValueAtTime(0.16, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 1.4);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 1.4);
}
export function splashStep() {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.frequency.setValueAtTime(220, a.currentTime);
  o.frequency.exponentialRampToValueAtTime(70, a.currentTime + 0.16);
  g.gain.setValueAtTime(0.05, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.16);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.16);
}
export function deliveryChime() { ringBell(); setTimeout(ringBell, 240); }
