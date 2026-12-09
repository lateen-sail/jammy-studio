import { getRouteApi } from "@tanstack/react-router";

import { WorkNotFound } from "@/components/my/WorkNotFound";
import { useWork } from "@/hooks/useWork";

const routeApi = getRouteApi("/toast/$workId");

/** 設計書の枠。中身は #27 で作る */
export function ToastPage() {
  const { workId } = routeApi.useParams();
  const { work, status } = useWork(workId);

  if (status === "loading") return <p role="status">作品を読み込んでいます</p>;
  if (!work) return <WorkNotFound />;
  return <h1>{work.title}の設計書</h1>;
}
