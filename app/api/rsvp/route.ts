import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getSupabase, type Rsvp } from "@/lib/supabase";

export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "rsvps.json");

function sanitize(value: unknown, maxLen: number): string {
  return String(value ?? "").trim().slice(0, maxLen);
}

function parseCount(value: unknown, min: number, max: number): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

/** Validação do payload. Retorna o RSVP normalizado ou uma mensagem de erro. */
function validate(body: unknown): { rsvp?: Rsvp; error?: string } {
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

/** Persistência mock: acrescenta a confirmação em data/rsvps.json. */
async function saveToFile(rsvp: Rsvp): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });

  let existing: unknown[] = [];
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    existing = JSON.parse(raw);
    if (!Array.isArray(existing)) existing = [];
  } catch {
    // Arquivo ainda não existe — começa uma lista nova.
  }

  existing.push({ ...rsvp, created_at: new Date().toISOString() });
  await fs.writeFile(DATA_FILE, JSON.stringify(existing, null, 2), "utf-8");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { rsvp, error } = validate(body);
  if (!rsvp) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const supabase = getSupabase();

  if (supabase) {
    // Persistência real: tabela `rsvps` no Supabase (ver README).
    const { error: dbError } = await supabase.from("rsvps").insert({
      nome: rsvp.nome,
      adultos: rsvp.adultos,
      criancas: rsvp.criancas,
      whatsapp: rsvp.whatsapp || null,
      observacao: rsvp.observacao || null,
    });

    if (dbError) {
      console.error("[rsvp] Erro ao salvar no Supabase:", dbError.message);
      return NextResponse.json(
        { error: "Não foi possível salvar sua confirmação. Tente novamente." },
        { status: 500 }
      );
    }
  } else {
    // Modo mock: arquivo local + console (em serverless o arquivo é efêmero).
    console.log("[rsvp] Nova confirmação:", JSON.stringify(rsvp));
    try {
      await saveToFile(rsvp);
    } catch (fsError) {
      console.warn("[rsvp] Falha ao gravar arquivo local (ambiente somente leitura?):", fsError);
    }
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
