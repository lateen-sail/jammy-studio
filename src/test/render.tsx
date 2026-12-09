import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

type WrapperOptions = { route?: string };

export function createWrapper({ route = "/" }: WrapperOptions = {}) {
  let current: ReactNode = null;
  const router = createRouter({
    routeTree: createRootRoute({ component: () => current }),
    history: createMemoryHistory({ initialEntries: [route] }),
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    current = children;
    return <RouterProvider router={router} />;
  };
}

export function renderWithProviders(
  ui: ReactElement,
  { route, ...options }: WrapperOptions & RenderOptions = {},
) {
  return render(ui, { wrapper: createWrapper({ route }), ...options });
}
