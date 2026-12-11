import { cn } from "cn";
import type { ComponentProps } from "react";

import { Button } from "@/components/my/action/Button";

/** 見本のアイデアと「なぜ？」の質問を選ぶチップ。長い質問は折り返す */
export function SampleChip({ className, ...props }: ComponentProps<"button">) {
  return (
    <Button
      variant="line"
      className={cn(
        "shrink px-3 py-1 text-left text-sm leading-(--text-body-sm--line-height) whitespace-normal",
        className,
      )}
      {...props}
    />
  );
}
