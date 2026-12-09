import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "./render";

describe("renderWithProviders", () => {
  it("[401] 渡した要素を描画する", async () => {
    renderWithProviders(<h1>Jammy Studio</h1>);

    // ルーターは描画を非同期に始めるため、表示されるまで待つ（DE03）
    expect(
      await screen.findByRole("heading", { name: "Jammy Studio" }),
    ).toBeInTheDocument();
  });
});
