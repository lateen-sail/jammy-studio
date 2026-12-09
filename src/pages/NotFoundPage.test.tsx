import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NotFoundPage } from "@/pages/NotFoundPage";
import { renderWithProviders } from "@/test/render";

describe("NotFoundPage", () => {
  it("[1303] 見つからないことを伝え、ホームへのリンクを出す", async () => {
    renderWithProviders(<NotFoundPage />, { route: "/no-such-page" });

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "ページが見つかりません",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ホームへ戻る" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
