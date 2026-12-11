import { Pencil, Trash2 } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { IconButton } from "@/components/my/action/IconButton";
import { RenameForm } from "@/features/studio/components/RenameForm";

type ItemTitleProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  onRename?: (name: string) => void;
  onRemove?: () => void;
};

/** 提案の1行の名前と、名前を変える、消すボタン */
export function ItemTitle({
  title,
  subtitle,
  actions,
  onRename,
  onRemove,
}: ItemTitleProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const renameRef = useRef<HTMLButtonElement>(null);
  const shouldFocusRef = useRef(false);

  // 入力欄を閉じたら、開いたボタンへフォーカスを戻す
  useEffect(() => {
    if (!isRenaming && shouldFocusRef.current) renameRef.current?.focus();
    shouldFocusRef.current = isRenaming;
  }, [isRenaming]);

  if (isRenaming)
    return (
      <RenameForm
        name={title}
        onRename={(name) => {
          onRename?.(name);
          setIsRenaming(false);
        }}
        onCancel={() => {
          setIsRenaming(false);
        }}
      />
    );

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
        <h3 className="font-display text-heading-3 wrap-anywhere">{title}</h3>
        {subtitle ? <p className="text-body-sm">{subtitle}</p> : null}
      </div>
      <div className="flex shrink-0 gap-2">
        {actions}
        {onRename ? (
          <IconButton
            ref={renameRef}
            icon={Pencil}
            aria-label={`「${title}」の名前を変える`}
            onClick={() => {
              setIsRenaming(true);
            }}
          />
        ) : null}
        {onRemove ? (
          <IconButton
            icon={Trash2}
            aria-label={`「${title}」を消す`}
            onClick={onRemove}
          />
        ) : null}
      </div>
    </div>
  );
}
