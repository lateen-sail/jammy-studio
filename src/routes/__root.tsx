import { createRootRoute } from "@tanstack/react-router";

import { RootLayout } from "@/components/my/navigation/RootLayout";
import { pageTitle } from "@/lib/pageTitle";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const Route = createRootRoute({
  head: () => pageTitle("ページが見つかりません"),
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});
