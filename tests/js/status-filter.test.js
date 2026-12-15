import { describe, expect, it } from "vitest";
// Pure coverage for the Installed list's status filter and the Update-all plan.
import {
  countByStatus,
  formatUpdateAllSummary,
  matchesStatusFilter,
  planUpdateAll,
} from "../../src/manager-core.ts";

const pack = (name, extra = {}) => ({ name, enabled: true, dirty: false, ...extra });

describe("matchesStatusFilter", () => {
  const hasUpdate = (n) => n === "behind";

  it("'all' keeps everything", () => {
    expect(matchesStatusFilter(pack("x"), "all", hasUpdate)).toBe(true);
    expect(matchesStatusFilter(pack("x", { enabled: false }), "all", hasUpdate)).toBe(true);
  });

  it("'updates' keeps only packs the sweep found behind — both directions", () => {
    expect(matchesStatusFilter(pack("behind"), "updates", hasUpdate)).toBe(true);
    expect(matchesStatusFilter(pack("current"), "updates", hasUpdate)).toBe(false);
  });

  it("'disabled' keeps only disabled packs — both directions", () => {
    expect(matchesStatusFilter(pack("x", { enabled: false }), "disabled", hasUpdate)).toBe(true);
    expect(matchesStatusFilter(pack("x"), "disabled", hasUpdate)).toBe(false);
  });

  it("a disabled pack never counts as having an update (it cannot be updated)", () => {
    const always = () => true;
    expect(matchesStatusFilter(pack("x", { enabled: false }), "updates", always)).toBe(false);
  });
});

describe("countByStatus", () => {
  it("counts each filter over the same list", () => {
    const packs = [pack("a"), pack("b", { enabled: false }), pack("c")];
    expect(countByStatus(packs, (n) => n === "c")).toEqual({ all: 3, updates: 1, disabled: 1 });
  });
});

describe("planUpdateAll", () => {
  it("targets enabled packs with an update and skips dirty ones rather than forcing", () => {
    const packs = [pack("a"), pack("b", { dirty: true }), pack("c", { enabled: false }), pack("d")];
    const plan = planUpdateAll(packs, (n) => n !== "d");
    expect(plan.targets).toEqual(["a"]);
    expect(plan.skippedDirty).toEqual(["b"]);
  });

  it("is empty when nothing is behind", () => {
    expect(planUpdateAll([pack("a")], () => false)).toEqual({ targets: [], skippedDirty: [] });
  });
});

describe("formatUpdateAllSummary", () => {
  it("names every outcome bucket that is non-empty", () => {
    expect(
      formatUpdateAllSummary({ updated: ["a", "b"], failed: ["c"], skippedDirty: ["d"] }),
    ).toBe("2 updated · 1 failed: c · 1 skipped (local changes): d");
  });

  it("omits empty buckets", () => {
    expect(formatUpdateAllSummary({ updated: ["a"], failed: [], skippedDirty: [] })).toBe(
      "1 updated",
    );
  });
});
