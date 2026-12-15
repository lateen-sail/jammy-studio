import { type ReactNode, useRef } from "react";

import type { RemovedItem } from "@/features/studio/components/ProposalStep";
import { RemovedRow } from "@/features/studio/components/RemovedRow";

type ItemListProps = {
  label: string;
  rows: ReactNode[];
  removed?: RemovedItem;
  onUndo: () => void;
};

/** 提案の一覧。消した項目があった場所に、元に戻すボタンを出す */
export function ItemList({ label, rows, removed, onUndo }: ItemListProps) {
  const listRef = useRef<HTMLUListElement>(null);

  // 行を作り直さず、ほかの行の入力中の内容を残すため、1つの並びにする
  const allRows = removed
    ? [
        ...rows.slice(0, removed.index),
        <RemovedRow
          key={`removed-${removed.index}-${removed.name}`}
          title={removed.name}
          onUndo={() => {
            // ボタンがなくなるため、フォーカスを一覧に移す
            listRef.current?.focus({ preventScroll: true });
            onUndo();
          }}
        />,
        ...rows.slice(removed.index),
      ]
    : rows;

  return (
    <ul
      ref={listRef}
      tabIndex={-1}
      aria-label={label}
      className="divide-y-2 border-t-2 focus-visible:outline-none"
    >
      {allRows}
    </ul>
  );
}
