import { Undo2 } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { Button } from "@/components/my/action/Button";

type RemovedRowProps = { title: string; onUndo: () => void };

/** 消した項目があった場所に出す、元に戻すボタン */
export function RemovedRow({ title, onUndo }: RemovedRowProps) {
  const messageId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // 押した「消す」ボタンがなくなるため、フォーカスを受け取る
  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 border-b-2 py-6">
      <p
        id={messageId}
        className="min-w-0 text-body-sm font-bold wrap-anywhere"
      >
        「{title}」を消しました
      </p>
      <Button
        ref={buttonRef}
        variant="line"
        icon={Undo2}
        aria-describedby={messageId}
        onClick={onUndo}
      >
        元に戻す
      </Button>
    </li>
  );
}
