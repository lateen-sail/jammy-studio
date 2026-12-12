import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "@/lib/pageTitle";
import { StudioPage } from "@/pages/StudioPage";
import { JAMMY_KEYS, type JammyKey } from "@/types/work";

type StudioSearch = { step?: JammyKey };

/** 知らないステップは、ないときと同じに作品の今のステップを開く。zod は初回のファイルに入れないため使わない */
function validateStudioSearch(search: Record<string, unknown>): StudioSearch {
  const step = JAMMY_KEYS.find((key) => key === search.step);
  return step ? { step } : {};
}

export const Route = createFileRoute("/studio/$workId")({
  validateSearch: validateStudioSearch,
  head: () => pageTitle("スタジオ"),
  component: StudioPage,
});
