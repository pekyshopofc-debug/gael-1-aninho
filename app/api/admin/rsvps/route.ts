import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { createRsvp, validateRsvp } from "@/lib/rsvpStore";

export const runtime = "nodejs";

/** POST /api/admin/rsvps — adiciona um convidado manualmente pelo painel. */
export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sessão expirada. Entre novamente." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const { rsvp, error } = validateRsvp(body);
  if (!rsvp) {
    return NextResponse.json({ error }, { status: 400 });
  }

  try {
    const record = await createRsvp(rsvp);
    return NextResponse.json({ rsvp: record }, { status: 201 });
  } catch (err) {
    console.error("[admin] Erro ao adicionar confirmação:", err);
    return NextResponse.json(
      { error: "Não foi possível adicionar. Tente novamente." },
      { status: 500 }
    );
  }
}
