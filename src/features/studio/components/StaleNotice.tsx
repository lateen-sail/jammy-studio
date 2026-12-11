import { Jammy } from "@/components/my/art/Jammy";
import { Bubble } from "@/components/my/display/Bubble";
import type { JammyKey } from "@/types/work";

type StaleNoticeProps = { jammy: JammyKey };

/** 前のステップが変わったことの表示。作り直しを勧める */
export function StaleNotice({ jammy }: StaleNoticeProps) {
  return (
    <div className="flex items-start gap-3">
      <Jammy jammy={jammy} size={48} decorative className="shrink-0" />
      <Bubble tail="left" className="min-w-0 flex-1 wrap-anywhere">
        前のステップが変わったよ。作り直すと、直した項目を残してサンプルを読み直すよ
      </Bubble>
    </div>
  );
}
