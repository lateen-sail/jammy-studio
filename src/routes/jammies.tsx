import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "@/lib/pageTitle";
import { JammiesPage } from "@/pages/JammiesPage";

export const Route = createFileRoute("/jammies")({
  head: () => pageTitle("ジャミー"),
  component: JammiesPage,
});
