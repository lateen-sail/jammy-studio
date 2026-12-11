import { cn } from "cn";
import type { ComponentProps } from "react";

/** ジャムの種類の札 */
export function JamTag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-block w-fit -rotate-2 border-2 bg-input px-2 py-0.5 font-sans text-caption font-bold",
        className,
      )}
      {...props}
    />
  );
}
