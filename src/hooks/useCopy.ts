import { useState } from "react";

const MESSAGES = {
  copied: "コピーしました",
  failed: "コピーできませんでした。ブラウザの設定を確かめてください",
};

/** 文をクリップボードにコピーし、結果の文を返す */
export function useCopy(text: string) {
  const [result, setResult] = useState<{
    text: string;
    kind: keyof typeof MESSAGES;
  }>();
  // コピーしたあとに元の文が変わったら、結果を消す
  const kind = result?.text === text ? result.kind : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text, kind: "copied" });
    } catch {
      setResult({ text, kind: "failed" });
    }
  }

  return {
    copy,
    isCopied: kind === "copied",
    message: kind && MESSAGES[kind],
  };
}
