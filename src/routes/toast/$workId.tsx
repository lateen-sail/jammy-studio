import { createFileRoute } from "@tanstack/react-router";

import { pageTitle } from "@/lib/pageTitle";
import { ToastPage } from "@/pages/ToastPage";

export const Route = createFileRoute("/toast/$workId")({
  head: () => pageTitle("設計書"),
  component: ToastPage,
});
