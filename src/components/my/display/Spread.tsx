import { cn } from "cn";
import type { ComponentProps } from "react";

type SpreadProps = Omit<ComponentProps<"span">, "color"> & {
  color: "yellow" | "orange" | "pink" | "blue" | "green";
};

const COLOR_CLASSES = {
  yellow: "[--spread:var(--block-yellow-deep)]",
  orange: "[--spread:var(--block-orange-deep)]",
  pink: "[--spread:var(--block-pink-deep)]",
  blue: "[--spread:var(--block-blue-deep)]",
  green: "[--spread:var(--block-green-deep)]",
} as const;

/** 見出しの強調の帯。ページを開いたときに1回だけ左から塗る。1つの見出しに1か所だけ使う */
export function Spread({ color, className, ...props }: SpreadProps) {
  return (
    <span
      className={cn("spread", COLOR_CLASSES[color], className)}
      {...props}
    />
  );
}
