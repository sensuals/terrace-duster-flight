// Procedural sound: engine hum, spray hiss, warning chirps. No audio files.

export function createAudio() {
  let ctx = null; let engine = null; let engineGain = null; let hissGain = null;
  function start() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    engine.connect(filter).connect(engineGain).connect(ctx.destination);
    engine.start();
    const noise = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer; noise.loop = true;
    hissGain = ctx.createGain(); hissGain.gain.value = 0;
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = 'highpass'; hissFilter.frequency.value = 2400;
    noise.connect(hissFilter).connect(hissGain).connect(ctx.destination);
    noise.start();
  }
  return {
    start,
    update(plane) {
      if (!ctx) return;
      engine.frequency.value = 52 + plane.throttle * 68;
      engineGain.gain.value = 0.035 + plane.throttle * 0.03;
      hissGain.gain.value = plane.spraying ? 0.05 : 0;
    },
    chirp(freq = 880) {
      if (!ctx) return;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.frequency.value = freq; gain.gain.value = 0.06;
      osc.connect(gain).connect(ctx.destination);
      osc.start(); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.stop(ctx.currentTime + 0.24);
    },
  };
}
