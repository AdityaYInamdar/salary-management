import { describe, expect, it } from "vitest";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

describe("formatCurrency", () => {
  it("formats USD correctly", () => {
    expect(formatCurrency(95000)).toBe("$95,000");
  });
  it("formats zero", () => {
    expect(formatCurrency(0)).toBe("$0");
  });
  it("rounds decimals", () => {
    expect(formatCurrency(75500.99)).toBe("$75,501");
  });
});

describe("formatDate", () => {
  it("formats ISO date string", () => {
    const result = formatDate("2023-06-15");
    expect(result).toContain("2023");
    expect(result).toContain("Jun");
  });
});

describe("formatNumber", () => {
  it("adds thousand separators", () => {
    expect(formatNumber(10000)).toBe("10,000");
  });
});
