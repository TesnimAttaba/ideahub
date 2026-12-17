import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import EditIdeaForm from "@/components/EditIdeaForm";

export const dynamic = "force-dynamic";

export default async function EditIdeaPage({ params }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const ideaId = Number(id);
  if (!user || !Number.isInteger(ideaId)) notFound();

  const idea = await prisma.idea.findUnique({ where: { id: ideaId } });
  // BR08 : seulement le propriétaire
  if (!idea || idea.userId !== user.id) notFound();

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-3xl font-bold text-sapphire">Edit idea</h1>

      {idea.status === "approved" && (
        <p className="mt-2 rounded bg-yellow-100 p-2 text-sm text-yellow-800">
          Cette idée est publiée. La modifier la remet en attente de validation et la retire du feed.
        </p>
      )}
      {idea.status === "archived" && (
        <p className="mt-2 rounded bg-gray-100 p-2 text-sm text-gray-700">
          Cette idée est archivée. La modifier la renverra en attente de validation.
        </p>
      )}

      <EditIdeaForm
        idea={{
          id: idea.id,
          title: idea.title,
          description: idea.description,
          category: idea.category,
        }}
      />
    </main>
  ); 
} 