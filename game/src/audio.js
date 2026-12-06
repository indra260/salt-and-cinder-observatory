// audio.js — WebAudio oscillator sound effects, muted until the first click.
// One clear job: tiny synthesized cues, no audio files, no network.

let context = null;
let masterGain = null;

export function unlockAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
  masterGain = context.createGain();
  masterGain.gain.value = 0.16;
  masterGain.connect(context.destination);
}

function tone(freq, startOffset, duration, type, volume) {
  if (!context || !masterGain) return;
  const start = context.currentTime + startOffset;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume || 0.5, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function sweep(fromFreq, toFreq, duration, type, volume) {
  if (!context || !masterGain) return;
  const start = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(fromFreq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, toFreq), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume || 0.4, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

const CUES = {
  soft() { tone(520, 0, 0.12, 'sine', 0.25); },
  talk() { tone(340, 0, 0.1, 'triangle', 0.3); tone(430, 0.11, 0.12, 'triangle', 0.3); },
  pickup() { tone(660, 0, 0.12, 'triangle', 0.4); tone(880, 0.1, 0.18, 'triangle', 0.4); },
  unlock() { tone(220, 0, 0.09, 'square', 0.18); tone(330, 0.1, 0.09, 'square', 0.18); tone(554, 0.2, 0.24, 'triangle', 0.45); },
  locked() { tone(160, 0, 0.16, 'square', 0.2); tone(140, 0.14, 0.2, 'square', 0.2); },
  door() { sweep(180, 90, 0.35, 'triangle', 0.35); tone(90, 0.3, 0.15, 'sine', 0.4); },
  pour() { sweep(700, 240, 0.55, 'sine', 0.28); tone(180, 0.5, 0.2, 'sine', 0.3); },
  crank() {
    for (let i = 0; i < 5; i += 1) tone(240 + i * 40, i * 0.16, 0.1, 'square', 0.16);
    tone(660, 0.85, 0.3, 'triangle', 0.4);
  },
  bell() { tone(784, 0, 0.9, 'sine', 0.5); tone(1175, 0, 0.6, 'sine', 0.22); tone(784, 0.55, 0.9, 'sine', 0.4); },
  ignite() {
    sweep(300, 1200, 0.5, 'sawtooth', 0.12);
    tone(523, 0.35, 0.5, 'triangle', 0.4);
    tone(659, 0.5, 0.5, 'triangle', 0.4);
    tone(784, 0.65, 0.9, 'triangle', 0.45);
    tone(1047, 0.85, 1.2, 'sine', 0.4);
  },
  step() { tone(110, 0, 0.06, 'sine', 0.12); },
  verb() { tone(440, 0, 0.07, 'triangle', 0.22); },
};

// Every cue is optional colour: if audio never unlocks, play is unaffected.
export function playCue(name) {
  const cue = CUES[name];
  if (cue) cue();
}
