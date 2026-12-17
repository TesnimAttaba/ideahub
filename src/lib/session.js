import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "session";
const secret = new TextEncoder().encode(process.env.SESSION_SECRET);

// Crée le cookie de session après un login réussi
export async function createSession(userId) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,                                  // illisible par JavaScript
    secure: process.env.NODE_ENV === "production",   // HTTPS en production
    sameSite: "lax",                                 // limite le CSRF
    path: "/",
    maxAge: 60 * 60 * 24 * 7,                        // 7 jours
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// Retourne l'utilisateur connecté (lu dans la DB) ou null
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    return await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, username: true, fullName: true, role: true },
    });
  } catch {
    return null; // jeton falsifié ou expiré
  }
}

// Helpers de permissions pour les routes protégées
export async function requireLogin() {
  const user = await getCurrentUser();
  if (!user) {
    return { error: Response.json({ error: "Connexion requise." }, { status: 401 }) };
  }
  return { user };
}

export async function requireAdmin() {
  const { user, error } = await requireLogin();
  if (error) return { error };
  if (user.role !== "admin") {
    return { error: Response.json({ error: "Accès refusé." }, { status: 403 }) };
  }
  return { user };
}