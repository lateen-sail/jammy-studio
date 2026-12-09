import { getRouteApi } from "@tanstack/react-router";

import { WorkNotFound } from "@/components/my/WorkNotFound";
import { useWork } from "@/hooks/useWork";
import type { JammyKey } from "@/types/work";

const routeApi = getRouteApi("/studio/$workId");

const JAMMY_NAMES: Record<JammyKey, string> = {
  mappy: "マッピー",
  jenity: "ジェニティ",
  rb: "アールビー",
};

/** スタジオの枠。中身は #20 から作る */
export function StudioPage() {
  const { workId } = routeApi.useParams();
  const { step } = routeApi.useSearch();
  const { work, status } = useWork(workId);

  if (status === "loading") return <p role="status">作品を読み込んでいます</p>;
  if (!work) return <WorkNotFound />;
  return (
    <>
      <h1>{work.title}</h1>
      <p>{JAMMY_NAMES[step ?? work.current]}のステップ</p>
    </>
  );
}
