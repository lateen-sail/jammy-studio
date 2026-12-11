import { describe, expect, it } from "vitest";

import { keptItems } from "@/features/studio/utils/keptItems";
import type { EntityItem, PageItem, Proposal } from "@/types/work";

const sample: PageItem = {
  id: "home",
  name: "ホーム",
  purpose: "見る",
  kind: "page",
  reason: "最初の画面だよ",
};
const renamed: PageItem = {
  ...sample,
  id: "books",
  name: "図書室",
  isRenamed: true,
};
const added: PageItem = {
  id: "new",
  name: "設定",
  purpose: "切り替える",
  kind: "page",
};

function proposalOf(items: PageItem[]): Proposal<"mappy"> {
  return { jammy: "mappy", items, message: "", status: "confirmed" };
}

describe("keptItems", () => {
  it("[2301] 名前を変えた項目と、手で足した項目だけを返す", () => {
    expect(keptItems(proposalOf([sample, renamed, added]))).toEqual([
      renamed,
      added,
    ]);
  });

  it("[2301] 直した項目がなければ、空を返す", () => {
    expect(keptItems(proposalOf([sample]))).toEqual([]);
  });

  it("[2301] データの項目も選べる", () => {
    const entity: EntityItem = {
      id: "reviews",
      name: "reviews",
      label: "感想",
      fields: [],
      pageIds: [],
      reason: "分けたの",
    };
    const edited = { ...entity, id: "books", isRenamed: true as const };

    expect(
      keptItems({
        jammy: "jenity",
        items: [entity, edited],
        message: "",
        status: "stale",
      }),
    ).toEqual([edited]);
  });
});
