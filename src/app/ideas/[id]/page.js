import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CommentsSection from "@/components/CommentsSection";
import { getCurrentUser } from "@/lib/session";
export const dynamic = "force-dynamic";

export default async function IdeaDetailsPage({ params, searchParams }) { // NEW: searchParams
  const { id } = await params;
  const { comment } = await searchParams; 
  const focusOnLoad = comment === "1"; 

  const ideaId = Number(id);
  if (!Number.isInteger(ideaId)) notFound();
  const currentUser = await getCurrentUser();

  const row = await prisma.idea.findUnique({
    where: { id: ideaId },
    include: {
      user: { select: { username: true } },
      _count: { select: { votes: true, comments: true } },
    },
  });

  
  if (!row || row.status !== "approved") {
    notFound();
  }

  const idea = {
    ...row,
    author: row.user.username,
    votes: row._count.votes,
    comments: row._count.comments,
  };
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-blue-400 transition hover:text-blue-300"
      >
        ← Back to feed
      </Link>

      <article className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#111a31] p-6 shadow-xl shadow-black/20 sm:p-8">
        <div className="flex flex-wrap gap-3">
          {idea.isFeatured && (
            <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1 text-xs font-medium text-yellow-300">
              Featured
            </span>
          )}

          <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs font-medium text-blue-300">
            {idea.category}
          </span>
        </div>

        <h1 className="mt-6 text-3xl font-bold leading-tight text-white sm:text-4xl">
          {idea.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-400">
          <span>
            By <span className="font-medium text-blue-300">{idea.author}</span>
          </span>
          <span className="text-slate-600">•</span>
          <span>▲ {idea.votes} votes</span>
        </div>

        <div className="my-6 border-t border-white/10" />

        <p className="whitespace-pre-wrap text-base leading-8 text-slate-300">
          {idea.description}
        </p>
      </article>

      <CommentsSection
        ideaId={idea.id}
        currentUser={currentUser}
        focusOnLoad={focusOnLoad} 
      />
    </main>
  );
}