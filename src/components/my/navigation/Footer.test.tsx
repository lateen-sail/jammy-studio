import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Footer } from "@/components/my/navigation/Footer";
import { renderWithProviders } from "@/test/render";

describe("Footer", () => {
  it("[1402] サンプルであることと、保存の扱いを伝える", async () => {
    renderWithProviders(<Footer />);

    expect(await screen.findByRole("contentinfo")).toHaveTextContent(
      "ジャミーの提案は、あらかじめ用意したダミーのサンプルです。書いたアイデアは提案に反映されません。作品はこのブラウザにだけ保存し、外部には送りません。",
    );
  });
});
