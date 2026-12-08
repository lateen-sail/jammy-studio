import "@fontsource/anton";
import "@fontsource/mochiy-pop-one";
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-jp/700.css";
import "@/styles/styles.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "@/App";

const root = document.getElementById("root");
if (!root) throw new Error("root の要素がない");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
