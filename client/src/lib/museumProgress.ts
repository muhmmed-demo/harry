// Design philosophy: persistent progress feels like a visitor's private museum record, never an exposed analytics dashboard.
import type { CreatureId, GalleryId } from "@/data/museumData";

export type ForestCreatureState = "hidden" | "discovered" | "interacted";

export type MuseumProgress = {
  exploredGalleries: GalleryId[];
  discoveredCreatures: CreatureId[];
  discoveredClues: string[];
  badges: string[];
  restrictedUnlocked: boolean;
  restrictedMidnightUnlocked: boolean;
  forestCreatureStates: Partial<Record<CreatureId, ForestCreatureState>>;
};

const storageKey = "magical-creatures-museum-progress-v1";

export const blankProgress: MuseumProgress = {
  exploredGalleries: [],
  discoveredCreatures: [],
  discoveredClues: [],
  badges: [],
  restrictedUnlocked: false,
  restrictedMidnightUnlocked: false,
  forestCreatureStates: {},
};

function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

function normalizeForestStates(states: Partial<Record<CreatureId, ForestCreatureState>> | undefined) {
  return Object.fromEntries(Object.entries(states ?? {}).filter(([, state]) => state === "hidden" || state === "discovered" || state === "interacted")) as Partial<Record<CreatureId, ForestCreatureState>>;
}

export function loadMuseumProgress(): MuseumProgress {
  if (typeof window === "undefined") return blankProgress;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return blankProgress;
    const saved = JSON.parse(raw) as Partial<MuseumProgress>;
    return {
      exploredGalleries: unique(saved.exploredGalleries ?? []),
      discoveredCreatures: unique(saved.discoveredCreatures ?? []),
      discoveredClues: unique(saved.discoveredClues ?? []),
      badges: unique(saved.badges ?? []),
      restrictedUnlocked: Boolean(saved.restrictedUnlocked),
      restrictedMidnightUnlocked: Boolean(saved.restrictedMidnightUnlocked),
      forestCreatureStates: normalizeForestStates(saved.forestCreatureStates),
    };
  } catch {
    return blankProgress;
  }
}

export function saveMuseumProgress(progress: MuseumProgress) {
  if (typeof window !== "undefined") window.localStorage.setItem(storageKey, JSON.stringify(progress));
}

export function discoverCreature(progress: MuseumProgress, creature: CreatureId, gallery: GalleryId, clue?: string): MuseumProgress {
  return {
    ...progress,
    exploredGalleries: unique([...progress.exploredGalleries, gallery]),
    discoveredCreatures: unique([...progress.discoveredCreatures, creature]),
    discoveredClues: clue ? unique([...progress.discoveredClues, clue]) : progress.discoveredClues,
  };
}

export function getForestCreatureState(progress: MuseumProgress, creature: CreatureId): ForestCreatureState {
  return progress.forestCreatureStates?.[creature] ?? "hidden";
}

export function updateForestCreatureState(progress: MuseumProgress, creature: CreatureId, nextState: ForestCreatureState, clue?: string): MuseumProgress {
  const currentState = getForestCreatureState(progress, creature);
  const rank: Record<ForestCreatureState, number> = { hidden: 0, discovered: 1, interacted: 2 };
  const resolvedState = rank[nextState] > rank[currentState] ? nextState : currentState;
  const next = { ...progress, forestCreatureStates: { ...(progress.forestCreatureStates ?? {}), [creature]: resolvedState } };
  if (resolvedState !== "interacted") return next;
  return {
    ...next,
    exploredGalleries: unique([...next.exploredGalleries, "forest"]),
    discoveredCreatures: unique([...next.discoveredCreatures, creature]),
    discoveredClues: clue ? unique([...next.discoveredClues, clue]) : next.discoveredClues,
  };
}

export function grantBadge(progress: MuseumProgress, badge: string): MuseumProgress {
  return { ...progress, badges: unique([...progress.badges, badge]) };
}
