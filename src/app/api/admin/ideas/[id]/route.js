import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function PATCH(request, { params }) {
  // BR09 : admin seulement (401 / 403)
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const ideaId = Number(id);
  if (!Number.isInteger(ideaId)) {
    return Response.json({ error: "Id invalide." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  const action = String(body?.action ?? "");

  const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
  if (!idea) {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  let data;
  switch (action) {
    case "approve":
      if (idea.status !== "pending") {
        return Response.json({ error: "Seule une idée pending peut être approuvée." }, { status: 409 });
      }
      data = { status: "approved", publishedAt: new Date(), rejectionReason: null };
      break;

    case "reject": {
      if (idea.status !== "pending") {
        return Response.json({ error: "Seule une idée pending peut être rejetée." }, { status: 409 });
      }
      const reason = String(body?.reason ?? "").trim();
      // BR12 : raison obligatoire
      if (reason.length < 5 || reason.length > 1000) {
        return Response.json({ error: "Une raison de rejet (5 à 1000 caractères) est obligatoire." }, { status: 400 });
      }
      data = { status: "rejected", rejectionReason: reason, isFeatured: false };
      break;
    }

    case "pin":
    case "unpin":
      // BR10 : seulement les idées approved
      if (idea.status !== "approved") {
        return Response.json({ error: "Seule une idée approved peut être épinglée." }, { status: 409 });
      }
      data = { isFeatured: action === "pin" };
      break;

    case "archive":
      if (idea.status !== "approved") {
        return Response.json({ error: "Seule une idée approved peut être archivée." }, { status: 409 });
      }
      data = { status: "archived", isFeatured: false };
      break;

    default:
      return Response.json({ error: "Action inconnue." }, { status: 400 });
  }

  const updated = await prisma.idea.update({ where: { id: ideaId }, data });
  return Response.json({ idea: { id: updated.id, status: updated.status, isFeatured: updated.isFeatured } });
}