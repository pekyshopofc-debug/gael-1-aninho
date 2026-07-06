import { EVENT } from "@/lib/event";

export default function Footer() {
  return (
    <footer className="mt-10 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-sm leading-relaxed text-navy-900/70 font-medium">
      <div aria-hidden="true" className="mb-3 flex items-center justify-center gap-4 text-xl text-gold-600 opacity-90">
        ★ ✈ ★
      </div>
      <p className="tracking-wide">Com carinho,</p>
      <strong className="text-navy-900 tracking-widest font-black uppercase text-xs mt-1 block">Mamãe e papai do {EVENT.apelido}</strong>
    </footer>
  );
}
