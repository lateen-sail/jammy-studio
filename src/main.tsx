import "@/styles/styles.css";

import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { loadFonts } from "@/lib/loadFonts";
import { router } from "@/router";

const root = document.getElementById("root");
if (!root) throw new Error("root の要素がない");

// 書体は、最初の画面を描いてから読み込む
const stopWaiting = router.subscribe("onRendered", () => {
  stopWaiting();
  void loadFonts();
});

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
