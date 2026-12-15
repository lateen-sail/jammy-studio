import { afterEach, describe, expect, it, vi } from "vitest";

import {
  exportFileName,
  toJson,
  toMarkdown,
  toMermaidBlocks,
} from "@/features/toast/utils/toMarkdown";
import { requestProposal, requestTakeaways } from "@/lib/jammySamples";
import { entitiesToMermaid, sitemapToMermaid } from "@/lib/toMermaid";
import type { JammyKey, Work } from "@/types/work";

const EMPTY: Work = {
  id: "w",
  idea: "読んだ本の感想を記録するアプリ",
  title: "読んだ本の感想を記録するアプリ",
  sampleId: "reading",
  current: "rb",
  proposals: {},
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

async function sampleWork(): Promise<Work> {
  // 考える様子の待ち時間をなくす
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const load = <K extends JammyKey>(jammy: K) =>
    requestProposal({ sampleId: "reading", jammy });
  const [mappy, jenity, rb, takeaways] = await Promise.all([
    load("mappy"),
    load("jenity"),
    load("rb"),
    requestTakeaways("reading"),
  ]);
  return { ...EMPTY, proposals: { mappy, jenity, rb }, takeaways };
}

function headings(markdown: string, level: number) {
  const mark = `${"#".repeat(level)} `;
  return markdown
    .split("\n")
    .filter((line) => line.startsWith(mark))
    .map((line) => line.slice(mark.length));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("toMarkdown", () => {
  it("[2804] 題、画面、データ、API、学んだポイントの順に並べる", async () => {
    const markdown = toMarkdown(await sampleWork());

    expect(headings(markdown, 1)).toEqual([
      "読んだ本の感想を記録するアプリの設計書",
    ]);
    expect(headings(markdown, 2)).toEqual([
      "画面",
      "データ",
      "API",
      "学んだポイント",
    ]);
    expect(headings(markdown, 3)).toContain("本（`books`）");
    expect(headings(markdown, 3)).toContain("`POST /reviews`");
  });

  it("[2804] 図を mermaid のコードブロックで入れる", async () => {
    const work = await sampleWork();
    const markdown = toMarkdown(work);

    for (const code of [
      sitemapToMermaid(work.proposals.mappy?.items ?? []),
      entitiesToMermaid(work.proposals.jenity?.items ?? []),
    ]) {
      expect(markdown).toContain(`\`\`\`mermaid\n${code}\n\`\`\``);
    }
  });

  it("[2804] 画面、項目、API の例、学んだポイントの中身が入る", async () => {
    const markdown = toMarkdown(await sampleWork());

    expect(markdown).toContain(
      "| 本を探す ＞ 本の詳細 | 本の情報と、みんなの感想を読む |",
    );
    expect(markdown).toContain("| id | id | PK | 必須 |");
    expect(markdown).toContain("レスポンスの例\n\n```json\n{\n");
    expect(markdown).toContain(
      "- **アールビー**：APIは、画面の操作から決める。",
    );
  });

  it("[2804] 最後に、提案がダミーのサンプルであることを書く", async () => {
    expect(
      toMarkdown(await sampleWork())
        .trimEnd()
        .split("\n")
        .at(-1),
    ).toBe(
      "ジャミーの提案は、あらかじめ用意したダミーのサンプルです。書いたアイデアは提案に反映されません。",
    );
  });

  it("[2804] 利用者の書いた記号を、Markdown の記号として読ませない", () => {
    const markdown = toMarkdown({
      ...EMPTY,
      title: "<b>本</b>\n# [a](b)",
      proposals: {
        mappy: {
          jammy: "mappy",
          message: "",
          status: "confirmed",
          items: [
            { id: "p", name: "a|b *c*", purpose: "1行目\n2行目", kind: "page" },
          ],
        },
      },
    });

    expect(headings(markdown, 1)).toEqual([
      String.raw`\<b\>本\</b\> # \[a\](b)の設計書`,
    ]);
    expect(markdown).toContain(String.raw`| a\|b \*c\* | 1行目 2行目 | なし |`);
  });

  it("[2804] 例の中にコードブロックの記号があっても、外へ出さない", () => {
    const markdown = toMarkdown({
      ...EMPTY,
      proposals: {
        rb: {
          jammy: "rb",
          message: "",
          status: "confirmed",
          items: [
            {
              id: "e",
              method: "GET",
              path: "/",
              purpose: "",
              pageIds: [],
              responseExample: "```\n# 外",
            },
          ],
        },
      },
    });

    expect(markdown).toContain("````json\n```\n# 外\n````");
  });

  it("[2804] 項目がなければ「なし」と書き、学んだポイントがなければ見出しを省く", () => {
    const markdown = toMarkdown(EMPTY);

    expect(headings(markdown, 2)).toEqual(["画面", "データ", "API"]);
    expect(markdown).toContain("## 画面\n\nなし\n");
    expect(markdown).not.toContain("```");
  });
});

describe("toMermaidBlocks", () => {
  it("[2802] サイトマップと ER図を、コードブロックで続けて書く", async () => {
    const blocks = toMermaidBlocks(await sampleWork());

    expect(blocks.match(/```mermaid\n(\w+)/g)).toEqual([
      "```mermaid\nmindmap",
      "```mermaid\nerDiagram",
    ]);
  });
});

describe("toJson", () => {
  it("[2803] 読み直すと、元の作品と同じになる", async () => {
    const work = await sampleWork();

    expect(JSON.parse(toJson(work))).toEqual(work);
  });
});

describe("exportFileName", () => {
  const DATE = new Date(2026, 0, 5);

  it("[2801] 題と日付から作る", () => {
    expect(exportFileName("読書", "md", DATE)).toBe(
      "jammy-studio-読書-2026-01-05.md",
    );
  });

  it("[2801] ファイル名に使えない文字と空白を、- に置き換える", () => {
    expect(exportFileName('a/b\\c: "d"\n?', "json", DATE)).toBe(
      "jammy-studio-a-b-c-d-2026-01-05.json",
    );
  });
});
