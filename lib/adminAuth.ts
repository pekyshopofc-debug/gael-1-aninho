import { createHash } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "admin_auth";

/** Token derivado da senha de admin — nunca guardamos a senha em texto puro no cookie. */
export function adminToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHash("sha256").update(password).digest("hex");
}

/**
 * Confere o cookie de sessão do painel. Funciona tanto em páginas (Server
 * Components) quanto nas rotas de API do admin.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const token = adminToken();
  if (!token) return false;
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE)?.value === token;
}
