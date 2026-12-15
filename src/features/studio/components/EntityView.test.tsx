import { fireEvent, render, screen, within } from "@testing-library/react";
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

function renderView(items: EntityItem[], onRename = vi.fn()) {
  return render(
    <EntityView
      items={items}
      pages={PAGES}
      onRename={onRename}
      onRemove={vi.fn()}
      onUndo={vi.fn()}
    />,
  );
}

describe("EntityView", () => {
  it("[2402][7206] 各行に、項目、関係、使う画面、ジェニティの理由が出る", () => {
    renderView([USERS, SHARES]);

    const list = screen.getByRole("list", { name: "データの一覧" });
    const rows = within(list)
      .getAllByRole("listitem")
      .map(({ textContent }) => textContent);
    expect(rows).toEqual([
      "users項目id関係shares 1:N使う画面ホーム、マイページまとめたよ",
      "shares項目id, from_user_id, to_user_id関係users 1:N使う画面なし",
    ]);
  });

  it("[7206] 「名前を変える」でテーブル名を変え、使えない名前では理由が出る", () => {
    const onRename = vi.fn();
    renderView([USERS, SHARES], onRename);
    fireEvent.click(
      screen.getByRole("button", { name: "「shares」の名前を変える" }),
    );
    const field = screen.getByRole("textbox", { name: "テーブル名" });

    for (const [name, reason] of [
      ["おすすめ", "半角の小文字"],
      ["users", "同じテーブル名"],
    ] as const) {
      fireEvent.change(field, { target: { value: name } });
      fireEvent.click(screen.getByRole("button", { name: "保存する" }));
      expect(screen.getByRole("alert")).toHaveTextContent(reason);
    }
    expect(onRename).not.toHaveBeenCalled();

    fireEvent.change(field, { target: { value: "gifts" } });
    fireEvent.click(screen.getByRole("button", { name: "保存する" }));
    expect(onRename).toHaveBeenCalledWith("shares", "gifts");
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
