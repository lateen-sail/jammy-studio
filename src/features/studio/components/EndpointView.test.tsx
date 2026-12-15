import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EndpointView } from "@/features/studio/components/EndpointView";
import type { EndpointItem } from "@/types/work";

const ITEMS: EndpointItem[] = [
  {
    id: "create",
    method: "POST",
    path: "/reviews",
    purpose: "感想を残す",
    pageIds: ["new", "removed"],
    requestExample: '{"a":1}',
    responseExample: '{"id":"r1"}',
    reason: "ボタンがこれになるんだ",
  },
  {
    id: "list",
    method: "GET",
    path: "/reviews",
    purpose: "感想を読む",
    pageIds: [],
    responseExample: "{}",
  },
];

describe("EndpointView", () => {
  it("[2502][7205] 各行に、目的、メソッド、パス、使う画面、例、アールビーの理由が出る", () => {
    render(
      <EndpointView
        items={ITEMS}
        pages={[{ id: "new", name: "感想を書く", purpose: "", kind: "page" }]}
        onRename={vi.fn()}
        onRemove={vi.fn()}
        onUndo={vi.fn()}
      />,
    );

    const rows = within(screen.getByRole("list", { name: "APIの一覧" }))
      .getAllByRole("listitem")
      .map(({ textContent }) => textContent);
    expect(rows).toEqual([
      '感想を残すメソッドPOSTパス/reviews使う画面感想を書くリクエストの例{\n  "a": 1\n}レスポンスの例{\n  "id": "r1"\n}ボタンがこれになるんだ',
      "感想を読むメソッドGETパス/reviews使う画面なしレスポンスの例{}",
    ]);
  });
});
