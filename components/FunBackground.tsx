function Cloud({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 70" className={`cloud ${className ?? ""}`} style={style} width="140" fill="#ffffff">
      <ellipse cx="60" cy="48" rx="52" ry="20" />
      <ellipse cx="105" cy="36" rx="42" ry="24" />
      <ellipse cx="150" cy="50" rx="46" ry="18" />
    </svg>
  );
}

const BALLOONS: Array<{ emoji: string; top: string; left: string; size: string; delay: string; duration: string }> = [
  { emoji: "🎈", top: "8%", left: "6%", size: "2.2rem", delay: "0s", duration: "3.6s" },
  { emoji: "🎈", top: "62%", left: "3%", size: "1.8rem", delay: "0.8s", duration: "4.2s" },
  { emoji: "🎈", top: "20%", left: "88%", size: "2rem", delay: "1.4s", duration: "3.8s" },
  { emoji: "🎈", top: "72%", left: "90%", size: "1.6rem", delay: "0.4s", duration: "3.2s" },
];

const SPARKLES: Array<{ top: string; left: string; delay: string }> = [
  { top: "14%", left: "30%", delay: "0s" },
  { top: "10%", left: "68%", delay: "0.6s" },
  { top: "40%", left: "10%", delay: "1.2s" },
  { top: "50%", left: "82%", delay: "0.3s" },
  { top: "80%", left: "22%", delay: "0.9s" },
  { top: "85%", left: "70%", delay: "1.5s" },
];

/** Fundo decorativo: nuvens, balões, brilhos e um aviãozinho cruzando o céu. */
export default function FunBackground() {
  return (
    <div className="funbg motion-safe-only" aria-hidden="true">
      <Cloud className="motion-safe-only animate-drift" style={{ top: "6%", left: "-10%" }} />
      <Cloud className="motion-safe-only animate-drift" style={{ top: "28%", right: "-8%", animationDelay: "-6s" }} />
      <Cloud className="motion-safe-only animate-drift" style={{ top: "50%", left: "20%", animationDelay: "-12s", opacity: 0.7 }} />
      <Cloud className="motion-safe-only animate-drift" style={{ top: "72%", right: "10%", animationDelay: "-3s", opacity: 0.6 }} />

      {BALLOONS.map((b, i) => (
        <span
          key={i}
          className="balloon motion-safe-only animate-bob"
          style={{
            top: b.top,
            left: b.left,
            fontSize: b.size,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        >
          {b.emoji}
        </span>
      ))}

      {SPARKLES.map((s, i) => (
        <span
          key={i}
          className="sparkle motion-safe-only animate-twinkle text-lg text-gold-300"
          style={{ top: s.top, left: s.left, animationDelay: s.delay }}
        >
          ✨
        </span>
      ))}

      <span className="plane motion-safe-only animate-fly-across text-3xl" style={{ animationDelay: "-4s" }}>
        ✈️
      </span>
    </div>
  );
}
