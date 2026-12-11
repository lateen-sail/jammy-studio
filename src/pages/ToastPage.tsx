import { getRouteApi, Navigate } from "@tanstack/react-router";

import { WorkNotFound } from "@/components/my/WorkNotFound";
import { isToastReady, resolveStep } from "@/features/studio/utils/stepState";
import { ExportActions } from "@/features/toast/components/ExportActions";
import { Takeaways } from "@/features/toast/components/Takeaways";
import { ToastContents } from "@/features/toast/components/ToastContents";
import { ToastCover } from "@/features/toast/components/ToastCover";
import { useTakeaways } from "@/features/toast/hooks/useTakeaways";
import { useWork } from "@/hooks/useWork";
import type { Work } from "@/types/work";

const routeApi = getRouteApi("/toast/$workId");

type ToastProps = {
  work: Work;
  update: ReturnType<typeof useWork>["update"];
};

function Toast({ work, update }: ToastProps) {
  const { takeaways, error, retry } = useTakeaways(work, update);

  return (
    <>
      <ToastCover work={work} />
      <Takeaways takeaways={takeaways} error={error} retry={retry} />
      <ToastContents work={work} />
      <ExportActions work={work} />
    </>
  );
}

/** 設計書。3つのステップが確定していなければ、スタジオへ移る */
export function ToastPage() {
  const { workId } = routeApi.useParams();
  const { work, status, update } = useWork(workId);

  if (status === "loading") return <p role="status">作品を読み込んでいます</p>;
  if (!work) return <WorkNotFound />;
  if (!isToastReady(work))
    return (
      <Navigate
        to="/studio/$workId"
        params={{ workId }}
        search={{ step: resolveStep(work, "rb") }}
        replace
      />
    );
  return <Toast work={work} update={update} />;
}
