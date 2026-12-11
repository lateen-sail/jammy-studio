import { getRouteApi, useNavigate } from "@tanstack/react-router";

import { WorkNotFound } from "@/components/my/WorkNotFound";
import { EndpointStep } from "@/features/studio/components/EndpointStep";
import { EntityStep } from "@/features/studio/components/EntityStep";
import { SitemapStep } from "@/features/studio/components/SitemapStep";
import { StudioLayout } from "@/features/studio/components/StudioLayout";
import { useStep } from "@/features/studio/hooks/useStep";
import { confirmStep } from "@/features/studio/utils/editProposal";
import { useWork } from "@/hooks/useWork";
import type { JammyKey, Work } from "@/types/work";

const routeApi = getRouteApi("/studio/$workId");

type StudioProps = {
  work: Work;
  update: ReturnType<typeof useWork>["update"];
};

function Studio({ work, update }: StudioProps) {
  const { step, go } = useStep(work, update);
  const navigate = useNavigate();

  function confirmAndGo(jammy: JammyKey, next: JammyKey) {
    update((current) => confirmStep(current, jammy));
    go(next);
  }

  return (
    <StudioLayout work={work} step={step}>
      {step === "mappy" ? (
        <SitemapStep
          work={work}
          update={update}
          onConfirm={() => {
            confirmAndGo("mappy", "jenity");
          }}
        />
      ) : null}
      {step === "jenity" ? (
        <EntityStep
          work={work}
          update={update}
          onConfirm={() => {
            confirmAndGo("jenity", "rb");
          }}
        />
      ) : null}
      {step === "rb" ? (
        <EndpointStep
          work={work}
          update={update}
          onConfirm={() => {
            update((current) => confirmStep(current, "rb"));
            void navigate({
              to: "/toast/$workId",
              params: { workId: work.id },
            });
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
