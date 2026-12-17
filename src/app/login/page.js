"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FormField from "@/components/FormField";
import Image from "next/image";
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email.includes("@") || password.length === 0) {
      setError("Entrez un email valide et votre mot de passe.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

 
return (
  <main className="flex min-h-[75vh] items-center justify-center px-4 py-12">
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111a31] p-8 shadow-2xl shadow-blue-500/5">

      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center">
  <Image
    src="/ideahub-logo.webp"
    alt="IdeaHub Logo"
    width={80}
    height={80}
    className="rounded-2xl object-contain"
  />
</div>

        <h1 className="text-3xl font-bold text-white">
          Welcome <span className="text-blue-400">Back</span>
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Log in to continue exploring ideas.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
        />

        <FormField
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
        />

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      {/* Signup link */}
      <p className="mt-6 text-center text-sm text-slate-400">
        Don't have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-blue-400 transition hover:text-blue-300"
        >
          Sign up
        </Link>
      </p>

    </div>
  </main>
);

}