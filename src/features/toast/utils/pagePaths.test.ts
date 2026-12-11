import { describe, expect, it } from "vitest";

import { pagePaths } from "@/features/toast/utils/pagePaths";
import type { PageItem } from "@/types/work";

function page(id: string, parentId?: string): PageItem {
  return { id, name: id, purpose: "", kind: "page", parentId };
}

describe("pagePaths", () => {
  it("[2701] トップを除いた親からの道順を、親のすぐ後ろに並べる", () => {
    const paths = pagePaths([
      page("ホーム"),
      page("探す", "ホーム"),
      page("設定", "ホーム"),
      page("詳細", "探す"),
      page("書く", "詳細"),
    ]);

    expect(paths.map(({ path }) => path)).toEqual([
      "ホーム",
      "探す",
      "探す ＞ 詳細",
      "探す ＞ 詳細 ＞ 書く",
      "設定",
    ]);
  });

  it("[2701] トップがいくつかあれば、トップから書く", () => {
    const paths = pagePaths([
      page("ホーム"),
      page("親を消した画面", "removed"),
      page("詳細", "ホーム"),
    ]);

    expect(paths.map(({ path }) => path)).toEqual([
      "ホーム",
      "ホーム ＞ 詳細",
      "親を消した画面",
    ]);
  });
});
