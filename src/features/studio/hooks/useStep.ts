import { getRouteApi } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";

import { resolveStep } from "@/features/studio/utils/stepState";
import type { JammyKey, Work } from "@/types/work";

const routeApi = getRouteApi("/studio/$workId");

type UpdateWork = (change: (work: Work) => Work) => void;

/** クエリのステップを開き、作品の今のステップとして保存する */
export function useStep(work: Work, update: UpdateWork) {
  const navigate = routeApi.useNavigate();
  const { step: requested } = routeApi.useSearch();
  const step = resolveStep(work, requested ?? work.current);
  const isRedirecting = requested !== undefined && requested !== step;
  const isUnsaved = work.current !== step;

  useEffect(() => {
    if (isRedirecting)
      void navigate({ to: ".", search: { step }, replace: true });
  }, [isRedirecting, navigate, step]);

  useEffect(() => {
    if (isUnsaved) update((saved) => ({ ...saved, current: step }));
  }, [isUnsaved, step, update]);

  const go = useCallback(
    (next: JammyKey) => void navigate({ to: ".", search: { step: next } }),
    [navigate],
  );

  return { step, go };
}
