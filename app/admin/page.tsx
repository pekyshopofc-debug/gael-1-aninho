import { cookies } from "next/headers";
import { promises as fs } from "fs";
import path from "path";
import { ADMIN_COOKIE, adminToken } from "@/lib/adminAuth";
import { getPool } from "@/lib/db";
import AdminLogin from "@/components/AdminLogin";
import AdminLogoutButton from "@/components/AdminLogoutButton";

export const metadata = {
  title: "Confirmados | Aniversário do Gael",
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
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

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
    <main className="min-h-screen bg-navy-900 px-4 py-8 text-cream-100 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-slab text-2xl text-gold-300 sm:text-3xl">
            Confirmados do Gael 🎉
          </h1>
          <AdminLogoutButton />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="font-slab text-3xl text-gold-300">{totalFamilias}</p>
            <p className="mt-1 text-xs font-bold tracking-wide text-cream-100/70 uppercase">
              Famílias
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="font-slab text-3xl text-gold-300">{totalAdultos}</p>
            <p className="mt-1 text-xs font-bold tracking-wide text-cream-100/70 uppercase">
              Adultos
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="font-slab text-3xl text-gold-300">{totalCriancas}</p>
            <p className="mt-1 text-xs font-bold tracking-wide text-cream-100/70 uppercase">
              Crianças
            </p>
          </div>
        </div>

        <p className="mt-3 text-center text-sm text-cream-100/60">
          Total de pessoas: <strong className="text-cream-100">{totalAdultos + totalCriancas}</strong>
        </p>

        <div className="mt-6 space-y-3">
          {rsvps.length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-cream-100/70">
              Ainda ninguém confirmou presença.
            </p>
          )}

          {rsvps.map((r, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-bold text-cream-100">{r.nome}</p>
                <p className="text-xs text-cream-100/50">{formatDate(r.created_at)}</p>
              </div>
              <p className="mt-1 text-sm text-cream-100/80">
                {r.adultos} adulto{r.adultos !== 1 ? "s" : ""}
                {r.criancas > 0 && `, ${r.criancas} criança${r.criancas !== 1 ? "s" : ""}`}
                {r.whatsapp && ` · ${r.whatsapp}`}
              </p>
              {r.observacao && (
                <p className="mt-1.5 text-sm text-cream-100/60 italic">&ldquo;{r.observacao}&rdquo;</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
