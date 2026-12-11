import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { Button } from "@/components/my/action/Button";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: LucideIcon;
  "aria-label": string;
};

/** アイコンだけのボタン。何をするかを aria-label で伝える */
export function IconButton({
  icon: Icon,
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      variant="line"
      className={cn("size-10 p-0 has-[>svg]:px-0", className)}
      {...props}
    >
      <Icon className="size-4" strokeWidth={2.5} aria-hidden />
    </Button>
  );
}
