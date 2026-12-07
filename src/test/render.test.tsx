import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "./render";

describe("renderWithProviders", () => {
  it("[401] 渡した要素を描画する", () => {
    renderWithProviders(<h1>Jammy Studio</h1>);

    expect(
      screen.getByRole("heading", { name: "Jammy Studio" }),
    ).toBeInTheDocument();
  });
});
