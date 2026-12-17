import { prisma } from "@/lib/prisma";
import { requireLogin } from "@/lib/session";

const CATEGORIES = ["Projects", "Events", "Education", "Community", "Other"];

// Retourne l'idée seulement si elle appartient à l'utilisateur connecté (BR08)
async function findOwnIdea(params, user) {
  const { id } = await params;
  const ideaId = Number(id);
  if (!Number.isInteger(ideaId)) return null;
  const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
  if (!idea || idea.userId !== user.id) return null;
  return idea;
}

export async function PATCH(request, { params }) {
  const { user, error } = await requireLogin();
  if (error) return error;

  const idea = await findOwnIdea(params, user);
  if (!idea) {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const title = String(body?.title ?? "").trim();
  const description = String(body?.description ?? "").trim();
  const category = String(body?.category ?? "");

  // Validation du titre
  if (title.length < 5 || title.length > 150) {
    return Response.json(
      { error: "Le titre doit contenir entre 5 et 150 caractères." },
      { status: 400 }
    );
  }

  // Validation de la description
  if (description.length < 20 || description.length > 5000) {
    return Response.json(
      { error: "La description doit contenir entre 20 et 5000 caractères." },
      { status: 400 }
    );
  }

  // Validation de la catégorie
  if (!CATEGORIES.includes(category)) {
    return Response.json(
      { error: "Catégorie invalide." },
      { status: 400 }
    );
  }

  // Vérifier si l'utilisateur a réellement modifié quelque chose
  const hasChanged =
    title !== idea.title ||
    description !== idea.description ||
    category !== idea.category;

  // Aucun changement : conserver le statut actuel
  if (!hasChanged) {
    return Response.json({
      message: "Aucune modification détectée.",
      idea: {
        id: idea.id,
        status: idea.status,
      },
      changed: false,
    });
  }

  // Modification réelle : renvoyer l'idée en Pending (BR13 et BR14)
  const updated = await prisma.idea.update({
    where: { id: idea.id },
    data: {
      title,
      description,
      category,
      status: "pending",
      isFeatured: false,
      publishedAt: null,
      rejectionReason: null,
    },
  });

  return Response.json({
    message: "Idée modifiée avec succès. Elle doit être approuvée à nouveau.",
    idea: {
      id: updated.id,
      status: updated.status,
    },
    changed: true,
  });
}

export async function DELETE(_request, { params }) {
  const { user, error } = await requireLogin();
  if (error) return error;

  const idea = await findOwnIdea(params, user);
  if (!idea) {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  await prisma.idea.delete({ where: { id: idea.id } }); // Cascade : votes et comments
  return Response.json({ ok: true });
}