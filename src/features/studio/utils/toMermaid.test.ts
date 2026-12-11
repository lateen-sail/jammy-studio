import mermaid from "mermaid";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  entitiesToMermaid,
  sitemapToMermaid,
} from "@/features/studio/utils/toMermaid";
import { requestProposal } from "@/lib/jammySamples";
import { SAMPLE_IDS } from "@/types/sample";
import type { EntityItem, PageItem } from "@/types/work";

function page(id: string, name: string, parentId?: string): PageItem {
  return { id, name, purpose: "", kind: "page", parentId };
}

describe("sitemapToMermaid", () => {
  it("[2103] parentId から、階層のある図のコードを作る", () => {
    const code = sitemapToMermaid([
      page("home", "ホーム"),
      page("search", "本を探す", "home"),
      page("detail", "本の詳細", "search"),
      page("mypage", "マイページ", "home"),
    ]);

    expect(code).toBe(
      [
        "mindmap",
        '  p0["ホーム"]',
        '    p1["本を探す"]',
        '      p2["本の詳細"]',
        '    p3["マイページ"]',
      ].join("\n"),
    );
  });

  it("[2103] 根が1つでなければ、「サイトマップ」の下にまとめる", () => {
    const code = sitemapToMermaid([
      page("home", "ホーム"),
      page("orphan", "親を消した画面", "removed"),
    ]);

    expect(code).toBe(
      [
        "mindmap",
        '  root["サイトマップ"]',
        '    p0["ホーム"]',
        '    p1["親を消した画面"]',
      ].join("\n"),
    );
  });

  it("[2103] 図の記号になる文字は、全角に置き換える", () => {
    const code = sitemapToMermaid([page("home", '"A" #1\n[b](c) `%%`')]);

    expect(code).toBe('mindmap\n  p0["＂A＂ ＃1 ［b］（c） ｀％％｀"]');
  });
});

describe("entitiesToMermaid", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const users: EntityItem = {
    id: "u",
    name: "users",
    label: '"利用者"',
    pageIds: [],
    fields: [
      { name: "id", type: "id", primaryKey: true, required: true },
      { name: "name", type: "string", primaryKey: false, required: true },
    ],
  };
  // Mermaid の予約語と同じ名前
  const classes: EntityItem = {
    ...users,
    id: "c",
    name: "class",
    label: "授業",
    fields: [
      {
        name: "teacher_id",
        type: "id",
        primaryKey: false,
        foreignKey: "u",
        required: true,
      },
      {
        name: "helper_id",
        type: "id",
        primaryKey: false,
        foreignKey: "u",
        required: false,
      },
      {
        name: "room_id",
        type: "id",
        primaryKey: false,
        foreignKey: "removed",
        required: true,
      },
    ],
  };

  it("[2403] テーブルの項目と関係から、ER図のコードを作る", () => {
    expect(entitiesToMermaid([users, classes])).toBe(
      [
        "erDiagram",
        '  "users"["＂利用者＂"] {',
        "    id id PK",
        "    string name",
        "  }",
        '  "class"["授業"] {',
        "    id teacher_id FK",
        "    id helper_id FK",
        "    id room_id FK",
        "  }",
        '  "users" ||--o{ "class" : "teacher_id"',
        '  "users" |o--o{ "class" : "helper_id"',
      ].join("\n"),
    );
  });

  it("[2403] 予約語の名前でも、Mermaid が読める", async () => {
    expect(
      await mermaid.parse(entitiesToMermaid([users, classes])),
    ).toMatchObject({ diagramType: "er" });
  });

  it.each(SAMPLE_IDS)(
    "[2403] サンプル %s の ER図を、Mermaid が読める",
    async (sampleId) => {
      // 考える様子の待ち時間をなくす
      vi.stubGlobal("matchMedia", () => ({ matches: true }));
      const { items } = await requestProposal({ sampleId, jammy: "jenity" });

      expect(await mermaid.parse(entitiesToMermaid(items))).toMatchObject({
        diagramType: "er",
      });
    },
  );
});
