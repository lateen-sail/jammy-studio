import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "@/lib/pageTitle";
import { HomePage } from "@/pages/HomePage";

export const Route = createFileRoute("/")({
  head: () => pageTitle("ホーム"),
  component: HomePage,
});
