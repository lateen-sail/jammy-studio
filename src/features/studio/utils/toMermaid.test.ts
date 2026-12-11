import { describe, expect, it } from "vitest";

import { sitemapToMermaid } from "@/features/studio/utils/toMermaid";
import type { PageItem } from "@/types/work";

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
