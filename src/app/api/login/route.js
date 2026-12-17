import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

// Hash factice : on compare toujours, même si l'email n'existe pas
const DUMMY_HASH = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8.4fVxj5b1v2hXUQp0FZ9J1y4mY2Wy";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!email || !password || password.length > 72) {
    return Response.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  // Même message dans les deux cas : on ne révèle pas si l'email existe
  if (!user || !ok) {
    return Response.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  }

  await createSession(user.id);
  return Response.json({ user: { id: user.id, username: user.username, role: user.role } });
}