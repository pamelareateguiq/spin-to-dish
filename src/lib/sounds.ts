let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Must be called from a user gesture so mobile browsers unlock audio. */
export function unlockAudio() {
  audio();
}

function blip(
  freq: number,
  duration: number,
  type: OscillatorType,
  gain: number,
  startAt = 0,
) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + startAt;
  const osc = ac.createOscillator();
  const vol = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(vol).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function playTick() {
  blip(1100 + Math.random() * 250, 0.035, "square", 0.05);
}

export function playDing() {
  blip(1320, 0.28, "sine", 0.18);
  blip(1980, 0.22, "sine", 0.08, 0.02);
}

export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => blip(f, i === notes.length - 1 ? 0.45 : 0.16, "triangle", 0.14, i * 0.1));
}
