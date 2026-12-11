import { cn } from "cn";
import { ArrowRight, RefreshCw } from "lucide-react";
import { type Ref, useId } from "react";

import { Button } from "@/components/my/action/Button";
import { JAMMIES } from "@/components/my/art/jammies";
import { JAMMY_KEYS, type JammyKey } from "@/types/work";

type ConfirmBarProps = {
  jammy: JammyKey;
  /** 項目が1つもない */
  isEmpty: boolean;
  isRegenerating: boolean;
  /** 作り直した直後 */
  isRegenerated: boolean;
  regenerateRef: Ref<HTMLButtonElement>;
  onRegenerate: () => void;
  onConfirm: () => void;
};

function labelOf(jammy: JammyKey) {
  const next = JAMMY_KEYS[JAMMY_KEYS.indexOf(jammy) + 1];
  return next ? `確定して${JAMMIES[next].name}に渡す` : "確定して設計書へ";
}

/** 作り直すボタンと、ステップを確定して次へ進むボタン */
export function ConfirmBar({
  jammy,
  isEmpty,
  isRegenerating,
  isRegenerated,
  regenerateRef,
  onRegenerate,
  onConfirm,
}: ConfirmBarProps) {
  const hintId = useId();

  return (
    <div className="flex flex-col gap-3 border-t-2 pt-8">
      {isEmpty ? (
        <p id={hintId} className="text-body-sm font-bold sm:text-right">
          1つ以上あると確定できます
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <Button
          ref={regenerateRef}
          variant="line"
          icon={RefreshCw}
          // disabled にすると、押したボタンからフォーカスが外れる
          aria-disabled={isRegenerating}
          className={cn(
            "max-sm:justify-between",
            isRegenerating &&
              "aria-disabled:cursor-default motion-safe:[&_svg]:animate-spin",
          )}
          onClick={() => {
            if (!isRegenerating) onRegenerate();
          }}
        >
          作り直す
        </Button>
        <Button
          variant="primary"
          icon={ArrowRight}
          disabled={isEmpty || isRegenerating}
          aria-describedby={isEmpty ? hintId : undefined}
          className="max-sm:justify-between max-[24rem]:gap-2 max-[24rem]:has-[>svg]:px-4"
          onClick={onConfirm}
        >
          {labelOf(jammy)}
        </Button>
      </div>
      {/* 出し入れでボタンが動かないよう、1行分の高さを空けておく */}
      <p role="status" className="min-h-[1lh] text-body-sm font-bold">
        {isRegenerating ? "サンプルを読み直しています" : null}
        {isRegenerated ? "作り直しました" : null}
      </p>
    </div>
  );
}
