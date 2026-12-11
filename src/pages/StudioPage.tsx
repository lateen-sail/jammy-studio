import { getRouteApi } from "@tanstack/react-router";

import { WorkNotFound } from "@/components/my/WorkNotFound";
import { SitemapStep } from "@/features/studio/components/SitemapStep";
import { StudioLayout } from "@/features/studio/components/StudioLayout";
import { useStep } from "@/features/studio/hooks/useStep";
import { confirmStep } from "@/features/studio/utils/editProposal";
import { useWork } from "@/hooks/useWork";
import type { Work } from "@/types/work";

const routeApi = getRouteApi("/studio/$workId");

type StudioProps = {
  work: Work;
  update: ReturnType<typeof useWork>["update"];
};

function Studio({ work, update }: StudioProps) {
  const { step, go } = useStep(work, update);

  return (
    <StudioLayout work={work} step={step}>
      {step === "mappy" ? (
        <SitemapStep
          work={work}
          update={update}
          onConfirm={() => {
            update((current) => confirmStep(current, "mappy"));
            go("jenity");
          }}
        />
      ) : null}
    </StudioLayout>
  );
}

/** スタジオ */
export function StudioPage() {
  const { workId } = routeApi.useParams();
  const { work, status, update } = useWork(workId);

  if (status === "loading") return <p role="status">作品を読み込んでいます</p>;
  if (!work) return <WorkNotFound />;
  return <Studio work={work} update={update} />;
}
