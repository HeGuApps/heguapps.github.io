/* HeGu Craft — "Tema do herói": música original em estilo 8 bits (Web Audio, sem arquivos). */
(function () {
  'use strict';
  const BPM = 140, BEAT = 60 / BPM;
  const N = {}; // nome -> frequência
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let o = 1; o <= 7; o++) names.forEach((n, i) => { N[n + o] = 440 * Math.pow(2, ((o + 1) * 12 + i - 69) / 12); });

  // ---------- composição original ----------
  const INTRO = [['G4', .5], ['G4', .5], ['G4', .5], ['C5', 1.5], ['R', 1],
    ['E5', .5], ['D5', .5], ['C5', .5], ['D5', 1.5], ['R', 1],
    ['E5', .5], ['F5', .5], ['G5', 1], ['E5', .5], ['C5', .5], ['D5', 1],
    ['G5', 3], ['R', 1]];
  const A = [['C5', 1], ['E5', .5], ['G5', .5], ['G5', 1], ['E5', 1],
    ['F5', .5], ['E5', .5], ['D5', .5], ['E5', .5], ['F5', 1], ['D5', 1],
    ['B4', 1], ['D5', .5], ['F5', .5], ['F5', 1], ['D5', 1],
    ['E5', .5], ['D5', .5], ['C5', .5], ['D5', .5], ['E5', 2],
    ['C5', 1], ['E5', .5], ['G5', .5], ['C6', 1], ['B5', .5], ['A5', .5],
    ['A5', 1], ['F5', .5], ['A5', .5], ['G5', 2],
    ['F5', .5], ['F5', .5], ['E5', .5], ['E5', .5], ['D5', .5], ['D5', .5], ['G4', 1],
    ['C5', 3], ['R', 1]];
  const B = [['A4', .5], ['C5', .5], ['E5', 1], ['E5', .5], ['D5', .5], ['C5', 1],
    ['F5', 1.5], ['E5', .5], ['D5', 2],
    ['G4', .5], ['B4', .5], ['D5', 1], ['D5', .5], ['C5', .5], ['B4', 1],
    ['E5', 1.5], ['D5', .5], ['C5', 2],
    ['F5', .5], ['G5', .5], ['A5', 1], ['G5', .5], ['F5', .5], ['E5', 1],
    ['D5', .5], ['E5', .5], ['F5', 1], ['E5', .5], ['D5', .5], ['C5', 1],
    ['D5', 1], ['G5', 1], ['F5', .5], ['E5', .5], ['D5', 1],
    ['G5', 2], ['G4', .5], ['A4', .5], ['B4', 1]];
  // acordes por compasso (4 tempos): [baixo, notas do arpejo]
  const CH = {
    C: ['C3', ['C4', 'E4', 'G4', 'C5']], F: ['F2', ['F4', 'A4', 'C5', 'F5']], G: ['G2', ['G4', 'B4', 'D5', 'G5']],
    Am: ['A2', ['A4', 'C5', 'E5', 'A5']], Dm: ['D3', ['D4', 'F4', 'A4', 'D5']], Em: ['E3', ['E4', 'G4', 'B4', 'E5']],
  };
  const INTRO_CH = ['C', 'G', 'F', 'G'];
  const A_CH = ['C', 'F', 'G', 'C', 'C', 'F', 'G', 'C'];
  const B_CH = ['Am', 'Dm', 'G', 'C', 'F', 'Dm', 'G', 'G'];

  // monta a sequência: intro (1x) + [A B A] em loop
  function build() {
    const ev = []; // {t (beats), dur, ch, f, v}
    let t = 0;
    function section(mel, chords, drums, fill) {
      let mt = t;
      mel.forEach(([n, d]) => { if (n !== 'R') ev.push({ t: mt, dur: d * 0.92, ch: 'lead', f: N[n] }); mt += d; });
      chords.forEach((c, bar) => {
        const [bass, arp] = CH[c]; const b0 = t + bar * 4;
        const fifth = N[bass] * 1.5;
        [N[bass], fifth, N[bass], fifth].forEach((f, i) => ev.push({ t: b0 + i, dur: 0.45, ch: 'bass', f }));
        for (let i = 0; i < 8; i++) ev.push({ t: b0 + i * 0.5, dur: 0.22, ch: 'arp', f: N[arp[i % 4]] });
        if (drums) {
          for (let i = 0; i < 4; i++) ev.push({ t: b0 + i, ch: i % 2 ? 'snare' : 'kick' });
          for (let i = 0; i < 8; i++) ev.push({ t: b0 + i * 0.5, ch: 'hat', v: i % 2 ? 0.5 : 1 });
          if (fill && bar === chords.length - 1) for (let i = 0; i < 4; i++) ev.push({ t: b0 + 2 + i * 0.5, ch: 'snare' });
        }
      });
      t += chords.length * 4;
    }
    section(INTRO, INTRO_CH, true, true);
    const loopStart = t;
    section(A, A_CH, true, false);
    section(B, B_CH, true, true);
    section(A, A_CH, true, true);
    return { ev: ev.sort((a, b) => a.t - b.t), loopStart, end: t };
  }

  let ctx = null, master = null, noiseBuf = null, timer = null, playing = false, sfxOut = null;
  let song = null, startTime = 0, idx = 0, loopN = 0;

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.16; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    song = build();
    return true;
  }
  // ondas quadradas com "duty" (timbre de videogame antigo)
  const waves = {};
  function pulse(duty) {
    if (waves[duty]) return waves[duty];
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return (waves[duty] = ctx.createPeriodicWave(re, im));
  }
  function tone(when, dur, f, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (type === 'tri') o.type = 'triangle'; else o.setPeriodicWave(pulse(type));
    o.frequency.value = f;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.005);
    g.gain.setValueAtTime(vol, when + Math.max(0.01, dur - 0.03));
    g.gain.linearRampToValueAtTime(0, when + dur);
    o.connect(g); g.connect(master); o.start(when); o.stop(when + dur + 0.02);
  }
  function noise(when, dur, vol, hp) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(when); s.stop(when + dur + 0.02);
  }
  function kick(when) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, when); o.frequency.exponentialRampToValueAtTime(40, when + 0.12);
    g.gain.setValueAtTime(0.9, when); g.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
    o.connect(g); g.connect(master); o.start(when); o.stop(when + 0.18);
  }
  function play(e, when) {
    const dur = (e.dur || 0.25) * BEAT;
    switch (e.ch) {
      case 'lead': tone(when, dur, e.f, 0.25, 0.32); break;
      case 'bass': tone(when, dur, e.f, 'tri', 0.55); break;
      case 'arp': tone(when, dur, e.f, 0.125, 0.07); break;
      case 'kick': kick(when); break;
      case 'snare': noise(when, 0.12, 0.35, 1500); break;
      case 'hat': noise(when, 0.04, 0.12 * (e.v || 1), 7000); break;
    }
  }
  function beatToTime(b) { return startTime + b * BEAT; }
  function tick() {
    if (!playing) return;
    const ahead = ctx.currentTime + 0.25;
    const body = song.end - song.loopStart;
    while (true) {
      if (idx >= song.ev.length) { idx = song.ev.findIndex(e => e.t >= song.loopStart); loopN++; }
      const e = song.ev[idx];
      const b = e.t + loopN * body;
      const when = beatToTime(b);
      if (when > ahead) break;
      if (when >= ctx.currentTime - 0.05) play(e, when);
      idx++;
    }
  }

  function start() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (playing) return;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0.16, ctx.currentTime);
    playing = true; idx = 0; loopN = 0; startTime = ctx.currentTime + 0.1;
    timer = setInterval(tick, 40); tick();
  }
  function stop() {
    playing = false; clearInterval(timer);
    if (master) { const g = master.gain; g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(g.value, ctx.currentTime); g.linearRampToValueAtTime(0, ctx.currentTime + 0.15); }
  }

  let enabled = true;
  try { enabled = localStorage.getItem('minigu_music') !== 'off'; } catch (e) { }
  const listeners = [];
  function set(on) {
    enabled = on;
    try { localStorage.setItem('minigu_music', on ? 'on' : 'off'); } catch (e) { }
    if (on) start(); else stop();
    listeners.forEach(f => f(on));
  }
  // o navegador só libera som após o primeiro toque
  const unlock = () => { if (enabled && !playing) start(); window.removeEventListener('pointerdown', unlock, true); };
  window.addEventListener('pointerdown', unlock, true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (enabled) ctx.resume(); });

  window.Music = {
    toggle() { set(!enabled); }, isOn: () => enabled, onChange: f => listeners.push(f),
    tryAutoStart() { if (enabled) start(); },
    sfx(name) {
      if (!ensure()) return; if (ctx.state === 'suspended') ctx.resume();
      if (!sfxOut) { sfxOut = ctx.createGain(); sfxOut.gain.value = 0.35; sfxOut.connect(ctx.destination); }
      const t = ctx.currentTime + 0.01, out = sfxOut;
      const nz = (dur, vol, hp, lp) => { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; f.type = 'highpass'; f.frequency.value = hp; f2.type = 'lowpass'; f2.frequency.value = lp || 18000; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(f2); f2.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05); };
      const sw = (f0, f1, dur, vol, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); if (type === 'sq') o.setPeriodicWave(pulse(0.5)); else o.type = type || 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); };
      if (name === 'boom') { nz(1.4, 1.0, 20, 900); sw(120, 30, 0.8, 1.0, 'sine'); }
      else if (name === 'fuse') nz(0.9, 0.25, 3000);
      else if (name === 'fire') nz(0.35, 0.3, 1200, 5000);
      else if (name === 'click') sw(1200, 600, 0.06, 0.4, 'sq');
      else if (name === 'launch') sw(180, 1400, 0.45, 0.5, 'sq');
      else if (name === 'step') { [660, 990].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(pulse(0.25)); o.frequency.value = f; g.gain.setValueAtTime(0.25, t + i * 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.15); o.connect(g); g.connect(out); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.2); }); }
      else if (name === 'win') { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(pulse(0.25)); o.frequency.value = f; const st = t + i * 0.12, d = i === 5 ? 0.6 : 0.11; g.gain.setValueAtTime(0.28, st); g.gain.exponentialRampToValueAtTime(0.001, st + d); o.connect(g); g.connect(out); o.start(st); o.stop(st + d + 0.05); }); }
      else if (name === 'hit') { nz(0.12, 0.6, 400, 4000); sw(300, 120, 0.1, 0.4, 'sq'); }
      else if (name === 'hurt') { sw(420, 160, 0.25, 0.45, 'sq'); }
      else if (name === 'laser') { sw(1800, 300, 0.22, 0.35, 'sq'); sw(2400, 600, 0.18, 0.2, 'sine'); }
      else if (name === 'freeze') { sw(2000, 2600, 0.25, 0.25, 'sine'); nz(0.3, 0.2, 6000); }
      else if (name === 'thunder') { nz(1.6, 1.0, 30, 1500); sw(90, 30, 1.0, 0.9, 'sine'); }
      else if (name === 'teleport') { sw(300, 1600, 0.35, 0.35, 'sine'); sw(1600, 400, 0.35, 0.2, 'triangle'); }
      else if (name === 'heal') { [523, 659, 784, 1047].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.3, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.3); o.connect(g); g.connect(out); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.35); }); }
      else if (name === 'alarm') { [988, 784, 988, 784].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(pulse(0.5)); o.frequency.value = f; const st = t + i * 0.14; g.gain.setValueAtTime(0.22, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.12); o.connect(g); g.connect(out); o.start(st); o.stop(st + 0.15); }); }
      else if (name === 'portal') { sw(200, 900, 1.2, 0.35, 'sine'); sw(300, 1300, 1.2, 0.2, 'triangle'); }
    }, _song: () => { ensure(); return song; },
    async _render(secs) {
      const sr = 44100, off = new OfflineAudioContext(1, sr * secs, sr);
      const saved = [ctx, master, noiseBuf, startTime]; for (const k in waves) delete waves[k];
      ctx = off; master = off.createGain(); master.gain.value = 0.16; master.connect(off.destination);
      noiseBuf = off.createBuffer(1, sr * 0.5, sr); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (!song) song = build();
      startTime = 0; const body = song.end - song.loopStart;
      for (let n = 0; n < 3; n++) song.ev.forEach(e => { if (n > 0 && e.t < song.loopStart) return; const w = (e.t + (n > 0 ? (n) * body : 0)) * BEAT; if (w < secs) play(e, w); });
      const buf = await off.startRendering();
      [ctx, master, noiseBuf, startTime] = saved; for (const k in waves) delete waves[k];
      return Array.from(buf.getChannelData(0));
    },
  };
})();
