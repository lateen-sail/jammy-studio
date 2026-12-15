import { describe, expect, it } from "vitest";

import {
  addItem,
  confirmStep,
  removeItem,
  renameItem,
  replaceProposal,
} from "@/features/studio/utils/editProposal";
import type { EndpointItem, EntityItem, PageItem, Work } from "@/types/work";

const home: PageItem = {
  id: "home",
  name: "ホーム",
  purpose: "見る",
  kind: "page",
  reason: "最初の画面だよ",
};
const books: PageItem = { ...home, id: "books", name: "本", parentId: "home" };
const entity: EntityItem = {
  id: "reviews",
  name: "reviews",
  label: "感想",
  fields: [],
  pageIds: ["home", "books"],
};
const endpoint: EndpointItem = {
  id: "list",
  method: "GET",
  path: "/reviews",
  purpose: "感想を読む",
  pageIds: ["books"],
  responseExample: "{}",
};

const base: Work = {
  id: "work",
  idea: "読書の記録",
  title: "読書の記録",
  sampleId: "reading",
  current: "mappy",
  proposals: {
    mappy: {
      jammy: "mappy",
      items: [home, books],
      message: "",
      status: "proposed",
    },
  },
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

/** 3つとも確定した作品 */
const confirmed: Work = {
  ...base,
  current: "rb",
  proposals: {
    mappy: {
      jammy: "mappy",
      items: [home, books],
      message: "",
      status: "confirmed",
    },
    jenity: {
      jammy: "jenity",
      items: [entity],
      message: "",
      status: "confirmed",
    },
    rb: { jammy: "rb", items: [endpoint], message: "", status: "confirmed" },
  },
};

function statuses({ proposals: { mappy, jenity, rb } }: Work) {
  return [mappy?.status, jenity?.status, rb?.status];
}

describe("renameItem", () => {
  it("[2204] 項目の名前だけを変える", () => {
    const work = renameItem(base, "mappy", { id: "books", name: "本を探す" });

    expect(work.proposals.mappy?.items).toEqual([
      home,
      { ...books, name: "本を探す", isRenamed: true },
    ]);
  });

  it("[2204][7206] データはテーブル名を、API は目的を変える", () => {
    const work = renameItem(
      renameItem(confirmed, "jenity", { id: "reviews", name: "comments" }),
      "rb",
      { id: "list", name: "レビューを読む" },
    );

    expect(work.proposals.jenity?.items).toEqual([
      { ...entity, name: "comments", isRenamed: true },
    ]);
    expect(work.proposals.rb?.items).toEqual([
      { ...endpoint, purpose: "レビューを読む", isRenamed: true },
    ]);
  });

  it("[2204] 同じ名前なら、作品を変えない", () => {
    expect(renameItem(confirmed, "mappy", { id: "home", name: "ホーム" })).toBe(
      confirmed,
    );
  });
});

describe("removeItem", () => {
  it("[2204] 項目を消し、後ろの提案の pageIds からも外す", () => {
    const { proposals } = removeItem(confirmed, "mappy", "books");

    expect(proposals.mappy?.items).toEqual([home]);
    expect(proposals.jenity?.items[0]?.pageIds).toEqual(["home"]);
    expect(proposals.rb?.items[0]?.pageIds).toEqual([]);
  });

  it("[2204] データを消しても、ほかの提案の項目は変わらない", () => {
    const { proposals } = removeItem(confirmed, "jenity", "reviews");

    expect(proposals.jenity?.items).toEqual([]);
    expect(proposals.mappy).toEqual(confirmed.proposals.mappy);
    expect(proposals.rb?.items).toEqual([endpoint]);
  });
});

describe("addItem", () => {
  it("[2204] 最後に足す", () => {
    const item: PageItem = { ...home, id: "new", name: "設定" };

    expect(addItem(base, "mappy", item).proposals.mappy?.items).toEqual([
      home,
      books,
      item,
    ]);
  });
});

describe("confirmStep", () => {
  it("[2204] confirmed にし、今のステップを次のジャミーにする", () => {
    const work = confirmStep(base, "mappy");

    expect(work.proposals.mappy?.status).toBe("confirmed");
    expect(work.current).toBe("jenity");
  });

  it("[2204] 最後のステップでは、今のステップを変えない", () => {
    expect(confirmStep(confirmed, "rb").current).toBe("rb");
  });

  it("[2204] 直さずに確定し直しても、後ろは stale にならない", () => {
    expect(statuses(confirmStep(confirmed, "mappy"))).toEqual([
      "confirmed",
      "confirmed",
      "confirmed",
    ]);
  });
});

describe("replaceProposal", () => {
  it("[2302] 提案を入れ替え、後ろのステップを stale にする", () => {
    const work = replaceProposal(confirmed, {
      jammy: "mappy",
      items: [home],
      message: "",
      status: "proposed",
    });

    expect(work.proposals.mappy?.items).toEqual([home]);
    expect(statuses(work)).toEqual(["proposed", "stale", "stale"]);
  });
});

describe("stale", () => {
  it.each([
    ["名前を変える", renameItem(confirmed, "mappy", { id: "home", name: "x" })],
    ["消す", removeItem(confirmed, "mappy", "books")],
    ["足す", addItem(confirmed, "mappy", { ...home, id: "new" })],
  ])("[2204] %sと、後ろのステップだけ stale になる", (_, work) => {
    expect(statuses(work)).toEqual(["confirmed", "stale", "stale"]);
  });

  it("[2204] 提案のない後ろのステップは、ないまま", () => {
    expect(statuses(removeItem(base, "mappy", "books"))).toEqual([
      "proposed",
      undefined,
      undefined,
    ]);
  });
});
