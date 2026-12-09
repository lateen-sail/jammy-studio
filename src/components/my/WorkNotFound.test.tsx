import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WorkNotFound } from "@/components/my/WorkNotFound";
import { renderWithProviders } from "@/test/render";

describe("WorkNotFound", () => {
  it("[1304] 作品が見つからないことを伝え、作品の一覧へのリンクを出す", async () => {
    renderWithProviders(<WorkNotFound />, { route: "/studio/missing" });

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "作品が見つかりません",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "作品の一覧へ" })).toHaveAttribute(
      "href",
      "/works",
    );
  });
});
