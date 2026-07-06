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

function createNoiseBuffer(context: AudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Toca um som de decolagem: motor acelera (crescendo), sustenta um
 * instante no ápice e depois some aos poucos, como se o avião estivesse
 * voando pra longe — em vez de cortar de repente.
 */
export function playTakeoffSound(): void {
  if (!ctx) return;
  const now = ctx.currentTime;

  const riseTime = 1.4;
  const holdTime = 0.9;
  const fadeTime = 2.6;
  const riseEnd = now + riseTime;
  const holdEnd = riseEnd + holdTime;
  const fadeEnd = holdEnd + fadeTime;
  const totalDuration = fadeEnd - now;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0, now);
  master.connect(ctx.destination);

  // Motor: sawtooth subindo de grave pra agudo, sustenta, depois desce suave (recuo)
  const engine = ctx.createOscillator();
  engine.type = "sawtooth";
  engine.frequency.setValueAtTime(70, now);
  engine.frequency.exponentialRampToValueAtTime(250, riseEnd);
  engine.frequency.setValueAtTime(250, holdEnd);
  engine.frequency.exponentialRampToValueAtTime(120, fadeEnd);

  const engineFilter = ctx.createBiquadFilter();
  engineFilter.type = "lowpass";
  engineFilter.frequency.setValueAtTime(300, now);
  engineFilter.frequency.exponentialRampToValueAtTime(2000, riseEnd);
  engineFilter.frequency.setValueAtTime(2000, holdEnd);
  engineFilter.frequency.exponentialRampToValueAtTime(400, fadeEnd);

  const engineGain = ctx.createGain();
  engineGain.gain.value = 0.6;

  engine.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(master);

  // Flutter da hélice (LFO leve na frequência do motor)
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(4, now);
  lfo.frequency.linearRampToValueAtTime(13, riseEnd);
  lfo.frequency.setValueAtTime(13, holdEnd);
  lfo.frequency.linearRampToValueAtTime(6, fadeEnd);
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 8;
  lfo.connect(lfoGain);
  lfoGain.connect(engine.frequency);

  // Whoosh: ruído com filtro passa-faixa subindo e depois recuando
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, totalDuration + 0.5);

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.Q.value = 0.8;
  noiseFilter.frequency.setValueAtTime(600, now);
  noiseFilter.frequency.exponentialRampToValueAtTime(3000, riseEnd);
  noiseFilter.frequency.setValueAtTime(3000, holdEnd);
  noiseFilter.frequency.exponentialRampToValueAtTime(900, fadeEnd);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0, now);
  noiseGain.gain.linearRampToValueAtTime(0.22, riseEnd);
  noiseGain.gain.setValueAtTime(0.22, holdEnd);
  noiseGain.gain.linearRampToValueAtTime(0, fadeEnd);

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);

  // Envelope geral: sobe, sustenta no ápice, depois desaparece aos poucos
  master.gain.linearRampToValueAtTime(0.5, riseEnd);
  master.gain.setValueAtTime(0.5, holdEnd);
  master.gain.linearRampToValueAtTime(0, fadeEnd);

  engine.start(now);
  lfo.start(now);
  noise.start(now);
  engine.stop(fadeEnd + 0.2);
  lfo.stop(fadeEnd + 0.2);
  noise.stop(fadeEnd + 0.2);
}
