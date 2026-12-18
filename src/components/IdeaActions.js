"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog"; // NEW

export default function IdeaActions({ id }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false); // NEW
  const [deleting, setDeleting] = useState(false); // NEW

  // NEW: runs only after the user clicks "Withdraw" in the dialog
  async function handleWithdraw() {
    setDeleting(true);
    setError("");

    try {
      const res = await fetch(`/api/ideas/${id}`, { method: "DELETE" });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong.");
        return;
      }

      router.refresh();
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-3 text-sm">
        <Link
          href={`/my-ideas/${id}/edit`}
          className="rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-2 font-medium text-blue-300 transition hover:bg-blue-500/20"
        >
          Edit
        </Link>

        <button
          onClick={() => setConfirmOpen(true)}
          className="rounded-xl border border-red-500/30 px-4 py-2 font-medium text-red-300 transition hover:bg-red-500/10"
        >
          Withdraw
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* NEW: confirmation dialog */}
      <ConfirmDialog
        open={confirmOpen}
        title="Withdraw this idea?"
        message="Your idea will be permanently deleted, along with its votes and comments. This action cannot be undone."
        confirmLabel="Withdraw"
        loading={deleting}
        onConfirm={handleWithdraw}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}