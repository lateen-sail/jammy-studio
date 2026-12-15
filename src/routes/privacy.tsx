import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "@/lib/pageTitle";
import { PrivacyPage } from "@/pages/PrivacyPage";

export const Route = createFileRoute("/privacy")({
  head: () => pageTitle("情報の扱い"),
  component: PrivacyPage,
});
