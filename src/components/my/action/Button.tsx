import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

import { Button as UiButton } from "@/components/ui/button";

type ButtonProps = ComponentProps<"button"> & {
  variant: "primary" | "line";
  icon?: LucideIcon;
  iconPosition?: "start" | "end";
  asChild?: boolean;
};

const UI_VARIANTS = { primary: "default", line: "outline" } as const;

const VARIANT_CLASSES = {
  primary:
    "px-6 py-4 font-display text-lg leading-normal font-normal hover:bg-primary has-[>svg]:px-6",
  line: "border-2 bg-transparent px-5 py-2 text-base leading-(--text-body--line-height) font-bold has-[>svg]:px-5",
} as const;

/** ホバーかフォーカスで、ジャムの色が左から塗り広がるボタン */
export function Button({
  variant,
  icon: Icon,
  iconPosition = "end",
  asChild = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const icon = Icon ? (
    <Icon className="size-5" strokeWidth={2.5} aria-hidden />
  ) : null;

  return (
    <UiButton
      variant={UI_VARIANTS[variant]}
      asChild={asChild}
      type={asChild ? undefined : type}
      className={cn(
        "spread-fill h-auto gap-3 transition-colors duration-300",
        // shadcn/ui が消すフォーカスの輪を、styles.css と同じ輪に戻す
        "focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring focus-visible:outline-solid",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {iconPosition === "start" ? icon : null}
      <Slot.Slottable>{children}</Slot.Slottable>
      {iconPosition === "end" ? icon : null}
    </UiButton>
  );
}
