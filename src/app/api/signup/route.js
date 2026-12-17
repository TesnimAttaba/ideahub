import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// Validation côté serveur : on ne fait jamais confiance au navigateur
function validate({ fullName, username, email, password }) {
  const parts = fullName.split(/\s+/);
  if (parts.length < 2 || parts.some((p) => p.length < 2) || fullName.length > 100) {
    return "Entrez votre prénom et votre nom.";
  }
  if (!/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
    return "Username : 3 à 50 caractères (lettres, chiffres, _).";
  }
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Entrez un email valide.";
  }
  // bcrypt ne lit que les 72 premiers caractères
  if (password.length < 8 || password.length > 72) {
    return "Le mot de passe doit contenir entre 8 et 72 caractères.";
  }
  return null;
}

export async function POST(request) {
  // 1. Lire le JSON envoyé
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  // 2. Nettoyer les valeurs. Le champ "role" n'est JAMAIS lu (BR02)
  const fullName = String(body.fullName ?? "").trim();
  const username = String(body.username ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  // 3. Valider
  const problem = validate({ fullName, username, email, password });
  if (problem) {
    return Response.json({ error: problem }, { status: 400 });
  }

  try {
    // 4. BR01 : email et username uniques
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      const field = existing.email === email ? "email" : "username";
      return Response.json(
        { error: `Cet ${field} est déjà utilisé.` },
        { status: 409 }
      );
    }

    // 5. Hacher le mot de passe, puis créer le compte
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { fullName, username, email, passwordHash, role: "member" },
    });

    // 6. Répondre SANS le hash
    return Response.json(
      { user: { id: user.id, username: user.username } },
      { status: 201 }
    );
  } catch (e) {
    // Deux inscriptions simultanées : MySQL refuse le doublon (code P2002)
    if (e.code === "P2002") {
      return Response.json(
        { error: "Email ou username déjà utilisé." },
        { status: 409 }
      );
    }
    console.error(e);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}