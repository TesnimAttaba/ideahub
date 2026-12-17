import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import StatusBadge from "@/components/StatusBadge";
import IdeaActions from "@/components/IdeaActions";
export const dynamic = "force-dynamic";

export default async function MyIdeasPage() {
  // L'identité vient de la session, jamais du navigateur
  const user = await getCurrentUser();

  const myIdeas = await prisma.idea.findMany({
    where: { userId: user.id },
    include: { _count: { select: { votes: true, comments: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
  <main className="mx-auto max-w-5xl px-4 py-12">
    <div className="mb-8">
      <h1 className="text-4xl font-bold tracking-tight text-white">
        My Ideas<span className="text-blue-400">.</span>
      </h1>
      <p className="mt-3 text-slate-400">
        Track your submissions, follow their progress, and manage your ideas.
      </p>
    </div>

    {myIdeas.length === 0 ? (
      <div className="rounded-2xl border border-white/10 bg-[#111a31] px-6 py-16 text-center">
        <h2 className="text-xl font-semibold text-white">
          No ideas yet
        </h2>
        <p className="mt-2 text-slate-400">
          You have not proposed any idea yet.
        </p>
      </div>
    ) : (
      <ul className="space-y-5">
        {myIdeas.map((idea) => (
          <li
            key={idea.id}
            className="rounded-2xl border border-white/10 bg-[#111a31] p-6 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-blue-500/30"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-white">
                {idea.title}
              </h2>
              <StatusBadge status={idea.status} />
            </div>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
              <span>{idea.category}</span>
              <span>▲ {idea._count.votes} votes</span>
              <span>💬 {idea._count.comments} comments</span>
              <span>{idea.createdAt.toLocaleDateString("fr-FR")}</span>
            </div>

            {idea.status === "rejected" && (
              <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                <span className="font-semibold">Rejection reason:</span>{" "}
                {idea.rejectionReason}
              </p>
            )}

            <div className="mt-5 border-t border-white/10 pt-4">
              <IdeaActions id={idea.id} />
            </div>
          </li>
        ))}
      </ul>
    )}
  </main>
);
}