"use client";

import { getDiscovery, discoveries } from "@/data/interactables";
import { contactLinks, getProject, interests, profile } from "@/data/portfolio";
import { locations } from "@/data/locations";
import { useExperience } from "@/state/experience-context";

const panelClass =
  "panel-in pointer-events-auto max-h-[62dvh] w-[min(92vw,30rem)] overflow-y-auto rounded-[2rem] border border-white/20 bg-[#12141F]/60 px-6 py-6 shadow-[0_18px_55px_rgba(140,110,190,0.28)] backdrop-blur-xl sm:px-8";

function Ornament() {
  return (
    <div aria-hidden className="flex items-center justify-center gap-3 opacity-70">
      <span className="h-px w-10 bg-[#b89b62]" />
      <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[#b89b62]" />
      <span className="h-px w-10 bg-[#b89b62]" />
    </div>
  );
}

/**
 * In-world discovery interface. Content renders by discovery kind from
 * the central portfolio data — profile, project, interests, contact,
 * or landmark — on an ethereal pastel surface that stays readable on
 * mobile and never resets the camera.
 */
export function DiscoveryPanel() {
  const { inspectedId, closeInspection, discoveredIds, revisitDiscovery } =
    useExperience();
  if (!inspectedId) return null;
  const discovery = getDiscovery(inspectedId);
  if (!discovery) return null;

  const locationTitle =
    locations.find((location) => location.id === discovery.location)?.title ??
    "The Everdream";
  const project =
    discovery.kind === "project" ? getProject(discovery.contentKey) : undefined;

  return (
    <section data-ui className={panelClass} aria-label={discovery.title}>
      <p className="text-center font-mono text-[10px] uppercase tracking-[0.36em] opacity-70">
        {locationTitle} · Discovery
      </p>
      <h2 className="font-display mt-2 text-center text-3xl italic sm:text-4xl">
        {discovery.kind === "profile" ? profile.name : discovery.title}
      </h2>
      <div className="mt-4">
        <Ornament />
      </div>

      <div className="mt-5 space-y-4 text-sm leading-relaxed sm:text-[15px]">
        {discovery.kind === "profile" && (
          <>
            <p className="text-center font-mono text-[11px] uppercase tracking-[0.28em] opacity-75">
              {profile.role}
            </p>
            <p>{profile.introduction}</p>
            <p className="opacity-85">{profile.biography}</p>
            <div>
              <h3 className="font-display text-lg italic">Capabilities</h3>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-[#E9E1D2]/20 bg-[#12141F]/60 px-3 py-1 text-xs"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg italic">Interests</h3>
              <p className="mt-1 opacity-85">{profile.interests.join(" · ")}</p>
            </div>
            <p className="border-l-2 border-[#b89b62]/70 pl-4 italic opacity-90">
              {profile.philosophy}
            </p>
          </>
        )}

        {discovery.kind === "project" && project && (
          <>
            <p>{project.description}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] opacity-75">
              Status · {project.status}
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {project.technologies.map((technology) => (
                <li
                  key={technology}
                  className="rounded-full border border-[#E9E1D2]/20 bg-[#12141F]/60 px-3 py-1 text-xs"
                >
                  {technology}
                </li>
              ))}
            </ul>
            {project.image && (
              // Project previews are configured in portfolio data.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.image}
                alt={`${project.title} preview`}
                className="w-full rounded-2xl border border-white/20"
              />
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#E9E1D2] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#1A1C2A] transition-opacity hover:opacity-85"
                >
                  Visit live world
                </a>
              )}
              {project.repository && (
                <a
                  href={project.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#E9E1D2]/35 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors hover:bg-white/25"
                >
                  Repository
                </a>
              )}
              {!project.liveUrl && !project.repository && (
                <p className="text-xs italic opacity-70">
                  No public link yet — this world is still being dreamed.
                </p>
              )}
            </div>
          </>
        )}

        {discovery.kind === "interests" && (
          <ul className="space-y-4">
            {interests.map((interest) => (
              <li key={interest.id}>
                <h3 className="font-display text-lg italic">{interest.title}</h3>
                <p className="mt-0.5 opacity-85">{interest.description}</p>
              </li>
            ))}
          </ul>
        )}

        {discovery.kind === "contact" && (
          <>
            <p className="text-center opacity-90">
              The portal is open. Step through and say hello — every
              world here began as a conversation.
            </p>
            <div className="flex flex-col items-center gap-2 pt-1">
              {contactLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#E9E1D2] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#1A1C2A] transition-opacity hover:opacity-85"
                >
                  {link.label}
                </a>
              ))}
              {contactLinks.length === 0 && (
                <p className="text-xs italic opacity-70">
                  No contact links configured yet.
                </p>
              )}
            </div>
          </>
        )}

        {discovery.kind === "landmark" && <p>{discovery.description}</p>}
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        {discoveredIds.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous discovery"
              onClick={() => {
                const index = discoveredIds.indexOf(discovery.id);
                const prev =
                  discoveredIds[
                    (index - 1 + discoveredIds.length) % discoveredIds.length
                  ];
                revisitDiscovery(prev);
              }}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#E9E1D2]/30 transition-colors hover:bg-white/25"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next discovery"
              onClick={() => {
                const index = discoveredIds.indexOf(discovery.id);
                const next = discoveredIds[(index + 1) % discoveredIds.length];
                revisitDiscovery(next);
              }}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#E9E1D2]/30 transition-colors hover:bg-white/25"
            >
              →
            </button>
          </>
        )}
        <button
          type="button"
          onClick={closeInspection}
          className="rounded-full border border-[#E9E1D2]/30 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors hover:bg-white/25"
        >
          Continue dreaming
        </button>
      </div>
    </section>
  );
}

/**
 * Discovery log: revisit anything already found, see silhouettes of
 * what remains, and return to The Awakening without a nav bar.
 */
export function DiscoveryLog() {
  const {
    logOpen,
    closeLog,
    discoveredIds,
    revisitDiscovery,
    returnToAwakening,
  } = useExperience();
  if (!logOpen) return null;

  return (
    <section data-ui className={panelClass} aria-label="Discovery journal">
      <p className="text-center font-mono text-[10px] uppercase tracking-[0.36em] opacity-70">
        The Everdream
      </p>
      <h2 className="font-display mt-2 text-center text-3xl italic">
        Discovery Journal
      </h2>
      <div className="mt-4">
        <Ornament />
      </div>
      <p className="mt-3 text-center font-mono text-[11px] uppercase tracking-[0.26em] opacity-75">
        {discoveredIds.length} / {discoveries.length} discovered
      </p>

      <ul className="mt-5 space-y-2">
        {discoveries.map((discovery) => {
          const found = discoveredIds.includes(discovery.id);
          const locationTitle =
            locations.find((location) => location.id === discovery.location)
              ?.title ?? "";
          return (
            <li key={discovery.id}>
              <button
                type="button"
                disabled={!found}
                onClick={() => revisitDiscovery(discovery.id)}
                className={`flex w-full items-baseline justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  found
                    ? "border-white/20 bg-[#12141F]/60 hover:bg-white/25"
                    : "border-white/30 bg-[#12141F]/60 opacity-55"
                }`}
              >
                <span className="font-display text-base italic">
                  {found ? discovery.title : "Undiscovered"}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] opacity-70">
                  {locationTitle}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-center text-xs leading-relaxed opacity-75">
        Hints: The Origin waits west, The Atelier east, The Mindscape
        floats high to the north-west, and The Beyond glows north-east.
        Enter Free Roam and fly.
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={returnToAwakening}
          className="rounded-full bg-[#E9E1D2] px-5 py-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#1A1C2A] transition-opacity hover:opacity-85"
        >
          Return to The Awakening
        </button>
        <button
          type="button"
          onClick={closeLog}
          className="rounded-full border border-[#E9E1D2]/30 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors hover:bg-white/25"
        >
          Close
        </button>
      </div>
    </section>
  );
}
