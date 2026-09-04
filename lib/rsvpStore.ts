import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { getPool } from "@/lib/db";

/** Campos editáveis de uma confirmação (o que chega do formulário). */
export interface RsvpInput {
  nome: string;
  adultos: number;
  criancas: number;
  /** String vazia quando não informado. */
  whatsapp: string;
  /** String vazia quando não informado. */
  observacao: string;
}

/** Confirmação como está gravada (Postgres ou arquivo mock). */
export interface RsvpRecord {
  id: string;
  nome: string;
  adultos: number;
  criancas: number;
  whatsapp: string | null;
  observacao: string | null;
  /** ISO 8601. */
  created_at: string;
}

/* ————— Validação (compartilhada entre o convite e o painel admin) ————— */

function sanitize(value: unknown, maxLen: number): string {
  return String(value ?? "").trim().slice(0, maxLen);
}

function parseCount(value: unknown, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

/** Valida o payload. Retorna o RSVP normalizado ou uma mensagem de erro. */
export function validateRsvp(body: unknown): { rsvp?: RsvpInput; error?: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Dados inválidos." };
  }
  const b = body as Record<string, unknown>;

  const nome = sanitize(b.nome, 120);
  if (nome.length < 2) {
    return { error: "Informe o nome do convidado ou da família." };
  }

  const adultos = parseCount(b.adultos, 1, 30);
  if (adultos === null) {
    return { error: "Informe a quantidade de adultos (mínimo 1)." };
  }

  const criancas = parseCount(b.criancas, 0, 30);
  if (criancas === null) {
    return { error: "Informe a quantidade de crianças (0 se não houver)." };
  }

  const whatsapp = sanitize(b.whatsapp, 20);
  if (whatsapp && whatsapp.replace(/\D/g, "").length < 10) {
    return { error: "Informe um WhatsApp válido com DDD." };
  }

  const observacao = sanitize(b.observacao, 500);

  return { rsvp: { nome, adultos, criancas, whatsapp, observacao } };
}

/* ————— Postgres ————— */

const COLUMNS = "id, nome, adultos, criancas, whatsapp, observacao, created_at";

interface RawRow {
  id: string;
  nome: string;
  adultos: number;
  criancas: number;
  whatsapp: string | null;
  observacao: string | null;
  created_at: Date | string | null;
}

function toRecord(row: RawRow): RsvpRecord {
  let created: string;
  if (row.created_at instanceof Date) {
    created = row.created_at.toISOString();
  } else if (row.created_at) {
    created = String(row.created_at);
  } else {
    created = new Date(0).toISOString();
  }
  return {
    id: String(row.id),
    nome: row.nome,
    adultos: Number(row.adultos) || 0,
    criancas: Number(row.criancas) || 0,
    whatsapp: row.whatsapp || null,
    observacao: row.observacao || null,
    created_at: created,
  };
}

/* ————— Modo mock: data/rsvps.json ————— */

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "rsvps.json");

async function readFileRows(): Promise<RsvpRecord[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Registros antigos (sem id) ganham um id estável pela posição, que passa
    // a ser persistido na próxima gravação.
    return parsed.map((r: Partial<RawRow>, i) =>
      toRecord({
        id: typeof r.id === "string" ? r.id : "legacy-" + i,
        nome: String(r.nome ?? ""),
        adultos: Number(r.adultos),
        criancas: Number(r.criancas),
        whatsapp: r.whatsapp ?? null,
        observacao: r.observacao ?? null,
        created_at: r.created_at ?? null,
      })
    );
  } catch {
    return [];
  }
}

async function writeFileRows(rows: RsvpRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(rows, null, 2), "utf-8");
}

/* ————— API pública ————— */

/** Lista todas as confirmações, mais recentes primeiro. */
export async function listRsvps(): Promise<RsvpRecord[]> {
  const pool = getPool();
  if (pool) {
    const { rows } = await pool.query<RawRow>(
      "select " + COLUMNS + " from rsvps order by created_at desc"
    );
    return rows.map(toRecord);
  }
  const rows = await readFileRows();
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Grava uma nova confirmação e devolve o registro criado. */
export async function createRsvp(input: RsvpInput): Promise<RsvpRecord> {
  const pool = getPool();
  if (pool) {
    const { rows } = await pool.query<RawRow>(
      "insert into rsvps (nome, adultos, criancas, whatsapp, observacao) " +
        "values ($1, $2, $3, $4, $5) returning " + COLUMNS,
      [input.nome, input.adultos, input.criancas, input.whatsapp || null, input.observacao || null]
    );
    return toRecord(rows[0]);
  }

  const record: RsvpRecord = {
    id: randomUUID(),
    nome: input.nome,
    adultos: input.adultos,
    criancas: input.criancas,
    whatsapp: input.whatsapp || null,
    observacao: input.observacao || null,
    created_at: new Date().toISOString(),
  };
  const rows = await readFileRows();
  rows.push(record);
  await writeFileRows(rows);
  return record;
}

/** Atualiza uma confirmação. Devolve `null` se o id não existir. */
export async function updateRsvp(id: string, input: RsvpInput): Promise<RsvpRecord | null> {
  const pool = getPool();
  if (pool) {
    // `id::text` evita erro de sintaxe do Postgres se o id não for um uuid válido.
    const { rows } = await pool.query<RawRow>(
      "update rsvps set nome = $2, adultos = $3, criancas = $4, whatsapp = $5, observacao = $6 " +
        "where id::text = $1 returning " + COLUMNS,
      [id, input.nome, input.adultos, input.criancas, input.whatsapp || null, input.observacao || null]
    );
    return rows[0] ? toRecord(rows[0]) : null;
  }

  const rows = await readFileRows();
  const index = rows.findIndex((r) => r.id === id);
  if (index === -1) return null;
  rows[index] = {
    ...rows[index],
    nome: input.nome,
    adultos: input.adultos,
    criancas: input.criancas,
    whatsapp: input.whatsapp || null,
    observacao: input.observacao || null,
  };
  await writeFileRows(rows);
  return rows[index];
}

/** Exclui uma confirmação. Devolve `false` se o id não existir. */
export async function deleteRsvp(id: string): Promise<boolean> {
  const pool = getPool();
  if (pool) {
    const result = await pool.query("delete from rsvps where id::text = $1", [id]);
    return (result.rowCount ?? 0) > 0;
  }

  const rows = await readFileRows();
  const remaining = rows.filter((r) => r.id !== id);
  if (remaining.length === rows.length) return false;
  await writeFileRows(remaining);
  return true;
}
