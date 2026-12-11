import { useRef, useState } from "react";

import { LoadError } from "@/components/my/feedback/LoadError";
import { Thinking } from "@/components/my/feedback/Thinking";
import { AddItem } from "@/features/studio/components/AddItem";
import { ConfirmBar } from "@/features/studio/components/ConfirmBar";
import { SitemapView } from "@/features/studio/components/SitemapView";
import { useProposal } from "@/features/studio/hooks/useProposal";
import {
  addItem,
  removeItem,
  renameItem,
} from "@/features/studio/utils/editProposal";
import type { Work } from "@/types/work";

type SitemapStepProps = {
  work: Work;
  update: (change: (work: Work) => Work) => void;
  onConfirm: () => void;
};

type Removed = {
  index: number;
  name: string;
  /** 消す前の提案 */
  proposals: Work["proposals"];
};

/** マッピーのステップ */
export function SitemapStep({ work, update, onConfirm }: SitemapStepProps) {
  const { proposal, error, isLoading, retry, regenerate } = useProposal(
    work,
    "mappy",
    update,
  );
  const regenerateRef = useRef<HTMLButtonElement>(null);
  const [isRegenerated, setIsRegenerated] = useState(false);
  // 消した直後だけ、元に戻せる
  const [removed, setRemoved] = useState<Removed>();

  if (error && !proposal)
    return <LoadError jammy="mappy" error={error} onRetry={retry} />;
  if (!proposal) return <Thinking jammy="mappy" />;

  const { items } = proposal;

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
    const name = items[index]?.name ?? "";
    edit((current) => removeItem(current, "mappy", id));
    setRemoved({ index, name, proposals: work.proposals });
  }

  return (
    <>
      {/* 読み直しの結果で上書きされるため、終わるまで直せなくする */}
      <fieldset
        disabled={isLoading}
        aria-label="画面の提案"
        className="contents"
      >
        <SitemapView
          items={items}
          removed={removed}
          onRename={(id, name) => {
            edit((current) => renameItem(current, "mappy", { id, name }));
          }}
          onRemove={handleRemove}
          onUndo={() => {
            if (removed)
              edit((current) => ({ ...current, proposals: removed.proposals }));
          }}
        />
        <AddItem
          pages={items}
          onAdd={(item) => {
            edit((current) => addItem(current, "mappy", item));
          }}
        />
      </fieldset>
      {error ? (
        <LoadError
          jammy="mappy"
          error={error}
          onRetry={() => void handleRegenerate()}
        />
      ) : null}
      <ConfirmBar
        jammy="mappy"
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
