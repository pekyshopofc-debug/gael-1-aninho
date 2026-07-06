import { createHash } from "crypto";

export const ADMIN_COOKIE = "admin_auth";

/** Token derivado da senha de admin — nunca guardamos a senha em texto puro no cookie. */
export function adminToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHash("sha256").update(password).digest("hex");
}
