"use client";

import { useState } from "react";
import Link from "next/link";

export default function IdeaCard({ idea }) {
  const [votes, setVotes] = useState(idea.votes);
  const [hasVoted, setHasVoted] = useState(idea.hasVoted);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVote() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const method = hasVoted ? "DELETE" : "POST";

      const res = await fetch(`/api/ideas/${idea.id}/vote`, {
        method,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          res.status === 401
            ? "Please log in to vote."
            : data.error || "An error occurred."
        );
        return;
      }

      setVotes(data.votes);
      setHasVoted(data.hasVoted);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <li className="group flex gap-4 rounded-2xl border border-white/10 bg-[#111a31] p-5 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5">

      {/* Vote button */}
      <button
        onClick={handleVote}
        disabled={loading}
        aria-label={hasVoted ? "Remove vote" : "Vote for this idea"}
        className={`flex w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border transition duration-200 ${
          hasVoted
            ? "border-blue-400 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
            : "border-white/10 bg-[#1b2945] text-blue-400 hover:border-blue-400/50 hover:bg-blue-500/10"
        } ${loading ? "cursor-wait opacity-60" : "cursor-pointer"}`}
      >
        <span className="text-lg">▲</span>
        <span className="font-bold">{votes}</span>
      </button>

      {/* Idea content */}
      <div className="min-w-0 flex-1">

        {/* Badges */}
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {idea.isFeatured && (
            <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-yellow-300">
               Featured
            </span>
          )}

          <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
            {idea.category}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-lg font-bold text-white transition group-hover:text-blue-300">
          <Link href={`/ideas/${idea.id}`}>
            {idea.title}
          </Link>
        </h2>

        {/* Description */}
        <p className="mt-2 break-words text-sm leading-7 text-slate-300">
          {idea.description}
        </p>

        {/* Author and comments */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>
            by <span className="font-medium text-slate-300">{idea.author}</span>
          </span>

          <span className="text-slate-600">·</span>

          <Link
            href={`/ideas/${idea.id}?comment=1#comments`}
            aria-label={`Go to the comments of "${idea.title}"`}
            className="rounded-md px-1.5 py-0.5 hover:bg-white/10 hover:text-blue-300"
          >
            💬 {idea.comments} comments
          </Link>
        </div>

        {/* Error */}
        {error && (
          <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
          </p>
        )}
      </div>
    </li>
  );
}