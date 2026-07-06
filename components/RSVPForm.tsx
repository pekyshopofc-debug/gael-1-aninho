"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EVENT } from "@/lib/event";
import { unlockAudio, playTakeoffSound } from "@/lib/airplaneSound";

interface FormState {
  nome: string;
  adultos: string;
  criancas: string;
  whatsapp: string;
  observacao: string;
}

const initialForm: FormState = {
  nome: "",
  adultos: "1",
  criancas: "0",
  whatsapp: "",
  observacao: "",
};

const inputClass =
  "modern-input w-full min-h-[55px] rounded-[16px] px-4 py-3.5 font-bold text-navy-950 placeholder:font-medium placeholder:text-navy-900/40 text-sm";

const labelClass = "text-[11px] font-black tracking-widest text-navy-800 uppercase ml-1 mb-0.5";

/** Máscara simples de WhatsApp brasileiro: (62) 99999-9999. */
function maskWhatsApp(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function RSVPForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (form.nome.trim().length < 2) {
      next.nome = "Conte pra gente quem vem!";
    }
    const adultos = Number(form.adultos);
    if (!Number.isInteger(adultos) || adultos < 1) {
      next.adultos = "Pelo menos 1 adulto.";
    }
    const criancas = Number(form.criancas);
    if (!Number.isInteger(criancas) || criancas < 0) {
      next.criancas = "Use 0 se não houver crianças.";
    }
    const digits = form.whatsapp.replace(/\D/g, "");
    if (digits.length > 0 && digits.length < 10) {
      next.whatsapp = "Número incompleto — inclua o DDD.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    // Precisa ser síncrono aqui (dentro do gesto de clique) pra não ser
    // bloqueado pela política de autoplay do navegador.
    unlockAudio();

    setStatus("sending");
    setServerError("");

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: form.nome.trim(),
          adultos: Number(form.adultos),
          criancas: Number(form.criancas),
          whatsapp: form.whatsapp.trim(),
          observacao: form.observacao.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Não foi possível enviar. Tente novamente.");
      }

      setStatus("success");
      playTakeoffSound();
    } catch (err) {
      setStatus("error");
      setServerError(err instanceof Error ? err.message : "Erro inesperado. Tente novamente.");
    }
  }

  return (
    <motion.section
      id="confirmar"
      aria-labelledby="form-title"
      initial={{ opacity: 0, y: 32, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="ticket-section mt-8 scroll-mt-8"
    >
      <div className="ticket-head px-6 py-5 text-center text-white border-b border-white/10">
        <span className="font-script block text-3xl text-gold-200 [text-shadow:0_2px_8px_rgba(255,186,66,0.4)] sm:text-4xl">
          Prepare o coração
        </span>
        <strong className="font-slab block text-[2.1rem] leading-none tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-gold-300 to-gold-600 drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] sm:text-6xl sm:tracking-widest py-2">
          CONFIRMAR
        </strong>
      </div>

      <div className="px-5 pt-8 pb-8 sm:px-6">
        <h2 id="form-title" className="sr-only">
          Formulário de confirmação de presença
        </h2>

        <AnimatePresence mode="wait">
          {status === "success" ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="rounded-3xl bg-green-500/10 p-6 text-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.9)] border border-green-500/30"
              role="status"
            >
              <span className="text-4xl mb-3 block">✅</span>
              <p className="font-black text-navy-900 text-lg leading-relaxed">
                Presença confirmada!
              </p>
              <p className="text-navy-800 mt-2 font-medium">
                Agora é só preparar o coração para essa grande aventura com o {EVENT.apelido}. 💙
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSubmit}
              noValidate
              className="grid gap-4"
            >
              <div className="grid">
                <label htmlFor="nome" className={labelClass}>
                  Nome do convidado ou família
                </label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Ex.: Família Silva"
                  value={form.nome}
                  onChange={(e) => set("nome", e.target.value)}
                  aria-invalid={!!errors.nome}
                  aria-describedby={errors.nome ? "erro-nome" : undefined}
                  className={inputClass}
                />
                {errors.nome && (
                  <p id="erro-nome" role="alert" className="text-xs mt-1 ml-1 font-bold text-red-500">
                    {errors.nome}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid">
                  <label htmlFor="adultos" className={labelClass}>
                    Adultos
                  </label>
                  <input
                    id="adultos"
                    name="adultos"
                    type="number"
                    min={1}
                    max={30}
                    required
                    inputMode="numeric"
                    value={form.adultos}
                    onChange={(e) => set("adultos", e.target.value)}
                    aria-invalid={!!errors.adultos}
                    aria-describedby={errors.adultos ? "erro-adultos" : undefined}
                    className={inputClass}
                  />
                  {errors.adultos && (
                    <p id="erro-adultos" role="alert" className="text-xs mt-1 ml-1 font-bold text-red-500">
                      {errors.adultos}
                    </p>
                  )}
                </div>
                <div className="grid">
                  <label htmlFor="criancas" className={labelClass}>
                    Crianças
                  </label>
                  <input
                    id="criancas"
                    name="criancas"
                    type="number"
                    min={0}
                    max={30}
                    inputMode="numeric"
                    value={form.criancas}
                    onChange={(e) => set("criancas", e.target.value)}
                    aria-invalid={!!errors.criancas}
                    aria-describedby={errors.criancas ? "erro-criancas" : undefined}
                    className={inputClass}
                  />
                  {errors.criancas && (
                    <p id="erro-criancas" role="alert" className="text-xs mt-1 ml-1 font-bold text-red-500">
                      {errors.criancas}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid">
                <label htmlFor="whatsapp" className={labelClass}>
                  WhatsApp
                </label>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="(62) 99999-9999"
                  value={form.whatsapp}
                  onChange={(e) => set("whatsapp", maskWhatsApp(e.target.value))}
                  aria-invalid={!!errors.whatsapp}
                  aria-describedby={errors.whatsapp ? "erro-whatsapp" : undefined}
                  className={inputClass}
                />
                {errors.whatsapp && (
                  <p id="erro-whatsapp" role="alert" className="text-xs mt-1 ml-1 font-bold text-red-500">
                    {errors.whatsapp}
                  </p>
                )}
              </div>

              <div className="grid">
                <label htmlFor="observacao" className={labelClass}>
                  Observação
                </label>
                <textarea
                  id="observacao"
                  name="observacao"
                  rows={3}
                  placeholder="Ex.: Vamos chegar um pouco depois."
                  value={form.observacao}
                  onChange={(e) => set("observacao", e.target.value)}
                  className={`${inputClass} min-h-[90px] resize-y py-4`}
                />
              </div>

              {status === "error" && serverError && (
                <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm font-bold text-red-500 border border-red-500/20">
                  {serverError}
                </p>
              )}

              <div className="mt-4 grid gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={status === "sending"}
                  className="relative flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#ffcf75_0%,#c27d1d_100%)] text-sm font-black tracking-widest text-navy-950 uppercase shadow-[0_0_24px_rgba(255,186,66,0.3),inset_0_1px_1px_rgba(255,255,255,0.6)] sm:text-base border border-gold-300/40 disabled:opacity-60 overflow-hidden"
                >
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-20deg]" />
                  <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(255,255,255,0.3)]">
                    {status === "sending" ? "Enviando…" : "✈️ Confirmar presença"}
                  </span>
                </motion.button>
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href={EVENT.local.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-navy-800 text-sm font-black tracking-widest text-white uppercase border border-navy-900/30 hover:bg-navy-900 transition-colors shadow-lg"
                >
                  📍 Abrir localização
                </motion.a>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
