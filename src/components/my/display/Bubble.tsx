import { cn } from "cn";
import type { ComponentProps } from "react";

type BubbleProps = ComponentProps<"p"> & {
  tail: "bottom" | "right" | "left";
  tone?: "default" | "learner";
};

const TONE_CLASSES = {
  default: { box: "bg-input", tail: "fill-input" },
  learner: { box: "bg-block-yellow", tail: "fill-block-yellow" },
} as const;

// 根元の線は SVG の外まで延ばして切り、吹き出しの枠とつながって見えるようにする
const TAILS = {
  bottom: {
    className: "top-full right-[45px]",
    width: 18,
    height: 11,
    path: "M-.75 -4L9 9L18.75 -4",
  },
  right: {
    className: "bottom-[13px] left-full",
    width: 11,
    height: 18,
    path: "M-4 -.75L9 9L-4 18.75",
  },
  left: {
    className: "top-[13px] right-full",
    width: 11,
    height: 18,
    path: "M15 -.75L2 9L15 18.75",
  },
} as const;

/** ジャミーのせりふの吹き出し。しっぽを、話しているジャミーに向ける */
export function Bubble({
  tail,
  tone = "default",
  className,
  children,
  ...props
}: BubbleProps) {
  const { className: tailClassName, width, height, path } = TAILS[tail];

  return (
    <p
      className={cn(
        "relative border-2 px-4 py-3 font-sans text-body-sm font-bold",
        TONE_CLASSES[tone].box,
        className,
      )}
      {...props}
    >
      {children}
      <svg
        className={cn(
          "absolute overflow-hidden stroke-border stroke-2",
          TONE_CLASSES[tone].tail,
          tailClassName,
        )}
        width={width}
        height={height}
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        aria-hidden
      >
        <path d={path} />
      </svg>
    </p>
  );
}
