"use client";

/** Production error boundary: the dream stumbles gracefully, never blank. */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      className="grid h-dvh w-full place-items-center px-6 text-[#4a3f5e]"
      style={{
        background:
          "linear-gradient(180deg, #bfd8ee 0%, #e4d9f1 42%, #ebc5d8 74%, #f4ebdd 100%)",
      }}
    >
      <div className="max-w-md text-center">
        <p className="font-display text-5xl tracking-[0.2em]">RIXXS</p>
        <p className="font-heading mt-2 text-xs tracking-[0.5em] uppercase">
          Beyond the Canvas
        </p>
        <p className="mt-6 text-sm leading-relaxed">
          The dream flickered for a moment. Nothing is lost — step back
          in and The Awakening will be exactly where you left it.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 rounded-full bg-[#4a3f5e] px-7 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-[#f4ebdd] transition-opacity hover:opacity-85"
        >
          Re-enter the Everdream
        </button>
      </div>
    </main>
  );
}
