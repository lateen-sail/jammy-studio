import type { ReactNode } from "react";

import { Illustration } from "@/components/my/art/Illustration";

type HomeIdeaProps = { children: ReactNode };

/** アイデアの入力を置く区画 */
export function HomeIdea({ children }: HomeIdeaProps) {
  return (
    <div className="relative isolate flex flex-col justify-center overflow-hidden bg-block-lavender px-6 pt-10 pb-14 md:px-10 md:py-12">
      <Illustration
        item="toast"
        size={96}
        rotate={12}
        className="absolute -right-1.5 -bottom-13.5 -z-10 md:-right-5 md:-bottom-13 md:w-28"
      />
      <Illustration
        item="toast"
        size={64}
        rotate={-24}
        className="absolute right-19 bottom-0.5 -z-10 md:right-17 md:-bottom-1.5 md:w-20"
      />
      <Illustration
        item="toast"
        size={52}
        rotate={30}
        className="absolute -top-1 right-6 -z-10 md:right-9 md:w-16"
      />
      <Illustration
        item="butter"
        size={48}
        rotate={6}
        className="absolute right-38.5 bottom-3.5 -z-10 md:right-34 md:-bottom-5 md:w-14"
      />
      <Illustration
        item="orange-slice"
        size={80}
        rotate={-12}
        className="absolute right-45.5 -bottom-12.5 -z-10 max-md:hidden"
      />
      <Illustration
        item="leaf"
        size={48}
        rotate={-50}
        className="absolute -right-3 bottom-38 -z-10 max-md:hidden"
      />
      <Illustration
        item="strawberry"
        size={48}
        rotate={20}
        className="absolute top-16.5 right-0.5 -z-10 max-md:hidden"
      />
      <Illustration
        item="leaf"
        size={40}
        rotate={-15}
        className="absolute top-0 right-17 -z-10 md:top-0.5 md:right-22"
      />
      <Illustration
        item="blueberry"
        size={48}
        rotate={12}
        className="absolute bottom-0.5 -left-4 -z-10 md:-bottom-10 md:-left-4.5 md:w-14"
      />
      {children}
    </div>
  );
}
