import { ItemList } from "@/features/studio/components/ItemList";
import { ItemRow } from "@/features/studio/components/ItemRow";
import { JsonExample } from "@/features/studio/components/JsonExample";
import type { RemovedItem } from "@/features/studio/components/ProposalStep";
import { pageNames } from "@/features/studio/utils/factText";
import type { EndpointItem, PageItem } from "@/types/work";

type EndpointViewProps = {
  items: EndpointItem[];
  /** 確定したサイトマップの画面 */
  pages: PageItem[];
  removed?: RemovedItem;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  onUndo: () => void;
};

/** API の一覧 */
export function EndpointView({
  items,
  pages,
  removed,
  onRename,
  onRemove,
  onUndo,
}: EndpointViewProps) {
  const rows = items.map(
    ({
      id,
      method,
      path,
      purpose,
      pageIds,
      requestExample,
      responseExample,
      reason,
    }) => (
      <ItemRow
        key={id}
        itemId={id}
        jammy="rb"
        title={purpose}
        facts={[
          { label: "メソッド", value: method },
          { label: "パス", value: path },
          { label: "使う画面", value: pageNames(pages, pageIds) },
        ]}
        reason={reason}
        onRename={(next) => {
          onRename(id, next);
        }}
        onRemove={() => {
          onRemove(id);
        }}
      >
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] items-start gap-4">
          {requestExample === undefined ? null : (
            <JsonExample
              label="リクエストの例"
              json={requestExample}
              owner={purpose}
            />
          )}
          <JsonExample
            label="レスポンスの例"
            json={responseExample}
            owner={purpose}
          />
        </div>
      </ItemRow>
    ),
  );

  return (
    <ItemList label="APIの一覧" rows={rows} removed={removed} onUndo={onUndo} />
  );
}
