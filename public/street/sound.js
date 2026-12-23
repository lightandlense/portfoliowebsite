// One switch for the whole street. Everything is made in the browser.
let ac = null, out = null, bus = null, on = false;
const newBus = () => { bus = ac.createGain(); bus.connect(out); };
export const sound = {
  get on() { return on; },
  toggle() {
    on = !on;
    if (on && !ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) { on = false; return on; } ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .5; out.connect(g).connect(ac.destination); newBus(); }
    if (ac) (on ? ac.resume() : ac.suspend()).catch(() => { on = false; });
    return on;
  },
  wake() { if (on && ac && ac.state !== 'running') ac.resume().catch(() => {}); }, // phones pause sound after calls and app switches
  // Stops everything still playing or queued, for example when the visitor moves to another building.
  hush() { if (!ac) return; const old = bus; old.gain.setTargetAtTime(0, ac.currentTime, .04); setTimeout(() => old.disconnect(), 400); newBus(); },
  // A soft struck note, like a small marimba.
  note(freq, { gain = .3, len = 1.1, delay = 0 } = {}) {
    if (!on) return; const t = ac.currentTime + delay;
    for (const [k, g, l] of [[1, 1, len], [3.93, .22, len * .3]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = freq * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(gain * g, t + .006); a.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(a).connect(bus); o.start(t); o.stop(t + l + .05); }
  },
  // A filtered noise hit: knocks, claps, cardboard, static.
  hit({ freq = 1200, q = 1, len = .12, gain = .4, delay = 0, type = 'bandpass' } = {}) {
    if (!on) return; const n = Math.ceil(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain; s.connect(f).connect(g).connect(bus); s.start(ac.currentTime + delay);
  },
  // A tone that slides, for springs and whistles.
  slide(a, b, { len = .5, gain = .16, delay = 0, type = 'sine' } = {}) { if (!on) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .03); g.gain.setValueAtTime(gain, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02); },
  // A short breath of air for wings and shutters.
  air({ gain = .12, len = .5, freq = 1400 } = {}) {
    if (!on) return; const n = Math.ceil(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * (.5 + .5 * Math.sin(i / ac.sampleRate * 2 * Math.PI * 17));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = gain; s.connect(f).connect(g).connect(bus); s.start();
  },
};
export const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
