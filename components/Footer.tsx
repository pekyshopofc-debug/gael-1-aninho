import { EVENT } from "@/lib/event";

export default function Footer() {
  return (
    <footer className="mt-10 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-sm leading-relaxed text-cream-100/70 font-medium">
      <div aria-hidden="true" className="mb-3 flex items-center justify-center gap-4 text-xl text-transparent bg-clip-text bg-gradient-to-r from-transparent via-gold-300 to-transparent drop-shadow-[0_0_8px_rgba(255,199,96,0.8)] opacity-80">
        ★ ✈ ★
      </div>
      <p className="tracking-wide">Com carinho,</p>
      <strong className="text-gold-200 tracking-widest font-black uppercase text-xs mt-1 block">Mamãe e papai do {EVENT.apelido}</strong>
    </footer>
  );
}
