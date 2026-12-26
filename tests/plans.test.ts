import { describe, expect, it } from "vitest";
import { checkScanQuota, checkSiteQuota, getPlan } from "../src/lib/plans";

describe("SaaS plan quotas", () => {
  it("enforces Free tier monthly scan limit (3/mo)", () => {
    expect(checkScanQuota("free", 0).allowed).toBe(true);
    expect(checkScanQuota("free", 2).remaining).toBe(1);
    const blocked = checkScanQuota("free", 3);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("allows unlimited scans on Agency tier", () => {
    const res = checkScanQuota("agency", 5000);
    expect(res.allowed).toBe(true);
    expect(res.limit).toBeNull();
  });

  it("enforces monitored site limits while allowing re-scans of existing domains", () => {
    expect(checkSiteQuota("free", 1, false).allowed).toBe(false);
    expect(checkSiteQuota("free", 1, true).allowed).toBe(true);
    expect(checkSiteQuota("starter", 4, false).allowed).toBe(true);
    expect(getPlan("unknown").id).toBe("free");
  });
});
