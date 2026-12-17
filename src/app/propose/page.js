"use client";

import { useState } from "react";

const categories = ["Projects", "Events", "Education", "Community", "Other"];

export default function ProposePage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Projects");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
async function handleSubmit(e) {
  e.preventDefault();
  setSuccess(false);

  // Validation pour guider l'utilisateur (le serveur la refait) 
  if (title.trim().length < 5) {
    setError("Le titre doit contenir au moins 5 caractères.");
    return;
  }
  if (description.trim().length < 20) {
    setError("La description doit contenir au moins 20 caractères.");
    return;
  }

  setError("");
  setLoading(true);

  try {
    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, category }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Une erreur est survenue.");
      return;
    }

    setSuccess(true);
    setTitle("");
    setDescription("");
    setCategory("Projects");
  } catch {
    setError("Impossible de contacter le serveur.");
  } finally {
    setLoading(false);
  }
}
 return (
  <main className="mx-auto max-w-3xl px-4 py-12">
    <div className="mb-8 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-white">
        Share Your <span className="text-blue-400">Idea.</span>
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-slate-400">
        Have an innovative idea? Share it with the community and help turn
        your vision into reality.
      </p>
    </div>

    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-white/10 bg-[#111a31] p-6 shadow-xl shadow-black/20 sm:p-8"
    >
      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-slate-200">
          Idea Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={150}
          placeholder="Give your idea a clear title..."
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d1f] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-semibold text-slate-200">
          Description
        </label>
        <textarea
          id="description"
          rows={7}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Explain your idea, its purpose, and how it could help..."
          className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#080d1f] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-semibold text-slate-200">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d1f] px-4 py-3 text-white outline-none transition focus:border-blue-500"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
          Idea submitted! It is now pending approval
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Sending..." : "Submit idea →"}
      </button>
    </form>
  </main>
);
}
 