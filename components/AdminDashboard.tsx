"use client";

import { useEffect, useId, useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { RsvpInput, RsvpRecord } from "@/lib/rsvpStore";
import { maskWhatsApp, whatsappLink } from "@/lib/whatsapp";
import AdminLogoutButton from "@/components/AdminLogoutButton";

/* ————— Estilos compartilhados ————— */

const inputClass =
  "modern-input w-full min-h-[48px] rounded-2xl px-4 py-3 text-sm font-bold text-navy-950 placeholder:font-medium placeholder:text-navy-900/40";
const labelClass = "ml-1 mb-0.5 text-[11px] font-black tracking-widest text-navy-800 uppercase";
const errorClass = "mt-1 ml-1 text-xs font-bold text-red-500";
const pillButton =
  "inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full px-4 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const AVATAR_COLORS = [
  "from-navy-700 to-navy-900",
  "from-gold-500 to-gold-600",
  "from-pink-500 to-red-500",
  "from-green-500 to-navy-700",
];

/* ————— Helpers ————— */

function avatarColor(nome: string): string {
  let hash = 0;
  for (const ch of nome) hash = (hash + ch.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[hash];
}

function initials(nome: string): string {
  const parts = nome.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

/** Remove acentos e caixa para a busca ("joao" encontra "João"). */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function plural(n: number, singular: string, many: string): string {
  return n + " " + (n === 1 ? singular : many);
}

/* ————— Formulário de adicionar/editar ————— */

interface FormState {
  nome: string;
  adultos: string;
  criancas: string;
  whatsapp: string;
  observacao: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

function toForm(r?: RsvpRecord): FormState {
  return {
    nome: r?.nome ?? "",
    adultos: String(r?.adultos ?? 1),
    criancas: String(r?.criancas ?? 0),
    whatsapp: r?.whatsapp ?? "",
    observacao: r?.observacao ?? "",
  };
}

interface EditorProps {
  title: string;
  initial?: RsvpRecord;
  submitLabel: string;
  onCancel: () => void;
  /** Devolve uma mensagem de erro, ou `null` se salvou. */
  onSubmit: (input: RsvpInput) => Promise<string | null>;
}

function RsvpEditor({ title, initial, submitLabel, onCancel, onSubmit }: EditorProps) {
  const uid = useId();
  const [form, setForm] = useState<FormState>(() => toForm(initial));
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const field = (key: keyof FormState) => uid + "-" + key;

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: FormErrors = {};
    if (form.nome.trim().length < 2) next.nome = "Informe o nome.";
    const adultos = Number(form.adultos);
    if (!Number.isInteger(adultos) || adultos < 1) next.adultos = "Pelo menos 1 adulto.";
    const criancas = Number(form.criancas);
    if (!Number.isInteger(criancas) || criancas < 0) next.criancas = "Use 0 se não houver.";
    const digits = form.whatsapp.replace(/\D/g, "");
    if (digits.length > 0 && digits.length < 10) next.whatsapp = "Número incompleto — inclua o DDD.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError("");
    const error = await onSubmit({
      nome: form.nome.trim(),
      adultos: Number(form.adultos),
      criancas: Number(form.criancas),
      whatsapp: form.whatsapp.trim(),
      observacao: form.observacao.trim(),
    });
    // Ao salvar com sucesso o componente é desmontado pelo pai; só atualizamos
    // estado quando houve erro.
    if (error) {
      setServerError(error);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-3">
      <p className="font-slab text-lg text-navy-900">{title}</p>

      <div className="grid">
        <label htmlFor={field("nome")} className={labelClass}>
          Nome do convidado ou família
        </label>
        <input
          id={field("nome")}
          type="text"
          autoFocus
          autoComplete="off"
          placeholder="Ex.: Família Silva"
          value={form.nome}
          onChange={(e) => set("nome", e.target.value)}
          aria-invalid={!!errors.nome}
          className={inputClass}
        />
        {errors.nome && (
          <p role="alert" className={errorClass}>
            {errors.nome}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid">
          <label htmlFor={field("adultos")} className={labelClass}>
            Adultos
          </label>
          <input
            id={field("adultos")}
            type="number"
            min={1}
            max={30}
            inputMode="numeric"
            value={form.adultos}
            onChange={(e) => set("adultos", e.target.value)}
            aria-invalid={!!errors.adultos}
            className={inputClass}
          />
          {errors.adultos && (
            <p role="alert" className={errorClass}>
              {errors.adultos}
            </p>
          )}
        </div>
        <div className="grid">
          <label htmlFor={field("criancas")} className={labelClass}>
            Crianças
          </label>
          <input
            id={field("criancas")}
            type="number"
            min={0}
            max={30}
            inputMode="numeric"
            value={form.criancas}
            onChange={(e) => set("criancas", e.target.value)}
            aria-invalid={!!errors.criancas}
            className={inputClass}
          />
          {errors.criancas && (
            <p role="alert" className={errorClass}>
              {errors.criancas}
            </p>
          )}
        </div>
      </div>

      <div className="grid">
        <label htmlFor={field("whatsapp")} className={labelClass}>
          WhatsApp
        </label>
        <input
          id={field("whatsapp")}
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="(62) 99999-9999"
          value={form.whatsapp}
          onChange={(e) => set("whatsapp", maskWhatsApp(e.target.value))}
          aria-invalid={!!errors.whatsapp}
          className={inputClass}
        />
        {errors.whatsapp && (
          <p role="alert" className={errorClass}>
            {errors.whatsapp}
          </p>
        )}
      </div>

      <div className="grid">
        <label htmlFor={field("observacao")} className={labelClass}>
          Observação
        </label>
        <textarea
          id={field("observacao")}
          rows={2}
          placeholder="Ex.: Vamos chegar um pouco depois."
          value={form.observacao}
          onChange={(e) => set("observacao", e.target.value)}
          className={inputClass + " min-h-[72px] resize-y"}
        />
      </div>

      {serverError && (
        <p
          role="alert"
          className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-500"
        >
          {serverError}
        </p>
      )}

      <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className={
            pillButton +
            " min-h-[44px] border-2 border-navy-900/10 bg-white px-5 text-sm text-navy-800 hover:bg-navy-900/5"
          }
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className={
            pillButton +
            " min-h-[44px] bg-[linear-gradient(135deg,#ffd670,#e2a220)] px-6 text-sm font-black text-navy-900 shadow-gold hover:scale-[1.02]"
          }
        >
          {saving ? "Salvando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

/* ————— Cartão de um convidado ————— */

interface CardProps {
  rsvp: RsvpRecord;
  editing: boolean;
  busy: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSave: (input: RsvpInput) => Promise<string | null>;
  onDelete: () => Promise<void>;
}

function RsvpCard({ rsvp: r, editing, busy, onEdit, onCancelEdit, onSave, onDelete }: CardProps) {
  const [confirming, setConfirming] = useState(false);

  if (editing) {
    return (
      <div className="ticket-section p-4 sm:p-5">
        <RsvpEditor
          title="✏️ Editar confirmação"
          initial={r}
          submitLabel="Salvar alterações"
          onCancel={onCancelEdit}
          onSubmit={onSave}
        />
      </div>
    );
  }

  return (
    <div className="ticket-section flex gap-4 p-4 sm:p-5">
      <span
        className={
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-black text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.25)] " +
          avatarColor(r.nome)
        }
      >
        {initials(r.nome)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="font-bold break-words text-navy-900">{r.nome}</p>
          <p className="text-xs whitespace-nowrap text-navy-900/40">{formatDate(r.created_at)}</p>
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
              href={whatsappLink(r.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-0.5 font-semibold text-green-700 hover:bg-green-500/20"
            >
              💬 {r.whatsapp}
            </a>
          )}
        </div>

        {r.observacao && (
          <p className="mt-2 text-sm break-words text-navy-900/50 italic">
            &ldquo;{r.observacao}&rdquo;
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {confirming ? (
            <>
              <span className="mr-1 text-xs font-bold text-red-500">Excluir esta confirmação?</span>
              <button
                type="button"
                onClick={onDelete}
                disabled={busy}
                className={pillButton + " bg-red-500 text-white hover:bg-red-600"}
              >
                {busy ? "Excluindo…" : "Sim, excluir"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className={pillButton + " border border-navy-900/15 bg-white text-navy-800 hover:bg-navy-900/5"}
              >
                Cancelar
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onEdit}
                className={pillButton + " border border-navy-900/15 bg-white text-navy-800 hover:bg-navy-900/5"}
              >
                ✏️ Editar
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className={pillButton + " border border-red-500/20 bg-red-500/5 text-red-500 hover:bg-red-500/10"}
              >
                🗑️ Excluir
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ————— Painel ————— */

interface ApiResponse {
  rsvp?: RsvpRecord;
  error?: string;
  ok?: boolean;
}

interface Toast {
  kind: "ok" | "error";
  text: string;
}

export default function AdminDashboard({ initialRsvps }: { initialRsvps: RsvpRecord[] }) {
  const router = useRouter();
  const [rsvps, setRsvps] = useState<RsvpRecord[]>(initialRsvps);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [refreshing, startRefresh] = useTransition();

  // Quando o servidor manda a lista de novo (botão "Atualizar"), sincroniza.
  useEffect(() => {
    setRsvps(initialRsvps);
  }, [initialRsvps]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const totals = useMemo(
    () => ({
      familias: rsvps.length,
      adultos: rsvps.reduce((sum, r) => sum + r.adultos, 0),
      criancas: rsvps.reduce((sum, r) => sum + r.criancas, 0),
    }),
    [rsvps]
  );

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return rsvps;
    const qDigits = q.replace(/\D/g, "");
    return rsvps.filter((r) => {
      if (normalize(r.nome).includes(q)) return true;
      if (r.observacao && normalize(r.observacao).includes(q)) return true;
      if (qDigits && r.whatsapp && r.whatsapp.replace(/\D/g, "").includes(qDigits)) return true;
      return false;
    });
  }, [rsvps, query]);

  async function request(
    path: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: unknown
  ): Promise<{ ok: boolean; data: ApiResponse | null }> {
    try {
      const res = await fetch(path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json().catch(() => null)) as ApiResponse | null;
      if (res.status === 401) {
        // Sessão expirou — volta pra tela de senha.
        router.refresh();
      }
      return { ok: res.ok, data };
    } catch {
      return { ok: false, data: { error: "Erro de conexão. Tente novamente." } };
    }
  }

  async function handleCreate(input: RsvpInput): Promise<string | null> {
    const { ok, data } = await request("/api/admin/rsvps", "POST", input);
    if (!ok || !data?.rsvp) return data?.error ?? "Não foi possível adicionar. Tente novamente.";
    const created = data.rsvp;
    setRsvps((list) => [created, ...list]);
    setAdding(false);
    setToast({ kind: "ok", text: created.nome + " entrou na lista! 🎉" });
    return null;
  }

  async function handleUpdate(id: string, input: RsvpInput): Promise<string | null> {
    const { ok, data } = await request("/api/admin/rsvps/" + encodeURIComponent(id), "PATCH", input);
    if (!ok || !data?.rsvp) return data?.error ?? "Não foi possível salvar. Tente novamente.";
    const updated = data.rsvp;
    setRsvps((list) => list.map((r) => (r.id === id ? updated : r)));
    setEditingId(null);
    setToast({ kind: "ok", text: "Alterações salvas ✅" });
    return null;
  }

  async function handleDelete(r: RsvpRecord) {
    setBusyId(r.id);
    const { ok, data } = await request("/api/admin/rsvps/" + encodeURIComponent(r.id), "DELETE");
    setBusyId(null);
    if (!ok) {
      setToast({ kind: "error", text: data?.error ?? "Não foi possível excluir." });
      return;
    }
    setRsvps((list) => list.filter((x) => x.id !== r.id));
    setToast({ kind: "ok", text: r.nome + " foi removido da lista." });
  }

  function handleRefresh() {
    startRefresh(() => router.refresh());
  }

  const isFiltering = query.trim().length > 0;

  return (
    <main
      className="min-h-screen px-4 py-6 sm:px-8 sm:py-10"
      style={{
        background: "linear-gradient(180deg, #2f8ee0 0%, #8dd2f0 26%, #fff3d6 62%, #ffe3a0 100%)",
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
            <strong className="font-slab mt-1 block bg-gradient-to-b from-gold-300 to-gold-600 bg-clip-text text-[1.6rem] leading-tight text-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] sm:text-5xl">
              Aniversário do Gael
            </strong>
          </div>
          <div className="mx-auto -mt-px w-[min(70%,300px)] rounded-b-2xl border-x border-b border-white/40 bg-gradient-to-b from-gold-400 to-gold-600 py-2.5 text-center text-xs font-black tracking-[0.2em] text-navy-950 uppercase shadow-[0_10px_20px_rgba(194,125,29,0.25)]">
            🎈 1º Aninho 🎈
          </div>
          <p className="px-6 pt-5 pb-6 text-center text-sm text-navy-900/60">
            {totals.familias === 0
              ? "Ninguém confirmou ainda — a lista aparece aqui assim que chegar a primeira resposta."
              : plural(totals.familias, "família confirmada", "famílias confirmadas") +
                " · " +
                plural(totals.adultos + totals.criancas, "pessoa no total", "pessoas no total")}
          </p>
        </div>

        {/* estatísticas */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="ticket-section flex flex-col items-center gap-2 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-navy-700 to-navy-900 text-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.2)]">
              👨‍👩‍👧
            </span>
            <p className="font-slab text-3xl text-navy-800">{totals.familias}</p>
            <p className="text-[11px] font-bold tracking-wide text-navy-900/60 uppercase">Famílias</p>
          </div>
          <div className="ticket-section flex flex-col items-center gap-2 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.3)]">
              🧑
            </span>
            <p className="font-slab text-3xl text-gold-600">{totals.adultos}</p>
            <p className="text-[11px] font-bold tracking-wide text-navy-900/60 uppercase">Adultos</p>
          </div>
          <div className="ticket-section flex flex-col items-center gap-2 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-red-500 text-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.3)]">
              🧒
            </span>
            <p className="font-slab text-3xl text-pink-500">{totals.criancas}</p>
            <p className="text-[11px] font-bold tracking-wide text-navy-900/60 uppercase">Crianças</p>
          </div>
        </div>

        {/* barra de ações */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="busca-convidados">
            Buscar convidado
          </label>
          <input
            id="busca-convidados"
            type="search"
            placeholder="🔎 Buscar por nome ou WhatsApp"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={inputClass + " flex-1 border-white bg-white/90 shadow-card"}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Recarregar a lista"
              className={
                pillButton +
                " min-h-[48px] flex-none border-2 border-white bg-white/80 px-4 text-sm text-navy-800 shadow-card hover:bg-white"
              }
            >
              <span className={refreshing ? "inline-block animate-spin" : ""}>↻</span>
              <span className="sr-only sm:not-sr-only">{refreshing ? "Atualizando…" : "Atualizar"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setAdding(true);
              }}
              disabled={adding}
              className={
                pillButton +
                " min-h-[48px] flex-1 bg-[linear-gradient(135deg,#ffd670,#e2a220)] px-5 text-sm font-black text-navy-900 shadow-gold hover:scale-[1.02] sm:flex-none"
              }
            >
              ➕ Adicionar convidado
            </button>
          </div>
        </div>

        {/* lista */}
        <div className="mt-5 space-y-3">
          <AnimatePresence initial={false}>
            {adding && (
              <motion.div
                key="novo"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="ticket-section border-gold-300 p-4 sm:p-5"
              >
                <RsvpEditor
                  title="➕ Novo convidado"
                  submitLabel="Adicionar à lista"
                  onCancel={() => setAdding(false)}
                  onSubmit={handleCreate}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {rsvps.length === 0 && !adding && (
            <div className="ticket-section p-8 text-center">
              <span className="text-4xl">🎈</span>
              <p className="mt-3 font-bold text-navy-900/70">Ainda ninguém confirmou presença.</p>
              <p className="mt-1 text-sm text-navy-900/50">
                Assim que alguém confirmar pelo site, aparece aqui. Você também pode adicionar alguém
                manualmente.
              </p>
            </div>
          )}

          {isFiltering && (
            <p className="px-2 text-xs font-bold tracking-wide text-navy-900/60 uppercase">
              {filtered.length === 0
                ? "Nenhum convidado encontrado"
                : "Mostrando " + filtered.length + " de " + rsvps.length}
            </p>
          )}

          <AnimatePresence initial={false}>
            {filtered.map((r) => (
              <motion.div
                key={r.id}
                layout="position"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                <RsvpCard
                  rsvp={r}
                  editing={editingId === r.id}
                  busy={busyId === r.id}
                  onEdit={() => {
                    setAdding(false);
                    setEditingId(r.id);
                  }}
                  onCancelEdit={() => setEditingId(null)}
                  onSave={(input) => handleUpdate(r.id, input)}
                  onDelete={() => handleDelete(r)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* aviso rápido */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.text}
              role="status"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              className={
                "rounded-full px-5 py-3 text-sm font-bold shadow-deep " +
                (toast.kind === "ok" ? "bg-navy-900 text-white" : "bg-red-500 text-white")
              }
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
