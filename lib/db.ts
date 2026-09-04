import { Pool } from "pg";

let pool: Pool | null = null;

/**
 * Pool de conexão Postgres (Neon, via integração Vercel Marketplace).
 *
 * Retorna `null` quando `POSTGRES_URL` não está configurada — nesse caso as
 * confirmações são salvas em `data/rsvps.json` (modo mock). Ver `lib/rsvpStore.ts`.
 */
export function getPool(): Pool | null {
  const connectionString = process.env.POSTGRES_URL;
  if (!connectionString) return null;

  if (!pool) {
    pool = new Pool({ connectionString });
  }
  return pool;
}
