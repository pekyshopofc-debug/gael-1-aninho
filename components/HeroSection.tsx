"use client";

import Image from "next/image";
import { motion } from "framer-motion";

/** Cartão do pôster com visual 2026 e CTA flutuante com brilho. */
export default function HeroSection() {
  return (
    <>
      <motion.section
        aria-labelledby="poster-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="poster-card rounded-[32px] p-2.5 sm:rounded-[36px] sm:p-3 relative z-10"
      >
        <h1 id="poster-title" className="sr-only">
          Aniversário do Gael Alexandre da Silva Oliveira
        </h1>
        <Image
          src="/gael.jpg"
          alt="Convite do aniversário de 1 ano do Gael, tema Aviador"
          width={1054}
          height={1492}
          priority
          className="relative z-[1] block h-auto w-full rounded-[24px] sm:rounded-[28px] object-cover"
        />
      </motion.section>

      {/* Modern Glowing CTA */}
      <div className="sticky bottom-4 z-30 mx-3 -mt-[3.5rem] grid gap-2 sm:mx-4">
        <motion.a
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          href="#confirmar"
          aria-label="Ir para o formulário de confirmação de presença"
          className="relative flex min-h-[60px] items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(135deg,#ffcf75_0%,#c27d1d_100%)] px-6 text-sm font-black tracking-widest text-navy-950 uppercase overflow-hidden shadow-[0_0_24px_rgba(255,186,66,0.3),inset_0_1px_1px_rgba(255,255,255,0.6)] sm:text-base border border-gold-300/40"
        >
          {/* Shine effect overlay */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg]" />
          <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(255,255,255,0.3)]">✈️ Confirmar Presença</span>
        </motion.a>
      </div>

      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 1 }}
        className="mx-auto mt-4 max-w-[36ch] text-center text-[13px] font-medium leading-relaxed text-cream-100/70 [text-shadow:0_2px_8px_rgba(0,0,0,0.6)]"
      >
        Um convite digital com a mesma arte da festa, feito para abrir bonito no WhatsApp.
      </motion.p>
    </>
  );
}
