"use client";

import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    bio: "",
    avatarUrl: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/profile");
        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        setProfile(data.user);
        setForm({
          fullName: data.user.fullName || "",
          username: data.user.username || "",
          bio: data.user.bio || "",
          avatarUrl: data.user.avatarUrl || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setProfile(data.user);
      setForm({
        fullName: data.user.fullName || "",
        username: data.user.username || "",
        bio: data.user.bio || "",
        avatarUrl: data.user.avatarUrl || "",
      });

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="p-8">Loading profile...</p>;

  if (!profile) return <p className="p-8 text-red-500">{error}</p>;

return (
  <main className="mx-auto max-w-4xl px-4 py-12">
    <div className="mb-8">
      <h1 className="text-4xl font-bold tracking-tight text-white">
        My Profile<span className="text-blue-400">.</span>
      </h1>
      <p className="mt-3 text-slate-400">
        Manage your personal information and customize your profile.
      </p>
    </div>

    {/* PROFILE DISPLAY */}
    <section className="mb-8 rounded-2xl border border-white/10 bg-[#111a31] p-6 shadow-xl sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt="Profile"
            className="h-28 w-28 rounded-full border-4 border-blue-500/20 object-cover"
          />
        ) : (
          <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-blue-500/20 bg-blue-600 text-4xl font-bold text-white">
            {(profile.username || "?")[0].toUpperCase()}
          </div>
        )}

        <div>
          <h2 className="text-2xl font-bold text-white">
            {profile.fullName || profile.username}
          </h2>
          <p className="mt-1 text-blue-400">@{profile.username}</p>
          {profile.bio && (
            <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-300">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      <div className="mt-7 border-t border-white/10 pt-5">
        <button
          onClick={() => {
            setEditing(!editing);
            setMessage("");
            setError("");
          }}
          className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
        >
          {editing ? "Cancel" : "Edit Profile"}
        </button>
      </div>
    </section>

    {message && (
      <p className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
        {message}
      </p>
    )}

    {error && (
      <p className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
        {error}
      </p>
    )}

    {/* EDIT FORM */}
    {editing && (
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-white/10 bg-[#111a31] p-6 shadow-xl sm:p-8"
      >
        <h2 className="border-b border-white/10 pb-4 text-xl font-bold text-white">
          Edit your information
        </h2>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">
            Full Name
          </label>
          <input
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            maxLength={100}
            className="w-full rounded-xl border border-white/10 bg-[#080d1f] p-3 text-white outline-none transition focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">
            Username
          </label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            maxLength={50}
            className="w-full rounded-xl border border-white/10 bg-[#080d1f] p-3 text-white outline-none transition focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">
            Bio
          </label>
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            rows={4}
            className="w-full resize-y rounded-xl border border-white/10 bg-[#080d1f] p-3 text-white outline-none transition focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">
            Profile Picture URL
          </label>
          <input
            name="avatarUrl"
            value={form.avatarUrl}
            onChange={handleChange}
            maxLength={500}
            placeholder="https://example.com/photo.jpg"
            className="w-full rounded-xl border border-white/10 bg-[#080d1f] p-3 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    )}
      <div className="mt-7 border-t border-white/10 pt-5">
  <div className="inline-block rounded-xl bg-blue-600 transition hover:bg-blue-500">
    <LogoutButton />
  </div>
</div>
  </main>
);
}
