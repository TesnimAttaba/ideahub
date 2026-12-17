"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
export default function AdminPanel({ ideas, comments }) {
  const router = useRouter();
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  // Envoie l'action au serveur, puis recharge les données
  async function send(id, payload) {
    setError("");
    const res = await fetch(`/api/admin/ideas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Une erreur est survenue.");
      return false;
    }
    router.refresh();
    return true;
  }

  async function confirmReject(id) {
    if (reason.trim().length < 5) {
      setError("Une raison de rejet (5 caractères minimum) est obligatoire.");
      return;
    }
    const ok = await send(id, { action: "reject", reason });
    if (ok) {
      setRejectingId(null);
      setReason("");
    }
  }
async function deleteComment(comment) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this comment?"
  );

  if (!confirmed) return;

  setError("");

  const res = await fetch(
    `/api/ideas/${comment.ideaId}/comments`,
    {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commentId: comment.id }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    setError(data.error || "Unable to delete comment.");
    return;
  }

  router.refresh();
}
  const pending = ideas.filter((i) => i.status === "pending");
  const others = ideas.filter((i) => i.status !== "pending");

  return (
  <div className="space-y-10 text-white">

    {/* Message d'erreur */}
    {error && (
      <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
        {error}
      </p>
    )}

    {/* Pending ideas */}
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          Pending review
        </h2>
        <span className="rounded-full bg-blue-500/15 px-4 py-1 text-sm font-semibold text-blue-300">
          {pending.length}
        </span>
      </div>

      {pending.length === 0 && (
        <p className="rounded-xl border border-white/10 bg-[#111a31] p-5 text-slate-400">
          No idea waiting for review.
        </p>
      )}

      <ul className="space-y-4">
        {pending.map((idea) => (
          <li
            key={idea.id}
            className="rounded-2xl border border-white/10 bg-[#111a31] p-5 shadow-lg transition hover:border-blue-500/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">
                {idea.title}
              </h3>
              <StatusBadge status={idea.status} />
            </div>

            <p className="mt-2 text-sm text-slate-400">
              by {idea.author} · {idea.category}
            </p>

            <p className="mt-3 leading-relaxed text-slate-300">
              {idea.description}
            </p>

            {rejectingId === idea.id ? (
              <div className="mt-5 space-y-3">
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Rejection reason (required)"
                  className="w-full rounded-xl border border-white/10 bg-[#080d1f] p-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500"
                />

                <div className="flex flex-wrap gap-3 text-sm">
                  <button
                    onClick={() => confirmReject(idea.id)}
                    className="rounded-xl bg-red-600 px-4 py-2 font-medium text-white transition hover:bg-red-500"
                  >
                    Confirm reject
                  </button>

                  <button
                    onClick={() => setRejectingId(null)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-slate-300 transition hover:bg-white/5"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <button
                  onClick={() => send(idea.id, { action: "approve" })}
                  className="rounded-xl bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-500"
                >
                  Approve
                </button>

                <button
                  onClick={() => {
                    setRejectingId(idea.id);
                    setReason("");
                    setError("");
                  }}
                  className="rounded-xl border border-red-500/30 px-4 py-2 font-medium text-red-300 transition hover:bg-red-500/10"
                >
                  Reject
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>

    {/* Other ideas */}
    <section>
      <h2 className="mb-5 text-2xl font-bold">
        All other ideas
      </h2>

      <ul className="space-y-4">
        {others.map((idea) => (
          <li
            key={idea.id}
            className="rounded-2xl border border-white/10 bg-[#111a31] p-5 shadow-lg transition hover:border-blue-500/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">
                {idea.isFeatured && <span title="Pinned">📌 </span>}
                {idea.title}
              </h3>
              <StatusBadge status={idea.status} />
            </div>

            <p className="mt-2 text-sm text-slate-400">
              by {idea.author} · {idea.votes} votes · {idea.comments} comments
            </p>

            {idea.status === "rejected" && (
              <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                Reason: {idea.rejectionReason}
              </p>
            )}

            {idea.status === "approved" && (
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <button
                  onClick={() =>
                    send(idea.id, {
                      action: idea.isFeatured ? "unpin" : "pin",
                    })
                  }
                  className="rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-2 font-medium text-blue-300 transition hover:bg-blue-500/20"
                >
                  {idea.isFeatured ? "Unpin" : "Pin"}
                </button>

                <button
                  onClick={() => send(idea.id, { action: "archive" })}
                  className="rounded-xl border border-white/15 px-4 py-2 text-slate-300 transition hover:bg-white/5"
                >
                  Archive
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>

    {/* Comment moderation */}
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          Comment moderation
        </h2>

        <span className="rounded-full bg-blue-500/15 px-4 py-1 text-sm font-semibold text-blue-300">
          {comments.length}
        </span>
      </div>

      {comments.length === 0 && (
        <p className="rounded-xl border border-white/10 bg-[#111a31] p-5 text-slate-400">
          No comments yet.
        </p>
      )}

      <ul className="space-y-4">
        {comments.map((comment) => (
          <li
            key={comment.id}
            className="rounded-2xl border border-white/10 bg-[#111a31] p-5 shadow-lg transition hover:border-blue-500/30"
          >
            <p className="font-semibold text-blue-300">
              @{comment.author}
            </p>

            <p className="mt-3 leading-relaxed text-slate-300">
              {comment.content}
            </p>

            <p className="mt-3 text-sm text-slate-500">
              On idea: {comment.ideaTitle}
            </p>

            <button
              onClick={() => deleteComment(comment)}
              className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500"
            >
              Delete comment
            </button>
          </li>
        ))}
      </ul>
    </section>

  </div>
);
}