"use client";

import { useState } from "react";
import IdeaCard from "@/components/IdeaCard";

const categories = [
  "All",
  "Projects",
  "Events",
  "Education",
  "Community",
  "Other",
];

export default function FeedList({ ideas }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");

  const visible = ideas
    .filter((i) =>
      (i.title + " " + i.description)
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .filter((i) => category === "All" || i.category === category)
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) {
        return Number(b.isFeatured) - Number(a.isFeatured);
      }
      if (sortBy === "popular") return b.votes - a.votes;
      return b.publishedAt.localeCompare(a.publishedAt);
    });

  return (
    <>
      {/* Search */}
      <div className="mt-8 space-y-5">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-500">
            ⌕
          </span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ideas..."
            className="w-full rounded-2xl border border-white/10 bg-[#111a31] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Categories and sorting */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  category === c
                    ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "border-white/10 bg-[#111a31] text-slate-400 hover:border-blue-400/50 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="ml-auto rounded-xl border border-white/10 bg-[#111a31] px-4 py-2 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="popular">Most popular</option>
            <option value="recent">Most recent</option>
          </select>
        </div>
      </div>

      {/* Ideas */}
      {visible.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#111a31] px-6 py-12 text-center">
          <p className="text-lg font-semibold text-white">
            No ideas found
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Try another search or choose a different category.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {visible.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </ul>
      )}
    </>
  );
}