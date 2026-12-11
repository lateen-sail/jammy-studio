import { ArrowRight } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/my/action/Button";
import { JAMMIES } from "@/components/my/art/jammies";
import { JAMMY_KEYS, type JammyKey } from "@/types/work";

type ConfirmBarProps = {
  jammy: JammyKey;
  /** 項目が1つもない */
  isEmpty: boolean;
  onConfirm: () => void;
};

function labelOf(jammy: JammyKey) {
  const next = JAMMY_KEYS[JAMMY_KEYS.indexOf(jammy) + 1];
  return next ? `確定して${JAMMIES[next].name}に渡す` : "確定して設計書へ";
}

/** ステップを確定して次へ進むボタン */
export function ConfirmBar({ jammy, isEmpty, onConfirm }: ConfirmBarProps) {
  const hintId = useId();

  return (
    <div className="flex flex-col gap-3 border-t-2 pt-8 sm:items-end">
      {isEmpty ? (
        <p id={hintId} className="text-body-sm font-bold">
          1つ以上あると確定できます
        </p>
      ) : null}
      <Button
        variant="primary"
        icon={ArrowRight}
        disabled={isEmpty}
        aria-describedby={isEmpty ? hintId : undefined}
        className="max-sm:justify-between max-[24rem]:gap-2 max-[24rem]:has-[>svg]:px-4"
        onClick={onConfirm}
      >
        {labelOf(jammy)}
      </Button>
    </div>
  );
}
