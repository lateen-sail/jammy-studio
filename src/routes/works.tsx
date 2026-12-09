import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "@/lib/pageTitle";
import { WorksPage } from "@/pages/WorksPage";

export const Route = createFileRoute("/works")({
  head: () => pageTitle("作品"),
  component: WorksPage,
});
