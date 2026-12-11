import { JAMMIES } from "@/components/my/art/jammies";
import { pagePaths } from "@/features/toast/utils/pagePaths";
import { pageNames } from "@/lib/factText";
import { fieldKeys } from "@/lib/fieldKeys";
import { formatJson } from "@/lib/formatJson";
import { entitiesToMermaid, sitemapToMermaid } from "@/lib/toMermaid";
import type {
  EndpointItem,
  EntityField,
  EntityItem,
  PageItem,
  Takeaway,
  Work,
} from "@/types/work";

const NONE = "なし";

const SAMPLE_NOTE =
  "ジャミーの提案は、あらかじめ用意したダミーのサンプルです。書いたアイデアは提案に反映されません。";

/** 1行にまとめ、Markdown や HTML の記号として読まれないようにする */
function escapeText(text: string) {
  return text
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[\\`*_[\]<>|~&]/g, String.raw`\$&`);
}

/** 中身にある ` の並びより長い囲みで、コードブロックにする */
function codeBlock(language: string, code: string) {
  const longest = Math.max(
    2,
    ...(code.match(/`+/g) ?? []).map(({ length }) => length),
  );
  const fence = "`".repeat(longest + 1);
  return `${fence}${language}\n${code}\n${fence}`;
}

function table(header: string[], rows: string[][]) {
  const toRow = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return [header, header.map(() => "---"), ...rows].map(toRow).join("\n");
}

function reasonText(reason: string | undefined) {
  return reason ? escapeText(reason) : NONE;
}

function pageSection(pages: PageItem[]) {
  if (pages.length === 0) return ["## 画面", NONE];
  const items = new Map(pages.map((page) => [page.id, page]));
  const rows = pagePaths(pages).map(({ id, path }) => {
    const page = items.get(id);
    return [
      escapeText(path),
      escapeText(page?.purpose ?? ""),
      reasonText(page?.reason),
    ];
  });
  return [
    "## 画面",
    codeBlock("mermaid", sitemapToMermaid(pages)),
    table(["画面", "役割", "理由"], rows),
  ];
}

function fieldRow(field: EntityField) {
  return [
    escapeText(field.name),
    field.type,
    fieldKeys(field).join(", "),
    field.required ? "必須" : "任意",
  ];
}

function entitySection(entities: EntityItem[], pages: PageItem[]) {
  if (entities.length === 0) return ["## データ", NONE];
  return [
    "## データ",
    codeBlock("mermaid", entitiesToMermaid(entities)),
    ...entities.flatMap(({ name, label, fields, pageIds, reason }) => [
      `### ${escapeText(label)}（\`${name}\`）`,
      table(["項目", "型", "キー", "必須"], fields.map(fieldRow)),
      `- 使う画面：${escapeText(pageNames(pages, pageIds))}\n- 理由：${reasonText(reason)}`,
    ]),
  ];
}

function example(title: string, json: string | undefined) {
  return json === undefined ? [] : [title, codeBlock("json", formatJson(json))];
}

function endpointSection(endpoints: EndpointItem[], pages: PageItem[]) {
  if (endpoints.length === 0) return ["## API", NONE];
  return [
    "## API",
    ...endpoints.flatMap((endpoint) => [
      `### \`${endpoint.method} ${endpoint.path}\``,
      [
        `- 役割：${escapeText(endpoint.purpose)}`,
        `- 使う画面：${escapeText(pageNames(pages, endpoint.pageIds))}`,
        `- 理由：${reasonText(endpoint.reason)}`,
      ].join("\n"),
      ...example("リクエストの例", endpoint.requestExample),
      ...example("レスポンスの例", endpoint.responseExample),
    ]),
  ];
}

function takeawaySection(takeaways: Takeaway[] = []) {
  if (takeaways.length === 0) return [];
  const lines = takeaways.map(
    ({ jammy, text }) => `- **${JAMMIES[jammy].name}**：${escapeText(text)}`,
  );
  return ["## 学んだポイント", lines.join("\n")];
}

/** 設計書の Markdown */
export function toMarkdown({ title, idea, proposals, takeaways }: Work) {
  const pages = proposals.mappy?.items ?? [];
  const sections = [
    `# ${escapeText(title)}の設計書`,
    `アイデア：${escapeText(idea)}`,
    ...pageSection(pages),
    ...entitySection(proposals.jenity?.items ?? [], pages),
    ...endpointSection(proposals.rb?.items ?? [], pages),
    ...takeawaySection(takeaways),
    "---",
    SAMPLE_NOTE,
  ];
  return `${sections.join("\n\n")}\n`;
}

/** サイトマップと ER図を、続けて貼れるように並べたコードブロック */
export function toMermaidBlocks({ proposals }: Work) {
  const pages = proposals.mappy?.items ?? [];
  const entities = proposals.jenity?.items ?? [];
  return [
    ...(pages.length > 0 ? [sitemapToMermaid(pages)] : []),
    ...(entities.length > 0 ? [entitiesToMermaid(entities)] : []),
  ]
    .map((code) => `${codeBlock("mermaid", code)}\n`)
    .join("\n");
}

/** 作品全体の JSON */
export function toJson(work: Work) {
  return `${JSON.stringify(work, null, 2)}\n`;
}

/** 書き出すファイルの名前。日付は利用者の時刻帯の日付にする */
export function exportFileName(
  title: string,
  extension: "md" | "json",
  date: Date,
) {
  const safeTitle = title
    .replace(/[\\/:*?"<>|\s\p{Cc}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
  return `jammy-studio-${safeTitle}-${day}.${extension}`;
}
