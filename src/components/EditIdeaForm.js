"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const categories = ["Projects", "Events", "Education", "Community", "Other"];

export default function EditIdeaForm({ idea }) {
  const router = useRouter();
  const [title, setTitle] = useState(idea.title);
  const [description, setDescription] = useState(idea.description);
  const [category, setCategory] = useState(idea.category);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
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
      const res = await fetch(`/api/ideas/${idea.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        return;
      }
      router.push("/my-ideas");
      router.refresh();
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium">Title</label>
        <input id="title" value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded border p-2" />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium">Description</label>
        <textarea id="description" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded border p-2" />
      </div>
      
<div>
  <label htmlFor="category" className="block text-sm font-medium text-white">
    Category
  </label>

  <select
    id="category"
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="mt-1 w-full rounded-xl border border-white/10 bg-[#111a31] p-3 text-white focus:border-blue-500 focus:outline-none"
  >
    {categories.map((c) => (
      <option key={c} value={c} className="bg-[#111a31] text-white">
        {c}
      </option>
    ))}
  </select>
</div>


      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={loading} className="rounded bg-sapphire px-4 py-2 font-medium text-white hover:bg-midnight disabled:opacity-50">
        {loading ? "Saving..." : "Save and resubmit"}
      </button>
    </form>
  );
}