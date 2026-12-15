import { Jammy } from "@/components/my/art/Jammy";
import { Bubble } from "@/components/my/display/Bubble";
import type { JammyKey } from "@/types/work";

type StaleNoticeProps = { jammy: JammyKey };

const MESSAGES: Record<JammyKey, string> = {
  mappy:
    "前のステップが変わったよ！まず作り直そう。直した項目は残るから大丈夫！",
  jenity:
    "前のステップが変わったよ！いいのいいの、作り直そう！君が直した項目は残るからね！",
  rb: "前のステップが変わった。……作り直すといい。直した項目は、残る。",
};

/** 前のステップが変わったことの表示。作り直しを勧める */
export function StaleNotice({ jammy }: StaleNoticeProps) {
  return (
    <div className="flex items-start gap-3">
      <Jammy jammy={jammy} size={48} decorative className="shrink-0" />
      <Bubble tail="left" className="min-w-0 flex-1 wrap-anywhere">
        {MESSAGES[jammy]}
      </Bubble>
    </div>
  );
}
