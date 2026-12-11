import { entityRelations } from "@/features/studio/utils/entityRelations";
import { fieldKeys } from "@/features/studio/utils/fieldKeys";
import type { EntityItem, PageItem } from "@/types/work";

/** 半角の記号から、同じ形の全角の記号までの文字コードの差 */
const FULL_WIDTH_OFFSET = 0xfee0;

/** Mermaid や Markdown が記号として読む文字を、全角に置き換える。文字コードで書くと、図にそのまま出る */
function escapeLabel(text: string) {
  return text
    .replace(/\s+/g, " ")
    .replace(/["#$%&()*;<>[\\\]_`]/g, (symbol) =>
      String.fromCharCode(symbol.charCodeAt(0) + FULL_WIDTH_OFFSET),
    );
}

/** 画面の親子を、Mermaid の mindmap のコードにする */
export function sitemapToMermaid(items: PageItem[]): string {
  const ids = new Set(items.map(({ id }) => id));
  const isRoot = ({ parentId }: PageItem) =>
    parentId === undefined || !ids.has(parentId);

  const toLines = (item: PageItem, depth: number): string[] => [
    `${"  ".repeat(depth)}p${items.indexOf(item)}["${escapeLabel(item.name)}"]`,
    ...items
      .filter(({ parentId }) => parentId === item.id)
      .flatMap((child) => toLines(child, depth + 1)),
  ];

  const roots = items.filter(isRoot);
  // mindmap の根は1つだけ
  const lines =
    roots.length === 1
      ? roots.flatMap((root) => toLines(root, 1))
      : [
          '  root["サイトマップ"]',
          ...roots.flatMap((root) => toLines(root, 2)),
        ];
  return ["mindmap", ...lines].join("\n");
}

/** テーブルの項目と関係を、Mermaid の erDiagram のコードにする */
export function entitiesToMermaid(items: EntityItem[]): string {
  // 名前を引用符で囲み、Mermaid の予約語と同じ名前でも読めるようにする
  const tables = items.flatMap(({ name, label, fields }) => [
    `  "${name}"["${escapeLabel(label)}"] {`,
    ...fields.map((field) =>
      ["   ", field.type, field.name, fieldKeys(field).join(", ")]
        .join(" ")
        .trimEnd(),
    ),
    "  }",
  ]);
  const relations = entityRelations(items).map(({ one, many, field }) => {
    const link = field.required ? "||--o{" : "|o--o{";
    return `  "${one.name}" ${link} "${many.name}" : "${field.name}"`;
  });
  return ["erDiagram", ...tables, ...relations].join("\n");
}
