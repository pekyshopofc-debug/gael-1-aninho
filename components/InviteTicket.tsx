"use client";

import { motion } from "framer-motion";
import { EVENT } from "@/lib/event";

const details = [
  {
    icon: "🎂",
    label: "Nascimento",
    value: (
      <>
        <span className="font-slab text-2xl text-gold-500 sm:text-3xl font-bold">
          {EVENT.nascimento.dia}
        </span>{" "}
        {EVENT.nascimento.mesLabel.toLowerCase()}
      </>
    ),
  },
  {
    icon: "📅",
    label: "Vamos comemorar",
    value: (
      <>
        <span className="font-slab text-2xl text-gold-500 sm:text-3xl font-bold">
          {EVENT.festa.dia}
        </span>{" "}
        {EVENT.festa.mesLabel.toLowerCase()} · 19h
      </>
    ),
  },
  {
    icon: "📍",
    label: "Local",
    value: <span className="font-medium">{EVENT.local.linhas.join(" · ")}</span>,
    span: true,
  },
];

/** Bilhete principal 2026: frosted glass, glowing accents, modern typography. */
export default function InviteTicket() {
  return (
    <motion.section
      aria-labelledby="titulo-convite"
      initial={{ opacity: 0, y: 32, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="ticket-section mt-8"
    >
      <div className="ticket-head px-6 py-5 text-center text-white border-b border-white/10">
        <span className="font-script block text-3xl text-gold-200 [text-shadow:0_2px_8px_rgba(255,186,66,0.4)] sm:text-4xl">
          Nosso pequeno
        </span>
        <strong
          id="titulo-convite"
          className="font-slab block text-[3.5rem] leading-none tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-gold-300 to-gold-600 drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] sm:text-7xl py-2"
        >
          GAEL
        </strong>
      </div>

      <motion.div
        animate={{ rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        className="mx-auto -mt-px w-[min(86%,360px)] rounded-b-3xl border-x border-b border-white/40 bg-gradient-to-b from-gold-400 to-gold-600 py-3 text-center text-[13px] font-black tracking-[0.2em] text-navy-950 uppercase shadow-[0_12px_24px_rgba(194,125,29,0.3)]"
      >
        🎉 Meu 1º aninho! 🎉
      </motion.div>

      <div className="px-5 pt-8 pb-6 sm:px-6">
        <p className="font-script text-center text-2xl leading-relaxed text-navy-800 sm:text-3xl drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">
          Mamãe e papai estão muito felizes de ter você e sua família presente
          no aniversário do {EVENT.apelido}!
          <span className="mt-4 block font-body text-[13px] font-semibold text-brown-600 tracking-wide uppercase">
            Pedimos também para confirmar presença para nos ajudar a preparar
            esse dia com muito carinho.
          </span>
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {details.map(({ icon, label, value, span }, index) => (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.2, duration: 0.5 }}
              whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.9)" }}
              key={label}
              className={`grid grid-cols-[54px_1fr] items-center gap-4 rounded-3xl border border-white/60 bg-white/70 p-4 shadow-[0_8px_24px_-4px_rgba(4,17,40,0.1),inset_0_2px_4px_rgba(255,255,255,0.9)] backdrop-blur-md transition-colors ${span ? "sm:col-span-2" : ""}`}
            >
              <span className="flex h-[54px] w-[54px] items-center justify-center rounded-2xl bg-gradient-to-br from-navy-700 to-navy-900 text-2xl shadow-[inset_0_2px_0_rgba(255,255,255,0.2),0_4px_8px_rgba(4,17,40,0.2)]">
                {icon}
              </span>
              <div>
                <span className="block text-[10px] font-black tracking-widest text-navy-900/60 uppercase mb-0.5">
                  {label}
                </span>
                <span className="block text-lg leading-tight font-black text-navy-950">
                  {value}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          whileHover={{ rotate: 0, scale: 1.05 }}
          className="tag-card mt-8 rounded-3xl p-3 mx-auto max-w-[240px] transition-transform" 
          style={{ transform: "rotate(-2deg)" }}
        >
          <div className="tag-inner rounded-[20px] px-4 py-5 text-center text-navy-950">
            <span className="mb-1 block text-xs font-black tracking-widest text-brown-600 uppercase">Tema</span>
            <strong className="font-slab block text-3xl tracking-wider text-navy-900 uppercase">
              {EVENT.tema}
            </strong>
            <span aria-hidden="true" className="text-gold-500 mt-1 block text-lg">
              ★ ✈ ★
            </span>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
