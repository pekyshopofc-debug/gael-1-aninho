import { Pool } from "pg";

let pool: Pool | null = null;

/**
 * Pool de conexão Postgres (Neon, via integração Vercel Marketplace).
 *
 * Retorna `null` quando `POSTGRES_URL` não está configurada — nesse caso a
 * API salva as confirmações em `data/rsvps.json` (modo mock).
 */
export function getPool(): Pool | null {
  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) return null;

  if (!pool) {
    pool = new Pool({ connectionString });
  }
  return pool;
}

/** Formato de uma confirmação de presença. */
export interface Rsvp {
  nome: string;
  adultos: number;
  criancas: number;
  whatsapp?: string;
  observacao?: string;
}
