// Original score, synthesized live in the browser.
// If a file named song.mp3 sits next to index.html, it plays that instead.
(function () {
  const N = (n) => {
    const m = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
    const [, p, o] = n.match(/^([A-G]b?)(\d)$/);
    return 440 * Math.pow(2, (m[p] + (+o + 1) * 12 - 69) / 12);
  };

  // 8-bar progression in F major (original)
  const CHORDS = [
    ["F2", ["F3", "A3", "C4"]],
    ["E2", ["E3", "G3", "C4"]],
    ["D2", ["D3", "F3", "A3"]],
    ["Bb1", ["Bb2", "D3", "F3"]],
    ["A1", ["A2", "C3", "F3"]],
    ["G1", ["G2", "Bb2", "F3"]],
    ["C2", ["C3", "E3", "G3"]],
    ["C2", ["Bb2", "E3", "G3"]],
  ];
  const MELODY = [
    [["C5", 1], ["A4", 0.5], ["C5", 0.5], ["F5", 1.5], ["E5", 0.5]],
    [["D5", 1], ["C5", 1], ["G4", 2]],
    [["F5", 1], ["E5", 0.5], ["D5", 0.5], ["A4", 1.5], ["C5", 0.5]],
    [["D5", 1], ["C5", 1], ["Bb4", 1], ["A4", 1]],
    [["C5", 1], ["A4", 0.5], ["C5", 0.5], ["A5", 1.5], ["G5", 0.5]],
    [["F5", 1], ["D5", 1], ["Bb4", 1], ["D5", 1]],
    [["E5", 1.5], ["F5", 0.5], ["G5", 1], ["E5", 1]],
    [["F5", 3], [null, 1]],
  ];

  let ctx, master, wet, dry, timer, nextBar = 0, barIdx = 0, playing = false, intensity = 0, audioEl = null, muted = false;
  const BPM = 72, BEAT = 60 / BPM;

  function impulse(sec) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return b;
  }

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    const rev = ctx.createConvolver(); rev.buffer = impulse(3.4);
    wet = ctx.createGain(); wet.gain.value = 0.55;
    dry = ctx.createGain(); dry.gain.value = 0.8;
    rev.connect(wet); wet.connect(master); dry.connect(master);
    dry.rev = rev;
  }
  const out = (node) => { node.connect(dry); node.connect(dry.rev); };

  function piano(freq, t, dur, vel) {
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 2600 + vel * 1800;
    [1, 2, 3].forEach((h, i) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = i ? "sine" : "triangle"; o.frequency.value = freq * h;
      og.gain.value = [1, 0.28, 0.08][i];
      o.connect(og); og.connect(f); o.start(t); o.stop(t + dur + 2.5);
    });
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel * 0.22, t + 0.008);
    g.gain.exponentialRampToValueAtTime(vel * 0.07, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 2.2);
    f.connect(g); out(g);
  }

  function strings(freqs, t, dur, vel) {
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 900 + intensity * 1400; f.Q.value = 0.4;
    freqs.forEach((fr) => [-7, 0, 6].forEach((det) => {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr; o.detune.value = det;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 4.8; lg.gain.value = 4;
      lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(t + dur + 1.6);
      o.connect(f); o.start(t); o.stop(t + dur + 1.6);
    }));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel * 0.025, t + dur * 0.45);
    g.gain.linearRampToValueAtTime(0, t + dur + 1.5);
    f.connect(g); out(g);
  }

  function bar(t, i) {
    const [bass, chord] = CHORDS[i];
    const big = intensity;
    // left hand arpeggio (eighths)
    const arp = [chord[0], chord[1], chord[2], chord[1]];
    for (let k = 0; k < 8; k++) {
      const n = k === 0 ? bass : arp[k % 4];
      piano(N(n), t + k * BEAT / 2, BEAT * 0.9, k === 0 ? 0.55 : 0.28);
    }
    // strings pad
    strings(chord.map((n) => N(n) * 2), t, BEAT * 4, 0.6 + big * 0.9);
    if (big > 0.5) strings([N(bass)], t, BEAT * 4, 1.2);
    // melody
    let beat = 0;
    MELODY[i].forEach(([n, d]) => {
      if (n) {
        piano(N(n), t + beat * BEAT, d * BEAT, 0.62 + big * 0.2);
        if (big > 0.5) strings([N(n)], t + beat * BEAT, d * BEAT * 0.95, 1.1);
      }
      beat += d;
    });
  }

  function schedule() {
    while (nextBar < ctx.currentTime + 0.6) {
      bar(nextBar, barIdx);
      nextBar += BEAT * 4; barIdx = (barIdx + 1) % 8;
    }
  }

  async function hasMp3() {
    try { const r = await fetch("song.mp3", { method: "HEAD" }); return r.ok && /audio/.test(r.headers.get("content-type") || ""); }
    catch { return false; }
  }

  window.Music = {
    async start() {
      if (playing) return;
      playing = true;
      if (await hasMp3()) {
        audioEl = new Audio("song.mp3"); audioEl.loop = true; audioEl.volume = 0.7;
        audioEl.muted = muted; audioEl.play().catch(() => {});
        return;
      }
      setup();
      if (ctx.state === "suspended") await ctx.resume();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 3);
      nextBar = ctx.currentTime + 0.15;
      timer = setInterval(schedule, 150); schedule();
    },
    setIntensity(v) {
      intensity = v;
      if (audioEl) audioEl.volume = 0.7 + v * 0.3;
      if (ctx) master.gain.linearRampToValueAtTime(muted ? 0 : 0.9 + v * 0.35, ctx.currentTime + 2);
    },
    toggleMute() {
      muted = !muted;
      if (audioEl) audioEl.muted = muted;
      if (ctx) master.gain.linearRampToValueAtTime(muted ? 0 : 0.9 + intensity * 0.35, ctx.currentTime + 0.4);
      return muted;
    },
    chime() {
      if (!ctx || muted) return;
      const t = ctx.currentTime + 0.02;
      ["C6", "E6", "G6", "C7"].forEach((n, i) => piano(N(n), t + i * 0.09, 0.4, 0.35));
    },
  };
})();
