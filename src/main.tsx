import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

const root = document.getElementById("root");
if (!root) throw new Error("root の要素がない");

createRoot(root).render(
  <StrictMode>
    <h1>Jammy Studio</h1>
  </StrictMode>,
);
