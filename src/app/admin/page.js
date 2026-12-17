import { prisma } from "@/lib/prisma";
import AdminPanel from "@/components/AdminPanel";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

if (!user) redirect("/login");

if (user.role !== "admin") redirect("/");
  
  const rows = await prisma.idea.findMany({
    include: {
      user: { select: { username: true } },
      _count: { select: { votes: true, comments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const ideas = rows.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    category: i.category,
    status: i.status,
    isFeatured: i.isFeatured,
    rejectionReason: i.rejectionReason,
    author: i.user.username,
    votes: i._count.votes,  
    comments: i._count.comments,
  }));

  // Récupérer tous les commentaires
  const rowsComments = await prisma.comment.findMany({
    include: {
      user: { select: { username: true } },
      idea: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const comments = rowsComments.map((comment) => ({
    id: comment.id,
    ideaId: comment.idea.id,
    ideaTitle: comment.idea.title,
    content: comment.content,
    author: comment.user.username,
    createdAt: comment.createdAt.toISOString(),
  }));

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-3xl font-bold text-sapphire">
        Admin dashboard
      </h1>

      <AdminPanel ideas={ideas} comments={comments} />
    </main>
  );
}