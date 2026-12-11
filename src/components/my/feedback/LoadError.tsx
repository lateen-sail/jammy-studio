import { RefreshCw } from "lucide-react";

import { Button } from "@/components/my/action/Button";
import { Jammy } from "@/components/my/art/Jammy";
import { Bubble } from "@/components/my/display/Bubble";
import type { SampleError } from "@/lib/jammySamples";
import type { JammyKey } from "@/types/work";

type LoadErrorProps = {
  jammy: JammyKey;
  error: SampleError;
  onRetry: () => void;
};

const MESSAGES: Record<SampleError["kind"], string> = {
  load: "ごめんね、サンプルを読み込めなかった。通信の状態を確かめて、もう一度試してね。",
  invalid:
    "ごめんね、サンプルの中身を読み取れなかった。もう一度試してもだめなら、ページを開き直してね。",
};

/** サンプルの読み込みの失敗を、ジャミーが謝って伝える表示 */
export function LoadError({ jammy, error, onRetry }: LoadErrorProps) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-5">
      <div role="alert" className="flex max-w-full items-center gap-5">
        <Jammy jammy={jammy} size={160} className="shrink-0" />
        <Bubble tail="left" className="max-w-md min-w-0 wrap-anywhere">
          {MESSAGES[error.kind]}
        </Bubble>
      </div>
      <Button
        variant="primary"
        icon={RefreshCw}
        iconPosition="start"
        onClick={onRetry}
      >
        もう一度
      </Button>
    </div>
  );
}
