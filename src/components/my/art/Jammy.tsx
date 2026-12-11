import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";

import jenity from "@/components/my/art/images/jenity.svg";
import mappy from "@/components/my/art/images/mappy.svg";
import rb from "@/components/my/art/images/rb.svg";
import { JAMMIES } from "@/components/my/art/jammies";
import type { JammyKey } from "@/types/work";

type JammyProps = Omit<
  ComponentProps<"img">,
  "src" | "alt" | "width" | "height"
> & {
  jammy: JammyKey;
  /** 高さ（px） */
  size: number;
  /** 傾き（度）。マイナスは左に傾く */
  tilt?: number;
  /** 飾りなら、名前を読み上げない */
  decorative?: boolean;
};

const IMAGES: Record<JammyKey, string> = { mappy, jenity, rb };

/** 瓶の幅と高さの比 */
const ASPECT_RATIO = 365 / 542;

/** ジャミーの瓶 */
export function Jammy({
  jammy,
  size,
  tilt = 0,
  decorative = false,
  className,
  style,
  ...props
}: JammyProps) {
  return (
    <img
      src={IMAGES[jammy]}
      alt={decorative ? "" : JAMMIES[jammy].name}
      width={Math.round(size * ASPECT_RATIO)}
      height={size}
      className={cn(
        "h-(--size) w-auto max-w-none origin-bottom rotate-(--tilt)",
        className,
      )}
      style={
        {
          "--size": `${String(size)}px`,
          "--tilt": `${String(tilt)}deg`,
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}
