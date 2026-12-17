import { prisma } from "@/lib/prisma";
import { requireLogin } from "@/lib/session";

const CATEGORIES = ["Projects", "Events", "Education", "Community", "Other"];

export async function POST(request) {
  // BR05 : seulement un utilisateur connecté
  const { user, error } = await requireLogin();
  if (error) return error;

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const title = String(body?.title ?? "").trim();
  const description = String(body?.description ?? "").trim();
  const category = String(body?.category ?? "");

  // Validation serveur
  if (title.length < 5 || title.length > 150) {
    return Response.json({ error: "Le titre doit contenir entre 5 et 150 caractères." }, { status: 400 });
  }
  if (description.length < 20 || description.length > 5000) {
    return Response.json({ error: "La description doit contenir entre 20 et 5000 caractères." }, { status: 400 });
  }
  if (!CATEGORIES.includes(category)) {
    return Response.json({ error: "Catégorie invalide." }, { status: 400 });
  }

  try {
    // userId vient de la session ; status n'est pas fourni : pending par défaut (BR03)
    const idea = await prisma.idea.create({
      data: { userId: user.id, title, description, category },
    });
    return Response.json(
      { idea: { id: idea.id, title: idea.title, status: idea.status } },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}