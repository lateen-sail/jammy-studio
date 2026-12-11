import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EntityView } from "@/features/studio/components/EntityView";
import type { EntityItem, PageItem } from "@/types/work";

const PAGES: PageItem[] = [
  { id: "home", name: "ホーム", purpose: "見る", kind: "page" },
  { id: "mypage", name: "マイページ", purpose: "見る", kind: "page" },
];
const ID = {
  name: "id",
  type: "id",
  primaryKey: true,
  required: true,
} as const;
const USERS: EntityItem = {
  id: "users",
  name: "users",
  label: "利用者",
  fields: [ID],
  pageIds: ["home", "removed", "mypage"],
  reason: "まとめたよ",
};
const SHARES: EntityItem = {
  id: "shares",
  name: "shares",
  label: "おすすめ",
  fields: [
    ID,
    {
      name: "from_user_id",
      type: "id",
      primaryKey: false,
      foreignKey: "users",
      required: true,
    },
    {
      name: "to_user_id",
      type: "id",
      primaryKey: false,
      foreignKey: "users",
      required: true,
    },
  ],
  pageIds: [],
};

function renderView(items: EntityItem[]) {
  return render(
    <EntityView
      items={items}
      pages={PAGES}
      onRename={vi.fn()}
      onRemove={vi.fn()}
      onUndo={vi.fn()}
    />,
  );
}

describe("EntityView", () => {
  it("[2402] 各行に、項目、関係、使う画面、ジェニティの理由が出る", () => {
    renderView([USERS, SHARES]);

    const list = screen.getByRole("list", { name: "データの一覧" });
    const rows = within(list)
      .getAllByRole("listitem")
      .map(({ textContent }) => textContent);
    expect(rows).toEqual([
      "利用者users項目id関係users 1 対 多 shares使う画面ホーム、マイページなぜ？　まとめたよ",
      "おすすめshares項目id, from_user_id, to_user_id関係users 1 対 多 shares使う画面なし",
    ]);
  });

  it("[2401] ER図の表に、項目と主キー、外部キーが出る", () => {
    renderView([USERS, SHARES]);

    const table = screen.getByRole("list", { name: "shares の項目" });
    expect(
      within(table)
        .getAllByRole("listitem")
        .map(({ textContent }) => textContent),
    ).toEqual(["id PK", "from_user_id FK", "to_user_id FK"]);
  });

  it("[2401] データが1つもなければ、図を出さない", () => {
    renderView([]);

    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
  });
});
