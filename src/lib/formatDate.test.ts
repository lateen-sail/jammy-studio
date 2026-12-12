import { describe, expect, it } from "vitest";

import { formatDate } from "@/lib/formatDate";

describe("formatDate", () => {
  it("[2901] 月と日を2桁にそろえる", () => {
    expect(formatDate(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(formatDate(new Date(2026, 11, 31))).toBe("2026-12-31");
  });
});
