"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { EVENT } from "@/lib/event";

interface TimeLeft {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
}

function computeTimeLeft(): TimeLeft | null {
  const diff = new Date(EVENT.festa.dataISO).getTime() - Date.now();
  if (diff <= 0) return null;

  return {
    dias: Math.floor(diff / 86_400_000),
    horas: Math.floor((diff / 3_600_000) % 24),
    minutos: Math.floor((diff / 60_000) % 60),
    segundos: Math.floor((diff / 1_000) % 60),
  };
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.05 }}
      className="rounded-3xl bg-gradient-to-b from-navy-700/80 to-navy-950/90 backdrop-blur-md border border-white/10 px-2 py-4 text-center text-white shadow-[0_8px_16px_rgba(4,17,40,0.4),inset_0_2px_10px_rgba(255,255,255,0.1)] transition-transform"
    >
      <b className="block text-3xl leading-none font-bold text-transparent bg-clip-text bg-gradient-to-b from-gold-200 to-gold-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] tabular-nums sm:text-4xl">
        {String(value).padStart(2, "0")}
      </b>
      <span className="mt-2 block text-[10px] font-black tracking-widest uppercase text-gold-300/80">
        {label}
      </span>
    </motion.div>
  );
}

/** Contagem regressiva até a decolagem da festa, versão 2026. */
export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null | "pending">("pending");

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const timer = setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.section
      aria-labelledby="count-title"
      initial={{ opacity: 0, y: 32, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="ticket-section mt-8 backdrop-blur-xl bg-white/5 border border-white/10"
    >
      <div className="px-5 py-8 sm:px-6">
        <h2
          id="count-title"
          className="text-center text-xl font-black tracking-widest text-navy-950 uppercase sm:text-2xl drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]"
        >
          Contagem para decolar
        </h2>

        {timeLeft === "pending" ? (
          <div className="mt-6 h-[88px]" aria-hidden="true" />
        ) : timeLeft === null ? (
          <p className="mt-6 text-center text-lg font-black text-navy-900 bg-white/40 p-4 rounded-2xl border border-white/60">
            É hoje! A grande aventura do {EVENT.apelido} já começou! 🎉
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-4 gap-3">
            <Unit value={timeLeft.dias} label="Dias" />
            <Unit value={timeLeft.horas} label="Horas" />
            <Unit value={timeLeft.minutos} label="Min" />
            <Unit value={timeLeft.segundos} label="Seg" />
          </div>
        )}
      </div>
    </motion.section>
  );
}
