// One switch for the whole street. Everything is made in the browser.
let ac = null, out = null, on = false;
export const sound = {
  get on() { return on; },
  toggle() {
    on = !on;
    if (on && !ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) { on = false; return on; } ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .5; out.connect(g).connect(ac.destination); }
    if (ac) (on ? ac.resume() : ac.suspend()).catch(() => { on = false; });
    return on;
  },
  wake() { if (on && ac && ac.state !== 'running') ac.resume().catch(() => {}); }, // phones pause sound after calls and app switches
  // A soft struck note, like a small marimba.
  note(freq, { gain = .3, len = 1.1, delay = 0 } = {}) {
    if (!on) return; const t = ac.currentTime + delay;
    for (const [k, g, l] of [[1, 1, len], [3.93, .22, len * .3]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = freq * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(gain * g, t + .006); a.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(a).connect(out); o.start(t); o.stop(t + l + .05); }
  },
  // A short breath of air for wings and shutters.
  air({ gain = .12, len = .5, freq = 1400 } = {}) {
    if (!on) return; const n = Math.ceil(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * (.5 + .5 * Math.sin(i / ac.sampleRate * 2 * Math.PI * 17));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = gain; s.connect(f).connect(g).connect(out); s.start();
  },
};
export const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
