import { NextResponse } from "next/server";
import { createRsvp, validateRsvp } from "@/lib/rsvpStore";

export const runtime = "nodejs";

/** POST /api/rsvp — confirmação de presença enviada pelo convite. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { rsvp, error } = validateRsvp(body);
  if (!rsvp) {
    return NextResponse.json({ error }, { status: 400 });
  }

  try {
    await createRsvp(rsvp);
  } catch (err) {
    console.error("[rsvp] Erro ao salvar confirmação:", err);
    return NextResponse.json(
      { error: "Não foi possível salvar sua confirmação. Tente novamente." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
