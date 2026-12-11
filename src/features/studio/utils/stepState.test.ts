import { describe, expect, it } from "vitest";

import {
  getStepState,
  isToastReady,
  resolveStep,
} from "@/features/studio/utils/stepState";
import type { Proposal, Work } from "@/types/work";

type Statuses = Partial<Record<"mappy" | "jenity" | "rb", Proposal["status"]>>;

function workWith({ mappy, jenity, rb }: Statuses = {}): Work {
  const base = { items: [], message: "" };
  return {
    id: "work",
    idea: "読書の記録",
    title: "読書の記録",
    sampleId: "reading",
    current: "mappy",
    proposals: {
      mappy: mappy && { ...base, jammy: "mappy", status: mappy },
      jenity: jenity && { ...base, jammy: "jenity", status: jenity },
      rb: rb && { ...base, jammy: "rb", status: rb },
    },
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  };
}

describe("getStepState", () => {
  it("[2001] 開いているステップは、確定していても current になる", () => {
    const work = workWith({ mappy: "confirmed" });

    expect(getStepState(work, "mappy", "mappy")).toBe("current");
  });

  it("[2001] 確定は done、次に開けるものは next、前が確定していないものは locked になる", () => {
    const work = workWith({ mappy: "confirmed", jenity: "confirmed" });

    expect(getStepState(work, "jenity", "mappy")).toBe("done");
    expect(getStepState(work, "rb", "mappy")).toBe("next");
    expect(getStepState(workWith(), "jenity", "mappy")).toBe("locked");
    expect(getStepState(workWith(), "rb", "mappy")).toBe("locked");
  });

  it.each(["proposed", "stale"] as const)(
    "[2001] 前のステップが %s なら、locked になる",
    (status) => {
      const work = workWith({
        mappy: "confirmed",
        jenity: status,
        rb: "confirmed",
      });

      expect(getStepState(work, "rb", "mappy")).toBe("locked");
    },
  );
});

describe("resolveStep", () => {
  it("[2003] locked のステップは、確定していない最初のステップに替わる", () => {
    expect(resolveStep(workWith(), "rb")).toBe("mappy");
    expect(resolveStep(workWith({ mappy: "confirmed" }), "rb")).toBe("jenity");
  });

  it("[2002] 開けるステップは、そのまま返る", () => {
    const work = workWith({ mappy: "confirmed" });

    expect(resolveStep(work, "mappy")).toBe("mappy");
    expect(resolveStep(work, "jenity")).toBe("jenity");
  });
});

describe("isToastReady", () => {
  it("[2001] 3つとも確定したときだけ、設計書へ移れる", () => {
    const confirmed = { mappy: "confirmed", jenity: "confirmed" } as const;

    expect(isToastReady(workWith({ ...confirmed, rb: "confirmed" }))).toBe(
      true,
    );
    expect(isToastReady(workWith({ ...confirmed, rb: "proposed" }))).toBe(
      false,
    );
  });
});
