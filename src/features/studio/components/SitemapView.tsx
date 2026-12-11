import { MermaidDiagram } from "@/components/my/display/MermaidDiagram";
import { ItemRow } from "@/features/studio/components/ItemRow";
import { sitemapToMermaid } from "@/features/studio/utils/toMermaid";
import type { PageItem } from "@/types/work";

type SitemapViewProps = { items: PageItem[] };

const KIND_LABELS: Record<PageItem["kind"], string> = {
  page: "ページ",
  list: "一覧",
  external: "外部リンク",
};

/** サイトマップの図と一覧 */
export function SitemapView({ items }: SitemapViewProps) {
  const names = new Map(items.map(({ id, name }) => [id, name]));

  return (
    <>
      {items.length > 0 ? (
        <figure className="flex flex-col gap-3">
          <MermaidDiagram
            code={sitemapToMermaid(items)}
            label="サイトマップの図"
          />
          <figcaption className="text-body-sm">
            サイトマップの図。画面のつながりは下の一覧でも確かめられます
          </figcaption>
        </figure>
      ) : null}
      <ul className="border-t-2">
        {items.map(({ id, name, purpose, parentId, kind, reason }) => (
          <ItemRow
            key={id}
            jammy="mappy"
            title={name}
            facts={[
              { label: "目的", value: purpose },
              {
                label: "親の画面",
                value: (parentId && names.get(parentId)) ?? "なし",
              },
              { label: "種類", value: KIND_LABELS[kind] },
            ]}
            reason={reason}
          />
        ))}
      </ul>
    </>
  );
}
