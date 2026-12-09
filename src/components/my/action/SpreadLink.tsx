import { Link, type LinkComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

type SpreadLinkProps = LinkComponentProps & { children: ReactNode };

/** 文字だけのリンク。ホバーかフォーカスで、ジャムの色の下線を左から塗る */
export function SpreadLink({ className, ...props }: SpreadLinkProps) {
  return (
    <Link
      className={className ? `spread-link ${className}` : "spread-link"}
      {...props}
    />
  );
}
