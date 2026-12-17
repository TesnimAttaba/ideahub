"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function IdeaActions({ id }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleWithdraw() {
    if (!confirm("Supprimer définitivement cette idée, avec ses votes et commentaires ?")) return;
    const res = await fetch(`/api/ideas/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Une erreur est survenue.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-3">
      <div className="flex gap-2 text-sm">
        <Link href={`/my-ideas/${id}/edit`} className="rounded border px-3 py-1 hover:bg-white">
          Edit
        </Link>
        <button
          onClick={handleWithdraw}
          className="rounded border border-red-300 px-3 py-1 text-red-600 hover:bg-red-50"
        >
          Withdraw
        </button>
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}