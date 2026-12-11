import { type ReactNode, useRef, useState } from "react";

import { LoadError } from "@/components/my/feedback/LoadError";
import { Thinking } from "@/components/my/feedback/Thinking";
import { ConfirmBar } from "@/features/studio/components/ConfirmBar";
import { useProposal } from "@/features/studio/hooks/useProposal";
import {
  addItem,
  itemName,
  removeItem,
  renameItem,
} from "@/features/studio/utils/editProposal";
import type { JammyKey, ProposalItems, Work } from "@/types/work";

export type StepProps = {
  work: Work;
  update: (change: (work: Work) => Work) => void;
  onConfirm: () => void;
};

/** 直前に消した項目と、あった場所 */
export type RemovedItem = { index: number; name: string };

type Editor<K extends JammyKey> = {
  items: ProposalItems[K];
  removed?: RemovedItem;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
  onUndo: () => void;
  onAdd: (item: ProposalItems[K][number]) => void;
};

type ProposalStepProps<K extends JammyKey> = StepProps & {
  jammy: K;
  /** 直せる範囲の名前 */
  label: string;
  children: (editor: Editor<K>) => ReactNode;
};

/** 提案を読み込み、直し、作り直し、確定をするステップの枠 */
export function ProposalStep<K extends JammyKey>({
  work,
  update,
  onConfirm,
  jammy,
  label,
  children,
}: ProposalStepProps<K>) {
  const { proposal, error, isLoading, retry, regenerate } = useProposal(
    work,
    jammy,
    update,
  );
  const regenerateRef = useRef<HTMLButtonElement>(null);
  const [isRegenerated, setIsRegenerated] = useState(false);
  // 消した直後だけ、元に戻せる
  const [removed, setRemoved] = useState<
    RemovedItem & { proposals: Work["proposals"] }
  >();

  if (error && !proposal)
    return <LoadError jammy={jammy} error={error} onRetry={retry} />;
  if (!proposal) return <Thinking jammy={jammy} />;

  const items = proposal.items;

  function edit(change: (work: Work) => Work) {
    setRemoved(undefined);
    setIsRegenerated(false);
    update(change);
  }

  async function handleRegenerate() {
    // 「もう一度」から呼ばれたときは、押したボタンがなくなる
    regenerateRef.current?.focus();
    setRemoved(undefined);
    setIsRegenerated(false);
    setIsRegenerated(await regenerate());
  }

  function handleRemove(id: string) {
    const index = items.findIndex((item) => item.id === id);
    const item = items[index];
    if (!item) return;
    edit((current) => removeItem(current, jammy, id));
    setRemoved({
      index,
      name: itemName(jammy, item),
      proposals: work.proposals,
    });
  }

  return (
    <>
      {/* 読み直しの結果で上書きされるため、終わるまで直せなくする */}
      <fieldset disabled={isLoading} aria-label={label} className="contents">
        {children({
          items,
          removed,
          onRename: (id, name) => {
            edit((current) => renameItem(current, jammy, { id, name }));
          },
          onRemove: handleRemove,
          onUndo: () => {
            if (removed)
              edit((current) => ({ ...current, proposals: removed.proposals }));
          },
          onAdd: (item) => {
            edit((current) => addItem(current, jammy, item));
          },
        })}
      </fieldset>
      {error ? (
        <LoadError
          jammy={jammy}
          error={error}
          onRetry={() => void handleRegenerate()}
        />
      ) : null}
      <ConfirmBar
        jammy={jammy}
        regenerateRef={regenerateRef}
        isRegenerating={isLoading}
        isRegenerated={isRegenerated}
        onRegenerate={() => void handleRegenerate()}
        isEmpty={items.length === 0}
        onConfirm={onConfirm}
      />
    </>
  );
}
