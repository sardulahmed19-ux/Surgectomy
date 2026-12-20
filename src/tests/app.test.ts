import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

const roots: Array<{ root: Root; host: HTMLElement }> = [];
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function renderAt(hash: string) {
  window.history.replaceState(null, "", hash);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(React.createElement(App)));
  roots.push({ root, host });
  return host;
}

function click(element: HTMLElement | null) {
  if (!element) throw new Error("Expected an interactive element.");
  act(() => element.click());
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  for (const { root, host } of roots.splice(0)) {
    act(() => root.unmount());
    host.remove();
  }
  window.history.replaceState(null, "", "#overview");
});

describe("Surgectomy application flows", () => {
  it("opens the anatomy lab from the main navigation and keeps the route in the URL", () => {
    const host = renderAt("#overview");
    click(Array.from(host.querySelectorAll<HTMLButtonElement>("nav button")).find((button) => button.textContent?.includes("Anatomy lab")) ?? null);
    expect(host.querySelector("h1")?.textContent).toBe("Anatomy lab");
    expect(window.location.hash).toBe("#anatomy");
  });

  it("saves a completed formative assessment in browser progress", () => {
    const host = renderAt("#assessment");
    for (const question of ["q1", "q2", "q3"]) {
      const answer = host.querySelector<HTMLInputElement>(`input[name="${question}"]`);
      if (!answer) throw new Error(`Missing answer control for ${question}.`);
      click(answer);
    }
    click(Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find((button) => button.textContent?.trim() === "Submit assessment") ?? null);
    expect(host.textContent).toContain("Attempt saved in this browser.");
    const progress = JSON.parse(localStorage.getItem("surgectomy.progress.v1") ?? "{}");
    expect(progress.assessmentAttempts).toHaveLength(1);
  });

  it("filters the specialty registry and shows an empty search state", () => {
    const host = renderAt("#departments");
    const search = host.querySelector<HTMLInputElement>('input[type="search"]');
    if (!search) throw new Error("Missing specialty search input.");
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(search, "no matching specialty");
    act(() => search.dispatchEvent(new Event("input", { bubbles: true })));
    expect(host.textContent).toContain("No specialities match this search");
  });

  it("explains that clinical learning is unavailable", () => {
    const host = renderAt("#clinicals");
    expect(host.textContent).toContain("Clinical learning is not available in this prototype");
    expect(host.textContent).not.toContain("clinical learning space is ready");
  });

  it("shows a storage error when a topic cannot be saved", () => {
    const host = renderAt("#anatomy");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage blocked", "QuotaExceededError");
    });
    click(host.querySelector(".topic-link"));
    expect(host.querySelector('[role="status"]')?.textContent).toContain("browser storage is unavailable");
  });
});
