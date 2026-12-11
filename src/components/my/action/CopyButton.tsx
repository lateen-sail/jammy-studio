import { Check, Copy } from "lucide-react";

import { Button } from "@/components/my/action/Button";
import { useCopy } from "@/hooks/useCopy";

type CopyButtonProps = {
  text: string;
  /** ボタンの文 */
  children: string;
};

/** 文をクリップボードにコピーするボタン。結果をボタンの下に出す */
export function CopyButton({ text, children }: CopyButtonProps) {
  const { copy, isCopied, message } = useCopy(text);

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Button
        variant="line"
        icon={isCopied ? Check : Copy}
        className="self-start sm:self-end"
        onClick={() => void copy()}
      >
        {children}
      </Button>
      {/* 出し入れで下の内容が動かないよう、1行分の高さを空けておく */}
      <p
        role="status"
        className="min-h-[1lh] text-body-sm font-bold sm:text-right"
      >
        {message}
      </p>
    </div>
  );
}
