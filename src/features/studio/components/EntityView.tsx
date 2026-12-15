import { CopyButton } from "@/components/my/action/CopyButton";
import { ErTable } from "@/features/studio/components/ErTable";
import { ItemList } from "@/features/studio/components/ItemList";
import { ItemRow } from "@/features/studio/components/ItemRow";
import type { RemovedItem } from "@/features/studio/components/ProposalStep";
import { validateTableName } from "@/features/studio/utils/validateTableName";
import { entityRelations } from "@/lib/entityRelations";
import { joinOrNone, pageNames } from "@/lib/factText";
import { entitiesToMermaid } from "@/lib/toMermaid";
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

  const rows = items.map(({ id, name, fields, pageIds, reason }) => (
    <ItemRow
      key={id}
      jammy="jenity"
      title={name}
      nameField={{
        label: "テーブル名",
        validate: (next) =>
          validateTableName(
            next,
            items.filter((item) => item.id !== id).map((item) => item.name),
          ),
      }}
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
              .map(
                ({ one, many }) => `${(one.id === id ? many : one).name} 1:N`,
              ),
            "、",
          ),
        },
        {
          label: "使う画面",
          value: pageNames(pages, pageIds),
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
        <figure aria-label="ER図" className="flex flex-col gap-3">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] items-start gap-4 border-2 bg-block-sky p-4 md:p-6">
            {items.map(({ id, name, label, fields }) => (
              <ErTable key={id} name={name} label={label} fields={fields} />
            ))}
          </div>
          <div className="flex sm:justify-end">
            <CopyButton text={entitiesToMermaid(items)}>
              Mermaid をコピー
            </CopyButton>
          </div>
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
