import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { IconButton } from "@/components/my/action/IconButton";
import {
  type NameField,
  RenameForm,
} from "@/features/studio/components/RenameForm";

type ItemTitleProps = {
  title: string;
  /** 名前の入力欄の見出しと、入力できない理由を返す関数 */
  nameField?: NameField;
  onRename?: (name: string) => void;
  onRemove?: () => void;
};

/** 提案の1行の名前と、名前を変える、消すボタン */
export function ItemTitle({
  title,
  nameField,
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
        field={nameField}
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
      <h3 className="min-w-0 font-display text-heading-3 wrap-anywhere">
        {title}
      </h3>
      <div className="flex shrink-0 gap-2">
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
