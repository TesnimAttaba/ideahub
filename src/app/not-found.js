import Link from "next/link";

export const metadata = {
  title: "Page not found | IdeaHub",
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-6 py-16">
      {/* Background glow (same as the Feed) */}
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[100px]" />

      <div className="relative max-w-xl text-center">
        <p className="bg-linear-to-r from-sapphire to-petal bg-clip-text text-8xl font-extrabold tracking-tight text-transparent sm:text-9xl">
          404
        </p>

        <h1 className="mt-6 text-2xl font-bold text-white sm:text-3xl">
          Oops! This page seems to have disappeared
          <span className="text-blue-400">.</span>
        </h1>

        <p className="mt-3 text-slate-400">
          Don&apos;t worry, your ideas are still waiting for you!
        </p>

        <div className="mt-8 flex justify-center">
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}