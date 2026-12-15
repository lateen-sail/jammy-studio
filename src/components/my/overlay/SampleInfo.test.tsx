import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { SampleInfo } from "@/components/my/overlay/SampleInfo";
import { renderWithProviders } from "@/test/render";

const TEXT =
  "提案はダミーのサンプルです。書いたアイデアは反映されません。作品はこのブラウザにだけ保存し、外部には送りません。";

beforeEach(() => {
  renderWithProviders(<SampleInfo />);
});

function button() {
  return screen.findByRole("button", { name: "提案について" });
}

describe("SampleInfo", () => {
  it("[1402] 最初はアイコンだけで、押すとサンプルであることと保存の扱いを伝える", async () => {
    expect(await button()).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(TEXT)).not.toBeVisible();

    fireEvent.click(await button());

    expect(await button()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(TEXT)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "情報の扱いを見る" }),
    ).toHaveAttribute("href", "/privacy");
  });

  it("[1402] もう一度押すか Esc で閉じ、フォーカスがアイコンに戻る", async () => {
    fireEvent.click(await button());
    fireEvent.click(await button());
    expect(screen.getByText(TEXT)).not.toBeVisible();

    fireEvent.click(await button());
    fireEvent.keyDown(screen.getByRole("link"), { key: "Escape" });
    expect(screen.getByText(TEXT)).not.toBeVisible();
    expect(await button()).toHaveFocus();
  });
});
