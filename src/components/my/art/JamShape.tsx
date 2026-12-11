import { cn } from "cn";
import type { ComponentProps, CSSProperties } from "react";

import type { BlockColor } from "@/types/blockColor";

type JamShapeProps = ComponentProps<"span"> & {
  shape: "splat" | "orange" | "strawberry" | "blueberry";
  /** 網点の色。区画の色を渡すと、その濃い色になる */
  ink: BlockColor;
  /** 収める正方形の1辺（px） */
  size: number;
};

const SHAPE_CLASSES = {
  splat: "jam-splat",
  orange: "jam-orange",
  strawberry: "jam-strawberry",
  blueberry: "jam-blueberry",
} as const;

const INK_CLASSES: Record<BlockColor, string> = {
  yellow: "ink-yellow",
  orange: "ink-orange",
  pink: "ink-pink",
  lavender: "ink-lavender",
  blue: "ink-blue",
  green: "ink-green",
};

/** 飾りの、網点のジャムの形。読み上げない */
export function JamShape({
  shape,
  ink,
  size,
  className,
  style,
  ...props
}: JamShapeProps) {
  return (
    <span
      className={cn(
        "pointer-events-none block size-(--size) halftone",
        SHAPE_CLASSES[shape],
        INK_CLASSES[ink],
        className,
      )}
      style={{ "--size": `${String(size)}px`, ...style } as CSSProperties}
      aria-hidden
      {...props}
    />
  );
}
