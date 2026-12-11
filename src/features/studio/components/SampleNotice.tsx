import { Info } from "lucide-react";

/** 提案がダミーのサンプルであることの表示 */
export function SampleNotice() {
  return (
    <p className="flex items-center gap-1.5 text-caption font-bold">
      <Info className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
      これはダミーのサンプルです。書いたアイデアは反映されません
    </p>
  );
}
