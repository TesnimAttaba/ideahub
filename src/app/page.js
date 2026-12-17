import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import FeedList from "@/components/FeedList";

export const dynamic = "force-dynamic";

export default async function Home() {
  const currentUser = await getCurrentUser();

  // BR04 : seulement les idées approuvées
  const rows = await prisma.idea.findMany({
    where: { status: "approved" },
    include: {
      user: { select: { username: true } },
      _count: { select: { votes: true, comments: true } },
      votes: currentUser
        ? {
            where: { userId: currentUser.id },
            select: { id: true },
          }
        : false,
    },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
  });

  const ideas = rows.map((i) => ({
    id: i.id,
    title: i.title,
    description: i.description,
    category: i.category,
    isFeatured: i.isFeatured,
    author: i.user.username,
    votes: i._count.votes,
    comments: i._count.comments,
    hasVoted: currentUser ? i.votes.length > 0 : false,
    publishedAt: (i.publishedAt ?? i.createdAt).toISOString(),
  }));

  return (
    <main className="relative mx-auto max-w-5xl overflow-hidden px-4 py-12 sm:px-6">

      {/* Background glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[100px]" />

      {/* Hero section */}
     <section className="relative mb-10 text-center">
  <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
    Explore Ideas<span className="text-blue-400">.</span>
  </h1>

  <p className="mx-auto mt-4 max-w-2xl text-slate-400">
    Discover innovative ideas, share your thoughts, and help turn creative
    visions into reality.
  </p>
</section>

      {/* Feed */}
      <FeedList ideas={ideas} />
    </main>
  );
}