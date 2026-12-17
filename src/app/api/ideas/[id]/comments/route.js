
import { prisma } from "@/lib/prisma";
import { requireLogin } from "@/lib/session";

// GET : récupérer les commentaires d'une idée approuvée
export async function GET(_request, { params }) {
  const { id } = await params;
  const ideaId = Number(id);

  if (!Number.isInteger(ideaId)) {
    return Response.json({ error: "ID invalide." }, { status: 400 });
  }

  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    select: { id: true, status: true },
  });

  if (!idea || idea.status !== "approved") {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  const comments = await prisma.comment.findMany({
    where: { ideaId },
    include: {
      user: { select: { username: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return Response.json({
    comments: comments.map((comment) => ({
      id: comment.id,
       userId: comment.userId,
      content: comment.content,
      author: comment.user.username,
      createdAt: comment.createdAt,
    })),
  });
}

// POST : ajouter un commentaire
export async function POST(request, { params }) {
    
  const { user, error } = await requireLogin();
  if (error) return error;

  const { id } = await params;
  const ideaId = Number(id);

  if (!Number.isInteger(ideaId)) {
    return Response.json({ error: "ID invalide." }, { status: 400 });
  }

  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    select: { id: true, status: true },
  });

  if (!idea || idea.status !== "approved") {
    return Response.json({ error: "Idée introuvable." }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const content = String(body?.content ?? "").trim();

  if (content.length < 1 || content.length > 2000) {
    return Response.json(
      { error: "Le commentaire doit contenir entre 1 et 2000 caractères." },
      { status: 400 }
    );
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      userId: user.id,
      ideaId,
    },
    include: {
      user: { select: { username: true } },
    },
  });

  return Response.json(
    {
      comment: {
        id: comment.id,
        userId: comment.userId,
        content: comment.content,
        author: comment.user.username,
        createdAt: comment.createdAt,
      },
    },
    { status: 201 }
  );
}


export async function DELETE(request, { params }) {
  const { user, error } = await requireLogin();
  if (error) return error;

  const { id } = await params;
  const ideaId = Number(id);

  if (!Number.isInteger(ideaId)) {
    return Response.json({ error: "Invalid idea ID." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const commentId = Number(body?.commentId);

  if (!Number.isInteger(commentId)) {
    return Response.json({ error: "Invalid comment ID." }, { status: 400 });
  }

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, userId: true, ideaId: true },
  });

  if (!comment || comment.ideaId !== ideaId) {
    return Response.json({ error: "Comment not found." }, { status: 404 });
  }

  const isAdmin = user.role === "admin";
  const isOwner = comment.userId === user.id;

  if (!isOwner && !isAdmin) {
    return Response.json(
      { error: "You are not allowed to delete this comment." },
      { status: 403 }
    );
  }

  await prisma.comment.delete({
    where: { id: commentId },
  });

  return Response.json({ message: "Comment deleted successfully." });
}
