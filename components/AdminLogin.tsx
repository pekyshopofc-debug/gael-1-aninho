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
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(180deg, #2f8ee0 0%, #56b3ea 30%, #8dd2f0 55%, #fff3d6 100%)",
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="ticket-section w-full max-w-sm p-7 text-center"
      >
        <span className="text-4xl">🎈</span>
        <h1 className="font-slab mt-2 text-2xl text-navy-900">
          Painel de confirmados
        </h1>
        <p className="mt-1 text-sm text-navy-900/60">
          Digite a senha para ver a lista.
        </p>

        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          className="modern-input mt-5 w-full rounded-2xl px-4 py-3 text-center font-bold text-navy-900 placeholder:font-normal placeholder:text-navy-900/40"
        />

        {error && (
          <p role="alert" className="mt-3 text-sm font-bold text-red-500">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !password}
          className="mt-5 w-full rounded-full bg-[linear-gradient(135deg,#ffd670,#e2a220)] py-3 font-black text-navy-900 shadow-gold transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar 🎉"}
        </button>
      </form>
    </div>
  );
}
