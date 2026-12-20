import { beforeEach, describe, expect, it } from "vitest";
import { completeClinicalCase, getClinicalProgress, toggleSavedCase } from "./progress";

beforeEach(() => localStorage.clear());

describe("clinical case progress", () => {
  it("rewards a completed case once and persists completed and saved cases", () => {
    const first = completeClinicalCase(getClinicalProgress(), "case-a", new Date("2026-04-12T12:00:00Z"));
    const replay = completeClinicalCase(first, "case-a", new Date("2026-04-12T13:00:00Z"));
    const saved = toggleSavedCase(replay, "case-b");
    expect(saved.completedCaseIds).toEqual(["case-a"]);
    expect(saved.xp).toBe(50);
    expect(saved.coins).toBe(15);
    expect(saved.savedCaseIds).toEqual(["case-b"]);
    expect(getClinicalProgress()).toEqual(saved);
  });

  it("increments a streak for a consecutive-day completion", () => {
    const yesterday = completeClinicalCase(getClinicalProgress(), "case-a", new Date("2026-04-12T12:00:00Z"));
    const today = completeClinicalCase(yesterday, "case-b", new Date("2026-04-13T12:00:00Z"));
    expect(today.streak).toBe(2);
  });

  it("safely replaces malformed local progress with an empty record", () => {
    localStorage.setItem("surgectomy.clinical-progress.v1", JSON.stringify({ xp: -2 }));
    expect(getClinicalProgress()).toMatchObject({ completedCaseIds: [], savedCaseIds: [], xp: 0, coins: 0, streak: 0 });
  });
});
