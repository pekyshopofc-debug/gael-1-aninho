import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteRsvp, updateRsvp, validateRsvp } from "@/lib/rsvpStore";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

/** PATCH /api/admin/rsvps/:id — edita uma confirmação. */
export async function PATCH(request: Request, { params }: Context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sessão expirada. Entre novamente." }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const { rsvp, error } = validateRsvp(body);
  if (!rsvp) {
    return NextResponse.json({ error }, { status: 400 });
  }

  try {
    const record = await updateRsvp(id, rsvp);
    if (!record) {
      return NextResponse.json({ error: "Confirmação não encontrada." }, { status: 404 });
    }
    return NextResponse.json({ rsvp: record });
  } catch (err) {
    console.error("[admin] Erro ao editar confirmação:", err);
    return NextResponse.json({ error: "Não foi possível salvar. Tente novamente." }, { status: 500 });
  }
}

/** DELETE /api/admin/rsvps/:id — exclui uma confirmação. */
export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sessão expirada. Entre novamente." }, { status: 401 });
  }

  const { id } = await params;

  try {
    const removed = await deleteRsvp(id);
    if (!removed) {
      return NextResponse.json({ error: "Confirmação não encontrada." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin] Erro ao excluir confirmação:", err);
    return NextResponse.json({ error: "Não foi possível excluir. Tente novamente." }, { status: 500 });
  }
}
