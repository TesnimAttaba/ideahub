import { prisma } from "@/lib/prisma";
import { requireLogin } from "@/lib/session";

export async function POST(_request, { params }) {
  const { user, error } = await requireLogin();
  if (error) return error;

  const { id } = await params;
  const ideaId = Number(id);

  if (!Number.isInteger(ideaId)) {
    return Response.json({ error: "Idée invalide." }, { status: 400 });
  }

  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    select: { id: true, status: true },
  });

  if (!idea || idea.status !== "approved") {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  try {
    await prisma.vote.upsert({
      where: {
        userId_ideaId: {
          userId: user.id,
          ideaId,
        },
      },
      create: {
        userId: user.id,
        ideaId,
      },
      update: {},
    });

    const votes = await prisma.vote.count({
      where: { ideaId },
    });

    return Response.json({ ok: true, votes, hasVoted: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, error } = await requireLogin();
  if (error) return error;

  const { id } = await params;
  const ideaId = Number(id);

  if (!Number.isInteger(ideaId)) {
    return Response.json({ error: "Idée invalide." }, { status: 400 });
  }

  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    select: { id: true, status: true },
  });

  if (!idea || idea.status !== "approved") {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  try {
    await prisma.vote.deleteMany({
      where: {
        userId: user.id,
        ideaId,
      },
    });

    const votes = await prisma.vote.count({
      where: { ideaId },
    });

    return Response.json({ ok: true, votes, hasVoted: false });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Erreur serveur." }, { status: 500 });
  }
}