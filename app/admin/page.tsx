import { cookies } from "next/headers";
import { promises as fs } from "fs";
import path from "path";
import { ADMIN_COOKIE, adminToken } from "@/lib/adminAuth";
import { getPool } from "@/lib/db";
import AdminLogin from "@/components/AdminLogin";
import AdminLogoutButton from "@/components/AdminLogoutButton";

export const metadata = {
  title: "Aniversário do Gael | 1º Aninho",
  robots: { index: false, follow: false },
};

interface RsvpRow {
  nome: string;
  adultos: number;
  criancas: number;
  whatsapp: string | null;
  observacao: string | null;
  created_at: string;
}

async function loadRsvps(): Promise<RsvpRow[]> {
  const pool = getPool();

  if (pool) {
    const { rows } = await pool.query<RsvpRow>(
      `select nome, adultos, criancas, whatsapp, observacao, created_at
       from rsvps
       order by created_at desc`
    );
    return rows;
  }

  try {
    const raw = await fs.readFile(path.join(process.cwd(), "data", "rsvps.json"), "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.reverse() : [];
  } catch {
    return [];
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initials(nome: string): string {
  const parts = nome.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

const AVATAR_COLORS = [
  "from-navy-700 to-navy-900",
  "from-gold-500 to-gold-600",
  "from-pink-500 to-red-500",
  "from-green-500 to-navy-700",
];

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = adminToken();
  const isAuthenticated = !!token && cookieStore.get(ADMIN_COOKIE)?.value === token;

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  const rsvps = await loadRsvps();
  const totalFamilias = rsvps.length;
  const totalAdultos = rsvps.reduce((sum, r) => sum + r.adultos, 0);
  const totalCriancas = rsvps.reduce((sum, r) => sum + r.criancas, 0);

  return (
    <main
      className="min-h-screen px-4 py-6 sm:px-8 sm:py-10"
      style={{
        background:
          "linear-gradient(180deg, #2f8ee0 0%, #8dd2f0 26%, #fff3d6 62%, #ffe3a0 100%)",
      }}
    >
      <div className="mx-auto max-w-3xl">
        {/* banner estilo bilhete */}
        <div className="ticket-section">
          <div className="ticket-head no-sparkle relative px-6 py-7 text-center text-white">
            <div className="absolute top-4 right-4">
              <AdminLogoutButton />
            </div>
            <span className="font-script block text-2xl text-gold-200 [text-shadow:0_2px_8px_rgba(255,186,66,0.4)] sm:text-3xl">
              Lista de confirmados
            </span>
            <strong className="font-slab mt-1 block text-[1.6rem] leading-tight text-transparent bg-clip-text bg-gradient-to-b from-gold-300 to-gold-600 drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] sm:text-5xl">
              Aniversário do Gael
            </strong>
          </div>
          <div className="mx-auto -mt-px w-[min(70%,300px)] rounded-b-2xl border-x border-b border-white/40 bg-gradient-to-b from-gold-400 to-gold-600 py-2.5 text-center text-xs font-black tracking-[0.2em] text-navy-950 uppercase shadow-[0_10px_20px_rgba(194,125,29,0.25)]">
            🎈 1º Aninho 🎈
          </div>
          <p className="px-6 pt-5 pb-6 text-center text-sm text-navy-900/60">
            {totalFamilias === 0
              ? "Ninguém confirmou ainda — a lista aparece aqui assim que chegar a primeira resposta."
              : `${totalFamilias} família${totalFamilias !== 1 ? "s" : ""} confirmada${totalFamilias !== 1 ? "s" : ""} · ${totalAdultos + totalCriancas} pessoas no total`}
          </p>
        </div>

        {/* estatísticas */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="ticket-section flex flex-col items-center gap-2 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-navy-700 to-navy-900 text-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.2)]">
              👨‍👩‍👧
            </span>
            <p className="font-slab text-3xl text-navy-800">{totalFamilias}</p>
            <p className="text-[11px] font-bold tracking-wide text-navy-900/60 uppercase">
              Famílias
            </p>
          </div>
          <div className="ticket-section flex flex-col items-center gap-2 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.3)]">
              🧑
            </span>
            <p className="font-slab text-3xl text-gold-600">{totalAdultos}</p>
            <p className="text-[11px] font-bold tracking-wide text-navy-900/60 uppercase">
              Adultos
            </p>
          </div>
          <div className="ticket-section flex flex-col items-center gap-2 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-red-500 text-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.3)]">
              🧒
            </span>
            <p className="font-slab text-3xl text-pink-500">{totalCriancas}</p>
            <p className="text-[11px] font-bold tracking-wide text-navy-900/60 uppercase">
              Crianças
            </p>
          </div>
        </div>

        {/* lista de confirmados */}
        <div className="mt-5 space-y-3">
          {rsvps.length === 0 && (
            <div className="ticket-section p-8 text-center">
              <span className="text-4xl">🎈</span>
              <p className="mt-3 font-bold text-navy-900/70">
                Ainda ninguém confirmou presença.
              </p>
              <p className="mt-1 text-sm text-navy-900/50">
                Assim que alguém confirmar pelo site, aparece aqui.
              </p>
            </div>
          )}

          {rsvps.map((r, i) => (
            <div key={i} className="ticket-section flex gap-4 p-4 sm:p-5">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} text-sm font-black text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.25)]`}
              >
                {initials(r.nome)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className="font-bold text-navy-900">{r.nome}</p>
                  <p className="text-xs whitespace-nowrap text-navy-900/40">
                    {formatDate(r.created_at)}
                  </p>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-navy-900/70">
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy-900/5 px-2.5 py-0.5 font-semibold">
                    🧑 {r.adultos}
                  </span>
                  {r.criancas > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-navy-900/5 px-2.5 py-0.5 font-semibold">
                      🧒 {r.criancas}
                    </span>
                  )}
                  {r.whatsapp && (
                    <a
                      href={`https://wa.me/55${r.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-0.5 font-semibold text-green-700 hover:bg-green-500/20"
                    >
                      💬 {r.whatsapp}
                    </a>
                  )}
                </div>

                {r.observacao && (
                  <p className="mt-2 text-sm text-navy-900/50 italic">
                    &ldquo;{r.observacao}&rdquo;
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
