// audio.js — tiny original sounds, synthesized with WebAudio, no files.
// A soft pluck for planting, a patter for watering, a chime for harvest,
// a low thud for the frost. M toggles mute. Nothing is fetched.
export function newAudio() {
  return { ctx: null, muted: false };
}

function ensure(audio) {
  if (!audio.ctx) {
    try {
      audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type, gain, when = 0) {
  const ctx = ensure(audio);
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  plant(audio) { tone(audio, 330, 0.18, 'triangle', 0.12); tone(audio, 495, 0.22, 'triangle', 0.08, 0.06); },
  water(audio) { for (let i = 0; i < 5; i++) tone(audio, 900 - i * 120, 0.08, 'sine', 0.05, i * 0.05); },
  harvest(audio) { tone(audio, 523, 0.15, 'sine', 0.12); tone(audio, 659, 0.15, 'sine', 0.12, 0.08); tone(audio, 784, 0.25, 'sine', 0.12, 0.16); },
  weed(audio) { tone(audio, 180, 0.12, 'square', 0.05); },
  pest(audio) { tone(audio, 220, 0.1, 'square', 0.06); tone(audio, 160, 0.12, 'square', 0.05, 0.07); },
  day(audio) { tone(audio, 392, 0.2, 'triangle', 0.09); tone(audio, 587, 0.28, 'triangle', 0.07, 0.1); },
  frost(audio) { tone(audio, 110, 0.6, 'sine', 0.14); tone(audio, 82, 0.8, 'sine', 0.1, 0.15); },
  error(audio) { tone(audio, 140, 0.15, 'square', 0.05); },
};
