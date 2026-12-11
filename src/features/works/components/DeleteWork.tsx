import { Trash2 } from "lucide-react";

import { IconButton } from "@/components/my/action/IconButton";
import { ConfirmDialog } from "@/components/my/overlay/ConfirmDialog";

type DeleteWorkProps = {
  title: string;
  onDelete: () => void;
};

/** 確かめたあとに作品を消すボタン */
export function DeleteWork({ title, onDelete }: DeleteWorkProps) {
  return (
    <ConfirmDialog
      trigger={<IconButton icon={Trash2} aria-label={`「${title}」を消す`} />}
      title={`「${title}」を消しますか？`}
      description="消すと元に戻せません"
      confirmLabel="消す"
      onConfirm={onDelete}
    />
  );
}
