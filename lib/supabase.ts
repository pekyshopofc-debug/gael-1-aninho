import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase opcional.
 *
 * Retorna `null` quando as variáveis de ambiente não estão configuradas —
 * nesse caso a API salva as confirmações em `data/rsvps.json` (modo mock).
 *
 * Para ativar, defina no `.env.local` (e no painel da Vercel):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 */
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}

/** Formato de uma confirmação de presença. */
export interface Rsvp {
  nome: string;
  adultos: number;
  criancas: number;
  whatsapp?: string;
  observacao?: string;
}
