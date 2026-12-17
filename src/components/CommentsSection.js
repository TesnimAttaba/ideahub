"use client";

import { useEffect, useState } from "react";

export default function CommentsSection({ ideaId, currentUser }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function loadComments() {
    try {
      const response = await fetch(`/api/ideas/${ideaId}/comments`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load comments.");
      }

      setComments(data.comments);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
  }, [ideaId]);

  async function handleSubmit(event) {
    event.preventDefault();

    const text = content.trim();

    if (!text) {
      setError("Comment cannot be empty.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(`/api/ideas/${ideaId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add comment.");
      }

      setComments((previous) => [...previous, data.comment]);
      setContent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(commentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`/api/ideas/${ideaId}/comments`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ commentId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete comment.");
      }

      setComments((previous) =>
        previous.filter((comment) => comment.id !== commentId)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-[#111a31] p-6 shadow-lg shadow-black/10">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Discussion
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Share your thoughts with the community.
          </p>
        </div>

        <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-300">
          {comments.length}
        </span>
      </div>

      {/* Comments list */}
      {loading ? (
        <p className="mt-5 text-sm text-slate-400">
          Loading comments...
        </p>
      ) : comments.length === 0 ? (
        <div className="my-6 rounded-xl border border-dashed border-white/10 bg-[#0d1529] px-4 py-8 text-center">
          <p className="text-slate-300">
            No comments yet.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Be the first to share your thoughts!
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-xl border border-white/5 bg-[#0d1529] p-4 transition hover:border-blue-500/30"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-blue-300">
                  @{comment.author}
                </p>

                <p className="text-xs text-slate-500">
                  {new Date(comment.createdAt).toLocaleString()}
                </p>
              </div>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                {comment.content}
              </p>

              {currentUser &&
                (currentUser.id === comment.userId ||
                  currentUser.role === "admin") && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="mt-3 text-xs font-medium text-red-400 transition hover:text-red-300"
                  >
                    Delete comment
                  </button>
                )}
            </article>
          ))}
        </div>
      )}

      {/* Add comment form */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 border-t border-white/10 pt-5"
      >
        <label
          htmlFor="comment"
          className="mb-3 block text-sm font-semibold text-white"
        >
          Add a comment
        </label>

        <textarea
          id="comment"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={2000}
          rows={4}
          placeholder="Write your thoughts..."
          className="w-full resize-y rounded-xl border border-white/10 bg-[#0d1529] p-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {content.length}/2000
          </span>

          <button
            type="submit"
            disabled={sending || !content.trim()}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {sending ? "Sending..." : "Post comment"}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}