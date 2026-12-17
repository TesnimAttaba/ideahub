export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#080d1f] px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-white">Idea</span>
          <span className="font-semibold text-blue-400">Hub</span>
        </p>

        <p className="text-sm text-slate-500">
          CSCC Tech Department · Share ideas, build the future.
        </p>
      </div>
    </footer>
  );
}