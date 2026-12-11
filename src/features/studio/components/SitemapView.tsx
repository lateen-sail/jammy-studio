import { MermaidDiagram } from "@/components/my/display/MermaidDiagram";
import { ItemList } from "@/features/studio/components/ItemList";
import { ItemRow } from "@/features/studio/components/ItemRow";
import type { RemovedItem } from "@/features/studio/components/ProposalStep";
import { PAGE_KIND_LABELS } from "@/features/studio/utils/pageKinds";
import { sitemapToMermaid } from "@/features/studio/utils/toMermaid";
import type { PageItem } from "@/types/work";

type SitemapViewProps = {
  items: PageItem[];
  removed?: RemovedItem;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  onUndo: () => void;
};

/** サイトマップの図と一覧 */
export function SitemapView({
  items,
  removed,
  onRename,
  onRemove,
  onUndo,
}: SitemapViewProps) {
  const names = new Map(items.map(({ id, name }) => [id, name]));

  const rows = items.map(({ id, name, purpose, parentId, kind, reason }) => (
    <ItemRow
      key={id}
      itemId={id}
      jammy="mappy"
      title={name}
      facts={[
        { label: "目的", value: purpose },
        {
          label: "親の画面",
          value: (parentId && names.get(parentId)) ?? "なし",
        },
        { label: "種類", value: PAGE_KIND_LABELS[kind] },
      ]}
      reason={reason}
      onRename={(next) => {
        onRename(id, next);
      }}
      onRemove={() => {
        onRemove(id);
      }}
    />
  ));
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
      <ItemList
        label="画面の一覧"
        rows={rows}
        removed={removed}
        onUndo={onUndo}
      />
    </>
  );
}
