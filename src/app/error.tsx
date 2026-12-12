"use client";

/** Production error boundary: the dream stumbles gracefully, never blank. */
export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      className="grid h-dvh w-full place-items-center px-6 text-[#E9E1D2]"
      style={{
        background:
          "linear-gradient(180deg, #141A30 0%, #262040 42%, #3A2F47 74%, #57453A 100%)",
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
        <p className="mt-4 font-mono text-[10px] leading-relaxed opacity-50">
          {error.message}
          {error.digest ? ` · ${error.digest}` : ""}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-8 rounded-full bg-[#E9E1D2] px-7 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-[#1A1C2A] transition-opacity hover:opacity-85"
        >
          Re-enter the Everdream
        </button>
      </div>
    </main>
  );
}
