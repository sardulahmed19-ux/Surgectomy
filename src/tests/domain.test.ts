import { beforeEach, describe, expect, it } from "vitest";
import { can, canEnterEnvironment } from "../domain/permissions";
import {
  getProgress,
  getAuditEvents,
  completeTopic,
  completionRate,
  saveAttempt
} from "../domain/progress";
import type { User } from "../domain/models";

const student: User = {
  id: "test-student",
  displayName: "Test Student",
  role: "student",
  activeEnvironment: "education"
};

beforeEach(() => {
  localStorage.clear();
});

describe("Permissions", () => {
  it("allows educational reading", () => {
    expect(can(student, "education.read")).toBe(true);
  });

  it("allows assessment submission", () => {
    expect(can(student, "assessment.submit")).toBe(true);
  });

  it("blocks clinical and hospital environments", () => {
    expect(canEnterEnvironment(student, "clinical")).toBe(false);
    expect(canEnterEnvironment(student, "hospital")).toBe(false);
  });
});

describe("Learning progress", () => {
  it("starts empty", () => {
    expect(getProgress().completedTopicIds).toEqual([]);
  });

  it("records completed topics without duplicates", () => {
    completeTopic(student, "peritoneum");
    const result = completeTopic(student, "peritoneum");
    expect(result.completedTopicIds).toEqual(["peritoneum"]);
    expect(getAuditEvents().filter((event) => event.action === "topic.completed")).toHaveLength(1);
  });

  it("ignores malformed browser data without throwing", () => {
    localStorage.setItem("surgectomy.progress.v1", JSON.stringify({ completedTopicIds: [4], assessmentAttempts: [] }));
    localStorage.setItem("surgectomy.audit.v1", JSON.stringify({ unexpected: true }));
    expect(getProgress().completedTopicIds).toEqual([]);
    expect(getAuditEvents()).toEqual([]);
  });

  it("calculates completion percentage", () => {
    expect(completionRate(["a", "b"], 4)).toBe(50);
    expect(completionRate([], 0)).toBe(0);
  });

  it("rejects invalid assessment results", () => {
    expect(() => saveAttempt(student, {
      id: "attempt-1",
      assessmentId: "test",
      score: 5,
      total: 3,
      submittedAt: new Date().toISOString()
    })).toThrow("Invalid assessment result.");
  });
});
