import { Jammy } from "@/components/my/art/Jammy";
import { Bubble } from "@/components/my/display/Bubble";
import type { JammyKey } from "@/types/work";

type ThinkingProps = {
  jammy: JammyKey;
  /** 省くと、担当の提案を考えているせりふになる */
  message?: string;
};

const MESSAGES: Record<JammyKey, string> = {
  mappy: "まずは画面を並べているよ！",
  jenity: "データを分けてるよ！君ものんびり待っててね",
  rb: "APIの形を決めている。……少し待って",
};

/** ジャミーが考えている表示 */
export function Thinking({ jammy, message = MESSAGES[jammy] }: ThinkingProps) {
  return (
    <div role="status" className="flex min-w-0 items-center gap-5">
      <Jammy jammy={jammy} size={160} className="shrink-0 sway" />
      <Bubble tail="left" className="min-w-0 wrap-anywhere">
        {message}
      </Bubble>
    </div>
  );
}
