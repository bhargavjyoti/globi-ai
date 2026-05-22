export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_#f6f0e8,_#f8fafc_48%,_#e2e8f0)] px-6">
      <section className="w-full max-w-2xl rounded-3xl border border-white/70 bg-white/80 p-10 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          GlobiAI
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Travel planning, cleaned up and ready for your product UI.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
          The default Next.js starter has been removed so you can build on a
          clean app shell without the template links, icons, and placeholder
          content.
        </p>
      </section>
    </main>
  );
}
