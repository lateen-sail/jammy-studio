import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";

import appWindow from "@/components/my/art/images/app-window.svg";
import blossom from "@/components/my/art/images/blossom.svg";
import blueberry from "@/components/my/art/images/blueberry.svg";
import butter from "@/components/my/art/images/butter.svg";
import butterKnife from "@/components/my/art/images/butter-knife.svg";
import leaf from "@/components/my/art/images/leaf.svg";
import orange from "@/components/my/art/images/orange.svg";
import orangeSlice from "@/components/my/art/images/orange-slice.svg";
import strawberry from "@/components/my/art/images/strawberry.svg";
import toast from "@/components/my/art/images/toast.svg";

/** 絵と、高さを1としたときの幅 */
const ITEMS = {
  "butter-knife": { src: butterKnife, aspectRatio: 300 / 104 },
  "app-window": { src: appWindow, aspectRatio: 420 / 304 },
  leaf: { src: leaf, aspectRatio: 120 / 80 },
  strawberry: { src: strawberry, aspectRatio: 1 },
  blossom: { src: blossom, aspectRatio: 1 },
  blueberry: { src: blueberry, aspectRatio: 1 },
  toast: { src: toast, aspectRatio: 1 },
  butter: { src: butter, aspectRatio: 120 / 80 },
  "orange-slice": { src: orangeSlice, aspectRatio: 1 },
  orange: { src: orange, aspectRatio: 1 },
} as const;

export type IllustrationKey = keyof typeof ITEMS;

type IllustrationProps = Omit<
  ComponentProps<"img">,
  "src" | "alt" | "width" | "height"
> & {
  item: IllustrationKey;
  /** 幅（px） */
  size: number;
  /** 回す角度（度） */
  rotate?: number;
};

/** 飾りの平面のイラスト。読み上げない */
export function Illustration({
  item,
  size,
  rotate = 0,
  className,
  style,
  ...props
}: IllustrationProps) {
  const { src, aspectRatio } = ITEMS[item];

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={Math.round(size / aspectRatio)}
      className={cn(
        "pointer-events-none max-w-none rotate-(--turn)",
        className,
      )}
      style={{ "--turn": `${String(rotate)}deg`, ...style } as CSSProperties}
      {...props}
    />
  );
}
