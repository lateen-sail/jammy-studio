import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Header } from "@/components/my/navigation/Header";
import { renderWithProviders } from "@/test/render";

describe("Header", () => {
  it("[1401] ロゴでホームへ、ナビゲーションでジャミーと作品へ移れる", async () => {
    renderWithProviders(<Header />);

    const banner = await screen.findByRole("banner");
    expect(
      within(banner).getByRole("link", { name: "Jammy Studio" }),
    ).toHaveAttribute("href", "/");
    const nav = within(banner).getByRole("navigation");
    expect(within(nav).getByRole("link", { name: "ジャミー" })).toHaveAttribute(
      "href",
      "/jammies",
    );
    expect(within(nav).getByRole("link", { name: "作品" })).toHaveAttribute(
      "href",
      "/works",
    );
  });
});
