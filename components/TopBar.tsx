import { motion } from "framer-motion";

/** Cabeçalho minimalista 2026: com brilho dourado e mais respiro. */
export default function TopBar() {
  return (
    <div
      aria-hidden="true"
      className="mt-2 mb-6 flex items-center gap-4 text-[12px] font-black tracking-widest text-gold-200 uppercase drop-shadow-[0_0_8px_rgba(255,199,96,0.6)]"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-400/80 to-transparent" />
      <span>Convite de embarque</span>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-400/80 to-transparent" />
    </div>
  );
}
