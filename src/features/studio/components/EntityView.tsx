import { CopyButton } from "@/components/my/action/CopyButton";
import { ErTable } from "@/features/studio/components/ErTable";
import { ItemList } from "@/features/studio/components/ItemList";
import { ItemRow } from "@/features/studio/components/ItemRow";
import type { RemovedItem } from "@/features/studio/components/ProposalStep";
import { entityRelations } from "@/features/studio/utils/entityRelations";
import { entitiesToMermaid } from "@/features/studio/utils/toMermaid";
import type { EntityItem, PageItem } from "@/types/work";

type EntityViewProps = {
  items: EntityItem[];
  /** 確定したサイトマップの画面 */
  pages: PageItem[];
  removed?: RemovedItem;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  onUndo: () => void;
};

function joinOrNone(texts: string[], separator: string) {
  // 同じテーブルを2回指す関係は、1つにまとめる
  return [...new Set(texts)].join(separator) || "なし";
}

/** データの ER図と一覧 */
export function EntityView({
  items,
  pages,
  removed,
  onRename,
  onRemove,
  onUndo,
}: EntityViewProps) {
  const relations = entityRelations(items);

  const rows = items.map(({ id, name, label, fields, pageIds, reason }) => (
    <ItemRow
      key={id}
      jammy="jenity"
      title={label}
      subtitle={name}
      facts={[
        {
          label: "項目",
          value: joinOrNone(
            fields.map((field) => field.name),
            ", ",
          ),
        },
        {
          label: "関係",
          value: joinOrNone(
            relations
              .filter(({ one, many }) => one.id === id || many.id === id)
              .map(({ one, many }) => `${one.name} 1 対 多 ${many.name}`),
            "、",
          ),
        },
        {
          label: "使う画面",
          value: joinOrNone(
            pages
              .filter((page) => pageIds.includes(page.id))
              .map((page) => page.name),
            "、",
          ),
        },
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
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] items-start gap-4 border-2 bg-block-sky p-4 md:p-6">
            {items.map(({ id, name, label, fields }) => (
              <ErTable key={id} name={name} label={label} fields={fields} />
            ))}
          </div>
          <figcaption className="flex flex-col justify-between gap-x-4 gap-y-3 text-body-sm sm:flex-row">
            <p className="sm:pt-2.5">ER図。関係は下の一覧でも確かめられます</p>
            <CopyButton text={entitiesToMermaid(items)}>
              Mermaid をコピー
            </CopyButton>
          </figcaption>
        </figure>
      ) : null}
      <ItemList
        label="データの一覧"
        rows={rows}
        removed={removed}
        onUndo={onUndo}
      />
    </>
  );
}
