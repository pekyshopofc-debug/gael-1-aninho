let ctx: AudioContext | null = null;

/**
 * Garante que o AudioContext exista e esteja "resumido".
 * Precisa ser chamada de forma síncrona dentro de um gesto do usuário
 * (ex.: onClick) para não ser bloqueada pela política de autoplay.
 */
export function unlockAudio(): void {
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") {
    ctx.resume();
  }
}

function createNoiseBuffer(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 2.5, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/** Toca um som de decolagem: motor acelerando (crescendo em volume e tom) + whoosh de vento. */
export function playTakeoffSound(): void {
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = 2.2;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0, now);
  master.connect(ctx.destination);

  // Motor: sawtooth subindo de grave pra agudo, com filtro abrindo junto
  const engine = ctx.createOscillator();
  engine.type = "sawtooth";
  engine.frequency.setValueAtTime(70, now);
  engine.frequency.exponentialRampToValueAtTime(260, now + duration * 0.85);

  const engineFilter = ctx.createBiquadFilter();
  engineFilter.type = "lowpass";
  engineFilter.frequency.setValueAtTime(300, now);
  engineFilter.frequency.exponentialRampToValueAtTime(2200, now + duration * 0.85);

  const engineGain = ctx.createGain();
  engineGain.gain.value = 0.6;

  engine.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(master);

  // Flutter da hélice (LFO leve na frequência do motor)
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(4, now);
  lfo.frequency.linearRampToValueAtTime(14, now + duration * 0.85);
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 8;
  lfo.connect(lfoGain);
  lfoGain.connect(engine.frequency);

  // Whoosh: ruído com filtro passa-faixa subindo
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx);

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.Q.value = 0.8;
  noiseFilter.frequency.setValueAtTime(600, now);
  noiseFilter.frequency.exponentialRampToValueAtTime(3200, now + duration);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0, now);
  noiseGain.gain.linearRampToValueAtTime(0.25, now + duration * 0.6);

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);

  // Envelope geral: crescendo, sustenta um instante, cai suave
  master.gain.linearRampToValueAtTime(0.5, now + duration * 0.75);
  master.gain.linearRampToValueAtTime(0, now + duration + 0.4);

  engine.start(now);
  lfo.start(now);
  noise.start(now);
  engine.stop(now + duration + 0.5);
  lfo.stop(now + duration + 0.5);
  noise.stop(now + duration + 0.5);
}
