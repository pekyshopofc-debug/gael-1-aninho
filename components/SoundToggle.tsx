"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/** Cria um buffer de ruído branco para simular o vento/hélice. */
function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

interface EngineNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  nodes: AudioNode[];
}

/** Monta o "motor" sintetizado: ronco grave + hélice (LFO) + vento (ruído filtrado). */
function buildEngine(ctx: AudioContext): EngineNodes {
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(ctx.destination);

  // Ronco grave do motor
  const engine = ctx.createOscillator();
  engine.type = "sawtooth";
  engine.frequency.value = 95;

  const engineFilter = ctx.createBiquadFilter();
  engineFilter.type = "lowpass";
  engineFilter.frequency.value = 500;

  const engineGain = ctx.createGain();
  engineGain.gain.value = 0.5;

  // LFO simulando o "flutter" da hélice
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 5.5;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 6;
  lfo.connect(lfoGain);
  lfoGain.connect(engine.frequency);

  engine.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(masterGain);

  // Vento/hélice: ruído filtrado
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx);
  noise.loop = true;

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.value = 1400;
  noiseFilter.Q.value = 0.7;

  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.18;

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);

  engine.start();
  lfo.start();
  noise.start();

  return { ctx, masterGain, nodes: [engine, lfo, noise] };
}

/** Botão flutuante que liga/desliga um ronco de motor de avião sintetizado. */
export default function SoundToggle() {
  const [playing, setPlaying] = useState(false);
  const engineRef = useRef<EngineNodes | null>(null);

  useEffect(() => {
    return () => {
      engineRef.current?.ctx.close().catch(() => {});
    };
  }, []);

  function toggle() {
    if (!playing) {
      const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!engineRef.current) {
        const ctx = new AudioCtx();
        engineRef.current = buildEngine(ctx);
      }
      const engine = engineRef.current;
      engine.ctx.resume();
      engine.masterGain.gain.cancelScheduledValues(engine.ctx.currentTime);
      engine.masterGain.gain.setValueAtTime(engine.masterGain.gain.value, engine.ctx.currentTime);
      engine.masterGain.gain.linearRampToValueAtTime(0.16, engine.ctx.currentTime + 0.6);
      setPlaying(true);
    } else {
      const engine = engineRef.current;
      if (engine) {
        engine.masterGain.gain.cancelScheduledValues(engine.ctx.currentTime);
        engine.masterGain.gain.setValueAtTime(engine.masterGain.gain.value, engine.ctx.currentTime);
        engine.masterGain.gain.linearRampToValueAtTime(0, engine.ctx.currentTime + 0.4);
      }
      setPlaying(false);
    }
  }

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Desligar som do motor do avião" : "Ligar som do motor do avião"}
      whileTap={{ scale: 0.92 }}
      className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold-200 bg-[linear-gradient(135deg,#ffd670,#e2a220)] text-2xl shadow-gold"
    >
      <AnimatePresence mode="wait" initial={false}>
        {playing ? (
          <motion.span
            key="on"
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            exit={{ opacity: 0 }}
            transition={{ rotate: { duration: 0.5, repeat: Infinity, ease: "linear" } }}
          >
            ✈️
          </motion.span>
        ) : (
          <motion.span key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            🔇
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
