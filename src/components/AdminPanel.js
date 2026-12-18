"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog"; // NEW

export default function AdminPanel({ ideas, comments }) {
  const router = useRouter();
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("ideas"); // "ideas" or "comments"
  const [search, setSearch] = useState("");
  const [commentToDelete, setCommentToDelete] = useState(null); // NEW: the comment waiting for confirmation
  const [deleting, setDeleting] = useState(false); // NEW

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

  // NEW: replaces the old deleteComment (no more window.confirm).
  // Runs only after the admin clicks "Delete" in the dialog.
  async function confirmDeleteComment() {
    if (!commentToDelete) return;

    setDeleting(true);
    setError("");

    try {
      const res = await fetch(
        `/api/ideas/${commentToDelete.ideaId}/comments`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ commentId: commentToDelete.id }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to delete comment.");
        return;
      }

      router.refresh();
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setDeleting(false);
      setCommentToDelete(null);
    }
  }

  const pending = ideas.filter((i) => i.status === "pending");
  const others = ideas.filter((i) => i.status !== "pending");

  // Filter comments by author, content or idea title
  const query = search.trim().toLowerCase();
  const filteredComments = query
    ? comments.filter(
        (c) =>
          c.author.toLowerCase().includes(query) ||
          c.content.toLowerCase().includes(query) ||
          c.ideaTitle.toLowerCase().includes(query)
      )
    : comments;

  const tabs = [
    { key: "ideas", label: "Ideas", count: pending.length, alert: pending.length > 0 },
    { key: "comments", label: "Comments", count: comments.length, alert: false },
  ];

  return (
    <div className="space-y-8 text-white">

      {/* Tabs */}
      <div
        role="tablist"
        className="mt-6 flex gap-2 border-b border-white/10"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "border-blue-400 text-white"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  tab.alert
                    ? "bg-yellow-400/15 text-yellow-300"
                    : "bg-blue-500/15 text-blue-300"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Message d'erreur */}
      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Ideas tab (Pending + All other ideas, unchanged) */}
      {activeTab === "ideas" && (
        <div className="space-y-10">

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
        </div>
      )}

      {/* Comments tab */}
      {activeTab === "comments" && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              Comment moderation
            </h2>

            <span className="rounded-full bg-blue-500/15 px-4 py-1 text-sm font-semibold text-blue-300">
              {query
                ? `${filteredComments.length} / ${comments.length}`
                : comments.length}
            </span>
          </div>

          {comments.length > 0 && (
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by author, comment or idea title..."
              aria-label="Search comments"
              className="mb-5 w-full rounded-xl border border-white/10 bg-[#111a31] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          )}

          {comments.length === 0 && (
            <p className="rounded-xl border border-white/10 bg-[#111a31] p-5 text-slate-400">
              No comments yet.
            </p>
          )}

          {comments.length > 0 && filteredComments.length === 0 && (
            <p className="rounded-xl border border-white/10 bg-[#111a31] p-5 text-slate-400">
              No comment matches your search.
            </p>
          )}

          <ul className="space-y-4">
            {filteredComments.map((comment) => (
              <li
                key={comment.id}
                className="rounded-2xl border border-white/10 bg-[#111a31] p-5 shadow-lg transition hover:border-blue-500/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-blue-300">
                    @{comment.author}
                  </p>

                  <p className="text-xs text-slate-500">
                    {new Date(comment.createdAt).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed text-slate-300">
                  {comment.content}
                </p>

                <p className="mt-3 text-sm text-slate-500">
                  On idea:{" "}
                  <Link
                    href={`/ideas/${comment.ideaId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 hover:underline"
                  >
                    {comment.ideaTitle}
                  </Link>
                </p>

                {/* NEW: opens the dialog instead of window.confirm */}
                <button
                  onClick={() => setCommentToDelete(comment)}
                  className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500"
                >
                  Delete comment
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* NEW: confirmation dialog */}
      <ConfirmDialog
        open={commentToDelete !== null}
        title="Delete this comment?"
        message={
          commentToDelete
            ? `The comment by @${commentToDelete.author} will be permanently deleted. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDeleteComment}
        onCancel={() => setCommentToDelete(null)}
      />

    </div>
  );
}