import { useRef } from "react";

import { MermaidDiagram } from "@/components/my/display/MermaidDiagram";
import { ItemRow } from "@/features/studio/components/ItemRow";
import { RemovedRow } from "@/features/studio/components/RemovedRow";
import { PAGE_KIND_LABELS } from "@/features/studio/utils/pageKinds";
import { sitemapToMermaid } from "@/features/studio/utils/toMermaid";
import type { PageItem } from "@/types/work";

type SitemapViewProps = {
  items: PageItem[];
  /** 直前に消した画面と、あった場所 */
  removed?: { index: number; name: string };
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
  const listRef = useRef<HTMLUListElement>(null);
  const names = new Map(items.map(({ id, name }) => [id, name]));

  const rows = items.map(({ id, name, purpose, parentId, kind, reason }) => (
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
  if (removed)
    rows.splice(
      removed.index,
      0,
      <RemovedRow
        key={`removed-${removed.index}-${removed.name}`}
        title={removed.name}
        onUndo={() => {
          // ボタンがなくなるため、フォーカスを一覧に移す
          listRef.current?.focus({ preventScroll: true });
          onUndo();
        }}
      />,
    );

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
      <ul
        ref={listRef}
        tabIndex={-1}
        aria-label="画面の一覧"
        className="border-t-2 focus-visible:outline-none"
      >
        {rows}
      </ul>
    </>
  );
}
