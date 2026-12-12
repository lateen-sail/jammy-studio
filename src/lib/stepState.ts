import { JAMMY_KEYS, type JammyKey, type Work } from "@/types/work";

export type StepState = "done" | "current" | "next" | "locked";

function isConfirmed(work: Work, step: JammyKey) {
  return work.proposals[step]?.status === "confirmed";
}

/** 前のステップがすべて確定していれば開ける */
function canOpen(work: Work, step: JammyKey) {
  return JAMMY_KEYS.slice(0, JAMMY_KEYS.indexOf(step)).every((previous) =>
    isConfirmed(work, previous),
  );
}

export function getStepState(
  work: Work,
  step: JammyKey,
  current: JammyKey,
): StepState {
  if (step === current) return "current";
  if (!canOpen(work, step)) return "locked";
  return isConfirmed(work, step) ? "done" : "next";
}

/** 開けないステップを、確定していない最初のステップに替える */
export function resolveStep(work: Work, step: JammyKey): JammyKey {
  if (canOpen(work, step)) return step;
  return JAMMY_KEYS.find((key) => !isConfirmed(work, key)) ?? step;
}

export function isToastReady(work: Work) {
  return JAMMY_KEYS.every((step) => isConfirmed(work, step));
}
