import { AlertDialog as Primitive } from "radix-ui";
import type { ReactElement } from "react";

import { Button } from "@/components/my/action/Button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type ConfirmDialogProps = {
  /** 開くボタン */
  trigger: ReactElement;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
};

/** 戻せない操作の前に、確かめるダイアログ */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="border-2">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="font-display text-heading-3 font-normal wrap-anywhere">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-body-sm">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 sm:items-center">
          <Primitive.Cancel asChild>
            <Button variant="line">やめる</Button>
          </Primitive.Cancel>
          <Primitive.Action asChild>
            <Button variant="primary" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </Primitive.Action>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
