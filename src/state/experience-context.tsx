"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { scrollToProgress } from "@/controls/cinematic-scroll";
import { getDiscovery } from "@/data/interactables";
import {
  playDiscoveryChime,
  startAmbience,
  stopAmbience,
} from "@/lib/ambient-audio";
import { explorationStore } from "@/state/exploration-store";
import type {
  ExperienceMode,
  ExplorationPhase,
  LocationId,
} from "@/types/experience";

interface ExperienceState {
  /** Exploration phase, including transitions. */
  phase: ExplorationPhase;
  /** Derived mode for UI that only cares which world-state we are in. */
  mode: ExperienceMode;
  activeLocation: LocationId;
  /** 0..1 cinematic progress (throttled readout for UI, not per-frame). */
  journeyProgress: number;
  /** Current cinematic sequence label, e.g. "B — The Approach". */
  sequence: string;
  /** Discovery currently within interaction range, if any. */
  activeDiscoveryId: string | null;
  /** Discovery whose panel is open, if any. */
  inspectedId: string | null;
  discoveredIds: readonly string[];
  pointerLocked: boolean;
  logOpen: boolean;
  entered: boolean;
  soundOn: boolean;
  qualityTier: "auto" | "low" | "medium" | "high";
  requestFreeRoam: () => void;
  requestCinematic: () => void;
  /** Called by the camera rig when a transition completes. */
  completeTransition: (phase: "cinematic" | "free-roam") => void;
  setActiveLocation: (location: LocationId) => void;
  reportJourney: (progress: number, sequence: string) => void;
  setActiveDiscovery: (id: string | null) => void;
  inspectActive: () => void;
  closeInspection: () => void;
  setPointerLocked: (locked: boolean) => void;
  openLog: () => void;
  closeLog: () => void;
  revisitDiscovery: (id: string) => void;
  returnToAwakening: () => void;
  enterExperience: () => void;
  toggleSound: () => void;
  cycleQuality: () => void;
}

const ExperienceContext = createContext<ExperienceState | null>(null);

/**
 * Low-frequency exploration state for UI. High-frequency state (scroll,
 * pose, input) lives in exploration-store.ts outside React.
 */
export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<ExplorationPhase>("cinematic");
  const [activeLocation, setActiveLocation] =
    useState<LocationId>("the-awakening");
  const [journeyProgress, setJourneyProgress] = useState(0);
  const [sequence, setSequence] = useState("A — Arrival");
  const [activeDiscoveryId, setActiveDiscoveryId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<readonly string[]>([]);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [qualityTier, setQualityTier] = useState<
    "auto" | "low" | "medium" | "high"
  >("auto");
  const activeDiscoveryRef = useRef<string | null>(null);

  const requestFreeRoam = useCallback(() => {
    setPhase((current) =>
      current === "cinematic" ? "entering-free-roam" : current,
    );
  }, []);

  const requestCinematic = useCallback(() => {
    setPhase((current) =>
      current === "free-roam" ? "returning-to-cinematic" : current,
    );
    setInspectedId(null);
  }, []);

  const completeTransition = useCallback(
    (next: "cinematic" | "free-roam") => setPhase(next),
    [],
  );

  const reportJourney = useCallback((progress: number, label: string) => {
    setJourneyProgress((current) =>
      Math.abs(current - progress) > 0.004 ? progress : current,
    );
    setSequence((current) => (current === label ? current : label));
  }, []);

  const setActiveDiscovery = useCallback((id: string | null) => {
    if (activeDiscoveryRef.current === id) return;
    activeDiscoveryRef.current = id;
    setActiveDiscoveryId(id);
  }, []);

  const inspectActive = useCallback(() => {
    const id = activeDiscoveryRef.current;
    if (!id || !getDiscovery(id)) return;
    setInspectedId(id);
    playDiscoveryChime();
    setDiscoveredIds((current) =>
      current.includes(id) ? current : [...current, id],
    );
  }, []);

  const closeInspection = useCallback(() => setInspectedId(null), []);
  const openLog = useCallback(() => setLogOpen(true), []);
  const closeLog = useCallback(() => setLogOpen(false), []);

  const revisitDiscovery = useCallback(
    (id: string) => {
      if (!discoveredIds.includes(id)) return;
      setLogOpen(false);
      setInspectedId(id);
    },
    [discoveredIds],
  );

  const enterExperience = useCallback(() => {
    setEntered(true);
    if (soundOn) void startAmbience();
  }, [soundOn]);

  const toggleSound = useCallback(() => {
    setSoundOn((current) => {
      const next = !current;
      if (next) void startAmbience();
      else stopAmbience();
      return next;
    });
  }, []);

  const cycleQuality = useCallback(() => {
    setQualityTier((current) =>
      current === "auto"
        ? "high"
        : current === "high"
          ? "medium"
          : current === "medium"
            ? "low"
            : "auto",
    );
  }, []);

  const returnToAwakening = useCallback(() => {
    setLogOpen(false);
    setInspectedId(null);
    setPhase((current) => {
      if (current === "free-roam") {
        explorationStore.returnProgress = 0;
        return "returning-to-cinematic";
      }
      if (current === "cinematic") scrollToProgress(0);
      return current;
    });
  }, []);

  const value = useMemo<ExperienceState>(
    () => ({
      phase,
      mode:
        phase === "free-roam" || phase === "entering-free-roam"
          ? "free-roam"
          : "cinematic",
      activeLocation,
      journeyProgress,
      sequence,
      activeDiscoveryId,
      inspectedId,
      discoveredIds,
      pointerLocked,
      logOpen,
      entered,
      soundOn,
      qualityTier,
      requestFreeRoam,
      requestCinematic,
      completeTransition,
      setActiveLocation,
      reportJourney,
      setActiveDiscovery,
      inspectActive,
      closeInspection,
      setPointerLocked,
      openLog,
      closeLog,
      revisitDiscovery,
      returnToAwakening,
      enterExperience,
      toggleSound,
      cycleQuality,
    }),
    [
      phase,
      activeLocation,
      journeyProgress,
      sequence,
      activeDiscoveryId,
      inspectedId,
      discoveredIds,
      pointerLocked,
      logOpen,
      entered,
      soundOn,
      qualityTier,
      requestFreeRoam,
      requestCinematic,
      completeTransition,
      reportJourney,
      setActiveDiscovery,
      inspectActive,
      closeInspection,
      openLog,
      closeLog,
      revisitDiscovery,
      returnToAwakening,
      enterExperience,
      toggleSound,
      cycleQuality,
    ],
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience(): ExperienceState {
  const context = useContext(ExperienceContext);
  if (!context) {
    throw new Error("useExperience must be used inside <ExperienceProvider>");
  }
  return context;
}
