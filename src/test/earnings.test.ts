import { describe, expect, it } from "vitest";

import { sellerShare } from "@/lib/earnings";

describe("sellerShare", () => {
  it("gives the uploader the admin's percent of the price", () => {
    expect(sellerShare(10000, 70)).toBe(7000);
    expect(sellerShare(10000, 50)).toBe(5000);
  });

  it("rounds down to whole toman and gives nothing for a free file", () => {
    expect(sellerShare(999, 70)).toBe(699);
    expect(sellerShare(0, 70)).toBe(0);
  });

  it("gives everything at 100 percent and nothing at 0 percent", () => {
    expect(sellerShare(25000, 100)).toBe(25000);
    expect(sellerShare(25000, 0)).toBe(0);
  });
});
