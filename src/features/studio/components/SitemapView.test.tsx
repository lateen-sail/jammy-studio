import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SitemapView } from "@/features/studio/components/SitemapView";
import type { PageItem } from "@/types/work";

vi.mock("@/components/my/display/MermaidDiagram", () => ({
  ["MermaidDiagram"]: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

const ITEMS: PageItem[] = [
  {
    id: "home",
    name: "ホーム",
    purpose: "最近の記録を見る",
    kind: "page",
    reason: "最初に見る画面だよ！",
  },
  {
    id: "books",
    name: "本を探す",
    purpose: "書名で探す",
    parentId: "home",
    kind: "list",
    reason: "まず本を見つけるよ！",
  },
  {
    id: "shop",
    name: "本屋のサイト",
    purpose: "本を買う",
    parentId: "removed",
    kind: "external",
  },
];

function renderView(items: PageItem[]) {
  return render(
    <SitemapView
      items={items}
      onRename={vi.fn()}
      onRemove={vi.fn()}
      onUndo={vi.fn()}
    />,
  );
}

describe("SitemapView", () => {
  it("[2102] 各行に、名前、目的、親、種類、マッピーの理由が出る", () => {
    renderView(ITEMS);

    const rows = screen
      .getAllByRole("listitem")
      .map(({ textContent }) => textContent);
    expect(rows).toEqual([
      "ホーム目的最近の記録を見る親の画面なし種類ページなぜ？\u3000最初に見る画面だよ！",
      "本を探す目的書名で探す親の画面ホーム種類一覧なぜ？\u3000まず本を見つけるよ！",
      "本屋のサイト目的本を買う親の画面なし種類外部リンク",
    ]);
  });

  it("[2106] 図に、一覧でも確かめられるという説明がある", () => {
    renderView(ITEMS);

    const figure = screen.getByRole("figure");
    expect(
      within(figure).getByRole("img", { name: "サイトマップの図" }),
    ).toBeInTheDocument();
    expect(figure).toHaveTextContent("下の一覧でも確かめられます");
  });

  it("画面が1つもなければ、図を出さない", () => {
    renderView([]);

    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
  });
});
