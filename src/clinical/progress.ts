import type { ClinicalProgress } from "./types";

const KEY = "surgectomy.clinical-progress.v1";
const empty: ClinicalProgress = {
  completedCaseIds: [], savedCaseIds: [], xp: 0, coins: 0, lastCompletedOn: null, streak: 0
};

function valid(value: unknown): value is ClinicalProgress {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<ClinicalProgress>;
  return Array.isArray(state.completedCaseIds) && state.completedCaseIds.every((item) => typeof item === "string") &&
    Array.isArray(state.savedCaseIds) && state.savedCaseIds.every((item) => typeof item === "string") &&
    Number.isInteger(state.xp) && state.xp! >= 0 && Number.isInteger(state.coins) && state.coins! >= 0 &&
    (state.lastCompletedOn === null || typeof state.lastCompletedOn === "string") &&
    Number.isInteger(state.streak) && state.streak! >= 0;
}

export function getClinicalProgress(): ClinicalProgress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...empty, completedCaseIds: [], savedCaseIds: [] };
    const parsed: unknown = JSON.parse(raw);
    return valid(parsed) ? parsed : { ...empty, completedCaseIds: [], savedCaseIds: [] };
  } catch {
    return { ...empty, completedCaseIds: [], savedCaseIds: [] };
  }
}

function persist(next: ClinicalProgress): ClinicalProgress {
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function toggleSavedCase(progress: ClinicalProgress, id: string): ClinicalProgress {
  const saved = progress.savedCaseIds.includes(id)
    ? progress.savedCaseIds.filter((item) => item !== id)
    : [...progress.savedCaseIds, id];
  return persist({ ...progress, savedCaseIds: saved });
}

export function completeClinicalCase(progress: ClinicalProgress, id: string, now = new Date()): ClinicalProgress {
  if (progress.completedCaseIds.includes(id)) return progress;
  const today = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
  const streak = progress.lastCompletedOn === today
    ? progress.streak
    : progress.lastCompletedOn === yesterday ? progress.streak + 1 : 1;
  return persist({
    ...progress,
    completedCaseIds: [...progress.completedCaseIds, id],
    xp: progress.xp + 50,
    coins: progress.coins + 15,
    streak,
    lastCompletedOn: today
  });
}
