import { useCallback, useEffect, useState } from "react";

import {
  requestTakeaways,
  type SampleError,
  toSampleError,
} from "@/lib/jammySamples";
import type { Work } from "@/types/work";

type UpdateWork = (change: (work: Work) => Work) => void;

/** 学んだポイントを返す。なければ読み込み、作品に入れる */
export function useTakeaways(work: Work, update: UpdateWork) {
  const { sampleId, takeaways } = work;
  const isMissing = takeaways === undefined;
  const [error, setError] = useState<SampleError>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isMissing) return;
    const controller = new AbortController();
    const { signal } = controller;
    requestTakeaways(sampleId, signal).then(
      (loaded) => {
        if (!signal.aborted)
          update((current) => ({ ...current, takeaways: loaded }));
      },
      (caught: unknown) => {
        if (!signal.aborted) setError(toSampleError(caught));
      },
    );
    return () => {
      controller.abort();
    };
  }, [attempt, isMissing, sampleId, update]);

  const retry = useCallback(() => {
    setError(undefined);
    setAttempt((count) => count + 1);
  }, []);

  const missingStatus = error ? ("error" as const) : ("thinking" as const);
  return {
    takeaways,
    status: isMissing ? missingStatus : ("done" as const),
    error,
    retry,
  };
}
