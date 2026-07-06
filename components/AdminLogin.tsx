"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Não foi possível entrar.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Erro de conexão. Tente novamente.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <h1 className="font-slab text-center text-2xl text-gold-300">
          Painel de confirmados
        </h1>
        <p className="mt-1 text-center text-sm text-cream-100/70">
          Digite a senha para ver a lista.
        </p>

        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          className="mt-5 w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center text-cream-100 placeholder:text-cream-100/40 focus:border-gold-400 focus:ring-4 focus:ring-gold-400/25 focus:outline-none"
        />

        {error && (
          <p role="alert" className="mt-3 text-center text-sm font-semibold text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !password}
          className="mt-5 w-full rounded-full bg-[linear-gradient(135deg,#ffd67a,#d99625)] py-3 font-black text-navy-900 shadow-gold transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
