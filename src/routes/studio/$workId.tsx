import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { pageTitle } from "@/lib/pageTitle";
import { StudioPage } from "@/pages/StudioPage";
import { JAMMY_KEYS } from "@/types/work";

/** 知らないステップは、ないときと同じに作品の今のステップを開く */
const studioSearchSchema = z.object({
  step: z.enum(JAMMY_KEYS).optional().catch(undefined),
});

export const Route = createFileRoute("/studio/$workId")({
  validateSearch: studioSearchSchema,
  head: () => pageTitle("スタジオ"),
  component: StudioPage,
});
