import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/my/action/Button";

type CopyButtonProps = {
  text: string;
  /** ボタンの文 */
  children: string;
};

const MESSAGES = {
  copied: "コピーしました",
  failed: "コピーできませんでした。ブラウザの設定を確かめてください",
};

/** 文をクリップボードにコピーするボタン。結果をボタンの下に出す */
export function CopyButton({ text, children }: CopyButtonProps) {
  const [result, setResult] = useState<{
    text: string;
    kind: keyof typeof MESSAGES;
  }>();
  // コピーしたあとに元の文が変わったら、結果を消す
  const kind = result?.text === text ? result.kind : undefined;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text, kind: "copied" });
    } catch {
      setResult({ text, kind: "failed" });
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Button
        variant="line"
        icon={kind === "copied" ? Check : Copy}
        className="self-start sm:self-end"
        onClick={() => void handleCopy()}
      >
        {children}
      </Button>
      {/* 出し入れで下の内容が動かないよう、1行分の高さを空けておく */}
      <p
        role="status"
        className="min-h-[1lh] text-body-sm font-bold sm:text-right"
      >
        {kind ? MESSAGES[kind] : null}
      </p>
    </div>
  );
}
