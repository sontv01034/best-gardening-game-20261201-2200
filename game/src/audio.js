// Sunpetal Hollow — tiny synthesised sounds (WebAudio oscillators, no audio
// files): a pop for planting, a splash for watering, a chime for harvest.

let audioContext = null;

function context() {
  if (!audioContext) {
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      audioContext = new Ctor();
    } catch {
      audioContext = null;
    }
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = context();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + when;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playSound(state, name) {
  if (!state || state.muted) return;
  try {
    if (name === 'plant') tone(520, 0.12, 'sine', 0.12);
    else if (name === 'water') { tone(300, 0.25, 'sine', 0.08); tone(210, 0.3, 'sine', 0.06, 0.08); }
    else if (name === 'harvest') { tone(660, 0.12, 'triangle', 0.12); tone(880, 0.18, 'triangle', 0.12, 0.09); }
    else if (name === 'buy') tone(740, 0.1, 'sine', 0.1);
    else if (name === 'clear') tone(180, 0.15, 'sawtooth', 0.05);
    else if (name === 'spray') tone(1200, 0.12, 'square', 0.04);
    else if (name === 'day') { tone(392, 0.15, 'sine', 0.1); tone(523, 0.2, 'sine', 0.1, 0.12); }
    else if (name === 'error') tone(140, 0.18, 'sawtooth', 0.07);
    else if (name === 'click') tone(600, 0.06, 'sine', 0.07);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}
